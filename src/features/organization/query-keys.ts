import type { EmployeeListQuery } from "@/features/organization/schemas";

export const organizationKeys = {
  departments: () => ["departments"] as const,
  teams: (departmentId?: string) => ["teams", { departmentId }] as const,
  employees: {
    all: () => ["employees"] as const,
    list: (query: Partial<EmployeeListQuery>) =>
      ["employees", "list", query] as const,
    detail: (id: string) => ["employees", "detail", id] as const,
    assignments: (id: string) =>
      ["employees", "detail", id, "assignments"] as const,
  },
};
