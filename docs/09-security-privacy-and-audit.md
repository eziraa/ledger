# 09 — Security, Privacy, and Audit

Employee performance information is confidential employment data. Apply privacy-by-design and least privilege.

## 1. Authentication and authorization

- Integrate with company identity provider.
- Use secure, HttpOnly, SameSite cookies where cookie sessions are used.
- Enforce CSRF protection as appropriate to the auth design.
- Validate authorization on every server/API request.
- Prevent insecure direct object reference (IDOR).
- Apply role plus organizational scope checks.
- Revoke access promptly for disabled users and changed assignments.
- Use MFA/SSO if available in company infrastructure.

## 2. Data protection

- Use HTTPS in transit.
- Use encryption at rest through the hosting/database platform.
- Avoid putting confidential evaluation content in URLs, analytics, or client logs.
- Avoid exposing internal HR notes to Team Leads or employees unless policy allows.
- Redact personal information from error logs.
- Restrict exports and report downloads.
- Use expiring, authorized links for files.
- Do not store sensitive employee information in browser local storage.

## 3. Audit

Audit:
- Employee and assignment changes.
- Role and permission changes.
- Review creation and cycle changes.
- Rating/comment changes.
- Draft submission, return, approval, publication, reopening, and revision.
- Report export/download where policy requires.
- Sensitive record access where policy requires.

Audit events should include actor, action, target, timestamp, reason, and before/after diff where appropriate. Audit data must be append-only to ordinary application users.

## 4. Privacy and governance decisions

The company must define:
- Legal basis and employee notice.
- Who can see each field and report section.
- Whether employees can respond or dispute.
- Retention period and deletion/anonymization rules.
- Data residency and hosting requirements.
- Whether attachments are permitted.
- Whether HR notes are internal-only.
- Whether system administrators can see evaluation content.

Do not invent a legal compliance claim. Have the company/legal/privacy owner validate applicable employment and data-protection requirements.

## 5. Secure development

- Validate all input server-side.
- Apply rate limits to authentication and sensitive endpoints.
- Prevent mass assignment by allowlisting mutable fields.
- Protect against XSS, CSRF, injection, and unsafe file uploads.
- Set security headers.
- Keep secrets server-side and out of source control.
- Run dependency and vulnerability checks.
- Test authorization with positive and negative cases.
- Do not send employee data to third-party AI services unless the company has explicitly approved the provider, data processing terms, and use case.
