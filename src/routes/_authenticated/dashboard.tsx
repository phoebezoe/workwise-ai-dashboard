import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import { CloudPanel } from "@/components/cloud-panel";
import { toolItems } from "@/components/nav-items";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — WorkWise AI" },
      { name: "description", content: "Your WorkWise AI dashboard: emails, meeting summaries, task plans and an AI assistant in one place." },
      { property: "og:title", content: "Dashboard — WorkWise AI" },
      { property: "og:description", content: "Emails, meeting summaries, task plans and an AI assistant in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

const tips = [
  "Give context: who it's for, the goal, and any deadlines.",
  "Paste the real notes or list — more detail gives better results.",
  "Always read the result and adjust names, dates and figures before sharing.",
];

function Dashboard() {
  return (
    <div className="relative z-0 space-y-8">
      <CloudPanel className="mx-auto max-w-4xl px-[13%] pb-14 pt-24 text-center sm:pb-16 sm:pt-28">
        <p className="text-sm font-semibold text-muted-foreground">Welcome to WorkWise AI</p>
        <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">Get more done with less busywork.</h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
          Draft emails, turn meeting notes into action items, plan your day and ask your assistant anything
          — all from one place.
        </p>
        <Link
          to="/ai-assistant"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
        >
          Ask the AI Assistant
          <ArrowRight className="size-4" />
        </Link>
      </CloudPanel>

      <section aria-labelledby="tools-heading">
        <h2 id="tools-heading" className="text-xl font-bold text-foreground">
          Your tools
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {toolItems.map((tool) => (
            <Link
              key={tool.url}
              to={tool.url}
              className="glass group flex gap-4 rounded-xl border p-5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-glow focus-visible:-translate-y-1.5 focus-visible:shadow-glow focus-visible:outline-hidden motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-glass-border bg-card/70 text-icon transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <tool.icon className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-semibold text-foreground">{tool.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{tool.description}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-foreground">
                  Open
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="tips-heading" className="glass rounded-xl border p-6">
        <h2 id="tips-heading" className="text-xl font-bold text-foreground">
          Tips for better results
        </h2>
        <ul className="mt-4 space-y-3">
          {tips.map((tip) => (
            <li key={tip} className="flex items-start gap-3 text-sm text-foreground">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-icon" />
              {tip}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
