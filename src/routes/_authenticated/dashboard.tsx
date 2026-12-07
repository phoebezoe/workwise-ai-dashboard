import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import { SkyClouds } from "@/components/sky-clouds";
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
      <SkyClouds />
      <section className="relative overflow-hidden rounded-2xl bg-gradient-primary px-6 py-9 text-primary-foreground shadow-elegant sm:px-10 sm:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full bg-primary-foreground/10 blur-2xl"
        />
        <p className="text-sm font-medium text-primary-foreground/80">Welcome to WorkWise AI</p>
        <h1 className="mt-2 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
          Get more done with less busywork.
        </h1>
        <p className="mt-3 max-w-xl text-sm text-primary-foreground/85 sm:text-base">
          Draft emails, turn meeting notes into action items, plan your day and ask your assistant anything
          — all from one place.
        </p>
        <Link
          to="/ai-assistant"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-primary-foreground px-4 text-sm font-semibold text-primary transition-transform hover:-translate-y-0.5"
        >
          Ask the AI Assistant
          <ArrowRight className="size-4" />
        </Link>
      </section>

      <section aria-labelledby="tools-heading">
        <h2 id="tools-heading" className="text-lg font-bold tracking-tight text-foreground">
          Your tools
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {toolItems.map((tool) => (
            <Link
              key={tool.url}
              to={tool.url}
              className="glass group flex gap-4 rounded-xl border p-5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-glow focus-visible:-translate-y-1.5 focus-visible:shadow-glow focus-visible:outline-hidden motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <tool.icon className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-foreground">{tool.title}</h3>
                <p className="mt-1 text-sm text-foreground/75">{tool.description}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary">
                  Open
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="tips-heading" className="glass rounded-xl border p-6">
        <h2 id="tips-heading" className="text-lg font-bold tracking-tight text-foreground">
          Tips for better results
        </h2>
        <ul className="mt-4 space-y-3">
          {tips.map((tip) => (
            <li key={tip} className="flex items-start gap-3 text-sm text-foreground/80">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
              {tip}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
