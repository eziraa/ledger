# Employee Performance & HR Ledger System — AI Implementation Blueprint

This package contains the product, functional, technical, security, UX, data, testing, and implementation instructions for building a company employee ledger and monthly performance evaluation platform.

## Product goal

Build a secure, role-based web application where:
- Team Leads evaluate the technical and interpersonal performance of employees assigned to their teams.
- HR evaluates HR and organizational compliance criteria for every employee and oversees all evaluations.
- Authorized administrators manage users, teams, criteria, review cycles, scoring configuration, and system settings.
- Employees can view their own published evaluation and acknowledge receipt, if the company enables the employee portal.

## Reference document

`Oct.pdf` was supplied as a visual and structural reference. Its report contains:
- Employee identity, role/seniority, division, and monthly review period.
- Technical Experience Evaluation (15 criteria).
- Interpersonal & Professional Alignment (14 criteria).
- HR & Organizational Compliance (5 criteria).
- A 1–5 rating scale.
- Criterion-level points and qualitative commentary.
- Cumulative rating, operational interventions, coaching directives, HR validation, and employee acknowledgement.

The example's precise weighting and calculation rules are not sufficiently defined. Do not hard-code its displayed 85.4/100 calculation. Implement configurable, versioned scoring rules and make the approved formula an explicit business decision.

## How to use this package with an AI coding agent

1. Give the AI this entire folder/ZIP and the supplied `Oct.pdf`.
2. Ask it to read `AI_MASTER_PROMPT.md` and every file under `docs/` before changing code.
3. Ask it to inspect the existing repository, package manager, conventions, authentication, backend/API, and deployment setup.
4. Require a written discovery report and proposed implementation plan before coding.
5. Approve the plan and unresolved business decisions.
6. Implement phase by phase. Require tests and a concise completion report at each phase.

## Technology direction

- Next.js App Router + TypeScript.
- TanStack React Query for server state, caching, mutations, and invalidation.
- Tailwind CSS and shadcn/ui for the design system.
- React Hook Form + Zod are recommended for complex forms.
- Use the repository's existing backend and authentication if available. This package does not assume a backend language or database.
- Prefer a modular monolith/API architecture unless repository constraints justify otherwise.

## Document index

| File | Purpose |
|---|---|
| `AI_MASTER_PROMPT.md` | Main instruction to the coding agent |
| `docs/01-product-vision-and-scope.md` | Product goals, personas, scope, principles |
| `docs/02-functional-requirements.md` | Detailed functional requirements |
| `docs/03-roles-permissions-and-access-control.md` | RBAC and data-scope rules |
| `docs/04-workflows-and-business-rules.md` | Monthly cycle and evaluation workflows |
| `docs/05-kpi-framework-and-scoring.md` | Criteria, ratings, weighting, calculation decisions |
| `docs/06-information-architecture-and-ui.md` | Screens, navigation, UX requirements |
| `docs/07-technical-architecture.md` | Frontend architecture and engineering standards |
| `docs/08-data-model-and-api-contracts.md` | Suggested entities and API contract |
| `docs/09-security-privacy-and-audit.md` | Security, privacy, audit, retention |
| `docs/10-reporting-and-document-generation.md` | Ledger reports and exports |
| `docs/11-testing-and-acceptance-criteria.md` | Test strategy and acceptance criteria |
| `docs/12-implementation-roadmap.md` | Phased delivery plan |
| `docs/13-open-business-decisions.md` | Questions requiring company approval |

## Important implementation guardrails

- Do not treat hidden UI elements as security. Enforce permissions and ownership on the server/API.
- Never allow a Team Lead to access another team's employee records by changing a URL or request identifier.
- HR visibility is company-wide, but access must still be authenticated, authorized, logged, and limited to legitimate HR responsibilities.
- Keep draft, submitted, returned, approved, published, and acknowledged states distinct.
- Preserve evaluation history. Do not overwrite finalized reviews.
- Store the criteria and scoring-rule version used by each review so historical results remain reproducible.
- Do not invent attendance data, employee information, KPI evidence, or scores.
- Do not silently calculate an official overall score until the company approves the formula.
- Do not build a backend from assumptions if an existing API is available. Inspect its OpenAPI/Swagger contract first.

## Implementation status

No backend/auth/database existed in this repository at the start of the build, so the discovery
phase proposed — and the user approved — a concrete stack rather than reusing existing
infrastructure: **Next.js App Router + TypeScript, PostgreSQL via Prisma, Auth.js (Credentials
provider, JWT sessions), TanStack Query, Tailwind + shadcn/ui.** Four business/architecture
decisions were explicitly approved during discovery (see git history for the full discovery
report): this stack; the reverse-engineered scoring formula adopted as a **provisional** default
(`ScoringConfig.isProvisional = true` until HR signs off); the employee self-service portal enabled
for v1; and System Admins granted full HR-content visibility.

All 7 phases from `docs/12-implementation-roadmap.md` are complete:

1. **Foundation and access** — role-aware navigation; Auth.js Credentials authentication with
   server-side permission resolution re-read from the database on every request (never trusted from
   the session token alone).
2. **Organization and employee directory** — effective-dated Team Lead assignments with server-side
   self-review prevention.
3. **Review cycle and criteria configuration** — versioned, immutable criteria sets and scoring
   configs; opening a cycle generates evaluations only for eligible employees and records exactly who
   was skipped and why.
4. **Team Lead evaluation workspace** — the rating/comment form, save-draft vs. submit, locked
   sections, return-for-correction.
5. **HR evaluation and oversight** — company-wide dashboard, validate/approve/publish, coaching
   actions, operational interventions.
6. **Ledger report, self-service, acknowledgement, revisions** — print-friendly report matching the
   supplied `Oct.pdf`'s structure (and its 85.4/100 reproduced exactly by the scoring engine's unit
   tests); employee self-service; a conservative, HR_ADMIN-only post-publication revision workflow.
7. **Audit log UI, in-app notifications, hardening** — searchable audit log; in-app notifications
   (bell icon) for cycle-opened/section-submitted/section-returned/evaluation-published, with no
   external email provider dependency since that channel decision is still open (docs/13 Q32).

## Getting started (development)

Prerequisites: Node.js 20+, a PostgreSQL database (Neon or local).

```bash
cp .env.example .env        # fill in DATABASE_URL / AUTH_SECRET for your machine
npm install
npm run prisma:migrate      # creates the schema in your database
npm run db:seed             # DEV ONLY — synthetic demo accounts, see prisma/seed.ts
npm run dev
```

Seeded dev accounts (password `DevPassword123!` for all, see `prisma/seed.ts`):

| Email | Role |
|---|---|
| `admin@ellatech.co.uk` | System Admin |
| `hr@ellatech.co.uk` | HR Admin |
| `front-lead@ellatech.co.uk` | Team Lead — Frontend Team |
| `backend-lead@ellatech.co.uk` | Team Lead — Backend Team |
| `ui-lead@ellatech.co.uk` | Team Lead — UI/Design Team |
| `riley.chen@ellatech.co.uk` | Employee — Frontend Developer |
| `jordan.smith@ellatech.co.uk` | Employee — Backend Developer |
| `casey.nguyen@ellatech.co.uk` | Employee — UI/UX Designer |

Quality gates: `npm run typecheck`, `npm run lint`, `npm test`, `npm run format:check`, `npm run build`.

## Deployment notes

### Deploying to Vercel

1. In the Vercel project's **Settings → Environment Variables**, set:
   - `DATABASE_URL` — your Postgres connection string. For Neon, use the **pooled** ("-pooler")
     connection string here (serverless functions open many short-lived connections; pooling keeps
     that under Postgres's connection limit).
   - `AUTH_SECRET` — generate with `npx auth secret` (or `openssl rand -base64 32`), a value distinct
     from any local dev secret.
   - `NEXTAUTH_URL` — the deployment's actual URL (e.g. `https://your-app.vercel.app`).
2. Before the first deploy serves real traffic, apply the schema from your own machine (not from
   Vercel's build — see the migrations note below):
   ```bash
   DATABASE_URL="<same value as the Vercel env var>" npx prisma migrate deploy
   ```
3. Push/deploy. The `postinstall` script (`prisma generate`) runs automatically on `npm install`, so
   Vercel's build has the generated client before `next build` runs — **this step is required**;
   without it the build fails with `Module not found: Can't resolve '@/generated/prisma/client'`,
   because that directory is (correctly) gitignored as generated code and nothing else regenerates it
   on a fresh checkout.

### General

- **Env vars**: `DATABASE_URL`, `AUTH_SECRET` (`npx auth secret`), `NEXTAUTH_URL` (the deployed origin).
  Never commit `.env`.
- **Migrations**: run `npx prisma migrate deploy` against the production database before starting the
  app. If the database is Neon (or anything else fronted by a transaction-mode connection pooler),
  `prisma migrate dev`'s shadow-database step can hang indefinitely through the pooled connection —
  this bit us during development. `prisma db push` (no shadow DB needed) or pointing migrations at
  Neon's **unpooled** connection string avoids it; `migrate deploy` itself does not need a shadow
  database and is unaffected.
- **Seeding**: `prisma/seed.ts` refuses to run when `NODE_ENV=production` — it is for development
  only and must never be run against a real company database.
- **Known dependency advisory**: `npm audit` flags a high-severity ReDoS in `effect` via
  `@prisma/config`, a build-time-only Prisma CLI dependency not reachable by runtime/user input; left
  unpatched deliberately rather than downgrading Prisma (see Phase 1 notes in git history).
- **Scoring formula and section-weight bands remain provisional** (`ScoringConfig.isProvisional`):
  do not represent the computed score as final/official in any company communication until HR and
  leadership sign off on docs/13's open questions (Q1-7).
- **Notification channel**: in-app only. Email/Slack/etc. require an explicit company decision
  (docs/13 Q32) before adding a provider.
