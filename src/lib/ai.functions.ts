import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { EMAIL_LENGTHS, EMAIL_TONES, PLAN_TIMEFRAMES } from "./ai-options";
import { runText } from "./ai.server";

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

export const summarizeMeeting = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => meetingSchema.parse(d))
  .handler(async ({ data }) =>
    runText(
      "meeting",
      [
        "You summarize meeting notes or transcripts for busy professionals.",
        "Reply in Markdown with exactly these sections: '## Summary' (3-5 sentences), '## Key decisions' (bullets), '## Action items' (bullets in the form '**Owner** — task (due date)'), '## Open questions' (bullets).",
        "Only use what is in the notes. Where an owner or due date is missing, write 'Unassigned' or 'No date'. If a section has nothing, write 'None noted.'",
        "Reply in the language of the notes.",
      ].join(" "),
      data.notes,
    ),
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
