# AGENTS.md

## Cursor Cloud specific instructions

### Overview

JDE Dashboard (Just Drive Events) is a single Next.js 16 application (not a monorepo) that orchestrates direct mail marketing campaigns for automotive dealership sales events. It uses Google Sheets as its database and integrates with external SaaS APIs (Anthropic Claude, Google Workspace, Clerk, GoHighLevel, Retell AI, Mem0, Slack).

### Dev commands

See `package.json` scripts — standard Next.js commands:
- **Dev server:** `npm run dev` (port 3000)
- **Lint:** `npm run lint` (ESLint 9; pre-existing warnings about TanStack Table and unused vars are expected)
- **Build:** `npm run build`

### Environment

- Copy `.env.example` to `.env.local` for local development.
- The dashboard UI pages (Events, Dealerships, Teams, Reports, Campaigns) render with demo/mock data and do not require API keys.
- API routes (orchestrator, webhooks, cron jobs, voice) require external service credentials (Anthropic, Google OAuth, Clerk, etc.) — see `.env.example` for the full list.
- There is no Clerk middleware configured, so the UI does not gate on auth.

### Gotchas

- `npm run lint` exits with code 1 due to 2 pre-existing errors in `src/app/settings/page.tsx` (React Compiler warnings about `setState` in effects). These are not environment issues.
- The build emits Recharts dimension warnings during static page generation — these are harmless.
- No traditional database; Google Sheets is the data store. No migrations needed.
- No Docker, no devcontainer — the app runs directly with Node.js.
