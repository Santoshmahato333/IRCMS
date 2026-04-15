# IRCMS Prompt Gap Matrix

## Scope
Comparison of the handoff prompt API/frontend expectations against the current workspace implementation.

Legend:
- Implemented: route/page exists with substantial persistence logic
- Partial: route/page exists but logic is simplified or missing key requirements
- Scaffolded: placeholder response or minimal stub
- Missing: not found

## API Mapping (Prompt `/api/v1/*` -> Current `/api/*`)

Note: compatibility rewrite is enabled in `apps/web/next.config.js` (`/api/v1/:path*` -> `/api/:path*`).

| Domain | Prompt Endpoint Group | Current Route(s) | Status | Notes |
|---|---|---|---|---|
| Auth | `/auth/login, refresh, logout, change-password, forgot/reset, me` | `app/api/auth/*` | Partial | Implemented lockout attempt tracking, optional OTP branch, refresh active-session validation, password strength policy, forgot/reset token flow, and auth audit events. Remaining gap is production OTP provider integration and full account-state persistence in DB schema. |
| Companies | `/companies, /companies/:id, /dashboard-summary` | `app/api/companies/route.ts`, `app/api/companies/[id]/route.ts` | Partial | CRUD exists; dedicated dashboard-summary endpoint naming differs/not explicit. |
| Financial Data | `/companies/:id/financial-data*` | `app/api/companies/[id]/financials*` | Partial | Implemented `.xlsx/.csv` import route with SheetJS parsing, row validation, company scoped upsert, and audit summary logging. Full prompt-level field coverage and downstream queue hooks remain pending. |
| Related Parties | `/related-parties*` | `app/api/companies/[id]/related-parties*` | Partial | CRUD family exists including transactions; full arm's-length workflow depth still limited. |
| Checklist | `/checklist*` | `app/api/companies/[id]/checklist*` | Partial | Routes exist; advanced permission matrix and rule-linked transitions need expansion. |
| Risk Flags | `/risk-flags*` incl. acknowledge/resolve/verify | `app/api/companies/[id]/risk-flags*` | Partial | Implemented list filtering, detail fetch, explicit acknowledge/resolve/verify endpoints, guarded transition rules, and audit logging. Remaining gap is richer persistence for resolution/verification metadata fields. |
| Tasks | `/tasks*` | `app/api/companies/[id]/tasks*` | Partial | Task CRUD + comments routes exist; full assignment/escalation semantics in API are partial. |
| Documents | `/documents/upload/download/verify/versions` | `app/api/companies/[id]/documents*` | Partial | Implemented file type/size validation, SHA-256 hashing, file-backed storage, version chaining, detail+versions, verify/reject transitions, and integrity-checked download. ClamAV and object-store integration remain pending. |
| Scores | `/scores/current/history/domain-breakdown/simulate` | `app/api/companies/[id]/score*` | Partial | Current/history/simulate routes exist; full domain-breakdown contract needs confirmation/expansion. |
| Experts | `/experts*` and submit-report | `app/api/companies/[id]/experts*` | Partial | Nominate/appoint/dd tasks/submit-report routes exist; full EXP validations and timeline governance partial. |
| Reports | `/reports/*` and `generate-pdf/:type` | `app/api/companies/[id]/reports/*` | Partial | Implemented persisted report jobs, generation endpoint with audit logging, list/detail endpoints, `generate-pdf/:type` alias, and downloadable artifacts. Remaining gap is true PDF rendering and full report-type-specific templates. |
| Audit Logs | `/admin/audit-logs` | `app/api/audit-log*` | Partial | Read routes exist; prompt path differs and cursor-pagination behavior needs completion. |

## Frontend Mapping

| Area | Prompt Expectation | Current Pages | Status | Notes |
|---|---|---|---|---|
| Auth | Login + auth flows | `app/(auth)/login/page.tsx` | Partial | Login page exists; full OTP/recovery UX flow is partial. |
| Dashboard | Score/flags/tasks/documents/checklist summary | `app/(dashboard)/dashboard/page.tsx` | Partial | Summary exists with scaffolded data rendering. |
| Companies | List/detail/new/edit | `app/(dashboard)/companies/*` | Partial | Main pages exist; deep validation/workflow integration is partial. |
| Financials | List/detail/import | `app/(dashboard)/financials/*` | Partial | Pages exist; import and verification are not fully production-complete. |
| Related Parties | List/detail/transaction create | `app/(dashboard)/related-parties/*` | Partial | Pages exist; full validations and analytics/reporting still limited. |
| Checklist | List/detail | `app/(dashboard)/checklist/*` | Partial | Exists; advanced role-based status controls need expansion. |
| Risk Flags | List/detail | `app/(dashboard)/risk-flags/*` | Partial | Exists; full timeline/verification UX is limited. |
| Tasks | List/detail | `app/(dashboard)/tasks/*` | Partial | Exists; SLA/escalation control panel features are limited. |
| Documents | List/upload | `app/(dashboard)/documents/*` | Partial | Exists; verification/version UI is not fully complete. |
| Experts | List/detail/nominate | `app/(dashboard)/experts/*` | Partial | Exists; complete appointment/deadline process UI is partial. |
| Reports | List/generate | `app/(dashboard)/reports/*` | Partial | Exists; generated outputs are currently scaffolded. |
| Score | Current/history/simulate | `app/(dashboard)/score/*` | Partial | Exists; needs deeper what-if and domain-breakdown parity with prompt contract. |
| Notifications | List + settings | `app/(dashboard)/notifications/page.tsx`, `app/(dashboard)/settings/notifications/page.tsx` | Partial | Exists with baseline behavior. |
| Users/Settings | Admin pages | `app/(dashboard)/users/*`, `app/(dashboard)/settings/page.tsx` | Partial | Exists; enterprise admin coverage can be expanded. |

## Highest-Priority Gaps (Step 2 candidates)

1. Reports enhancement: true PDF rendering and report-type-specific templates.
2. Documents hardening: ClamAV scanning and object storage (MinIO) integration.
3. Financial/risk orchestration: queue hooks for risk evaluation and score recalculation after import/update.
