import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CalendarCheck, Wand2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { PageHeader } from "@/components/page-header";
import { ToolResult } from "@/components/tool-result";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PLAN_TIMEFRAMES, type PlanTimeframe } from "@/lib/ai-options";
import { planTasks } from "@/lib/ai.functions";

export const Route = createFileRoute("/_authenticated/task-planner")({
  head: () => ({
    meta: [
      { title: "Task Planner — WorkWise AI" },
      { name: "description", content: "Turn a messy to-do list into a prioritized, realistic plan with WorkWise AI." },
      { property: "og:title", content: "Task Planner — WorkWise AI" },
      { property: "og:description", content: "Turn a messy to-do list into a prioritized, realistic plan with WorkWise AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TaskPlanner,
});

function TaskPlanner() {
  const [tasks, setTasks] = useState("");
  const [timeframe, setTimeframe] = useState<PlanTimeframe>("Today");
  const [hours, setHours] = useState("");
  const plan = useServerFn(planTasks);
  const mutation = useMutation({ mutationFn: () => plan({ data: { tasks, timeframe, hours } }) });
  const empty = tasks.trim().length < 3;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (empty) return;
    mutation.mutate();
  };

  return (
    <div>
      <PageHeader
        icon={CalendarCheck}
        title="Task Planner"
        description="List everything on your plate and get a prioritized plan that fits your time."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-soft">
          <CardContent className="pt-6">
            <form onSubmit={onSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="tasks">Your tasks</Label>
                <Textarea
                  id="tasks"
                  value={tasks}
                  onChange={(e) => setTasks(e.target.value)}
                  placeholder={"One task per line, e.g.\nFinish Q3 report (due Friday)\nReply to client emails\nPrepare slides for Monday"}
                  rows={10}
                  maxLength={8000}
                  required
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="timeframe">Plan for</Label>
                  <Select value={timeframe} onValueChange={(v) => setTimeframe(v as PlanTimeframe)}>
                    <SelectTrigger id="timeframe">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PLAN_TIMEFRAMES.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hours">Time available (optional)</Label>
                  <Input
                    id="hours"
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                    placeholder="e.g. 6 hours, mornings only"
                    maxLength={100}
                  />
                </div>
              </div>
              <Button type="submit" className="w-full sm:w-auto" disabled={mutation.isPending || empty}>
                <Wand2 />
                {mutation.isPending ? "Planning…" : "Create plan"}
              </Button>
            </form>
          </CardContent>
        </Card>
        <ToolResult
          title="Your plan"
          text={mutation.data?.text ?? ""}
          error={mutation.isError ? "Something went wrong. Please try again." : (mutation.data?.error ?? null)}
          pending={mutation.isPending}
          pendingLabel="Building your plan…"
          emptyHint="Your prioritized plan will appear here."
        />
      </div>
    </div>
  );
}
