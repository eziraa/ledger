# 08 — Data Model and API Contracts

This is a conceptual model, not a mandate to replace an existing backend schema. Map it to the actual API after inspecting OpenAPI and existing services.

## 1. Suggested entities

### User
- id
- email
- displayName
- status
- authenticationSubject/external identity reference

### Employee
- id
- employeeNumber
- userId (optional)
- firstName, lastName
- workEmail
- employmentStatus
- hireDate, endDate (optional)
- jobTitle
- seniorityLevel
- departmentId
- createdAt, updatedAt

### Department
- id, name, code, status

### Team
- id, departmentId, name, code, status

### EmployeeAssignment
- id
- employeeId
- teamId
- teamLeadEmployeeId
- effectiveFrom
- effectiveTo
- assignmentType
- createdBy

Use effective-dated assignments to preserve history.

### Role / Permission / UserRole
Represent roles and granular permissions. Include scope/assignment mapping where required.

### ReviewCycle
- id
- name (e.g. October 2026)
- periodStart, periodEnd
- opensAt, dueAt, closesAt
- status
- criteriaVersionId
- scoringConfigVersionId
- createdBy, createdAt

### Evaluation
- id
- employeeId
- reviewCycleId
- status
- assignmentSnapshot
- overallScore (nullable until valid)
- overallStatus
- publishedAt
- publishedBy
- revisionNumber
- createdAt, updatedAt

Unique constraint: one active evaluation per employee and cycle, with explicit revision handling.

### EvaluationSection
- id
- evaluationId
- sectionCode
- ownerType
- status
- reviewerId
- submittedAt
- approvedAt

### KpiSection / KpiCriterion
- id, code, name, description
- sectionCode
- ownerType
- maxRating
- maxPoints or weight
- required
- commentRequired
- evidenceRequired
- active
- displayOrder

### CriteriaVersion / ScoringConfigVersion
Immutable versioned snapshots used by a review cycle.

### CriterionRating
- id
- evaluationSectionId
- criterionId
- criterionVersionSnapshot
- rating (nullable)
- calculatedPoints (nullable)
- comment
- evidenceReferences
- ratedBy
- ratedAt

### ReviewComment / ReturnReason
Attributed reviewer comments and return reasons, distinct from criterion commentary.

### CoachingAction
- id, evaluationId
- title, description
- ownerId
- dueDate
- status
- visibility
- completionNote
- createdBy

### OperationalIntervention
- id, evaluationId
- concernStatus
- details
- severity (if approved)
- ownerId
- followUpDate

### Acknowledgement
- id, evaluationId
- employeeId
- acknowledgedAt
- acknowledgementText/version

### AuditEvent
- id, actorId
- action
- entityType, entityId
- timestamp
- requestId
- reason
- before/after snapshot or safe diff
- metadata

## 2. API resource outline

Actual routes must follow the existing backend conventions.

```text
GET    /employees
POST   /employees
GET    /employees/{employeeId}
PATCH  /employees/{employeeId}

GET    /departments
GET    /teams
POST   /teams
PATCH  /teams/{teamId}
POST   /employees/{employeeId}/assignments

GET    /review-cycles
POST   /review-cycles
GET    /review-cycles/{cycleId}
POST   /review-cycles/{cycleId}/open
POST   /review-cycles/{cycleId}/close
POST   /review-cycles/{cycleId}/reopen

GET    /kpi-criteria
POST   /kpi-criteria
PATCH  /kpi-criteria/{criterionId}
GET    /kpi-criteria/versions

GET    /evaluations
GET    /evaluations/{evaluationId}
GET    /employees/{employeeId}/evaluations/{cycleId}

PUT    /evaluations/{evaluationId}/sections/{sectionCode}/draft
POST   /evaluations/{evaluationId}/sections/{sectionCode}/submit
POST   /evaluations/{evaluationId}/return
POST   /evaluations/{evaluationId}/approve
POST   /evaluations/{evaluationId}/publish
POST   /evaluations/{evaluationId}/revisions

POST   /evaluations/{evaluationId}/coaching-actions
GET    /evaluations/{evaluationId}/report
GET    /audit-events
```

## 3. Contract requirements

- Paginated list responses include items, total, page/cursor, and page size.
- Mutations return the canonical updated resource and status.
- Use consistent error shape with code, message, field errors, and request ID.
- Use 409 Conflict for invalid lifecycle transitions or duplicate review creation.
- Use 403 Forbidden for authenticated but unauthorized access.
- Use 404 where the API intentionally avoids revealing resource existence.
- Use optimistic concurrency/version field or ETag for concurrent editing.
- Server derives actor/reviewer identity from session.
- Never accept an arbitrary client-provided `overallScore` as authoritative.
- Server calculates official scores from approved versioned configuration.
- Attachments use authorized upload/download mechanisms and malware scanning where applicable.

## 4. Frontend integration checklist

- Confirm exact API paths and DTOs from OpenAPI.
- Confirm authentication cookie/token behavior.
- Confirm pagination/filter conventions.
- Confirm date/time timezone conventions.
- Confirm enum values and state transition rules.
- Confirm upload constraints.
- Confirm server-side scoring ownership.
- Generate types if supported by the repository.
