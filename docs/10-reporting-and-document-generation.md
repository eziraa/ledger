# 10 — Reporting and Document Generation

## 1. Primary report

Create an official Employee Ledger report per employee and review cycle, based on the supplied October PDF's structure.

### Required report sections

1. Company logo/branding and report title.
2. Employee name, employee number (if approved), role/seniority, division/team.
3. Monthly review period.
4. Executive summary:
   - Overall score out of 100 only when scoring is approved and complete.
   - Overall status (configurable labels).
   - Completion/validation status.
5. Rating scale 1–5 and definitions.
6. Technical Experience Evaluation:
   - 15 starting criteria.
   - Rating, points/max points, reviewer commentary.
7. Interpersonal & Professional Alignment:
   - 14 starting criteria.
   - Rating, points/max points, reviewer commentary.
8. HR & Organizational Compliance:
   - 5 starting criteria.
   - Rating, points/max points, HR commentary.
9. Operational Interventions Details.
10. Coaching Directives & Actions.
11. HR validation identity and date.
12. Employee acknowledgement identity/date/status if enabled.

## 2. Report rules

- Generate only from persisted, authorized data.
- Include review period and report generation timestamp.
- Include revision number and criteria/scoring version for traceability.
- Do not display an overall score when required criteria are missing.
- Distinguish blank/unrated from rating 0; the rating scale starts at 1.
- Use "Not rated" or "Pending" instead of fake placeholder commentary.
- Do not expose internal-only notes in employee-facing copies.
- Acknowledge receipt is not equivalent to agreement.
- Provide a clear status for draft/unpublished reports.

## 3. Formats

P0:
- Print-friendly HTML with page-break control.
- Downloadable PDF.

P1:
- HR-authorized CSV/XLSX exports for filtered datasets.
- Team-level summary report.

## 4. Visual guidance

Use a clean formal document layout:
- Consistent typography and spacing.
- Clear section headings and tables.
- Avoid splitting a criterion row across pages where possible.
- Repeat table headers on page breaks.
- Footer with page number and confidentiality label.
- Use accessible contrast and do not rely only on color for status.

## 5. Technical guidance

Prefer existing project PDF/export utilities. If generating server-side, ensure the generation service checks authorization and uses the same canonical scoring data as the UI. Test long comments, many criteria, page breaks, missing values, and multi-page output.
