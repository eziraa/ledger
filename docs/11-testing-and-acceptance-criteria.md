# 11 — Testing and Acceptance Criteria

## 1. Test layers

- Unit: scoring, validation, permission helpers, state transitions, date/eligibility rules.
- Component: rating controls, criterion form, progress, status badges, review tables.
- Integration: API client, query invalidation, draft/submit/return/publish flows.
- End-to-end: role journeys and forbidden access.
- Security: IDOR, privilege escalation, mass assignment, stale assignment, direct endpoint access.
- Report: PDF content, page breaks, permissions, version traceability.

Use the repository's existing test framework. Do not add a second framework without justification.

## 2. Core acceptance scenarios

### Team Lead
1. Given a Team Lead with two assigned employees, when they open the team dashboard, then only those employees are listed.
2. When they open an eligible employee review, then technical and interpersonal criteria are available.
3. When they save an incomplete draft, then the saved ratings/comments persist and the section remains draft/incomplete.
4. When they submit a complete section, then it becomes submitted and editing is locked.
5. When HR returns the review with a reason, then the Team Lead sees the reason and can correct/resubmit.
6. When they try to access another team's employee by changing the URL/API ID, access is denied.

### HR
1. HR can find employees across departments and teams.
2. HR can enter the five HR criteria for any eligible employee.
3. HR can see Team Lead section progress and missing criteria.
4. HR can return an incomplete section with a mandatory reason.
5. HR can approve and publish only a complete review with valid transitions.
6. HR can access prior review cycles and reports.
7. HR changes to finalized reviews create an auditable revision.

### Employee
1. Employee can view only their own published review.
2. Employee cannot view draft or internal-only notes.
3. Employee acknowledgement records time and identity.
4. Acknowledgement does not change evaluation score or imply agreement.

### Scoring
1. Rating must be within configured scale.
2. Rating 1 and rating 5 produce correct boundary calculations.
3. Missing required criterion prevents final score.
4. Weight configuration is versioned.
5. Historical report remains unchanged after a new criteria version is activated.
6. Rounding is deterministic and tested.

### General
1. Loading, empty, error, forbidden, and success states render correctly.
2. Duplicate submit is prevented.
3. Concurrent updates produce a conflict rather than silent overwrite.
4. Search/filter/pagination operate correctly.
5. PDF contains all required sections and does not leak internal-only fields.

## 3. Required quality gates

Before merging:
- Format check passes.
- Lint passes.
- Type-check passes.
- Unit and component tests pass.
- Relevant integration/e2e tests pass.
- No known critical/high security findings.
- No secrets committed.
- No unrelated config or UI changes.
- API assumptions and business decisions documented.
