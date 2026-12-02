import type {
  AssignmentType,
  EmploymentStatus,
  OrgUnitStatus,
} from "@/generated/prisma/client";

/**
 * Shapes as they arrive over the wire (JSON — Date becomes an ISO string),
 * not the Prisma model types directly.
 */

export type Department = {
  id: string;
  name: string;
  code: string;
  status: OrgUnitStatus;
};

export type Team = {
  id: string;
  name: string;
  code: string;
  status: OrgUnitStatus;
  departmentId: string;
  department?: Department;
};

export type EmployeeSummary = {
  id: string;
  employeeNumber: string;
  firstName: string;
  lastName: string;
  workEmail: string;
  jobTitle: string;
  seniorityLevel: string;
  employmentStatus: EmploymentStatus;
};

export type EmployeeAssignment = {
  id: string;
  employeeId: string;
  teamId: string;
  team?: Team;
  teamLeadEmployeeId: string | null;
  teamLeadEmployee?: EmployeeSummary | null;
  assignmentType: AssignmentType;
  effectiveFrom: string;
  effectiveTo: string | null;
};

export type Employee = EmployeeSummary & {
  hireDate: string;
  endDate: string | null;
  departmentId: string;
  department?: Department;
  currentAssignment?: EmployeeAssignment | null;
};

export type PaginatedResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};
