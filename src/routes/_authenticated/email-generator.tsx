import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Mail, Wand2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { PageHeader } from "@/components/page-header";
import { ToolResult } from "@/components/tool-result";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { EMAIL_LENGTHS, EMAIL_TONES, type EmailLength, type EmailTone } from "@/lib/ai-options";
import { generateEmail } from "@/lib/ai.functions";

export const Route = createFileRoute("/_authenticated/email-generator")({
  head: () => ({
    meta: [
      { title: "Email Generator — WorkWise AI" },
      { name: "description", content: "Turn a few key points into a polished, ready-to-send email with WorkWise AI." },
      { property: "og:title", content: "Email Generator — WorkWise AI" },
      { property: "og:description", content: "Turn a few key points into a polished, ready-to-send email with WorkWise AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EmailGenerator,
});

function EmailGenerator() {
  const [recipient, setRecipient] = useState("");
  const [points, setPoints] = useState("");
  const [tone, setTone] = useState<EmailTone>("Professional");
  const [length, setLength] = useState<EmailLength>("Medium");

  const generate = useServerFn(generateEmail);
  const mutation = useMutation({
    mutationFn: () => generate({ data: { recipient, points, tone, length } }),
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (points.trim().length < 3) return;
    mutation.mutate();
  };

  return (
    <div>
      <PageHeader
        icon={Mail}
        title="Email Generator"
        description="Describe what you want to say and get a polished email in seconds."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-soft">
          <CardContent className="pt-6">
            <form onSubmit={onSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="recipient">Who is it for? (optional)</Label>
                <Input
                  id="recipient"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="e.g. Sarah, our client at Northwind"
                  maxLength={200}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="points">What should the email say?</Label>
                <Textarea
                  id="points"
                  value={points}
                  onChange={(e) => setPoints(e.target.value)}
                  placeholder="e.g. Follow up on last week's proposal, offer a call on Thursday, attach the updated pricing"
                  rows={7}
                  maxLength={4000}
                  required
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="tone">Tone</Label>
                  <Select value={tone} onValueChange={(v) => setTone(v as EmailTone)}>
                    <SelectTrigger id="tone">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EMAIL_TONES.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="length">Length</Label>
                  <Select value={length} onValueChange={(v) => setLength(v as EmailLength)}>
                    <SelectTrigger id="length">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EMAIL_LENGTHS.map((l) => (
                        <SelectItem key={l} value={l}>
                          {l}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button type="submit" className="w-full sm:w-auto" disabled={mutation.isPending || points.trim().length < 3}>
                <Wand2 />
                {mutation.isPending ? "Writing…" : "Generate email"}
              </Button>
            </form>
          </CardContent>
        </Card>
        <ToolResult
          title="Your email"
          text={mutation.data?.text ?? ""}
          error={mutation.isError ? "Something went wrong. Please try again." : (mutation.data?.error ?? null)}
          pending={mutation.isPending}
          pendingLabel="Writing your email…"
          emptyHint="Your email will appear here."
        />
      </div>
    </div>
  );
}
