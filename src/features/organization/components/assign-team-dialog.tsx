"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ArrowLeftRight, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useCreateAssignment,
  useEmployees,
  useTeams,
} from "@/features/organization/hooks";
import { ApiRequestError } from "@/lib/api/client";

type FormValues = {
  teamId: string;
  teamLeadEmployeeId: string;
  effectiveFrom: string;
};

export function AssignTeamDialog({ employeeId }: { employeeId: string }) {
  const [open, setOpen] = useState(false);
  const teamsQuery = useTeams();
  const employeesQuery = useEmployees({ page: 1, pageSize: 100 });
  const createAssignment = useCreateAssignment(employeeId);

  const form = useForm<FormValues>({
    defaultValues: {
      teamId: "",
      teamLeadEmployeeId: "",
      effectiveFrom: new Date().toISOString().slice(0, 10),
    },
  });

  async function onSubmit(values: FormValues) {
    if (!values.teamId) {
      form.setError("teamId", { message: "Select a team." });
      return;
    }
    try {
      await createAssignment.mutateAsync({
        teamId: values.teamId,
        teamLeadEmployeeId: values.teamLeadEmployeeId || null,
        assignmentType: "PRIMARY",
        effectiveFrom: values.effectiveFrom,
      });
      toast.success("Assignment updated.");
      form.reset();
      setOpen(false);
    } catch (error) {
      if (error instanceof ApiRequestError) {
        toast.error(error.message);
        return;
      }
      toast.error("Something went wrong. Please try again.");
    }
  }

  const otherEmployees =
    employeesQuery.data?.items.filter((e) => e.id !== employeeId) ?? [];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <ArrowLeftRight /> Change team assignment
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Change team assignment</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="teamId">Team</FieldLabel>
              <Select onValueChange={(value) => form.setValue("teamId", value)}>
                <SelectTrigger id="teamId">
                  <SelectValue placeholder="Select a team…" />
                </SelectTrigger>
                <SelectContent>
                  {teamsQuery.data?.items.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name} ({t.department?.name})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError errors={[form.formState.errors.teamId]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="teamLeadEmployeeId">Team Lead</FieldLabel>
              <Select
                onValueChange={(value) =>
                  form.setValue("teamLeadEmployeeId", value)
                }
              >
                <SelectTrigger id="teamLeadEmployeeId">
                  <SelectValue placeholder="No Team Lead" />
                </SelectTrigger>
                <SelectContent>
                  {otherEmployees.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.firstName} {e.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldDescription>
                An employee can never be set as their own Team Lead — the server
                rejects it.
              </FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="effectiveFrom">Effective from</FieldLabel>
              <Input
                id="effectiveFrom"
                type="date"
                {...form.register("effectiveFrom")}
              />
              <FieldDescription>
                Any current assignment ends exactly on this date — history is
                preserved, not overwritten.
              </FieldDescription>
            </Field>
          </FieldGroup>
          <DialogFooter className="mt-4">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              <Check /> Save assignment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
