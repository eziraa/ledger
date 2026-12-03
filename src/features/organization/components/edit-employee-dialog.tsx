"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Pencil, Save } from "lucide-react";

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
import { EMPLOYMENT_STATUSES } from "@/features/organization/schemas";
import {
  useDepartments,
  useUpdateEmployee,
} from "@/features/organization/hooks";
import { ApiRequestError } from "@/lib/api/client";
import type { Employee } from "@/features/organization/types";
import type { EmploymentStatus } from "@/generated/prisma/client";

const EMPLOYMENT_STATUS_LABEL: Record<EmploymentStatus, string> = {
  ACTIVE: "Active",
  ON_LEAVE: "On leave",
  CONTRACTOR: "Contractor",
  TERMINATED: "Terminated",
};

type FormValues = {
  firstName: string;
  lastName: string;
  workEmail: string;
  jobTitle: string;
  seniorityLevel: string;
  departmentId: string;
  employmentStatus: EmploymentStatus;
  endDate: string;
};

export function EditEmployeeDialog({ employee }: { employee: Employee }) {
  const [open, setOpen] = useState(false);
  const departmentsQuery = useDepartments();
  const updateEmployee = useUpdateEmployee(employee.id);

  const form = useForm<FormValues>({
    defaultValues: {
      firstName: employee.firstName,
      lastName: employee.lastName,
      workEmail: employee.workEmail,
      jobTitle: employee.jobTitle,
      seniorityLevel: employee.seniorityLevel,
      departmentId: employee.departmentId,
      employmentStatus: employee.employmentStatus,
      endDate: employee.endDate ? employee.endDate.slice(0, 10) : "",
    },
  });

  async function onSubmit(values: FormValues) {
    try {
      await updateEmployee.mutateAsync({
        firstName: values.firstName,
        lastName: values.lastName,
        workEmail: values.workEmail,
        jobTitle: values.jobTitle,
        seniorityLevel: values.seniorityLevel,
        departmentId: values.departmentId,
        employmentStatus: values.employmentStatus,
        endDate: values.endDate || null,
      });
      toast.success(`${values.firstName} ${values.lastName} was updated.`);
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
          <Pencil /> Edit
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit employee</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel htmlFor="edit-firstName">First name</FieldLabel>
                <Input
                  id="edit-firstName"
                  {...form.register("firstName", { required: "Required" })}
                />
                <FieldError errors={[form.formState.errors.firstName]} />
              </Field>
              <Field>
                <FieldLabel htmlFor="edit-lastName">Last name</FieldLabel>
                <Input
                  id="edit-lastName"
                  {...form.register("lastName", { required: "Required" })}
                />
                <FieldError errors={[form.formState.errors.lastName]} />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="edit-workEmail">Work email</FieldLabel>
              <Input
                id="edit-workEmail"
                type="email"
                {...form.register("workEmail", { required: "Required" })}
              />
              <FieldError errors={[form.formState.errors.workEmail]} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel htmlFor="edit-jobTitle">Job title</FieldLabel>
                <Input
                  id="edit-jobTitle"
                  {...form.register("jobTitle", { required: "Required" })}
                />
                <FieldError errors={[form.formState.errors.jobTitle]} />
              </Field>
              <Field>
                <FieldLabel htmlFor="edit-seniorityLevel">Seniority</FieldLabel>
                <Input
                  id="edit-seniorityLevel"
                  {...form.register("seniorityLevel", {
                    required: "Required",
                  })}
                />
                <FieldError errors={[form.formState.errors.seniorityLevel]} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel htmlFor="edit-departmentId">Department</FieldLabel>
                <Select
                  defaultValue={employee.departmentId}
                  onValueChange={(value) =>
                    form.setValue("departmentId", value, {
                      shouldValidate: true,
                    })
                  }
                >
                  <SelectTrigger id="edit-departmentId">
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
              <Field>
                <FieldLabel htmlFor="edit-employmentStatus">
                  Employment status
                </FieldLabel>
                <Select
                  defaultValue={employee.employmentStatus}
                  onValueChange={(value) =>
                    form.setValue(
                      "employmentStatus",
                      value as EmploymentStatus,
                      { shouldValidate: true },
                    )
                  }
                >
                  <SelectTrigger id="edit-employmentStatus">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EMPLOYMENT_STATUSES.map((status) => (
                      <SelectItem key={status} value={status}>
                        {EMPLOYMENT_STATUS_LABEL[status]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="edit-endDate">End date</FieldLabel>
              <Input
                id="edit-endDate"
                type="date"
                {...form.register("endDate")}
              />
              <FieldDescription>
                Only set this once the employee has actually left — leave blank
                otherwise.
              </FieldDescription>
            </Field>
          </FieldGroup>
          <DialogFooter className="mt-4">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              <Save /> Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
