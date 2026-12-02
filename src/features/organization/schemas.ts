import { z } from "zod";

export const departmentCreateSchema = z.object({
  name: z.string().trim().min(1).max(200),
  code: z
    .string()
    .trim()
    .min(1)
    .max(20)
    .regex(/^[A-Z0-9_-]+$/, "Use uppercase letters, numbers, - or _ only."),
});
export const departmentUpdateSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
});

export const teamCreateSchema = z.object({
  name: z.string().trim().min(1).max(200),
  code: z
    .string()
    .trim()
    .min(1)
    .max(20)
    .regex(/^[A-Z0-9_-]+$/, "Use uppercase letters, numbers, - or _ only."),
  departmentId: z.string().min(1),
});
export const teamUpdateSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
});

export const EMPLOYMENT_STATUSES = [
  "ACTIVE",
  "ON_LEAVE",
  "CONTRACTOR",
  "TERMINATED",
] as const;

export const employeeCreateSchema = z.object({
  employeeNumber: z.string().trim().min(1).max(50),
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  workEmail: z.string().trim().toLowerCase().email().max(200),
  jobTitle: z.string().trim().min(1).max(150),
  seniorityLevel: z.string().trim().min(1).max(100),
  hireDate: z.coerce.date(),
  departmentId: z.string().min(1),
});

export const employeeUpdateSchema = z.object({
  firstName: z.string().trim().min(1).max(100).optional(),
  lastName: z.string().trim().min(1).max(100).optional(),
  workEmail: z.string().trim().toLowerCase().email().max(200).optional(),
  jobTitle: z.string().trim().min(1).max(150).optional(),
  seniorityLevel: z.string().trim().min(1).max(100).optional(),
  employmentStatus: z.enum(EMPLOYMENT_STATUSES).optional(),
  endDate: z.coerce.date().nullable().optional(),
  departmentId: z.string().min(1).optional(),
});

export const assignmentCreateSchema = z.object({
  teamId: z.string().min(1),
  teamLeadEmployeeId: z.string().min(1).nullable().optional(),
  assignmentType: z.enum(["PRIMARY", "ADDITIONAL"]).default("PRIMARY"),
  effectiveFrom: z.coerce.date(),
});

export const employeeListQuerySchema = z.object({
  q: z.string().trim().optional(),
  departmentId: z.string().optional(),
  teamId: z.string().optional(),
  employmentStatus: z.enum(EMPLOYMENT_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type EmployeeListQuery = z.infer<typeof employeeListQuerySchema>;
