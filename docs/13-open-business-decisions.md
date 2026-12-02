# 13 — Open Business Decisions

These questions should be answered by company leadership/HR before production rollout. The AI must not invent company policy.

## Critical — scoring

1. What are the approved weights for Technical, Interpersonal, and HR sections?
2. Are criteria equally weighted within each section, or does each criterion have its own maximum points?
3. What is the exact formula for converting ratings to points and overall score out of 100?
4. What rounding precision is required?
5. Can a final score be published if one criterion is missing?
6. Are criteria/weights different by job family, role, or seniority?
7. What overall status bands should be used (e.g. nominal, concern, improvement required), and what are their thresholds?

## Critical — ownership and access

8. Can HR edit Team Lead ratings, or only return them for correction?
9. Can a Team Lead see all published KPI results for their team or only current-cycle results?
10. Can Team Leads see HR criteria/results, or only the final overall report?
11. Can system administrators see confidential performance/HR content?
12. Can employees see their reports? If yes, at what workflow state?
13. Can employees add comments or formally dispute a review?
14. Can a Team Lead evaluate an employee who is also a Team Lead?
15. What happens when an employee belongs to multiple teams or has multiple Team Leads?

## Critical — review policy

16. What counts as an active/eligible employee for a monthly review?
17. How are new hires, employees on leave, contractors, transfers, and leavers handled?
18. What are the monthly open, due, and close dates?
19. Who can reopen a cycle or finalized review?
20. What is the correction process after publication?
21. Is employee acknowledgement mandatory, optional, or not required?

## Data and integrations

22. Where is the authoritative employee directory today?
23. What backend/API and database are already available?
24. Is attendance data available from an existing system?
25. Should evidence be links, attachments, or both?
26. Are attachments allowed to contain confidential employee information?
27. What company identity provider/authentication is used?

## Privacy and operations

28. What is the retention period for reviews and audit logs?
29. What legal/privacy review is required for employee performance data?
30. Where must data be hosted?
31. Who owns production support, user provisioning, and review-cycle administration?
32. Which notification channels are approved (in-app, email, other)?

## Suggested defaults for a prototype only

If stakeholders need a clickable prototype before answering:
- Use the 34 reference criteria and 1–5 scale.
- Keep weights configurable but do not present the overall score as official.
- Use sample data only in a development-only environment.
- Treat HR as company-wide evaluator and Team Lead as team-scoped evaluator.
- Keep employee portal disabled until policy is approved.
- Clearly label all demo data and provisional scoring.
