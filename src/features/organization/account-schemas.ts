import { z } from "zod";

export const USER_ROLES = [
  "SYSTEM_ADMIN",
  "HR_ADMIN",
  "HR_REVIEWER",
  "TEAM_LEAD",
  "EMPLOYEE",
] as const;

export const provisionAccountSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("password"),
    roles: z.array(z.enum(USER_ROLES)).min(1, "Select at least one role."),
    password: z.string().min(8, "Password must be at least 8 characters."),
  }),
  z.object({
    mode: z.literal("link"),
    roles: z.array(z.enum(USER_ROLES)).min(1, "Select at least one role."),
  }),
]);

export const setPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8, "Password must be at least 8 characters."),
});
