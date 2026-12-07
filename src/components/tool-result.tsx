import { AlertCircle, Copy } from "lucide-react";
import { toast } from "sonner";

import { MessageResponse } from "@/components/ai-elements/message";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ToolResult({
  title,
  text,
  error,
  pending,
  pendingLabel,
  emptyHint,
}: {
  title: string;
  text: string;
  error: string | null;
  pending: boolean;
  pendingLabel: string;
  emptyHint: string;
}) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Couldn't copy. Please select the text and copy it manually.");
    }
  };

  return (
    <Card className="flex min-h-80 flex-col shadow-soft">
      <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0 border-b py-4">
        <CardTitle className="text-base">{title}</CardTitle>
        <Button variant="outline" size="sm" onClick={copy} disabled={!text || pending}>
          <Copy />
          Copy
        </Button>
      </CardHeader>
      <CardContent className="flex-1 pt-5" aria-live="polite">
        {pending ? (
          <Shimmer className="text-sm">{pendingLabel}</Shimmer>
        ) : error ? (
          <div role="alert" className="flex items-start gap-2 text-sm text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <p>{error}</p>
          </div>
        ) : text ? (
          <MessageResponse className="text-sm leading-relaxed" data-testid="tool-result">
            {text}
          </MessageResponse>
        ) : (
          <p className="text-sm text-muted-foreground">{emptyHint}</p>
        )}
      </CardContent>
    </Card>
  );
}
