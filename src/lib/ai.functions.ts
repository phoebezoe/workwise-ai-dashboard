import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { EMAIL_LENGTHS, EMAIL_TONES } from "./ai-options";
import { runJson, runText } from "./ai.server";
import { meetingResultSchema } from "./meeting";
import { planInputSchema, planRequestText, planResultSchema } from "./planner";

const emailSchema = z.object({
  recipient: z.string().trim().max(200),
  points: z.string().trim().min(3).max(4000),
  tone: z.enum(EMAIL_TONES),
  length: z.enum(EMAIL_LENGTHS),
});

export const generateEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => emailSchema.parse(d))
  .handler(async ({ data }) =>
    runText(
      "email",
      [
        "You write workplace emails. Write one complete email from the user's key points.",
        "Start with a line 'Subject: ...', then a blank line, then the email body with greeting and sign-off.",
        "Use '[Your name]' for the sender's name. Never invent facts, dates or figures that the user did not give; use a clear [placeholder] instead.",
        "Return only the email, in the language of the key points.",
      ].join(" "),
      `Recipient: ${data.recipient || "not specified"}\nTone: ${data.tone}\nLength: ${data.length}\n\nKey points:\n${data.points}`,
    ),
  );

const meetingSchema = z.object({
  notes: z.string().trim().min(20).max(30000),
});

const MEETING_PROMPT =
  "You are a meeting analyst. From the notes provided, extract: 1) a 3-sentence summary, 2) action items as 'Task - Owner - Deadline', 3) decisions made. If an owner or deadline is not stated, write 'Not specified' instead of guessing. Do not add information that is not in the notes.";

const str = { type: "string" };
const meetingFormat = {
  name: "meeting_summary",
  schema: {
    type: "object",
    additionalProperties: false,
    required: ["summary", "action_items", "decisions"],
    properties: {
      summary: str,
      action_items: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["task", "owner", "deadline"],
          properties: { task: str, owner: str, deadline: str },
        },
      },
      decisions: { type: "array", items: str },
    },
  },
};

export const summarizeMeeting = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => meetingSchema.parse(d))
  .handler(async ({ data }) =>
    runJson("meeting", MEETING_PROMPT, data.notes, meetingFormat, (v) => meetingResultSchema.parse(v)),
  );

const PLAN_PROMPT =
  "You are a productivity coach. Create a realistic schedule from the tasks provided. Put High priority tasks first, fit everything within the working hours, add short breaks, and group similar tasks together. For a weekly plan, spread the tasks across Monday to Friday and avoid overloading any single day. Do not invent tasks that were not provided. If the tasks do not fit in the time available, say so and suggest what to move.";

const planFormat = {
  name: "schedule",
  schema: {
    type: "object",
    additionalProperties: false,
    required: ["fits", "note", "days"],
    properties: {
      fits: { type: "boolean", description: "Whether every task fits in the time available." },
      note: {
        type: "string",
        description: "If the tasks do not fit, say so and suggest what to move. Otherwise an empty string.",
      },
      days: {
        type: "array",
        description: "One entry named 'Today' for a daily plan; one entry per weekday used for a weekly plan.",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["day", "items"],
          properties: {
            day: str,
            items: {
              type: "array",
              description: "Time blocks in order, including breaks.",
              items: {
                type: "object",
                additionalProperties: false,
                required: ["start", "end", "title", "kind", "priority"],
                properties: {
                  start: { type: "string", description: "24-hour HH:MM" },
                  end: { type: "string", description: "24-hour HH:MM" },
                  title: { type: "string", description: "The task name as provided, or 'Break'." },
                  kind: { type: "string", enum: ["task", "break"] },
                  priority: { type: "string", enum: ["High", "Medium", "Low", "None"], description: "'None' for breaks." },
                },
              },
            },
          },
        },
      },
    },
  },
};

export const planTasks = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => planInputSchema.parse(d))
  .handler(async ({ data }) =>
    runJson("plan", PLAN_PROMPT, planRequestText(data), planFormat, (v) => planResultSchema.parse(v)),
  );
