import { describe, expect, it } from "vitest";

import { DEFAULT_HOURS, PLAN_MODES, PRIORITIES, planInputSchema, planRequestText, planText } from "@/lib/planner";

const task = { name: "Write report", priority: "High" as const, minutes: 45 };

describe("task planner rules", () => {
  it("offers High, Medium, Low and daily or weekly plans, 9:00 to 17:00 by default", () => {
    expect(PRIORITIES).toEqual(["High", "Medium", "Low"]);
    expect(PLAN_MODES).toEqual(["Daily plan", "Weekly plan"]);
    expect(DEFAULT_HOURS).toEqual({ start: "09:00", end: "17:00" });
  });

  it("needs at least one task and working hours that end after they start", () => {
    const base = { tasks: [task], mode: "Daily plan" as const, ...DEFAULT_HOURS };
    expect(planInputSchema.safeParse(base).success).toBe(true);
    expect(planInputSchema.safeParse({ ...base, tasks: [] }).success).toBe(false);
    expect(planInputSchema.safeParse({ ...base, start: "17:00", end: "09:00" }).success).toBe(false);
    expect(planInputSchema.safeParse({ ...base, tasks: [{ ...task, minutes: 0 }] }).success).toBe(false);
  });

  it("sends name, priority, minutes, plan type and working hours to the AI", () => {
    expect(planRequestText({ tasks: [task], mode: "Weekly plan", start: "09:00", end: "17:00" })).toBe(
      "Plan type: Weekly plan\nWorking hours: 09:00 to 17:00\n\nTasks:\n- Write report | Priority: High | 45 minutes",
    );
  });

  it("copies the plan as times and task names with the priority", () => {
    const text = planText({
      fits: false,
      note: "Move the call to tomorrow.",
      days: [
        {
          day: "Today",
          items: [
            { start: "09:00", end: "09:45", title: "Write report", kind: "task", priority: "High" },
            { start: "09:45", end: "09:55", title: "Break", kind: "break", priority: "None" },
          ],
        },
      ],
    });
    expect(text).toBe("Today\n09:00-09:45  Write report (High)\n09:45-09:55  Break\n\nNote: Move the call to tomorrow.");
  });
});
