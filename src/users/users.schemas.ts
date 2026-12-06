import z from "zod";

export const SetUserDivisionsSchema = z.object({
  userId: z.int().positive(),
  soldierDivisionId: z.int().positive(),
  demomanDivisionId: z.int().positive(),
});

export const SetUserRoleSchema = z.object({
  userId: z.int().positive(),
  roleId: z.int().positive(),
});
