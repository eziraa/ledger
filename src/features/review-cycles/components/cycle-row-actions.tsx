"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PlayCircle, Lock, Archive } from "lucide-react";

import { Button } from "@/components/ui/button";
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
  useArchiveCycle,
  useCloseCycle,
  useOpenCycle,
} from "@/features/review-cycles/hooks";
import { ReopenCycleDialog } from "@/features/review-cycles/components/reopen-cycle-dialog";
import { ApiRequestError } from "@/lib/api/client";
import type { ReviewCycle } from "@/features/review-cycles/types";

function ConfirmActionButton({
  label,
  icon,
  title,
  description,
  onConfirm,
  pending,
}: {
  label: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  /** Resolves to whether the action succeeded, so the dialog knows whether
   * it's safe to close. */
  onConfirm: () => Promise<boolean>;
  pending: boolean;
}) {
  const [open, setOpen] = useState(false);

  async function handleConfirm(event: React.MouseEvent<HTMLButtonElement>) {
    // AlertDialogAction is a Dialog.Close under the hood and would close
    // the modal immediately on click, before this request resolves —
    // prevent that so the user isn't left unsure whether it went through.
    event.preventDefault();
    const success = await onConfirm();
    if (success) setOpen(false);
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm">
          {icon}
          {label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm} disabled={pending}>
            {icon}
            {pending ? "Working…" : "Confirm"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function CycleRowActions({ cycle }: { cycle: ReviewCycle }) {
  const openCycle = useOpenCycle(cycle.id);
  const closeCycle = useCloseCycle(cycle.id);
  const archiveCycle = useArchiveCycle(cycle.id);

  async function withToast(
    action: () => Promise<unknown>,
    successMessage: string,
  ): Promise<boolean> {
    try {
      await action();
      toast.success(successMessage);
      return true;
    } catch (error) {
      toast.error(
        error instanceof ApiRequestError
          ? error.message
          : "Something went wrong.",
      );
      return false;
    }
  }

  return (
    <div className="flex justify-end gap-2">
      {cycle.status === "DRAFT" && (
        <ConfirmActionButton
          label="Open"
          icon={<PlayCircle />}
          title="Open this review cycle?"
          description="This generates an evaluation for every eligible active employee using this cycle's criteria and scoring snapshot. Team Leads and HR will be able to start entering ratings."
          onConfirm={() =>
            withToast(() => openCycle.mutateAsync(), "Cycle opened.")
          }
          pending={openCycle.isPending}
        />
      )}
      {(cycle.status === "OPEN" ||
        cycle.status === "IN_PROGRESS" ||
        cycle.status === "CLOSING") && (
        <ConfirmActionButton
          label="Close"
          icon={<Lock />}
          title="Close this review cycle?"
          description="Ordinary submissions will be locked. This can be undone with Reopen if needed."
          onConfirm={() =>
            withToast(() => closeCycle.mutateAsync(), "Cycle closed.")
          }
          pending={closeCycle.isPending}
        />
      )}
      {cycle.status === "CLOSED" && (
        <>
          <ReopenCycleDialog cycleId={cycle.id} />
          <ConfirmActionButton
            label="Archive"
            icon={<Archive />}
            title="Archive this review cycle?"
            description="The cycle becomes a read-only historical record."
            onConfirm={() =>
              withToast(() => archiveCycle.mutateAsync(), "Cycle archived.")
            }
            pending={archiveCycle.isPending}
          />
        </>
      )}
    </div>
  );
}
