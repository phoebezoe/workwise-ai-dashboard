import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { AlertCircle, CalendarCheck, Coffee, Copy, Loader2, Plus, Trash2, Wand2 } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { planTasks } from "@/lib/ai.functions";
import {
  DEFAULT_HOURS,
  PLAN_MODES,
  PRIORITIES,
  planText,
  type PlanItem,
  type PlanMode,
  type PlanResult,
  type PlannerTask,
  type Priority,
} from "@/lib/planner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/task-planner")({
  head: () => ({
    meta: [
      { title: "Task Planner — WorkWise AI" },
      { name: "description", content: "Add your tasks and get a realistic daily or weekly schedule with WorkWise AI." },
      { property: "og:title", content: "Task Planner — WorkWise AI" },
      { property: "og:description", content: "Add your tasks and get a realistic daily or weekly schedule with WorkWise AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TaskPlanner,
});

const DISCLAIMER = "AI-generated content may contain errors. Please review before use.";

const PRIORITY_STYLES: Record<Priority, string> = {
  High: "border-priority-high/30 bg-priority-high/10 text-priority-high",
  Medium: "border-priority-medium/30 bg-priority-medium/10 text-priority-medium",
  Low: "border-priority-low/30 bg-priority-low/10 text-priority-low",
};
const PRIORITY_DOTS: Record<Priority, string> = {
  High: "bg-priority-high",
  Medium: "bg-priority-medium",
  Low: "bg-priority-low",
};

function PriorityTag({ priority }: { priority: Priority }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-xs font-semibold",
        PRIORITY_STYLES[priority],
      )}
    >
      {priority}
    </span>
  );
}

type ListedTask = PlannerTask & { id: number };

function TimelineItem({ item }: { item: PlanItem }) {
  const isBreak = item.kind === "break" || item.priority === "None";
  return (
    <li className="relative grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 pb-4 pl-6 last:pb-0">
      <span
        aria-hidden
        className={cn(
          "absolute left-0 top-1.5 size-3 -translate-x-1/2 rounded-full ring-4 ring-card",
          item.priority === "None" ? "bg-muted-foreground/40" : PRIORITY_DOTS[item.priority],
        )}
      />
      <div className="min-w-0">
        <p className="text-xs font-medium tabular-nums text-muted-foreground">
          {item.start} – {item.end}
        </p>
        <p className={cn("break-words text-sm", isBreak ? "text-muted-foreground" : "font-medium text-foreground")}>
          {isBreak && <Coffee className="mr-1.5 inline size-3.5 align-[-2px]" />}
          {item.title}
        </p>
      </div>
      {item.priority !== "None" && item.kind === "task" && <PriorityTag priority={item.priority} />}
    </li>
  );
}

function PlanTimeline({ result }: { result: PlanResult }) {
  const note = result.note.trim();
  return (
    <div className="space-y-5" data-testid="plan-result">
      {(!result.fits || note) && (
        <div
          role="note"
          className={cn(
            "flex items-start gap-2 rounded-lg border p-3 text-sm",
            result.fits
              ? "border-border bg-accent/50 text-accent-foreground"
              : "border-priority-medium/30 bg-priority-medium/10 text-foreground",
          )}
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <p className="min-w-0 break-words">
            {!result.fits && <strong>Not everything fits. </strong>}
            {note}
          </p>
        </div>
      )}
      {result.days.map((day, i) => (
        <section key={i}>
          <h3 className="mb-3 text-sm font-semibold text-foreground">{day.day}</h3>
          {day.items.length ? (
            <ol className="ml-1.5 border-l border-border">
              {day.items.map((item, j) => (
                <TimelineItem key={j} item={item} />
              ))}
            </ol>
          ) : (
            <p className="text-sm text-muted-foreground">Nothing scheduled.</p>
          )}
        </section>
      ))}
    </div>
  );
}

function TaskPlanner() {
  const nextId = useRef(1);
  const [tasks, setTasks] = useState<ListedTask[]>([]);
  const [name, setName] = useState("");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [minutes, setMinutes] = useState("30");
  const [mode, setMode] = useState<PlanMode>("Daily plan");
  const [start, setStart] = useState<string>(DEFAULT_HOURS.start);
  const [end, setEnd] = useState<string>(DEFAULT_HOURS.end);

  const plan = useServerFn(planTasks);
  const mutation = useMutation({
    mutationFn: () =>
      plan({
        data: { tasks: tasks.map(({ name, priority, minutes }) => ({ name, priority, minutes })), mode, start, end },
      }),
  });

  const minutesNumber = Number(minutes);
  const canAdd = name.trim().length > 0 && Number.isInteger(minutesNumber) && minutesNumber >= 1 && minutesNumber <= 1440;
  const hoursValid = Boolean(start && end && end > start);
  const totalMinutes = tasks.reduce((sum, t) => sum + t.minutes, 0);
  const error = mutation.isError ? "Something went wrong. Please try again." : (mutation.data?.error ?? null);
  const result = mutation.data?.result ?? null;

  const addTask = (event: FormEvent) => {
    event.preventDefault();
    if (!canAdd) return;
    const id = nextId.current++;
    setTasks((prev) => [...prev, { id, name: name.trim(), priority, minutes: minutesNumber }]);
    setName("");
  };

  const copy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(planText(result));
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Couldn't copy. Please select the text and copy it manually.");
    }
  };

  return (
    <div>
      <PageHeader
        icon={CalendarCheck}
        title="Task Planner"
        description="Add your tasks and get a realistic schedule that fits your working hours."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-soft lg:self-start">
          <CardContent className="space-y-6 pt-6">
            <form onSubmit={addTask} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="task-name">Task name</Label>
                <Input
                  id="task-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Finish Q3 report"
                  maxLength={200}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="task-priority">Priority</Label>
                  <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
                    <SelectTrigger id="task-priority">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORITIES.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="task-minutes">Duration (minutes)</Label>
                  <Input
                    id="task-minutes"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={1440}
                    step={1}
                    value={minutes}
                    onChange={(e) => setMinutes(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit" variant="outline" className="w-full sm:w-auto" disabled={!canAdd}>
                <Plus />
                Add task
              </Button>
            </form>

            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-sm font-semibold text-foreground">Your tasks ({tasks.length})</h2>
                {tasks.length > 0 && <p className="text-xs text-muted-foreground">{totalMinutes} min in total</p>}
              </div>
              {tasks.length === 0 ? (
                <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                  No tasks yet. Add your first task above.
                </p>
              ) : (
                <ul className="space-y-2" aria-label="Your tasks">
                  {tasks.map((task) => (
                    <li
                      key={task.id}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg border bg-card/60 p-3"
                    >
                      <div className="min-w-0">
                        <p className="break-words text-sm font-medium text-foreground">{task.name}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <PriorityTag priority={task.priority} />
                          <span className="text-xs text-muted-foreground">{task.minutes} min</span>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${task.name}`}
                        onClick={() => setTasks((prev) => prev.filter((t) => t.id !== task.id))}
                      >
                        <Trash2 />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-4 border-t pt-5">
              <div className="space-y-2">
                <Label id="plan-mode-label">Plan type</Label>
                <ToggleGroup
                  type="single"
                  variant="outline"
                  value={mode}
                  onValueChange={(v) => {
                    if (v) setMode(v as PlanMode);
                  }}
                  aria-labelledby="plan-mode-label"
                  className="w-full justify-start sm:w-auto"
                >
                  {PLAN_MODES.map((m) => (
                    <ToggleGroupItem key={m} value={m} className="flex-1 px-4 sm:flex-none">
                      {m}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </div>
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium">Working hours</legend>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label htmlFor="hours-start" className="text-xs text-muted-foreground">
                      From
                    </Label>
                    <Input id="hours-start" type="time" value={start} onChange={(e) => setStart(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="hours-end" className="text-xs text-muted-foreground">
                      To
                    </Label>
                    <Input id="hours-end" type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
                  </div>
                </div>
                {!hoursValid && (
                  <p className="text-xs text-destructive">Working hours must end after they start.</p>
                )}
              </fieldset>
              <Button
                type="button"
                className="w-full sm:w-auto"
                disabled={mutation.isPending || tasks.length === 0 || !hoursValid}
                onClick={() => mutation.mutate()}
              >
                {mutation.isPending ? <Loader2 className="animate-spin" /> : <Wand2 />}
                {mutation.isPending ? "Generating…" : "Generate plan"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="flex min-h-80 flex-col shadow-soft lg:self-start">
          <CardHeader className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 space-y-0 border-b py-4">
            <CardTitle className="truncate text-base">Your plan</CardTitle>
            <Button variant="outline" size="sm" onClick={copy} disabled={!result || mutation.isPending}>
              <Copy />
              Copy
            </Button>
          </CardHeader>
          <CardContent className="flex-1 pt-5" aria-live="polite">
            {mutation.isPending ? (
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Loader2 className="size-5 animate-spin text-primary" />
                Building your plan…
              </div>
            ) : error ? (
              <div role="alert" className="flex items-start gap-2 text-sm text-destructive">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <p>{error}</p>
              </div>
            ) : result ? (
              <PlanTimeline result={result} />
            ) : (
              <p className="text-sm text-muted-foreground">Your timeline will appear here.</p>
            )}
            <p className="mt-6 border-t pt-4 text-xs text-muted-foreground">{DISCLAIMER}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
