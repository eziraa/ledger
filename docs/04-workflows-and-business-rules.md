# 04 — Workflows and Business Rules

## 1. Monthly review lifecycle

Suggested cycle lifecycle:
`DRAFT → OPEN → IN_PROGRESS → CLOSING → CLOSED → ARCHIVED`

- DRAFT: HR configures dates, eligible population, criteria version, and scoring version.
- OPEN: Team Leads and HR may work on assigned sections.
- IN_PROGRESS: at least one evaluation has started.
- CLOSING: deadline/late-submission handling is active.
- CLOSED: ordinary submissions are locked.
- ARCHIVED: read-only historical cycle.

## 2. Employee review lifecycle

Suggested review status:
`NOT_STARTED → IN_PROGRESS → TEAM_LEAD_SUBMITTED → HR_REVIEW → RETURNED → HR_APPROVED → PUBLISHED → ACKNOWLEDGED`

Not every review follows every state. HR may enter HR criteria while the Team Lead section is in progress, depending on approved policy.

Rules:
- Drafts can be saved partially.
- A section is complete only when all required criteria are rated and required comments/evidence are supplied.
- Team Lead submits their owned sections.
- HR reviews completeness and can return with a mandatory reason.
- Team Lead edits returned sections and resubmits.
- HR completes HR-owned criteria and performs final validation.
- Publication locks the review and makes it visible to the employee if employee access is enabled.
- Acknowledgement means receipt, not agreement.
- Post-publication correction creates a revision/version and preserves the original.

## 3. Section workflow

Each section should have its own status and reviewer:
- `NOT_STARTED`
- `DRAFT`
- `SUBMITTED`
- `RETURNED`
- `APPROVED`

Suggested ownership:
- Technical Experience: Team Lead.
- Interpersonal & Professional Alignment: Team Lead.
- HR & Organizational Compliance: HR.

The system should allow HR to see section-level completeness even if the sections are completed at different times.

## 4. Assignment and eligibility

- The review period should use effective-dated employee/team/manager assignments.
- Define treatment for new hires, employees on leave, contractors, terminated employees, internal transfers, and employees with multiple Team Leads.
- A review should record the exact employee and reviewer assignment snapshot used.
- Changes to an employee's current team must not rewrite a historical review.

## 5. Rating and comments

- Initial rating scale from the PDF: 1–5.
- Each rating must have a clear label and guidance.
- Company must decide whether comments are mandatory for every rating or only selected ratings.
- A reviewer should provide evidence/examples for low or exceptional ratings if policy requires.
- "No quantitative comments filed" in the PDF is a placeholder, not meaningful evidence. The application should prompt for useful comments and never auto-insert that phrase as a real comment.

## 6. Coaching and interventions

Each review may include:
- Operational concern status and details.
- Coaching directive/action.
- Action owner.
- Target date.
- Status: open, in progress, completed, cancelled.
- Follow-up notes and completion date.

Clarify whether employees can see these fields. Support internal-only and employee-visible classifications if required.

## 7. Notifications and deadlines

- Cycle opened: notify relevant Team Leads and HR.
- Deadline approaching: configurable reminders.
- Team Lead submitted: notify HR.
- Returned: notify assigned Team Lead with reason.
- Published: notify employee and relevant manager according to policy.
- Overdue: show on dashboards and notify authorized roles.

## 8. Exceptions

Require explicit rules for:
- Team Lead unavailable or leaves company.
- Employee has no Team Lead.
- Employee belongs to multiple teams.
- Review is not completed by deadline.
- Employee changes team mid-month.
- HR reviewer is also the employee's Team Lead.
- Review needs correction after publication.
- Employee disputes a review.
- Employee is hired or exits partway through a cycle.

Never silently resolve these edge cases with arbitrary defaults.
