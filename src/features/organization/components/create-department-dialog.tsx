"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { departmentCreateSchema } from "@/features/organization/schemas";
import { useCreateDepartment } from "@/features/organization/hooks";
import { ApiRequestError } from "@/lib/api/client";
import type { z } from "zod";

type FormValues = z.infer<typeof departmentCreateSchema>;

export function CreateDepartmentDialog() {
  const [open, setOpen] = useState(false);
  const createDepartment = useCreateDepartment();
  const form = useForm<FormValues>({
    resolver: zodResolver(departmentCreateSchema),
    defaultValues: { name: "", code: "" },
  });

  async function onSubmit(values: FormValues) {
    try {
      await createDepartment.mutateAsync(values);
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
          <Plus className="size-4" /> New department
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New department</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="dept-name">Name</FieldLabel>
              <Input id="dept-name" {...form.register("name")} />
              <FieldError errors={[form.formState.errors.name]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="dept-code">Code</FieldLabel>
              <Input
                id="dept-code"
                placeholder="e.g. ENG"
                {...form.register("code")}
              />
              <FieldError errors={[form.formState.errors.code]} />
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
