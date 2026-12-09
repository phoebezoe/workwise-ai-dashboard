import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import type { ChatStatus } from "ai";
import { MessageSquareText, SendHorizontal, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { PageHeader } from "@/components/page-header";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { chatHistoryOptions, type ChatMessage } from "@/lib/chat-history";

export const Route = createFileRoute("/_authenticated/ai-assistant")({
  head: () => ({
    meta: [
      { title: "AI Assistant — WorkWise AI" },
      { name: "description", content: "Ask questions, brainstorm ideas and get help with any work task from the WorkWise AI assistant." },
      { property: "og:title", content: "AI Assistant — WorkWise AI" },
      { property: "og:description", content: "Ask questions, brainstorm ideas and get help with any work task from the WorkWise AI assistant." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(chatHistoryOptions),
  component: AiAssistant,
  errorComponent: AssistantError,
  notFoundComponent: () => <p className="text-sm text-muted-foreground">This page could not be found.</p>,
});

function AssistantError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div role="alert" className="rounded-xl border bg-card p-6 text-sm">
      <p className="font-semibold text-foreground">Your conversation couldn't be loaded.</p>
      <Button
        className="mt-4"
        onClick={() => {
          router.invalidate();
          reset();
        }}
      >
        Try again
      </Button>
    </div>
  );
}

const suggestions = [
  "Help me write a polite follow-up",
  "How do I prioritise my tasks?",
  "Tips for running a good meeting",
];

function AiAssistant() {
  const { user } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const { data: history } = useSuspenseQuery(chatHistoryOptions);
  const [messages, setMessages] = useState<ChatMessage[]>(history);
  const [status, setStatus] = useState<ChatStatus>("ready");
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const composerRef = useRef<HTMLDivElement>(null);
  const busy = status === "submitted" || status === "streaming";

  const focusComposer = useCallback(() => {
    composerRef.current?.querySelector("textarea")?.focus();
  }, []);

  useEffect(() => {
    focusComposer();
  }, [focusComposer]);

  useEffect(() => {
    if (status === "ready") focusComposer();
  }, [status, focusComposer]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setError(null);

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      parts: [{ type: "text", text: trimmed }],
    };
    const next = [...messages, userMessage];
    setMessages(next);
    setStatus("submitted");

    const controller = new AbortController();
    abortRef.current = controller;
    const assistantId = crypto.randomUUID();

    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Please sign in again.");

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          messages: next.slice(-60).map((m) => ({
            role: m.role,
            content: m.parts.map((p) => p.text).join(""),
          })),
        }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        const payload: unknown = await response.json().catch(() => null);
        const message =
          payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string"
            ? payload.error
            : "The assistant couldn't answer. Please try again.";
        throw new Error(message);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        const current = answer;
        setStatus("streaming");
        setMessages([
          ...next,
          { id: assistantId, role: "assistant", parts: [{ type: "text", text: current }] },
        ]);
      }
      if (!answer.trim()) throw new Error("The assistant returned an empty answer. Please try again.");
      setStatus("ready");
    } catch (err) {
      if (controller.signal.aborted) {
        setStatus("ready");
      } else {
        setError(
          err instanceof Error && err.message && !(err instanceof TypeError)
            ? err.message
            : "The connection was interrupted. Please try again.",
        );
        setStatus("error");
      }
    } finally {
      abortRef.current = null;
      void queryClient.invalidateQueries({ queryKey: chatHistoryOptions.queryKey });
    }
  };

  const clearChat = async () => {
    abortRef.current?.abort();
    const { error: deleteError } = await supabase.from("chat_messages").delete().eq("user_id", user.id);
    if (deleteError) {
      toast.error("The chat couldn't be cleared. Please try again.");
      return;
    }
    setMessages([]);
    setError(null);
    setStatus("ready");
    queryClient.setQueryData(chatHistoryOptions.queryKey, []);
    focusComposer();
  };

  const handleSubmit = (message: PromptInputMessage) => {
    void send(message.text);
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeader
          icon={MessageSquareText}
          title="AI Assistant"
          description="Ask anything about your work. Your conversation is saved to your account."
        />
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" size="sm" disabled={messages.length === 0}>
              <Trash2 />
              Clear chat
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Clear this chat?</AlertDialogTitle>
              <AlertDialogDescription>
                This permanently deletes the current conversation from your account.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={clearChat}>Clear chat</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <div className="flex h-[calc(100svh-17rem)] min-h-[26rem] flex-col overflow-hidden glass rounded-xl border">
        <Conversation className="flex-1">
          <ConversationContent className="mx-auto w-full max-w-3xl">
            {messages.length === 0 ? (
              <ConversationEmptyState>
                <img src="/favicon.svg" alt="" width={48} height={48} className="size-12" />
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-foreground">How can I help today?</h2>
                  <p className="text-sm text-muted-foreground">Ask a question or pick a suggestion to get started.</p>
                </div>
                <div className="mt-2 flex max-w-xl flex-wrap justify-center gap-2">
                  {suggestions.map((s) => (
                    <Button key={s} variant="outline" size="sm" className="h-auto whitespace-normal py-2" onClick={() => void send(s)}>
                      {s}
                    </Button>
                  ))}
                </div>
              </ConversationEmptyState>
            ) : (
              messages.map((message) => (
                <Message key={message.id} from={message.role}>
                  <MessageContent className="rounded-2xl px-4 py-3 group-[.is-user]:rounded-2xl group-[.is-user]:rounded-br-sm group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground group-[.is-assistant]:rounded-bl-sm group-[.is-assistant]:border group-[.is-assistant]:border-glass-border group-[.is-assistant]:bg-card group-[.is-assistant]:shadow-xs">
                    {message.parts.map((part, index) =>
                      message.role === "assistant" ? (
                        <MessageResponse key={index}>{part.text}</MessageResponse>
                      ) : (
                        <p key={index} className="whitespace-pre-wrap">
                          {part.text}
                        </p>
                      ),
                    )}
                  </MessageContent>
                </Message>
              ))
            )}
            {status === "submitted" ? (
              <Message from="assistant" role="status">
                <MessageContent className="rounded-2xl rounded-bl-sm border border-glass-border bg-card px-4 py-3 shadow-xs">
                  <Shimmer className="text-sm">typing...</Shimmer>
                </MessageContent>
              </Message>
            ) : null}
            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>

        <div ref={composerRef} className="border-t border-glass-border bg-surface/60 p-3 sm:p-4">
          <PromptInput onSubmit={handleSubmit} className="mx-auto w-full max-w-3xl">
            <PromptInputTextarea placeholder="Message the assistant…" aria-label="Message the assistant" />
            <PromptInputFooter className="justify-end">
              <PromptInputSubmit
                status={status}
                onStop={() => abortRef.current?.abort()}
                size={busy ? "icon-sm" : "sm"}
                aria-label={busy ? "Stop" : "Send"}
              >
                {busy ? undefined : (
                  <>
                    Send
                    <SendHorizontal className="size-4" />
                  </>
                )}
              </PromptInputSubmit>
            </PromptInputFooter>
          </PromptInput>
          <p className="mx-auto mt-2 w-full max-w-3xl text-center text-xs text-muted-foreground">
            AI-generated content may contain errors. Please review before use.
          </p>
        </div>
      </div>
    </div>
  );
}
