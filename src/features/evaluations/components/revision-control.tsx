"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { History } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { useCreateRevision } from "@/features/evaluations/hooks";
import { ApiRequestError } from "@/lib/api/client";

export function RevisionControl({ evaluationId }: { evaluationId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const createRevision = useCreateRevision(evaluationId);

  async function handleCreate() {
    if (reason.trim().length < 10) {
      toast.error("Provide a reason of at least 10 characters.");
      return;
    }
    try {
      const revision = await createRevision.mutateAsync(reason);
      toast.success("Correction revision created. The original is preserved.");
      setOpen(false);
      router.push(`/evaluations/${revision.id}`);
    } catch (error) {
      toast.error(
        error instanceof ApiRequestError
          ? error.message
          : "Something went wrong.",
      );
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <History /> Create correction revision
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a correction revision</DialogTitle>
        </DialogHeader>
        <Field>
          <FieldLabel htmlFor="revision-reason">Reason</FieldLabel>
          <Textarea
            id="revision-reason"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <FieldDescription>
            This copies all ratings into a new, editable revision and preserves
            the original published review unchanged. Return the specific section
            that needs correction, fix it, then re-approve and re-publish.
          </FieldDescription>
        </Field>
        <DialogFooter className="mt-4">
          <Button onClick={handleCreate} disabled={createRevision.isPending}>
            <History /> Create revision
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
