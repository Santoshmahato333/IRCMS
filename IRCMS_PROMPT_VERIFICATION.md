# IRCMS Prompt Verification

## Current status

Frontend availability: Available
Backend availability: Available

This workspace already contains the major frontend and backend structure from the handoff prompt:

- Next.js App Router application in `apps/web`
- Auth and dashboard pages across users, companies, financials, checklist, risk flags, tasks, documents, experts, reports, score, notifications, and settings
- Backend API routes under `apps/web/app/api/**`
- Database package and Prisma schema under `packages/db`
- Score engine and risk engine packages under `packages/score-engine` and `packages/risk-engine`
- Cron job scaffolds under `jobs/`

## Update applied for prompt alignment

The prompt expects versioned API endpoints like `/api/v1/...`, while existing handlers were mounted at `/api/...`.

To align without duplicating all route handlers, a rewrite was added in `apps/web/next.config.js`:

- `/api/v1/:path*` -> `/api/:path*`

This means prompt-style calls such as `/api/v1/auth/login` now resolve to the existing backend implementation.

## Remaining gaps versus full handoff scope

- Schema and business logic are still partially scaffolded and do not yet include every field, rule, and workflow shown in the full SQL and service spec
- Some advanced production behaviors (full SEBON rule coverage, complete automation, complete report generation pipeline, and full verification workflow depth) remain implementation work

## Assessment

The project is not empty; both frontend and backend are already present and working as a unified Next.js app. This update closes the main API versioning mismatch from the prompt and keeps the implementation path forward incremental.