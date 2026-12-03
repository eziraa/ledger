"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, Undo2, Save, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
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
import { SectionStatusBadge } from "@/components/shared/review-status-badge";
import {
  CriterionField,
  type CriterionFieldValue,
} from "@/features/evaluations/components/criterion-field";
import {
  useReturnSection,
  useSaveDraft,
  useSubmitSection,
} from "@/features/evaluations/hooks";
import { ApiRequestError } from "@/lib/api/client";
import type { EvaluationSection } from "@/features/evaluations/types";

const SECTION_TITLE: Record<string, string> = {
  TECHNICAL: "I. Technical Experience Evaluation",
  INTERPERSONAL: "II. Interpersonal & Professional Alignment",
  HR_COMPLIANCE: "III. HR & Organizational Compliance",
};

export function SectionForm({
  evaluationId,
  section,
  canReturn = false,
}: {
  evaluationId: string;
  section: EvaluationSection;
  canReturn?: boolean;
}) {
  const [values, setValues] = useState<Record<string, CriterionFieldValue>>(
    () =>
      Object.fromEntries(
        section.ratings.map((r) => [
          r.criterionId,
          { rating: r.rating, comment: r.comment ?? "" },
        ]),
      ),
  );
  const [dirty, setDirty] = useState(false);

  const saveDraft = useSaveDraft(evaluationId, section.sectionCode);
  const submitSection = useSubmitSection(evaluationId, section.sectionCode);
  const returnSection = useReturnSection(evaluationId, section.sectionCode);
  const [returnReason, setReturnReason] = useState("");
  const [returnOpen, setReturnOpen] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);

  const editable =
    section.status === "NOT_STARTED" ||
    section.status === "DRAFT" ||
    section.status === "RETURNED";
  const ratedCount = Object.values(values).filter(
    (v) => v.rating !== null,
  ).length;
  const total = section.ratings.length;
  const allComplete = section.ratings.every((r) => {
    const v = values[r.criterionId];
    return (
      v?.rating !== null &&
      (!r.criterion.commentRequired || v.comment.trim().length > 0)
    );
  });

  function buildPayload() {
    return section.ratings.map((r) => ({
      criterionId: r.criterionId,
      rating: values[r.criterionId]?.rating ?? null,
      comment: values[r.criterionId]?.comment || null,
    }));
  }

  async function handleSaveDraft() {
    try {
      await saveDraft.mutateAsync(buildPayload());
      toast.success("Draft saved.");
      setDirty(false);
    } catch (error) {
      toast.error(
        error instanceof ApiRequestError
          ? error.message
          : "Something went wrong.",
      );
    }
  }

  async function handleSubmit(event: React.MouseEvent<HTMLButtonElement>) {
    // AlertDialogAction is a Dialog.Close under the hood and would close the
    // modal immediately on click, before this request resolves — prevent
    // that so the user isn't left unsure whether it went through.
    event.preventDefault();
    try {
      if (dirty) {
        await saveDraft.mutateAsync(buildPayload());
      }
      await submitSection.mutateAsync();
      toast.success(`${SECTION_TITLE[section.sectionCode]} submitted.`);
      setSubmitOpen(false);
    } catch (error) {
      toast.error(
        error instanceof ApiRequestError
          ? error.message
          : "Something went wrong.",
      );
    }
  }

  async function handleReturn() {
    if (returnReason.trim().length < 10) {
      toast.error("Provide a reason of at least 10 characters.");
      return;
    }
    try {
      await returnSection.mutateAsync(returnReason);
      toast.success(
        `${SECTION_TITLE[section.sectionCode]} returned for correction.`,
      );
      setReturnReason("");
      setReturnOpen(false);
    } catch (error) {
      toast.error(
        error instanceof ApiRequestError
          ? error.message
          : "Something went wrong.",
      );
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">
          {SECTION_TITLE[section.sectionCode]}
        </h2>
        <div className="flex items-center gap-2">
          <SectionStatusBadge status={section.status} />
          {canReturn && section.status === "SUBMITTED" && (
            <Dialog open={returnOpen} onOpenChange={setReturnOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Undo2 /> Return for correction
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    Return {SECTION_TITLE[section.sectionCode]}
                  </DialogTitle>
                </DialogHeader>
                <Field>
                  <FieldLabel htmlFor={`return-reason-${section.id}`}>
                    Reason
                  </FieldLabel>
                  <Textarea
                    id={`return-reason-${section.id}`}
                    rows={3}
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                  />
                  <FieldDescription>
                    Required — recorded in the audit log.
                  </FieldDescription>
                </Field>
                <DialogFooter className="mt-4">
                  <Button
                    onClick={handleReturn}
                    disabled={returnSection.isPending}
                  >
                    <Undo2 />{" "}
                    {returnSection.isPending ? "Returning…" : "Return"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      {section.status === "RETURNED" && section.returnReason && (
        <Alert variant="destructive">
          <AlertTriangle className="size-4" />
          <AlertTitle>Returned for correction</AlertTitle>
          <AlertDescription>{section.returnReason}</AlertDescription>
        </Alert>
      )}

      <div className="flex items-center gap-3">
        <Progress value={(ratedCount / total) * 100} className="max-w-xs" />
        <span className="text-muted-foreground text-sm">
          {ratedCount} / {total} rated
        </span>
      </div>

      <div className="space-y-3">
        {section.ratings.map((r) => (
          <CriterionField
            key={r.criterionId}
            criterion={r.criterion}
            value={values[r.criterionId] ?? { rating: null, comment: "" }}
            onChange={(v) => {
              setValues((prev) => ({ ...prev, [r.criterionId]: v }));
              setDirty(true);
            }}
            disabled={!editable}
          />
        ))}
      </div>

      {editable && (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={handleSaveDraft}
            disabled={saveDraft.isPending || !dirty}
          >
            <Save /> Save draft
          </Button>
          <AlertDialog open={submitOpen} onOpenChange={setSubmitOpen}>
            <AlertDialogTrigger asChild>
              <Button disabled={!allComplete || submitSection.isPending}>
                <Send /> Submit section
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Submit this section?</AlertDialogTitle>
                <AlertDialogDescription>
                  Once submitted, this section is locked until HR returns it for
                  correction or reopens the cycle.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleSubmit}
                  disabled={submitSection.isPending}
                >
                  <Send /> {submitSection.isPending ? "Submitting…" : "Submit"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          {!allComplete && (
            <span className="text-muted-foreground text-sm">
              Rate every required criterion to enable submit.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
