# 05 — KPI Framework and Scoring

## 1. Source-based starting criteria

The supplied October ledger lists three evaluation sections and 34 criteria. Use these as initial seed/configuration candidates, then obtain HR approval before production use.

### Section I — Technical Experience Evaluation (15 criteria)

Owner: Team Lead.

| Criterion | Description from reference |
|---|---|
| Sprint Commitment | Completes agreed tasks within sprint. |
| Task Throughput | Amount of meaningful work completed. |
| Timeliness | Meets expected deadlines. |
| Work Progression | Moves tickets without unnecessary delays. |
| Blocker Management | Raises issues early when stuck. |
| PR Quality | Quality of submitted pull requests. |
| Bug Rate | Number of defects introduced. |
| Readability | Easy-to-understand code. |
| Test Coverage | Adequate testing of changes. |
| Maintainability | Follows project architecture. |
| Architecture | Makes sound technical decisions. |
| Refactoring | Improves existing code. |
| Performance | Optimizes app performance. |
| Best Practices | Applies engineering standards. |
| Learning & Innovation | Brings new ideas/tools. |

### Section II — Interpersonal & Professional Alignment (14 criteria)

Owner: Team Lead.

| Criterion | Description from reference |
|---|---|
| Team Communication | Shares progress and concerns. |
| Blocker Escalation | Communicates risks early. |
| PR Reviews | Reviews teammates' code constructively. |
| Documentation | Documents features and decisions. |
| Stakeholder Interaction | Works well with Product/QA/Design. |
| Accountability | Owns outcomes, not just tasks. |
| Initiative | Identifies improvements. |
| Problem Solving | Resolves issues independently. |
| Decision Making | Makes informed decisions. |
| Process Improvement | Improves team workflows. |
| Knowledge Sharing | Shares learnings with team. |
| Mentorship | Helps less experienced engineers. |
| Review Support | Provides meaningful PR reviews. |
| Team Participation | Participates in team initiatives. |

### Section III — HR & Organizational Compliance (5 criteria)

Owner: HR.

| Criterion | Description from reference |
|---|---|
| Attendance & Punctuality | Maintains regular attendance, arrives and leaves according to scheduled working hours, and follows established procedures for reporting absence, lateness, or schedule changes. |
| Compliance with Company Policies | Follows company policies, procedures, Code of Conduct, confidentiality requirements, and workplace standards consistently. |
| Accountability & Responsibility | Takes ownership of assigned duties and commitments, follows through on responsibilities, communicates challenges promptly, and accepts responsibility for outcomes. |
| Following HR/Administrative Procedures | Complies with required HR and administrative processes, including leave, attendance, documentation, approvals, and submission of required information within specified timelines. |
| Employee Engagement & Participation | Participates constructively in team and company activities, meetings, engagement initiatives, and organizational improvement efforts. |

## 2. Rating scale from the PDF

| Rating | Label |
|---:|---|
| 1 | Significant improvement required |
| 2 | Below expectations |
| 3 | Meets expectations |
| 4 | Strong performance |
| 5 | Exceptional performance |

HR should define observable examples for each rating for each criterion or criterion family. A 1–5 scale without shared guidance can produce inconsistent ratings.

## 3. Configurable criterion fields

Each criterion should support:
- Stable code and name.
- Section.
- Description.
- Owner role (TEAM_LEAD or HR).
- Applicable employee groups/roles/seniority, if configured.
- Rating scale reference.
- Maximum points or weight.
- Required/optional flag.
- Comment requirement.
- Evidence requirement and allowed evidence type.
- Active status and effective date.
- Version number.
- Display order.

## 4. Scoring design — do not hard-code an unapproved formula

The PDF displays per-criterion point values, section criteria counts, and an overall score out of 100. However, the visible pages do not define a complete unambiguous formula for:
- Section weights.
- Normalization where section maximum points differ.
- Rounding.
- Missing criteria.
- Partial reviews.
- Role-specific criteria.
- Whether HR criteria are weighted equally with Team Lead criteria.

Therefore implement a configurable scoring engine with a versioned configuration. Obtain company approval for the actual production weights and formula.

A possible formula, only if approved, is:

`criterion_points = (rating / maximum_rating) × criterion_max_points`

`section_percentage = (sum(criterion_points) / sum(criterion_max_points)) × 100`

`overall_score = sum(section_percentage × section_weight)`

The section weights must sum to 100%. This is an example model, not a claim about the supplied PDF's formula.

## 5. Missing and partial data rules

- Do not treat missing ratings as zero by default.
- Mark the section/review incomplete until all required criteria are completed.
- Do not display an official overall score until the required inputs are complete.
- If optional criteria are omitted, the scoring engine must follow the approved configuration.
- Record the scoring configuration version on every review.
- Recalculate only through an explicit, auditable operation.

## 6. Calibration and fairness

- Provide rating guidance and examples.
- Consider role/seniority-specific expectations.
- Do not compare employees with materially different roles using unnormalized raw points.
- Allow HR to flag unusual rating distributions for human review; do not automatically change ratings.
- Preserve original reviewer scores if calibration changes are introduced.
- Keep HR compliance ratings separate from technical competency ratings in the report.

## 7. Sample ledger output

The report should show, for every criterion:
- Criterion name and description.
- Rating out of 5.
- Calculated points/max points (when scoring configuration is approved).
- Reviewer qualitative commentary.
- Reviewer identity and submission date, available to authorized viewers.

The report should show section subtotal/percentage only when calculation rules are configured and complete.
