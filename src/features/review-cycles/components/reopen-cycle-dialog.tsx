"use client";

import { useState } from "react";
import { toast } from "sonner";
import { RotateCcw } from "lucide-react";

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
import { useReopenCycle } from "@/features/review-cycles/hooks";
import { ApiRequestError } from "@/lib/api/client";

export function ReopenCycleDialog({ cycleId }: { cycleId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const reopenCycle = useReopenCycle(cycleId);

  async function handleReopen() {
    if (reason.trim().length < 10) {
      toast.error("Provide a reason of at least 10 characters.");
      return;
    }
    try {
      await reopenCycle.mutateAsync(reason);
      toast.success("Cycle reopened.");
      setReason("");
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
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <RotateCcw /> Reopen
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reopen this cycle</DialogTitle>
        </DialogHeader>
        <Field>
          <FieldLabel htmlFor="reopen-reason">Reason</FieldLabel>
          <Textarea
            id="reopen-reason"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <FieldDescription>
            Required — this is recorded in the audit log.
          </FieldDescription>
        </Field>
        <DialogFooter className="mt-4">
          <Button onClick={handleReopen} disabled={reopenCycle.isPending}>
            <RotateCcw /> Reopen
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
