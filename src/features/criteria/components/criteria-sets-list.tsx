"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Plus, Target, Check } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeading } from "@/components/shared/page-heading";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/data-states";
import {
  useCreateCriteriaSet,
  useCriteriaSets,
} from "@/features/criteria/hooks";
import { ApiRequestError } from "@/lib/api/client";

function CreateCriteriaSetDialog() {
  const [open, setOpen] = useState(false);
  const setsQuery = useCriteriaSets();
  const createSet = useCreateCriteriaSet();
  const form = useForm<{ name: string; cloneFromId: string }>({
    defaultValues: { name: "", cloneFromId: "" },
  });

  async function onSubmit(values: { name: string; cloneFromId: string }) {
    try {
      await createSet.mutateAsync({
        name: values.name,
        cloneFromId: values.cloneFromId || undefined,
      });
      toast.success(`${values.name} was created as a draft.`);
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
          <Plus className="size-4" /> New criteria set
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New criteria set</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="set-name">Name</FieldLabel>
              <Input
                id="set-name"
                {...form.register("name", { required: "Required" })}
              />
              <FieldError errors={[form.formState.errors.name]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="set-clone">Start from</FieldLabel>
              <Select
                onValueChange={(value) => form.setValue("cloneFromId", value)}
              >
                <SelectTrigger id="set-clone">
                  <SelectValue placeholder="Blank set" />
                </SelectTrigger>
                <SelectContent>
                  {setsQuery.data?.items.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      Clone {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldDescription>
                Cloning copies every criterion into a new, editable draft.
                Published sets are never modified in place.
              </FieldDescription>
            </Field>
          </FieldGroup>
          <DialogFooter className="mt-4">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              <Check /> Create draft
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function CriteriaSetsList() {
  const setsQuery = useCriteriaSets();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <PageHeading
          icon={
            <Target
              className="text-muted-foreground size-6 shrink-0"
              aria-hidden
            />
          }
        >
          KPI Criteria
        </PageHeading>
        <CreateCriteriaSetDialog />
      </div>

      {setsQuery.isPending && <LoadingState />}
      {setsQuery.isError && (
        <ErrorState
          description={setsQuery.error.message}
          onRetry={() => setsQuery.refetch()}
        />
      )}
      {setsQuery.data && setsQuery.data.items.length === 0 && (
        <EmptyState
          title="No criteria sets yet"
          description="Create one to get started."
        />
      )}
      {setsQuery.data && setsQuery.data.items.length > 0 && (
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Criteria</TableHead>
                <TableHead>Published</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {setsQuery.data.items.map((set) => (
                <TableRow key={set.id} className="hover:bg-muted/50">
                  <TableCell>
                    <Link
                      href={`/criteria/${set.id}`}
                      className="font-medium hover:underline"
                    >
                      {set.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        set.status === "PUBLISHED" ? "default" : "outline"
                      }
                    >
                      {set.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{set._count?.criteria ?? 0}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {set.publishedAt
                      ? new Date(set.publishedAt).toLocaleDateString()
                      : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
