import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { AlertCircle, CheckCircle2, Copy, FileText, ListChecks, Loader2, NotebookPen, Wand2 } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { summarizeMeeting } from "@/lib/ai.functions";
import {
  actionItemsText,
  decisionsText,
  formatActionItem,
  fullText,
  statedDeadlines,
  summaryText,
  type MeetingResult,
} from "@/lib/meeting";

export const Route = createFileRoute("/_authenticated/meeting-summarizer")({
  head: () => ({
    meta: [
      { title: "Meeting Summarizer — WorkWise AI" },
      { name: "description", content: "Paste meeting notes or a transcript and get a summary, key decisions and action items." },
      { property: "og:title", content: "Meeting Summarizer — WorkWise AI" },
      { property: "og:description", content: "Paste meeting notes or a transcript and get a summary, key decisions and action items." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MeetingSummarizer,
});

const MIN_LENGTH = 20;
const DISCLAIMER = "AI-generated content may contain errors. Please review before use.";

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  } catch {
    toast.error("Couldn't copy. Please select the text and copy it manually.");
  }
}

function ResultCard({
  icon,
  title,
  copy,
  children,
}: {
  icon: ReactNode;
  title: string;
  copy: string;
  children: ReactNode;
}) {
  return (
    <Card className="shadow-soft">
      <CardHeader className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 space-y-0 border-b py-4">
        <CardTitle className="flex min-w-0 items-center gap-2 text-base">
          <span className="shrink-0 text-primary [&_svg]:size-4">{icon}</span>
          <span className="truncate">{title}</span>
        </CardTitle>
        <Button variant="outline" size="sm" onClick={() => copyText(copy)} aria-label={`Copy ${title}`}>
          <Copy />
          Copy
        </Button>
      </CardHeader>
      <CardContent className="pt-5 text-sm leading-relaxed text-foreground">{children}</CardContent>
    </Card>
  );
}

function BulletList({ items, empty }: { items: string[]; empty: string }) {
  if (!items.length) return <p className="text-muted-foreground">{empty}</p>;
  return (
    <ul className="list-disc space-y-1.5 pl-5">
      {items.map((item, i) => (
        <li key={i} className="break-words">
          {item}
        </li>
      ))}
    </ul>
  );
}

function Results({ result }: { result: MeetingResult }) {
  const deadlines = statedDeadlines(result.action_items);
  return (
    <div className="space-y-4" data-testid="meeting-results">
      <ResultCard icon={<FileText />} title="Summary" copy={summaryText(result)}>
        <p className="break-words">{summaryText(result) || "No summary available."}</p>
      </ResultCard>
      <ResultCard icon={<ListChecks />} title="Action Items" copy={actionItemsText(result)}>
        <p className="mb-2 text-xs text-muted-foreground">Task - Owner - Deadline</p>
        <BulletList items={result.action_items.map(formatActionItem)} empty="No action items in these notes." />
      </ResultCard>
      <ResultCard icon={<CheckCircle2 />} title="Decisions and Deadlines" copy={decisionsText(result)}>
        <h3 className="mb-2 font-semibold">Decisions</h3>
        <BulletList items={result.decisions} empty="No decisions in these notes." />
        <h3 className="mb-2 mt-4 font-semibold">Deadlines</h3>
        <BulletList
          items={deadlines.map((d) => `${d.deadline.trim()}: ${d.task.trim()}`)}
          empty="No deadlines stated in these notes."
        />
      </ResultCard>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <p className="text-xs text-muted-foreground">{DISCLAIMER}</p>
        <Button variant="secondary" size="sm" onClick={() => copyText(fullText(result))}>
          <Copy />
          Copy all
        </Button>
      </div>
    </div>
  );
}

function MeetingSummarizer() {
  const [notes, setNotes] = useState("");
  const summarize = useServerFn(summarizeMeeting);
  const mutation = useMutation({ mutationFn: () => summarize({ data: { notes } }) });
  const tooShort = notes.trim().length < MIN_LENGTH;
  const error = mutation.isError ? "Something went wrong. Please try again." : (mutation.data?.error ?? null);
  const result = mutation.data?.result ?? null;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (tooShort) return;
    mutation.mutate();
  };

  return (
    <div>
      <PageHeader
        icon={NotebookPen}
        title="Meeting Summarizer"
        description="Paste your notes and get a summary, action items and decisions."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-soft lg:self-start">
          <CardContent className="pt-6">
            <form onSubmit={onSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="notes">Meeting notes</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Paste your meeting notes here…"
                  rows={16}
                  maxLength={30000}
                  required
                  className="min-h-72"
                />
                <p className="text-xs text-muted-foreground">{notes.length.toLocaleString()} / 30,000 characters</p>
              </div>
              <Button type="submit" className="w-full sm:w-auto" disabled={mutation.isPending || tooShort}>
                {mutation.isPending ? <Loader2 className="animate-spin" /> : <Wand2 />}
                {mutation.isPending ? "Summarizing…" : "Summarize"}
              </Button>
            </form>
          </CardContent>
        </Card>
        <div aria-live="polite">
          {mutation.isPending ? (
            <Card className="shadow-soft">
              <CardContent className="flex min-h-40 items-center justify-center gap-3 pt-6 text-sm text-muted-foreground">
                <Loader2 className="size-5 animate-spin text-primary" />
                Reading your notes…
              </CardContent>
            </Card>
          ) : error ? (
            <Card className="shadow-soft">
              <CardContent role="alert" className="flex items-start gap-2 pt-6 text-sm text-destructive">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <p>{error}</p>
              </CardContent>
            </Card>
          ) : result ? (
            <Results result={result} />
          ) : (
            <Card className="shadow-soft">
              <CardContent className="space-y-2 pt-6 text-sm text-muted-foreground">
                <p>Your Summary, Action Items, and Decisions and Deadlines will appear here as three cards.</p>
                <p className="text-xs">{DISCLAIMER}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
