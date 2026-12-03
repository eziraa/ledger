"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Pencil, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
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
import { useUpdateCriterion } from "@/features/criteria/hooks";
import { ApiRequestError } from "@/lib/api/client";
import type { KpiCriterion } from "@/features/criteria/types";

type FormValues = {
  name: string;
  description: string;
  maxPoints: string;
  required: boolean;
  active: boolean;
};

export function EditCriterionDialog({
  criteriaSetId,
  criterion,
}: {
  criteriaSetId: string;
  criterion: KpiCriterion;
}) {
  const [open, setOpen] = useState(false);
  const updateCriterion = useUpdateCriterion(criteriaSetId);
  const form = useForm<FormValues>({
    defaultValues: {
      name: criterion.name,
      description: criterion.description,
      maxPoints: criterion.maxPoints,
      required: criterion.required,
      active: criterion.active,
    },
  });
  const required = useWatch({ control: form.control, name: "required" });
  const active = useWatch({ control: form.control, name: "active" });

  async function onSubmit(values: FormValues) {
    try {
      await updateCriterion.mutateAsync({
        criterionId: criterion.id,
        data: { ...values, maxPoints: Number(values.maxPoints) },
      });
      toast.success(`${values.name} updated.`);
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
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Edit ${criterion.name}`}
        >
          <Pencil className="size-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit criterion</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="crit-name">Name</FieldLabel>
              <Input
                id="crit-name"
                {...form.register("name", { required: "Required" })}
              />
              <FieldError errors={[form.formState.errors.name]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="crit-description">Description</FieldLabel>
              <Textarea
                id="crit-description"
                rows={3}
                {...form.register("description")}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="crit-maxPoints">Max points</FieldLabel>
              <Input
                id="crit-maxPoints"
                type="number"
                step="0.1"
                min="0"
                {...form.register("maxPoints", { required: "Required" })}
              />
              <FieldError errors={[form.formState.errors.maxPoints]} />
            </Field>
            <Field orientation="horizontal">
              <FieldLabel htmlFor="crit-required">Required</FieldLabel>
              <Switch
                id="crit-required"
                checked={required}
                onCheckedChange={(v) => form.setValue("required", v)}
              />
            </Field>
            <Field orientation="horizontal">
              <FieldLabel htmlFor="crit-active">Active</FieldLabel>
              <Switch
                id="crit-active"
                checked={active}
                onCheckedChange={(v) => form.setValue("active", v)}
              />
            </Field>
          </FieldGroup>
          <DialogFooter className="mt-4">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              <Save /> Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
