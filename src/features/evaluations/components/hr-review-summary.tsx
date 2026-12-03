"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, Circle, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  useApproveEvaluation,
  usePublishEvaluation,
} from "@/features/evaluations/hooks";
import { ApiRequestError } from "@/lib/api/client";
import type { EvaluationDetail } from "@/features/evaluations/types";

const SECTION_LABEL: Record<string, string> = {
  TECHNICAL: "Technical Experience",
  INTERPERSONAL: "Interpersonal & Professional Alignment",
  HR_COMPLIANCE: "HR & Organizational Compliance",
};

export function HrReviewSummary({
  evaluation,
}: {
  evaluation: EvaluationDetail;
}) {
  const approve = useApproveEvaluation(evaluation.id);
  const publish = usePublishEvaluation(evaluation.id);
  const [approveOpen, setApproveOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);

  const allSubmitted = evaluation.sections.every(
    (s) => s.status === "SUBMITTED" || s.status === "APPROVED",
  );
  const canApprove =
    allSubmitted &&
    (evaluation.status === "TEAM_LEAD_SUBMITTED" ||
      evaluation.status === "RETURNED");
  const canPublish = evaluation.status === "HR_APPROVED";

  async function handleApprove(event: React.MouseEvent<HTMLButtonElement>) {
    // AlertDialogAction is a Dialog.Close under the hood and would close the
    // modal immediately on click, before this request resolves — prevent
    // that so the user isn't left unsure whether it went through.
    event.preventDefault();
    try {
      await approve.mutateAsync();
      toast.success("Review approved.");
      setApproveOpen(false);
    } catch (error) {
      toast.error(
        error instanceof ApiRequestError
          ? error.message
          : "Something went wrong.",
      );
    }
  }

  async function handlePublish(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    try {
      await publish.mutateAsync();
      toast.success("Review published.");
      setPublishOpen(false);
    } catch (error) {
      toast.error(
        error instanceof ApiRequestError
          ? error.message
          : "Something went wrong.",
      );
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Review completeness</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-1 text-sm">
          {evaluation.sections.map((s) => (
            <li key={s.sectionCode} className="flex items-center gap-2">
              {s.status === "SUBMITTED" || s.status === "APPROVED" ? (
                <CheckCircle2 className="size-4 text-green-600" />
              ) : (
                <Circle className="text-muted-foreground size-4" />
              )}
              {SECTION_LABEL[s.sectionCode]} —{" "}
              {s.status.toLowerCase().replace("_", " ")}
            </li>
          ))}
        </ul>

        {evaluation.overallPoints !== null && (
          <div className="rounded-md border p-3 text-sm">
            <p className="font-medium">
              Cumulative rating: {evaluation.overallPoints} /{" "}
              {evaluation.overallMaxPoints} ({evaluation.overallPercentage}%)
            </p>
            {evaluation.reviewCycle.scoringConfig.isProvisional && (
              <p className="text-muted-foreground mt-1">
                Provisional — this scoring formula is pending HR/leadership
                sign-off.
              </p>
            )}
          </div>
        )}

        <div className="flex gap-2">
          <AlertDialog open={approveOpen} onOpenChange={setApproveOpen}>
            <AlertDialogTrigger asChild>
              <Button disabled={!canApprove || approve.isPending}>
                <CheckCircle2 /> Validate & approve
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Approve this review?</AlertDialogTitle>
                <AlertDialogDescription>
                  This calculates the cumulative rating from the submitted
                  sections and moves the review to HR-approved status.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleApprove}
                  disabled={approve.isPending}
                >
                  <CheckCircle2 />{" "}
                  {approve.isPending ? "Approving…" : "Approve"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog open={publishOpen} onOpenChange={setPublishOpen}>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                disabled={!canPublish || publish.isPending}
              >
                <Send /> Publish
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Publish this review?</AlertDialogTitle>
                <AlertDialogDescription>
                  This finalizes and locks the review.
                  {evaluation.reviewCycle.scoringConfig.isProvisional &&
                    " The employee portal, once enabled, will show the cumulative rating as provisional."}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handlePublish}
                  disabled={publish.isPending}
                >
                  <Send /> {publish.isPending ? "Publishing…" : "Publish"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
  );
}
