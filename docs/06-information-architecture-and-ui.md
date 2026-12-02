# 06 — Information Architecture and UI

## 1. Design direction

Create a professional internal enterprise application: clean, restrained, data-dense but readable, responsive, and accessible. Use the existing brand tokens if available. Use Tailwind and shadcn/ui consistently. Avoid unnecessary gradients, excessive animation, and decorative dashboards.

## 2. Navigation by role

### HR/Admin
- Overview
- Employees
- Departments & Teams
- Review Cycles
- Evaluations
- KPI Criteria
- Reports
- Audit Log
- Settings (permission-controlled)

### Team Lead
- Team Dashboard
- My Team
- Monthly Evaluations
- Team KPI Overview
- Reports (team scope)

### Employee (if enabled)
- My Profile
- My Performance
- Review History
- Acknowledgements

## 3. Required screens

### A. Authentication
Reuse existing sign-in/session system. Handle expired sessions and forbidden access.

### B. HR dashboard
Cards/metrics:
- Active employees.
- Current cycle completion percentage.
- Not started.
- In progress.
- Awaiting HR review.
- Returned.
- Published.
- Overdue.

Main content:
- Review completion table by employee/team/Team Lead.
- Filters for cycle, department, team, status, and reviewer.
- Alerts for missing sections and overdue evaluations.
- No confidential score exposed to unauthorized roles.

### C. Team Lead dashboard
- Assigned team member count.
- Current cycle progress.
- Pending evaluations.
- Submitted evaluations.
- Returned evaluations.
- Overdue evaluations.
- Team member table with technical/interpersonal section status.
- KPI summary for published reviews and historical trend, if policy allows.

### D. Employee directory
- Search and filter.
- Employee identity and organizational assignment.
- Active/inactive status.
- Current review status.
- Detail page with profile and review history according to permissions.

### E. Employee profile
- Basic employment information.
- Department/team and effective-dated Team Lead.
- Job title and seniority.
- Review history timeline.
- Access-controlled personal/HR fields.

### F. Review cycle management
- Create cycle.
- Set dates and deadlines.
- Select eligible population.
- Select criteria/scoring versions.
- Open, close, reopen, archive with confirmation and reason.
- Progress monitoring.

### G. KPI criteria management
- Group by evaluation section.
- Create/edit/archive criteria.
- Assign owner.
- Configure description, rating guidance, points/weight, required comments/evidence.
- Preview how criterion appears in evaluation form.
- Version history.

### H. Team Lead evaluation form
- Employee and review-period header.
- Technical section with 15 starting criteria.
- Interpersonal section with 14 starting criteria.
- Each criterion: description, rating 1–5, comment/evidence, required indicator.
- Section completion count and progress.
- Save draft, submit section.
- Confirmation before submission.
- Read-only state after submission until returned/reopened.

### I. HR evaluation and review
- Company-wide employee search.
- Team Lead section read-only or controlled correction workflow.
- HR section with 5 starting criteria.
- Review completeness checklist.
- Return to Team Lead with reason.
- Operational interventions.
- Coaching directives/actions.
- Validate and publish.

### J. Employee performance view
If enabled, show published reviews only. Clearly distinguish acknowledgement from agreement. Hide internal-only notes.

### K. Ledger report preview
Match the supplied PDF's broad structure:
1. Company branding and "Employee Ledger" title.
2. Employee details and monthly review period.
3. Executive summary and overall status.
4. Rating scale.
5. Technical Experience Evaluation.
6. Interpersonal & Professional Alignment.
7. HR & Organizational Compliance.
8. Operational Interventions Details.
9. Coaching Directives & Actions.
10. HR validation and employee acknowledgement.

### L. Audit log
Search/filter by actor, action, entity, date, and review cycle. Only authorized roles.

## 4. Component guidance

Use shadcn/ui components where appropriate:
- DataTable, Table, Badge, Card, Tabs, Dialog, AlertDialog.
- Form, Input, Textarea, Select, RadioGroup, Checkbox, Switch.
- Calendar/DatePicker, DropdownMenu, Popover, Tooltip.
- Skeleton, Alert, Sonner/toast, Progress.
- Sheet for mobile filters/navigation.

Use reusable domain components:
- EmployeeSummaryHeader.
- ReviewStatusBadge.
- ReviewProgress.
- KpiSectionForm.
- KpiCriterionField.
- RatingSelector.
- ReviewerCommentField.
- ReviewTimeline.
- CoachingActionList.
- LedgerReportPreview.

## 5. UX behavior

- Use pagination for large employee lists.
- Keep filters in URL search parameters when useful.
- Warn about unsaved changes.
- Autosave only if deliberately designed and clearly indicated; otherwise use explicit Save Draft.
- Prevent double-submit.
- Explain why an action is disabled.
- Preserve entered form values after recoverable errors.
- Ensure keyboard navigation and visible focus.
- Use labels and text in addition to status colors.
- Provide responsive table behavior on smaller screens.
