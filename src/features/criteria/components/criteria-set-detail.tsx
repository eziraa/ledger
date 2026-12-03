"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Send, Target } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeading } from "@/components/shared/page-heading";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ErrorState, LoadingState } from "@/components/shared/data-states";
import {
  useCriteriaSet,
  usePublishCriteriaSet,
} from "@/features/criteria/hooks";
import { EditCriterionDialog } from "@/features/criteria/components/edit-criterion-dialog";
import { ApiRequestError } from "@/lib/api/client";
import type { KpiCriterion } from "@/features/criteria/types";
import type { SectionCode } from "@/generated/prisma/client";

const SECTION_LABEL: Record<SectionCode, string> = {
  TECHNICAL: "I. Technical Experience Evaluation",
  INTERPERSONAL: "II. Interpersonal & Professional Alignment",
  HR_COMPLIANCE: "III. HR & Organizational Compliance",
};

function SectionTable({
  criteriaSetId,
  sectionCode,
  criteria,
  editable,
}: {
  criteriaSetId: string;
  sectionCode: SectionCode;
  criteria: KpiCriterion[];
  editable: boolean;
}) {
  if (criteria.length === 0) return null;
  const totalMaxPoints = criteria.reduce(
    (sum, c) => sum + Number(c.maxPoints),
    0,
  );

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-semibold">{SECTION_LABEL[sectionCode]}</h2>
        <span className="text-muted-foreground text-sm">
          {totalMaxPoints} pts total
        </span>
      </div>
      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Criterion</TableHead>
              <TableHead>Max points</TableHead>
              <TableHead>Required</TableHead>
              <TableHead>Active</TableHead>
              {editable && <TableHead className="w-10" />}
            </TableRow>
          </TableHeader>
          <TableBody>
            {criteria.map((c) => (
              <TableRow
                key={c.id}
                className={c.active ? undefined : "opacity-50"}
              >
                <TableCell>
                  <div className="font-medium">{c.name}</div>
                  <div className="text-muted-foreground text-sm">
                    {c.description}
                  </div>
                </TableCell>
                <TableCell>{c.maxPoints}</TableCell>
                <TableCell>{c.required ? "Yes" : "No"}</TableCell>
                <TableCell>{c.active ? "Yes" : "No"}</TableCell>
                {editable && (
                  <TableCell>
                    <EditCriterionDialog
                      criteriaSetId={criteriaSetId}
                      criterion={c}
                    />
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export function CriteriaSetDetail({ id }: { id: string }) {
  const setQuery = useCriteriaSet(id);
  const publishSet = usePublishCriteriaSet(id);
  const [publishing, setPublishing] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);

  if (setQuery.isPending) return <LoadingState />;
  if (setQuery.isError) {
    return (
      <ErrorState
        description={setQuery.error.message}
        onRetry={() => setQuery.refetch()}
      />
    );
  }

  const set = setQuery.data;
  const criteria = set.criteria ?? [];
  const editable = set.status === "DRAFT";
  const totalPoints = criteria.reduce((sum, c) => sum + Number(c.maxPoints), 0);

  async function handlePublish(event: React.MouseEvent<HTMLButtonElement>) {
    // AlertDialogAction is a Dialog.Close under the hood and would close
    // the modal immediately on click, before this request resolves —
    // prevent that so the user isn't left unsure whether it went through.
    event.preventDefault();
    setPublishing(true);
    try {
      await publishSet.mutateAsync();
      toast.success(`${set.name} is now published and immutable.`);
      setPublishOpen(false);
    } catch (error) {
      toast.error(
        error instanceof ApiRequestError
          ? error.message
          : "Something went wrong.",
      );
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <PageHeading
            icon={
              <Target
                className="text-muted-foreground size-6 shrink-0"
                aria-hidden
              />
            }
          >
            {set.name}
          </PageHeading>
          <p className="text-muted-foreground text-sm">
            {criteria.length} criteria · {totalPoints} total points
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={set.status === "PUBLISHED" ? "default" : "outline"}>
            {set.status}
          </Badge>
          {editable && (
            <AlertDialog open={publishOpen} onOpenChange={setPublishOpen}>
              <AlertDialogTrigger asChild>
                <Button disabled={criteria.length === 0}>
                  <Send /> Publish
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Publish this criteria set?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Once published, this set becomes immutable — it can be
                    referenced by review cycles and its historical results stay
                    reproducible. To make further changes, clone it into a new
                    draft instead.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handlePublish}
                    disabled={publishing}
                  >
                    <Send /> {publishing ? "Publishing…" : "Publish"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>

      <SectionTable
        criteriaSetId={id}
        sectionCode="TECHNICAL"
        criteria={criteria.filter((c) => c.sectionCode === "TECHNICAL")}
        editable={editable}
      />
      <SectionTable
        criteriaSetId={id}
        sectionCode="INTERPERSONAL"
        criteria={criteria.filter((c) => c.sectionCode === "INTERPERSONAL")}
        editable={editable}
      />
      <SectionTable
        criteriaSetId={id}
        sectionCode="HR_COMPLIANCE"
        criteria={criteria.filter((c) => c.sectionCode === "HR_COMPLIANCE")}
        editable={editable}
      />
    </div>
  );
}
