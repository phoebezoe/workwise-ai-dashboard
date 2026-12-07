import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { NotebookPen, Wand2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { PageHeader } from "@/components/page-header";
import { ToolResult } from "@/components/tool-result";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { summarizeMeeting } from "@/lib/ai.functions";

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

function MeetingSummarizer() {
  const [notes, setNotes] = useState("");
  const summarize = useServerFn(summarizeMeeting);
  const mutation = useMutation({ mutationFn: () => summarize({ data: { notes } }) });
  const tooShort = notes.trim().length < MIN_LENGTH;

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
        description="Paste your notes or transcript and get the summary, decisions and action items."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-soft">
          <CardContent className="pt-6">
            <form onSubmit={onSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="notes">Meeting notes or transcript</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Paste your meeting notes here…"
                  rows={14}
                  maxLength={30000}
                  required
                />
                <p className="text-xs text-muted-foreground">{notes.length.toLocaleString()} / 30,000 characters</p>
              </div>
              <Button type="submit" className="w-full sm:w-auto" disabled={mutation.isPending || tooShort}>
                <Wand2 />
                {mutation.isPending ? "Summarizing…" : "Summarize meeting"}
              </Button>
            </form>
          </CardContent>
        </Card>
        <ToolResult
          title="Summary"
          text={mutation.data?.text ?? ""}
          error={mutation.isError ? "Something went wrong. Please try again." : (mutation.data?.error ?? null)}
          pending={mutation.isPending}
          pendingLabel="Reading your notes…"
          emptyHint="Your summary, decisions and action items will appear here."
        />
      </div>
    </div>
  );
}
