# 03 — Roles, Permissions, and Access Control

## 1. Roles

Use permission-based authorization with role templates. Do not scatter hard-coded role-name checks throughout the UI.

Suggested roles:
- `SYSTEM_ADMIN`
- `HR_ADMIN`
- `HR_REVIEWER`
- `TEAM_LEAD`
- `EMPLOYEE`

A person may hold more than one role only if company policy allows it. Define conflict rules (for example, self-review is prohibited).

## 2. Permission catalogue

| Permission | System Admin | HR Admin | HR Reviewer | Team Lead | Employee |
|---|---:|---:|---:|---:|---:|
| `employee.read.all` | Configurable | Yes | Yes | No | No |
| `employee.read.team` | Configurable | Yes | Yes | Yes | No |
| `employee.manage` | Yes | Yes | Optional | No | No |
| `org.manage` | Yes | Yes | Optional | No | No |
| `cycle.manage` | Yes | Yes | Yes | No | No |
| `criteria.manage` | Yes | Yes | Optional | No | No |
| `evaluation.read.all` | Configurable | Yes | Yes | No | No |
| `evaluation.read.team` | Configurable | Yes | Yes | Yes | No |
| `evaluation.read.own.published` | No | No | No | No | Yes |
| `evaluation.write.team` | No | No | No | Yes | No |
| `evaluation.write.hr` | No | Yes | Yes | No | No |
| `evaluation.submit.team` | No | No | No | Yes | No |
| `evaluation.return` | No | Yes | Yes | No | No |
| `evaluation.finalize` | No | Yes | Authorized | No | No |
| `evaluation.publish` | No | Yes | Authorized | No | No |
| `report.read.all` | Configurable | Yes | Yes | No | No |
| `report.read.team` | No | Yes | Yes | Yes | No |
| `report.read.own` | No | No | No | No | Yes |
| `audit.read` | Yes | Yes | Limited | No | No |
| `settings.manage` | Yes | Limited | No | No | No |

"Configurable" means the company must explicitly decide whether system administrators can access confidential HR evaluation content. Technical administration does not automatically imply HR-content access.

## 3. Data-scope rules

- Team Lead scope is derived from active/effective-dated team assignments on the review period, not from a client-supplied team ID.
- HR scope is company-wide.
- Employee scope is the authenticated employee identity and published reviews only.
- Historical reviews use the organization assignment effective for that review period, subject to approved policy.
- A Team Lead who changes teams must not automatically gain access to all historical records of the new team or retain access to all records of the old team without policy approval.

## 4. Mandatory server-side checks

For every API operation:
1. Authenticate the caller.
2. Resolve permissions from trusted server-side identity/role data.
3. Resolve allowed employee/team/cycle scope.
4. Verify target employee and review belong to that scope.
5. Verify lifecycle state permits the operation.
6. Validate the payload and allowed fields.
7. Record audit event for sensitive mutation.
8. Return only fields the caller is permitted to see.

Do not rely on route guards, hidden buttons, disabled controls, or frontend filters as security controls.

## 5. Separation of duties

- Team Lead-owned criteria and HR-owned criteria are separate write domains.
- Team Leads cannot alter HR ratings or HR comments.
- HR can review Team Lead submissions but should not silently overwrite Team Lead input. Use a return/revision process or a separately attributed HR override with reason if approved.
- Self-evaluation by a Team Lead for their own employee record is prohibited unless a separately approved exception exists.
- Final publication requires the designated HR permission.

## 6. Suggested authorization tests

- Team Lead A cannot GET, PATCH, submit, or export Team B employee review by changing IDs.
- Employee A cannot access Employee B review.
- Employee cannot access draft or internal notes.
- Team Lead cannot mutate HR criteria.
- HR reviewer can access company-wide records but cannot change settings without permission.
- Disabled users cannot act even with an old session.
- A finalized review cannot be edited through normal update endpoints.
