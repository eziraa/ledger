"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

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
import { useDeleteEmployee } from "@/features/organization/hooks";
import { ApiRequestError } from "@/lib/api/client";
import type { Employee } from "@/features/organization/types";

export function DeleteEmployeeDialog({ employee }: { employee: Employee }) {
  const router = useRouter();
  const deleteEmployee = useDeleteEmployee();

  async function handleDelete() {
    try {
      await deleteEmployee.mutateAsync(employee.id);
      toast.success(`${employee.firstName} ${employee.lastName} was deleted.`);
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
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="sm">
          <Trash2 /> Delete
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Delete {employee.firstName} {employee.lastName}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This permanently removes the employee record. It only works if they
            have no team assignments, evaluations, acknowledgements, or login
            account — anything with real history can&apos;t be deleted this way.
            Set their employment status to Terminated instead to remove them
            from active duty while keeping their history intact.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={handleDelete}
            disabled={deleteEmployee.isPending}
          >
            <Trash2 /> Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
