# 02 — Functional Requirements

Priority: P0 = required for initial release; P1 = valuable next; P2 = later enhancement.

## A. Authentication and user access

- FR-AUTH-01 (P0): Integrate with the existing company authentication system.
- FR-AUTH-02 (P0): Identify the authenticated user and resolve active roles and scope from trusted server-side data.
- FR-AUTH-03 (P0): Support account activation/deactivation and session expiry behavior.
- FR-AUTH-04 (P0): Display navigation and actions according to permissions, while enforcing all permissions on the server.
- FR-AUTH-05 (P1): Support SSO/MFA if provided by company identity infrastructure.

## B. Employee and organization management

- FR-EMP-01 (P0): HR/Admin can create, view, update, activate, and deactivate employee records.
- FR-EMP-02 (P0): Store employee number, name, work email, employment status, hire date, department, team, job title, seniority, and manager/Team Lead assignment as approved.
- FR-EMP-03 (P0): Support department and team management.
- FR-EMP-04 (P0): Assign and change Team Leads with effective dates.
- FR-EMP-05 (P0): Search/filter employees by name, employee number, department, team, role, status, and review status.
- FR-EMP-06 (P0): Preserve historical team/manager assignment for past review periods.
- FR-EMP-07 (P1): Bulk import/export employees with validation and error report.

## C. Review-cycle management

- FR-CYCLE-01 (P0): HR/Admin can create a monthly review period with start/end dates and submission deadlines.
- FR-CYCLE-02 (P0): A cycle has draft, open, in-progress, closing, closed, and archived lifecycle states.
- FR-CYCLE-03 (P0): Generate required employee reviews based on eligible active employees and effective-dated team assignments.
- FR-CYCLE-04 (P0): Prevent duplicate employee reviews for the same cycle unless an authorized correction/revision process is used.
- FR-CYCLE-05 (P0): Show completion by employee, team, section, reviewer, and deadline.
- FR-CYCLE-06 (P0): Allow HR to reopen a cycle only with a reason and audit event.

## D. KPI criteria catalogue

- FR-KPI-01 (P0): Maintain sections, criteria, descriptions, ownership (Team Lead or HR), rating scale, maximum points, and active status.
- FR-KPI-02 (P0): Allow authorized users to create, edit, archive, and reorder criteria.
- FR-KPI-03 (P0): Criteria edits create a new version/effective date; do not silently alter historical reviews.
- FR-KPI-04 (P0): Support role/team-specific criteria sets if approved.
- FR-KPI-05 (P0): Display rating guidance and examples to reviewers.
- FR-KPI-06 (P1): Support measurable targets, evidence types, and optional attachments.

## E. Team Lead evaluation

- FR-TL-01 (P0): Team Lead dashboard lists only authorized team members and their cycle progress.
- FR-TL-02 (P0): Team Lead can open each employee's review for an eligible cycle.
- FR-TL-03 (P0): Team Lead can enter ratings and qualitative comments for Team Lead-owned criteria.
- FR-TL-04 (P0): Team Lead can save partial work as draft.
- FR-TL-05 (P0): Team Lead can see which required criteria are incomplete.
- FR-TL-06 (P0): Team Lead can submit the Team Lead section to HR.
- FR-TL-07 (P0): After submission, editing is locked unless HR returns it or an authorized reopen occurs.
- FR-TL-08 (P0): Team Lead can view their team's published KPI outcomes and historical comparisons, subject to approved visibility rules.
- FR-TL-09 (P1): Team Lead can attach evidence links/files if enabled.

## F. HR evaluation and oversight

- FR-HR-01 (P0): HR dashboard provides company-wide visibility of review status and results.
- FR-HR-02 (P0): HR can search/filter all employees and cycles.
- FR-HR-03 (P0): HR can enter ratings/comments for HR-owned criteria for every eligible employee.
- FR-HR-04 (P0): HR can view Team Lead submissions and identify missing criteria/comments.
- FR-HR-05 (P0): HR can return a section/review to a Team Lead with a required reason.
- FR-HR-06 (P0): HR can validate a complete review and publish/finalize it according to workflow.
- FR-HR-07 (P0): HR can record operational interventions and coaching directives/actions.
- FR-HR-08 (P0): HR can record validation identity/date and employee acknowledgement state.
- FR-HR-09 (P0): HR can correct a finalized review only through a controlled revision process that preserves the original.
- FR-HR-10 (P1): HR can compare teams, departments, and review cycles.

## G. Employee self-service (policy decision)

- FR-ESS-01 (P1): Employee can view only their own published reports.
- FR-ESS-02 (P1): Employee can acknowledge receipt without implying agreement.
- FR-ESS-03 (P1): Employee can submit a response/comment if company policy allows.
- FR-ESS-04 (P1): Employee cannot see internal-only HR notes or draft evaluations.

## H. Reporting and audit

- FR-REP-01 (P0): Generate a printable/downloadable ledger for an employee and review month.
- FR-REP-02 (P0): Report includes profile, sections, criteria, ratings, points, comments, overall status, interventions, coaching actions, validation, and acknowledgement.
- FR-REP-03 (P0): Show "Incomplete" or "Not yet rated" where values are missing; never fabricate scores.
- FR-REP-04 (P0): HR can export authorized filtered data to CSV/XLSX if approved.
- FR-AUD-01 (P0): Log sensitive reads where policy requires, and all create/update/submit/return/approve/publish/reopen/export actions.
- FR-AUD-02 (P0): Audit events include actor, action, target, timestamp, before/after values where appropriate, and reason.
- FR-AUD-03 (P0): Audit records are not editable through ordinary application workflows.

## I. Notifications

- FR-NOT-01 (P0): Notify Team Leads when a cycle opens and when deadlines approach.
- FR-NOT-02 (P0): Notify HR when Team Lead sections are submitted.
- FR-NOT-03 (P0): Notify Team Leads when reviews are returned with a reason.
- FR-NOT-04 (P0): Notify relevant users when a review is published.
- FR-NOT-05 (P1): Email/in-app notification preferences.

## J. Cross-cutting states

Every data-driven screen must handle loading, empty, error, forbidden, stale data, and retry states. Mutations must prevent accidental duplicate submissions and provide clear feedback.
