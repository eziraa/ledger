"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Plus } from "lucide-react";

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
import { useCriteriaSets } from "@/features/criteria/hooks";
import { useScoringConfigs } from "@/features/criteria/hooks";
import { useCreateReviewCycle } from "@/features/review-cycles/hooks";
import { ApiRequestError } from "@/lib/api/client";

type FormValues = {
  name: string;
  periodStart: string;
  periodEnd: string;
  opensAt: string;
  dueAt: string;
  closesAt: string;
  criteriaSetId: string;
  scoringConfigId: string;
};

export function CreateReviewCycleDialog() {
  const [open, setOpen] = useState(false);
  const criteriaSetsQuery = useCriteriaSets();
  const scoringConfigsQuery = useScoringConfigs();
  const createCycle = useCreateReviewCycle();
  const form = useForm<FormValues>({
    defaultValues: {
      name: "",
      periodStart: "",
      periodEnd: "",
      opensAt: "",
      dueAt: "",
      closesAt: "",
      criteriaSetId: "",
      scoringConfigId: "",
    },
  });

  const publishedCriteriaSets =
    criteriaSetsQuery.data?.items.filter((s) => s.status === "PUBLISHED") ?? [];
  const publishedScoringConfigs =
    scoringConfigsQuery.data?.items.filter((s) => s.status === "PUBLISHED") ??
    [];

  async function onSubmit(values: FormValues) {
    if (!values.criteriaSetId || !values.scoringConfigId) {
      if (!values.criteriaSetId)
        form.setError("criteriaSetId", { message: "Required" });
      if (!values.scoringConfigId)
        form.setError("scoringConfigId", { message: "Required" });
      return;
    }
    try {
      await createCycle.mutateAsync(values);
      toast.success(`${values.name} was created as a draft cycle.`);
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
        <Button>
          <Plus className="size-4" /> New cycle
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New review cycle</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="cycle-name">Name</FieldLabel>
              <Input
                id="cycle-name"
                placeholder="e.g. December 2026"
                {...form.register("name", { required: "Required" })}
              />
              <FieldError errors={[form.formState.errors.name]} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel htmlFor="periodStart">Period start</FieldLabel>
                <Input
                  id="periodStart"
                  type="date"
                  {...form.register("periodStart", { required: true })}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="periodEnd">Period end</FieldLabel>
                <Input
                  id="periodEnd"
                  type="date"
                  {...form.register("periodEnd", { required: true })}
                />
              </Field>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Field>
                <FieldLabel htmlFor="opensAt">Opens</FieldLabel>
                <Input
                  id="opensAt"
                  type="date"
                  {...form.register("opensAt", { required: true })}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="dueAt">Due</FieldLabel>
                <Input
                  id="dueAt"
                  type="date"
                  {...form.register("dueAt", { required: true })}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="closesAt">Closes</FieldLabel>
                <Input
                  id="closesAt"
                  type="date"
                  {...form.register("closesAt", { required: true })}
                />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="criteriaSetId">Criteria set</FieldLabel>
              <Select
                onValueChange={(value) => form.setValue("criteriaSetId", value)}
              >
                <SelectTrigger id="criteriaSetId">
                  <SelectValue placeholder="Select a published set…" />
                </SelectTrigger>
                <SelectContent>
                  {publishedCriteriaSets.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError errors={[form.formState.errors.criteriaSetId]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="scoringConfigId">Scoring config</FieldLabel>
              <Select
                onValueChange={(value) =>
                  form.setValue("scoringConfigId", value)
                }
              >
                <SelectTrigger id="scoringConfigId">
                  <SelectValue placeholder="Select a published config…" />
                </SelectTrigger>
                <SelectContent>
                  {publishedScoringConfigs.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} {s.isProvisional ? "(provisional)" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError errors={[form.formState.errors.scoringConfigId]} />
            </Field>
          </FieldGroup>
          <DialogFooter className="mt-4">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              Create draft
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
