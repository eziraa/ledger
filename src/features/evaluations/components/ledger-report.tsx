"use client";

import { format } from "date-fns";
import { Printer, BookOpenCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ErrorState, LoadingState } from "@/components/shared/data-states";
import { useEvaluationReport } from "@/features/evaluations/hooks";
import type {
  EvaluationReport,
  EvaluationSection,
} from "@/features/evaluations/types";

const SECTION_TITLE: Record<string, string> = {
  TECHNICAL: "I. Technical Experience Evaluation",
  INTERPERSONAL: "II. Interpersonal & Professional Alignment",
  HR_COMPLIANCE: "III. HR & Organizational Compliance",
};

const RATING_SCALE = [
  { value: 1, label: "Significant improvement required" },
  { value: 2, label: "Below expectations" },
  { value: 3, label: "Meets expectations" },
  { value: 4, label: "Strong performance" },
  { value: 5, label: "Exceptional performance" },
];

function SectionTable({ section }: { section: EvaluationSection }) {
  return (
    <section className="report-section space-y-2">
      <h2 className="text-lg font-semibold">
        {SECTION_TITLE[section.sectionCode]}
      </h2>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b text-left">
            <th className="py-2 pr-2">Target standard criterion</th>
            <th className="py-2 pr-2">Rating (1–5)</th>
            <th className="py-2 pr-2">Reviewer qualitative commentary</th>
          </tr>
        </thead>
        <tbody>
          {section.ratings.map((r) => (
            <tr key={r.id} className="break-inside-avoid border-b align-top">
              <td className="py-2 pr-2">
                <p className="font-medium">{r.criterion.name}</p>
                <p className="text-muted-foreground">
                  {r.criterion.description}
                </p>
              </td>
              <td className="py-2 pr-2">
                {r.rating ?? "—"}
                {r.rating !== null && (
                  <p className="text-muted-foreground">
                    {r.calculatedPoints} / {r.criterion.maxPoints} pts
                  </p>
                )}
              </td>
              <td className="py-2 pr-2">{r.comment?.trim() || "Not rated"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function ReportBody({ report }: { report: EvaluationReport }) {
  const hasScore = report.overallPoints !== null;

  return (
    <div className="mx-auto max-w-4xl space-y-8 p-8 print:p-0">
      <div className="flex items-center justify-between print:hidden">
        <h1 className="flex items-center gap-2 text-xl font-semibold">
          <BookOpenCheck className="size-5 shrink-0" aria-hidden />
          Employee Ledger
        </h1>
        <Button onClick={() => window.print()}>
          <Printer className="size-4" /> Print / Save as PDF
        </Button>
      </div>

      <header className="space-y-1 border-b pb-4">
        <p className="text-muted-foreground text-xs tracking-wide uppercase">
          Official Criteria Record System
        </p>
        <h1 className="text-2xl font-bold">Employee Ledger</h1>
        <div className="grid grid-cols-2 gap-2 pt-2 text-sm">
          <div>
            <p className="text-muted-foreground">Practitioner</p>
            <p className="font-medium">
              {report.employee.firstName} {report.employee.lastName} (
              {report.employee.employeeNumber})
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Role / Seniority</p>
            <p className="font-medium">
              {report.assignmentSnapshot.jobTitle} (
              {report.assignmentSnapshot.seniorityLevel})
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Division</p>
            <p className="font-medium">{report.assignmentSnapshot.teamName}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Monthly review</p>
            <p className="font-medium">
              {format(new Date(report.reviewCycle.periodStart), "MMMM yyyy")} (
              {report.reviewCycle.name})
            </p>
          </div>
        </div>
        {report.revisionNumber > 1 && (
          <p className="pt-2 text-xs font-medium text-amber-700">
            Revision {report.revisionNumber} — supersedes an earlier published
            version.
          </p>
        )}
      </header>

      <section className="space-y-2 rounded-md border p-4">
        <h2 className="text-lg font-semibold">Executive Summary</h2>
        {hasScore ? (
          <>
            <p>
              Cumulative Rating:{" "}
              <span className="font-semibold">
                {report.overallPoints} / {report.overallMaxPoints}
              </span>{" "}
              ({report.overallPercentage}%)
            </p>
            <p className="text-muted-foreground text-sm">
              Status:{" "}
              {report.status === "ACKNOWLEDGED"
                ? "Published, acknowledged by employee"
                : report.status === "PUBLISHED"
                  ? "Published"
                  : report.status}
            </p>
          </>
        ) : (
          <p className="text-muted-foreground">Pending — not yet complete.</p>
        )}
      </section>

      <section className="space-y-1">
        <h2 className="text-lg font-semibold">Rating Scale</h2>
        <p className="text-sm">
          {RATING_SCALE.map((r) => `${r.value} ${r.label}`).join("  ·  ")}
        </p>
      </section>

      {report.sections.map((section) => (
        <SectionTable key={section.id} section={section} />
      ))}

      <section className="space-y-1">
        <h2 className="text-lg font-semibold">
          Operational Interventions Details
        </h2>
        {report.operationalInterventions.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            No critical blockers or active operational concerns flagged.
          </p>
        ) : (
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {report.operationalInterventions.map((i) => (
              <li key={i.id}>
                {i.concernStatus === "CONCERN_FLAGGED"
                  ? "Concern flagged"
                  : "Nominal compliance"}
                {i.details && ` — ${i.details}`}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-1">
        <h2 className="text-lg font-semibold">Coaching Directives & Actions</h2>
        {report.coachingActions.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            No custom coaching guidelines recorded.
          </p>
        ) : (
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {report.coachingActions.map((a) => (
              <li key={a.id}>
                <span className="font-medium">{a.title}</span> — {a.description}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="grid grid-cols-2 gap-4 border-t pt-4 text-sm">
        <div>
          <p className="text-muted-foreground">Assessing HR team</p>
          <p className="font-medium">
            {report.publishedBy?.displayName ?? "—"}
          </p>
          <p className="text-muted-foreground">
            Date of validation:{" "}
            {report.publishedAt
              ? format(new Date(report.publishedAt), "yyyy-MM-dd")
              : "—"}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Employee acknowledgement</p>
          <p className="font-medium">
            {report.acknowledgement
              ? `${report.acknowledgement.employee.firstName} ${report.acknowledgement.employee.lastName}`
              : "Not yet acknowledged"}
          </p>
          <p className="text-muted-foreground">
            {report.acknowledgement
              ? `Date of acknowledgement: ${format(new Date(report.acknowledgement.acknowledgedAt), "yyyy-MM-dd")}`
              : "Acknowledgement means receipt, not agreement."}
          </p>
        </div>
      </section>
    </div>
  );
}

export function LedgerReport({ evaluationId }: { evaluationId: string }) {
  const reportQuery = useEvaluationReport(evaluationId);

  if (reportQuery.isPending) return <LoadingState />;
  if (reportQuery.isError) {
    return (
      <ErrorState
        description={reportQuery.error.message}
        onRetry={() => reportQuery.refetch()}
      />
    );
  }

  return <ReportBody report={reportQuery.data} />;
}
