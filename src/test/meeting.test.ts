import { describe, expect, it } from "vitest";

import { formatActionItem, statedDeadlines } from "@/lib/meeting";

describe("meeting action items", () => {
  it("formats an item as 'Task - Owner - Deadline'", () => {
    expect(formatActionItem({ task: "Send report", owner: "Thabo", deadline: "Friday" })).toBe(
      "Send report - Thabo - Friday",
    );
  });

  it("writes 'Not specified' when owner or deadline is missing", () => {
    expect(formatActionItem({ task: "Book venue", owner: "", deadline: " " })).toBe(
      "Book venue - Not specified - Not specified",
    );
  });

  it("lists only deadlines that were stated", () => {
    const items = [
      { task: "A", owner: "X", deadline: "Not specified" },
      { task: "B", owner: "Y", deadline: "12 Jan" },
    ];
    expect(statedDeadlines(items).map((i) => i.task)).toEqual(["B"]);
  });
});
