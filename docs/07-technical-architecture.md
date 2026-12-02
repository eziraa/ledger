# 07 — Technical Architecture

## 1. Stack

Required direction:
- Next.js App Router.
- TypeScript strict mode.
- TanStack React Query.
- Tailwind CSS.
- shadcn/ui.

Recommended where compatible with the repository:
- React Hook Form.
- Zod.
- date-fns.
- Existing table/chart/PDF libraries if already installed.

Do not introduce a backend technology assumption. Inspect the current API and reuse it. If no backend exists, propose a backend architecture and get approval before implementing persistence/security.

## 2. Suggested feature-oriented structure

Adapt to the repository; do not force this structure if existing conventions are better.

```text
src/
  app/
    (auth)/
    (dashboard)/
      hr/
      team-lead/
      employees/
      review-cycles/
      evaluations/
      criteria/
      reports/
      audit/
  components/
    ui/                 # shadcn components
    layout/
    shared/
  features/
    auth/
    employees/
      api/
      components/
      hooks/
      schemas/
      types/
    organization/
    review-cycles/
    criteria/
    evaluations/
    scoring/
    reports/
    audit/
  lib/
    api/
    auth/
    permissions/
    query/
    utils/
  types/
```

## 3. Data and state boundaries

- Server is the source of truth for employees, assignments, reviews, ratings, status, permissions, and scores.
- TanStack Query manages remote/server state.
- React state manages temporary UI state such as open dialogs, selected tabs, and unsaved form input.
- Do not duplicate server data in Redux or another global store without a concrete need.
- Do not use localStorage as a substitute for backend persistence.

## 4. React Query standards

- Centralize query keys by feature.
- Use typed query functions.
- Set stale times deliberately.
- Invalidate relevant queries after mutations.
- Use optimistic updates only where rollback behavior is safe.
- Handle 401/403/404/409/422/500 distinctly.
- Cancel or ignore stale requests when switching employee/cycle context.
- Avoid refetch storms and duplicate query definitions.

Example query key convention:

```ts
export const evaluationKeys = {
  all: ["evaluations"] as const,
  lists: () => [...evaluationKeys.all, "list"] as const,
  list: (filters: EvaluationFilters) =>
    [...evaluationKeys.lists(), filters] as const,
  detail: (id: string) => [...evaluationKeys.all, "detail", id] as const,
  employeeCycle: (employeeId: string, cycleId: string) =>
    [...evaluationKeys.all, "employee-cycle", employeeId, cycleId] as const,
};
```

## 5. API client

- Reuse the current API client, interceptors, base URL, and auth strategy.
- Centralize serialization, error normalization, and request IDs.
- Never expose secrets in client bundles.
- Do not put authorization decisions only in client code.
- Generate API types from OpenAPI if the repository already follows that approach.
- Do not manually duplicate backend DTOs if generated types are authoritative.

## 6. Forms and validation

- Use schema validation for all forms.
- Validate rating range, required criteria, comment length, attachment metadata, cycle dates, and allowed state transitions.
- Server validation is authoritative.
- Preserve server validation errors at field level.
- Use separate schemas for draft save and final submission if drafts may be incomplete.

## 7. Rendering and performance

- Prefer server components for static/initial composition where appropriate.
- Use client components for forms, interactive tables, and query-driven interactions.
- Paginate and filter large datasets on the server.
- Avoid loading all employee reviews into the browser.
- Use dynamic imports only when they provide a measurable benefit.
- Keep PDF generation out of expensive client render paths where possible.

## 8. Engineering standards

- Strict TypeScript.
- No unsafe `any` without a documented reason.
- Small components and domain-specific hooks.
- No business calculations inside JSX.
- Reusable status and permission helpers.
- Error boundaries where appropriate.
- Consistent naming and import aliases.
- No unrelated refactors.
- Maintain lint, format, type-check, and test scripts.
