# Master Prompt — Build the Employee Performance & HR Ledger System

You are acting as a principal product engineer, software architect, senior Next.js engineer, UX engineer, QA engineer, and security-minded reviewer.

Your task is to understand, plan, and implement a production-quality Employee Performance & HR Ledger System for a company.

## 1. Mandatory discovery — do not code yet

Before modifying any file:

1. Read `README.md` and every document under `docs/`.
2. Inspect the supplied `Oct.pdf` reference. Extract its structure, terminology, criteria, rating scale, and report sections. Treat it as a reference, not as proof of undocumented business rules.
3. Inspect the existing repository:
   - framework and exact versions;
   - package manager and scripts;
   - app/router and folder conventions;
   - authentication and session handling;
   - API client, backend base URLs, OpenAPI/Swagger definitions;
   - existing UI components, shadcn setup, Tailwind version/configuration;
   - TanStack Query setup and query-key conventions;
   - forms, validation, tables, charts, PDF/export utilities;
   - environment variables and deployment constraints;
   - linting, formatting, type-checking, and test setup.
4. Identify what already exists and what can be reused. Do not replace working infrastructure.
5. Identify missing backend capabilities. Do not fake production persistence with local state or browser storage.
6. Do not assume a database, backend framework, authentication provider, or API route structure unless repository evidence confirms it.

### Deliverable before implementation

Create a concise discovery report containing:
- Existing architecture and conventions.
- Reusable components and services.
- API/authentication findings.
- Gaps and risks.
- Proposed folder structure.
- Proposed implementation phases.
- Open business decisions from `docs/13-open-business-decisions.md`.
- Any conflict between the repository, PDF, and requirements.

Ask for approval of decisions that affect business policy, scoring, permissions, or irreversible architecture. If a detail is non-blocking, state a conservative assumption and isolate it in configuration.

## 2. Product understanding

The system supports monthly employee evaluations.

Evaluation ownership:
- Team Leads enter Technical Experience and Interpersonal & Professional Alignment scores/comments for employees in their assigned teams.
- HR enters HR & Organizational Compliance scores/comments for every employee.
- HR oversees all review cycles, monitors completion, returns incomplete submissions, validates evaluations, and finalizes/publishes reviews according to approved policy.
- Administrators manage users, organizational structure, criteria, review periods, scoring configuration, and system settings.
- Employees may view only their own published review and acknowledge it if the employee portal is enabled.

Use the three sections and 34 criteria in `docs/05-kpi-framework-and-scoring.md` as the starting catalogue. The company must be able to configure criteria, descriptions, active status, section ownership, maximum points, and effective dates without changing source code.

## 3. Technology requirements

Use the existing repository's conventions. Target stack:
- Next.js App Router and TypeScript.
- TanStack React Query for server state.
- Tailwind CSS.
- shadcn/ui.
- React Hook Form + Zod where suitable.
- Existing authentication and API client whenever available.

Do not introduce duplicate state-management libraries or UI frameworks without a documented reason. Avoid unnecessary dependencies.

## 4. Architecture and code quality

- Use feature-oriented modules with clear boundaries.
- Separate UI, domain/business logic, API access, schemas, and shared types.
- Use typed API responses and centralized error handling.
- Use stable query keys and deliberate invalidation after mutations.
- Keep server state in React Query; use local component state only for transient UI state.
- Use server components for suitable read-only composition and client components only where interaction/state is required.
- Avoid giant page components, duplicated forms, duplicated scoring logic, and unsafe `any`.
- Keep business rules out of presentation components.
- Make loading, empty, error, forbidden, and success states explicit.
- Support responsive layouts and accessible keyboard interaction.
- Preserve existing design tokens and project structure. Do not rewrite Tailwind configuration unnecessarily.

## 5. Core features

Implement:
1. Authentication integration and role-aware navigation.
2. Employee directory and employee profile.
3. Department, team, role, and Team Lead assignments.
4. Monthly review-cycle management.
5. Configurable KPI criteria catalogue.
6. Team Lead evaluation workspace for technical and interpersonal sections.
7. HR evaluation workspace for HR criteria.
8. Draft saving, submission, return-for-correction, resubmission, approval, and publication workflow.
9. Team Lead dashboard showing assigned employees and their review progress/KPIs.
10. HR dashboard showing company-wide progress, all employees, all KPI sections, missing reviews, overdue work, and final outcomes.
11. Employee self-service view for published reviews if enabled.
12. Historical review timeline and comparison.
13. Operational interventions and coaching actions.
14. Audit trail and notifications.
15. Printable/downloadable employee ledger report matching the information architecture of the supplied PDF.
16. Search, filters, pagination, and exports where authorized.

## 6. Critical authorization rules

- Enforce authorization in backend/API for every read and write.
- A Team Lead can only read and evaluate employees currently assigned to their team(s), subject to historical assignment rules approved by the company.
- A Team Lead cannot enter or alter HR-owned criteria.
- HR can access company-wide employee evaluations and enter HR criteria.
- Employees cannot view drafts, internal reviewer notes, or other employees' records.
- Admin privileges must be explicit; do not assume every admin should automatically see confidential HR notes.
- Never trust role, employee ID, team ID, reviewer ID, score, or review status supplied by the browser.
- Derive the acting user from the authenticated session on the server.
- Test direct API access and identifier manipulation.

## 7. Scoring integrity

The PDF uses a 1–5 rating scale and shows criterion points and a cumulative score out of 100, but the exact weighting/formula is not established.

Therefore:
- Implement a configurable, versioned scoring engine only after approved weights and rules are supplied.
- Store raw rating, criterion maximum points, calculated points, section weight, and scoring-rule version.
- Define rounding and missing-rating behavior explicitly.
- Do not treat missing criteria as zero unless approved.
- Do not infer a final score from partial submissions.
- Add unit tests for boundary values and score calculations.
- Display a clear "pending/incomplete" state when required inputs are missing.

## 8. UX expectations

The UI should feel like a professional internal enterprise tool:
- Clear dashboard hierarchy.
- Dense but readable data tables.
- Consistent status badges.
- Fast employee search and filtering.
- Clear progress indicators for each evaluation section.
- A review form grouped by section and criterion.
- Each criterion shows its description, 1–5 rating selector, evidence/comment field, and completion state.
- Save draft and submit actions must be distinct.
- Confirm destructive or irreversible actions.
- Do not use color alone to communicate status.
- Use shadcn/ui components consistently and avoid decorative complexity.

## 9. Delivery process

Work in the phases in `docs/12-implementation-roadmap.md`.

For each phase:
1. State scope and files to be changed.
2. Implement only that phase.
3. Run formatting, lint, type-check, unit tests, and relevant integration/e2e tests.
4. Fix regressions before proceeding.
5. Summarize completed work, API assumptions, tests, and remaining issues.
6. Do not claim a feature is complete if it uses mocked data where real persistence is required.

Do not generate fake employee records in production. If seed/demo data is useful, isolate it to a development-only seed script and label it clearly.

## 10. Definition of done

A feature is complete only when:
- Its UI and API behavior are implemented.
- Permissions are enforced server-side.
- Validation is implemented on both client and server where applicable.
- Loading, empty, error, and success states exist.
- Relevant tests pass.
- Type-check and lint pass.
- Audit requirements are met for sensitive changes.
- Documentation is updated.
- No unrelated UI or configuration has been changed.

Start with discovery and the written plan. Do not begin implementation until the discovery report and critical business decisions are reviewed.
