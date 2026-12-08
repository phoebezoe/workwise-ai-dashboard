import { z } from "zod";

export const NOT_SPECIFIED = "Not specified";

export const meetingResultSchema = z.object({
  summary: z.string(),
  action_items: z.array(z.object({ task: z.string(), owner: z.string(), deadline: z.string() })),
  decisions: z.array(z.string()),
});

export type MeetingResult = z.infer<typeof meetingResultSchema>;
export type ActionItem = MeetingResult["action_items"][number];

const orNotSpecified = (value: string) => value.trim() || NOT_SPECIFIED;

/** One action item in the form "Task - Owner - Deadline". */
export function formatActionItem(item: ActionItem): string {
  return `${item.task.trim()} - ${orNotSpecified(item.owner)} - ${orNotSpecified(item.deadline)}`;
}

/** Action items that have a stated deadline. */
export function statedDeadlines(items: ActionItem[]): ActionItem[] {
  return items.filter((item) => orNotSpecified(item.deadline).toLowerCase() !== NOT_SPECIFIED.toLowerCase());
}

const bullets = (lines: string[]) => (lines.length ? lines.map((l) => `- ${l}`).join("\n") : "None noted.");

export function summaryText(result: MeetingResult): string {
  return result.summary.trim();
}

export function actionItemsText(result: MeetingResult): string {
  return bullets(result.action_items.map(formatActionItem));
}

export function decisionsText(result: MeetingResult): string {
  const deadlines = statedDeadlines(result.action_items).map((i) => `${i.deadline.trim()}: ${i.task.trim()}`);
  return `Decisions:\n${bullets(result.decisions)}\n\nDeadlines:\n${bullets(deadlines)}`;
}

export function fullText(result: MeetingResult): string {
  return [
    `Summary\n${summaryText(result)}`,
    `Action Items\n${actionItemsText(result)}`,
    `Decisions and Deadlines\n${decisionsText(result)}`,
  ].join("\n\n");
}
