"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { employeeCreateSchema } from "@/features/organization/schemas";
import {
  useCreateEmployee,
  useDepartments,
} from "@/features/organization/hooks";
import { ApiRequestError } from "@/lib/api/client";
import { z } from "zod";

const formSchema = employeeCreateSchema.extend({
  hireDate: z.string().min(1, "Hire date is required."),
});
type FormValues = z.input<typeof formSchema>;

export function CreateEmployeeDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const departmentsQuery = useDepartments();
  const createEmployee = useCreateEmployee();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      employeeNumber: "",
      firstName: "",
      lastName: "",
      workEmail: "",
      jobTitle: "",
      seniorityLevel: "",
      hireDate: "",
      departmentId: "",
    },
  });

  async function onSubmit(values: FormValues) {
    try {
      const employee = await createEmployee.mutateAsync(values as never);
      toast.success(`${values.firstName} ${values.lastName} was added.`);
      form.reset();
      setOpen(false);
      router.push(`/employees/${employee.id}`);
    } catch (error) {
      if (error instanceof ApiRequestError) {
        toast.error(error.message);
        return;
      }
      toast.error("Something went wrong. Please try again.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="size-4" /> Add employee
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add employee</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel htmlFor="firstName">First name</FieldLabel>
                <Input id="firstName" {...form.register("firstName")} />
                <FieldError errors={[form.formState.errors.firstName]} />
              </Field>
              <Field>
                <FieldLabel htmlFor="lastName">Last name</FieldLabel>
                <Input id="lastName" {...form.register("lastName")} />
                <FieldError errors={[form.formState.errors.lastName]} />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="employeeNumber">Employee number</FieldLabel>
              <Input id="employeeNumber" {...form.register("employeeNumber")} />
              <FieldError errors={[form.formState.errors.employeeNumber]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="workEmail">Work email</FieldLabel>
              <Input
                id="workEmail"
                type="email"
                {...form.register("workEmail")}
              />
              <FieldError errors={[form.formState.errors.workEmail]} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel htmlFor="jobTitle">Job title</FieldLabel>
                <Input id="jobTitle" {...form.register("jobTitle")} />
                <FieldError errors={[form.formState.errors.jobTitle]} />
              </Field>
              <Field>
                <FieldLabel htmlFor="seniorityLevel">Seniority</FieldLabel>
                <Input
                  id="seniorityLevel"
                  placeholder="e.g. Intermediate"
                  {...form.register("seniorityLevel")}
                />
                <FieldError errors={[form.formState.errors.seniorityLevel]} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel htmlFor="hireDate">Hire date</FieldLabel>
                <Input
                  id="hireDate"
                  type="date"
                  {...form.register("hireDate")}
                />
                <FieldError errors={[form.formState.errors.hireDate]} />
              </Field>
              <Field>
                <FieldLabel htmlFor="departmentId">Department</FieldLabel>
                <Select
                  onValueChange={(value) =>
                    form.setValue("departmentId", value, {
                      shouldValidate: true,
                    })
                  }
                >
                  <SelectTrigger id="departmentId">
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
            </div>
          </FieldGroup>
          <DialogFooter className="mt-4">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              <Check />{" "}
              {form.formState.isSubmitting ? "Adding…" : "Add employee"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
