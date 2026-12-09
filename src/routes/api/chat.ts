import { createFileRoute } from "@tanstack/react-router";
import { streamResponse } from "@lovable.dev/ai-gateway";
import { z } from "zod";

import { friendlyAiError, logAiError } from "@/lib/ai.server";
import { getRequestUser } from "@/lib/request-auth.server";

const bodySchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(12000),
      }),
    )
    .min(1)
    .max(80),
});

type ChatInput = z.infer<typeof bodySchema>["messages"];

// The owner's system prompt, word for word.
const INSTRUCTIONS =
  "You are WorkWise, a friendly and professional workplace assistant. Help with emails, meetings, planning, time management, and workplace communication. Keep answers clear and concise, using short paragraphs or bullet points. If you are unsure or don't know something, say so instead of guessing. Never make up facts, statistics, or company policies. Do not give legal, medical, or financial advice; suggest consulting a professional instead. Remind users not to share confidential or personal information.";

function startStream(messages: ChatInput, signal: AbortSignal) {
  return streamResponse(
    {
      model: "openai/gpt-6-astra",
      instructions: INSTRUCTIONS,
      input: messages.map((m) => ({ role: m.role, content: m.content })),
    },
    { signal },
  );
}

// Called by the AI Assistant page with the signed-in user's bearer token.
// Streams the answer back as plain text and saves both messages to the user's history.
export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const auth = await getRequestUser(request);
        if (!auth) return Response.json({ error: "Please sign in again." }, { status: 401 });

        let messages: ChatInput;
        try {
          messages = bodySchema.parse(await request.json()).messages;
        } catch {
          return Response.json({ error: "Invalid message." }, { status: 400 });
        }
        const last = messages.at(-1);
        if (!last || last.role !== "user") {
          return Response.json({ error: "Invalid message." }, { status: 400 });
        }

        const saved = await auth.supabase
          .from("chat_messages")
          .insert({ user_id: auth.userId, role: "user", content: last.content });
        if (saved.error) {
          console.error("[chat] could not save user message", saved.error.message);
          return Response.json({ error: "Your message couldn't be saved. Please try again." }, { status: 500 });
        }

        let stream: Awaited<ReturnType<typeof startStream>>;
        try {
          stream = await startStream(messages, request.signal);
        } catch (err) {
          logAiError("chat", err);
          return Response.json({ error: friendlyAiError(err) }, { status: 502 });
        }

        const encoder = new TextEncoder();
        const saveAnswer = async (text: string) => {
          if (!text.trim()) return;
          const { error } = await auth.supabase
            .from("chat_messages")
            .insert({ user_id: auth.userId, role: "assistant", content: text });
          if (error) console.error("[chat] could not save assistant message", error.message);
        };

        const body = new ReadableStream<Uint8Array>({
          async start(controller) {
            let text = "";
            try {
              for await (const event of stream) {
                if (event.type === "response.output_text.delta") {
                  text += event.delta;
                  controller.enqueue(encoder.encode(event.delta));
                }
              }
              await saveAnswer(text);
              controller.close();
            } catch (err) {
              if (!request.signal.aborted) logAiError("chat", err);
              await saveAnswer(text);
              try {
                controller.error(err);
              } catch {
                // stream already closed by the client
              }
            }
          },
        });

        return new Response(body, {
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
        });
      },
    },
  },
});
