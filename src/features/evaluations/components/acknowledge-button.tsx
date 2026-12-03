"use client";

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

  async function handleAcknowledge() {
    try {
      await acknowledge.mutateAsync();
      toast.success("Acknowledged.");
    } catch (error) {
      toast.error(
        error instanceof ApiRequestError
          ? error.message
          : "Something went wrong.",
      );
    }
  }

  return (
    <AlertDialog>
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
          <AlertDialogAction onClick={handleAcknowledge}>
            <BadgeCheck /> Acknowledge
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
