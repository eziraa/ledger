# Test accounts

Development/test login accounts for the Employee Performance & HR Ledger
system, seeded by `prisma/seed.ts`. **Every account uses the same password:**

```
DevPassword123!
```

Sign in at `/login` — locally at `http://localhost:3000/login`, or on the
deployed app at whatever URL you were given.

> These are synthetic test accounts only (`@ellatech.co.uk`), not real
> people. Never run the seed script or use these credentials against a
> production database.

## Accounts

| Email                         | Password          | Role                          | What they can do                                                                                                                                                                             |
| ----------------------------- | ----------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `admin@ellatech.co.uk`        | `DevPassword123!` | System Admin                  | Full system access: employees, org structure, review cycles, KPI criteria, evaluations, reports, audit log, settings. No employee profile of their own (pure admin account).                 |
| `hr@ellatech.co.uk`           | `DevPassword123!` | HR Admin                      | Everything an HR user needs: manage employees/org/cycles/criteria, review and approve/publish/return evaluations company-wide, revise published reviews, view all reports and the audit log. |
| `front-lead@ellatech.co.uk`   | `DevPassword123!` | Team Lead (Frontend Team)     | Leads **Riley Chen**. Can view/evaluate their own team, fill in Technical & Interpersonal sections, submit to HR, view team reports.                                                         |
| `backend-lead@ellatech.co.uk` | `DevPassword123!` | Team Lead (Backend Team)      | Leads **Jordan Smith**. Same Team Lead permissions as above, scoped to the Backend team.                                                                                                     |
| `ui-lead@ellatech.co.uk`      | `DevPassword123!` | Team Lead (UI/Design Team)    | Leads **Casey Nguyen**. Same Team Lead permissions as above, scoped to the UI/Design team.                                                                                                   |
| `front@ellatech.co.uk`        | `DevPassword123!` | Employee (Frontend Developer) | Self-service only: view their own published reviews, performance, review history, and acknowledge reviews once published.                                                                    |
| `backend@ellatech.co.uk`      | `DevPassword123!` | Employee (Backend Developer)  | Same Employee-level access, under Backend Team.                                                                                                                                              |
| `uiux@ellatech.co.uk`         | `DevPassword123!` | Employee (UI/UX Designer)     | Same Employee-level access, under UI/Design Team.                                                                                                                                            |

## Suggested test flow

To exercise a full evaluation lifecycle end to end:

1. **HR Admin** — open a review cycle (`/review-cycles`), which generates
   evaluations for all three team members.
2. **A Team Lead** (e.g. `front-lead`) — fill in and submit the Technical
   and Interpersonal sections for their team member (`/team-lead/evaluations`).
3. **HR Admin** — fill in the HR & Organizational Compliance section,
   then approve and publish the evaluation (`/evaluations`).
4. **The Employee** (e.g. `Front Dev`) — view and acknowledge the
   published review (`/me`).

Each role only ever sees what that permission level allows — sign out and
back in as a different account to switch roles (one browser profile can't
hold two sessions at once).
