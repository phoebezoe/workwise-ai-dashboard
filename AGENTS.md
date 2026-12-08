<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- App shell (sidebar, header, footer note) lives in `src/routes/_authenticated/route.tsx`; every app page is a child of it. Why: the whole app is gated, and `/auth` must render without the shell.
- `/` only redirects to `/dashboard`; never add `_authenticated/index.tsx`. Why: two files claiming `/` break the build.
- All model calls go through `src/lib/ai.server.ts` (`runText`, error mapping) or `src/routes/api/chat.ts` for the streamed chat. Why: one place for the model id and error handling.
- Every AI server function uses `requireSupabaseAuth`; `/api/chat` verifies the bearer with `getRequestUser`. Why: AI usage is billed, so only signed-in users may trigger it.
- Sidebar items come from `src/components/nav-items.ts`. Why: sidebar, header title and dashboard cards stay in sync.
- Chat UI is composed from `src/components/ai-elements/*`; do not hand-build transcript or composer primitives.
- AI results shown as structured UI (cards, timelines) use `runJson` with a JSON schema; the zod result schema and text formatters live in a client-safe `src/lib/<tool>.ts`. Why: the page renders typed fields instead of parsing prose.
