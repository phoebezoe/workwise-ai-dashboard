import { z } from "zod";

export const PRIORITIES = ["High", "Medium", "Low"] as const;
export const PLAN_MODES = ["Daily plan", "Weekly plan"] as const;
export const DEFAULT_HOURS = { start: "09:00", end: "17:00" } as const;

export type Priority = (typeof PRIORITIES)[number];
export type PlanMode = (typeof PLAN_MODES)[number];

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const plannerTaskSchema = z.object({
  name: z.string().trim().min(1).max(200),
  priority: z.enum(PRIORITIES),
  minutes: z.number().int().min(1).max(1440),
});

export type PlannerTask = z.infer<typeof plannerTaskSchema>;

export const planInputSchema = z
  .object({
    tasks: z.array(plannerTaskSchema).min(1).max(50),
    mode: z.enum(PLAN_MODES),
    start: time,
    end: time,
  })
  .refine((v) => v.end > v.start, { message: "Working hours must end after they start." });

export type PlanInput = z.infer<typeof planInputSchema>;

export const planResultSchema = z.object({
  fits: z.boolean(),
  note: z.string(),
  days: z.array(
    z.object({
      day: z.string(),
      items: z.array(
        z.object({
          start: z.string(),
          end: z.string(),
          title: z.string(),
          kind: z.enum(["task", "break"]),
          priority: z.enum([...PRIORITIES, "None"]),
        }),
      ),
    }),
  ),
});

export type PlanResult = z.infer<typeof planResultSchema>;
export type PlanItem = PlanResult["days"][number]["items"][number];

/** The task list as sent to the AI, one task per line. */
export function planRequestText(input: PlanInput): string {
  const lines = input.tasks.map((t) => `- ${t.name} | Priority: ${t.priority} | ${t.minutes} minutes`);
  return `Plan type: ${input.mode}\nWorking hours: ${input.start} to ${input.end}\n\nTasks:\n${lines.join("\n")}`;
}

export function planItemText(item: PlanItem): string {
  const tag = item.kind === "task" && item.priority !== "None" ? ` (${item.priority})` : "";
  return `${item.start}-${item.end}  ${item.title}${tag}`;
}

/** The whole plan as plain text for copying. */
export function planText(result: PlanResult): string {
  const days = result.days.map((d) => `${d.day}\n${d.items.map(planItemText).join("\n")}`);
  const note = result.note.trim();
  return [...days, ...(note ? [`Note: ${note}`] : [])].join("\n\n");
}
