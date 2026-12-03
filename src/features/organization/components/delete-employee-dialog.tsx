"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AlertTriangle, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { Field, FieldLabel } from "@/components/ui/field";
import { useDeleteEmployee } from "@/features/organization/hooks";
import { ApiRequestError } from "@/lib/api/client";
import type { Employee } from "@/features/organization/types";

export function DeleteEmployeeDialog({ employee }: { employee: Employee }) {
  const router = useRouter();
  const deleteEmployee = useDeleteEmployee();
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  const fullName = `${employee.firstName} ${employee.lastName}`;
  const confirmed = confirmText.trim() === fullName;

  async function handleDelete(event: React.MouseEvent<HTMLButtonElement>) {
    // AlertDialogAction is a Dialog.Close under the hood — it closes the
    // modal immediately on click regardless of whether this async request
    // has resolved. Prevent that default so the modal stays open (and the
    // button shows its pending state) until we know whether it succeeded;
    // closing early would leave the user unsure if the delete went through.
    event.preventDefault();
    if (!confirmed) return;
    try {
      const result = await deleteEmployee.mutateAsync(employee.id);
      const parts = [`${fullName} was deleted`];
      const details: string[] = [];
      if (result.deletedEvaluations > 0)
        details.push(`${result.deletedEvaluations} evaluation(s)`);
      if (result.deletedAssignments > 0)
        details.push(`${result.deletedAssignments} assignment(s)`);
      if (result.deletedLoginAccount) details.push("their login account");
      if (details.length > 0) parts.push(`along with ${details.join(", ")}`);
      toast.success(`${parts.join(" ")}.`);
      setOpen(false);
      router.push("/employees");
    } catch (error) {
      toast.error(
        error instanceof ApiRequestError
          ? error.message
          : "Something went wrong.",
      );
    }
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) setConfirmText("");
      }}
    >
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="sm">
          <Trash2 /> Delete
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {fullName}?</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3">
              <Alert variant="destructive">
                <AlertTriangle className="size-4" />
                <AlertTitle>This cannot be undone</AlertTitle>
                <AlertDescription>
                  This permanently deletes the employee record along with every
                  evaluation, rating, and assignment history tied to them, and
                  their login account. If they currently lead other employees,
                  those employees&apos; assignment history will show
                  &quot;Unassigned&quot; instead.
                </AlertDescription>
              </Alert>
              <p>
                If you just want to remove them from active duty while keeping
                their history, set their employment status to Terminated instead
                (via Edit).
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <Field>
          <FieldLabel htmlFor="delete-confirm">
            Type <span className="font-semibold">{fullName}</span> to confirm
          </FieldLabel>
          <Input
            id="delete-confirm"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            autoComplete="off"
          />
        </Field>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={handleDelete}
            disabled={!confirmed || deleteEmployee.isPending}
          >
            <Trash2 />{" "}
            {deleteEmployee.isPending ? "Deleting…" : "Delete permanently"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
