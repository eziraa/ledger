"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Plus, Check } from "lucide-react";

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
import { useCreateTeam, useDepartments } from "@/features/organization/hooks";
import { ApiRequestError } from "@/lib/api/client";

type FormValues = { name: string; code: string; departmentId: string };

export function CreateTeamDialog() {
  const [open, setOpen] = useState(false);
  const departmentsQuery = useDepartments();
  const createTeam = useCreateTeam();
  const form = useForm<FormValues>({
    defaultValues: { name: "", code: "", departmentId: "" },
  });

  async function onSubmit(values: FormValues) {
    if (!values.departmentId) {
      form.setError("departmentId", { message: "Select a department." });
      return;
    }
    try {
      await createTeam.mutateAsync(values);
      toast.success(`${values.name} was created.`);
      form.reset();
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
          <Plus className="size-4" /> New team
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New team</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="team-name">Name</FieldLabel>
              <Input id="team-name" {...form.register("name")} />
              <FieldError errors={[form.formState.errors.name]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="team-code">Code</FieldLabel>
              <Input
                id="team-code"
                placeholder="e.g. FE"
                {...form.register("code")}
              />
              <FieldError errors={[form.formState.errors.code]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="team-department">Department</FieldLabel>
              <Select
                onValueChange={(value) => form.setValue("departmentId", value)}
              >
                <SelectTrigger id="team-department">
                  <SelectValue placeholder="Select…" />
                </SelectTrigger>
                <SelectContent>
                  {departmentsQuery.data?.items.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError errors={[form.formState.errors.departmentId]} />
            </Field>
          </FieldGroup>
          <DialogFooter className="mt-4">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              <Check /> Create
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
