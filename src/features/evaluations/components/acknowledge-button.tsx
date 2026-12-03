"use client";

import { useState } from "react";
import { toast } from "sonner";
import { BadgeCheck } from "lucide-react";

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
import { useAcknowledgeEvaluation } from "@/features/evaluations/hooks";
import { ApiRequestError } from "@/lib/api/client";

export function AcknowledgeButton({ evaluationId }: { evaluationId: string }) {
  const acknowledge = useAcknowledgeEvaluation(evaluationId);
  const [open, setOpen] = useState(false);

  async function handleAcknowledge(event: React.MouseEvent<HTMLButtonElement>) {
    // AlertDialogAction is a Dialog.Close under the hood and would close the
    // modal immediately on click, before this request resolves — prevent
    // that so the user isn't left unsure whether it went through.
    event.preventDefault();
    try {
      await acknowledge.mutateAsync();
      toast.success("Acknowledged.");
      setOpen(false);
    } catch (error) {
      toast.error(
        error instanceof ApiRequestError
          ? error.message
          : "Something went wrong.",
      );
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button disabled={acknowledge.isPending}>
          <BadgeCheck /> Acknowledge receipt
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Acknowledge this review?</AlertDialogTitle>
          <AlertDialogDescription>
            This confirms you have received and read this review. It does not
            mean you agree with its contents.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleAcknowledge}
            disabled={acknowledge.isPending}
          >
            <BadgeCheck />{" "}
            {acknowledge.isPending ? "Acknowledging…" : "Acknowledge"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
