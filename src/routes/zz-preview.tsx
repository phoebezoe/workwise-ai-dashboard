import { createFileRoute } from "@tanstack/react-router";
import { Mail, CheckCircle2 } from "lucide-react";
import { CloudPanel } from "@/components/cloud-panel";
import { PageHeader } from "@/components/page-header";
import { PixelCity } from "@/components/pixel-city";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/zz-preview")({ component: P });
function P() {
  return (
    <div className="flex min-h-svh">
      <PixelCity />
      <aside className="relative z-10 hidden w-64 border-r border-sidebar-border bg-sidebar p-3 backdrop-blur-md sm:block">
        <p className="font-heading text-lg font-bold">WorkWise AI</p>
        <div className="mt-4 rounded-md bg-sidebar-primary p-2 text-sm font-medium text-sidebar-primary-foreground">Dashboard</div>
        <div className="flex items-center gap-2 p-2 text-sm font-medium"><Mail className="size-4 text-icon" />Email Generator</div>
      </aside>
      <div className="relative z-10 min-w-0 flex-1 space-y-8 p-4 sm:p-8">
        <CloudPanel className="mx-auto max-w-4xl px-[13%] pb-14 pt-24 text-center sm:pb-16 sm:pt-28">
          <p className="text-sm font-semibold text-muted-foreground">Welcome to WorkWise AI</p>
          <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">Get more done with less busywork.</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">Draft emails, turn meeting notes into action items, plan your day and ask your assistant anything — all from one place.</p>
          <a className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground">Ask the AI Assistant</a>
        </CloudPanel>
        <PageHeader icon={Mail} title="Email Generator" description="Draft a clear, professional email in seconds." />
        <div className="grid gap-4 sm:grid-cols-2">
          <Card><CardHeader><CardTitle>Summary</CardTitle></CardHeader><CardContent><p className="text-sm">Body text sample that should be easy to read on the glass.</p><p className="mt-1 text-xs text-muted-foreground">Secondary description text.</p><Textarea className="mt-3" placeholder="Paste notes" /><Button className="mt-3">Summarize</Button> <Button variant="outline" className="mt-3">Copy</Button></CardContent></Card>
          <div className="glass flex gap-4 rounded-xl border p-5"><CheckCircle2 className="size-5 text-icon" /><div><h3 className="text-lg font-semibold">Task Planner</h3><p className="text-sm text-muted-foreground">Turn a list of tasks into a schedule.</p></div></div>
        </div>
        <div className="h-[500px]" />
      </div>
    </div>
  );
}
