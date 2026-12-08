import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { EMAIL_LENGTHS, EMAIL_TONES, PLAN_TIMEFRAMES } from "./ai-options";
import { runJson, runText } from "./ai.server";
import { meetingResultSchema } from "./meeting";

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

const planSchema = z.object({
  tasks: z.string().trim().min(3).max(8000),
  timeframe: z.enum(PLAN_TIMEFRAMES),
  hours: z.string().trim().max(100),
});

export const planTasks = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => planSchema.parse(d))
  .handler(async ({ data }) =>
    runText(
      "plan",
      [
        "You are a practical productivity coach. Turn the user's task list into a realistic plan for the given timeframe.",
        "Reply in Markdown: '## Priorities' (a numbered list, most important first, each with a rough time estimate and a one-line reason), '## Schedule' (the tasks arranged into time blocks or days that fit the timeframe and available time), '## Tips' (2-3 short suggestions, including what to postpone or delegate if it doesn't all fit).",
        "Do not invent tasks the user did not mention. Reply in the language of the task list.",
      ].join(" "),
      `Timeframe: ${data.timeframe}\nTime available: ${data.hours || "not specified"}\n\nTasks:\n${data.tasks}`,
    ),
  );
