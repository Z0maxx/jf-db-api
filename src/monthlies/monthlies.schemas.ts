import z from "zod";

import { MonthlyEventType } from "#/db-entities/MonthlyEvent";
import { CreateDivisionMapSchema } from "#/schemas";

export const CreateMonthlyPrizeSchema = z.object({
  divisionId: z.int().positive(),
  keyAmounts: z.array(z.int().positive()),
});

export const CreateMonthlyEventSchema = z.object({
  type: z.enum(Object.values(MonthlyEventType)),
  description: z.string().nonempty(),
  start: z.coerce.date(),
  end: z.coerce.date(),
  maps: z.array(CreateDivisionMapSchema),
  prizes: z.array(CreateMonthlyPrizeSchema),
});

export const MonthlyTimeSubmissionSchema = z.object({
  details: z
    .object({
      timeSeconds: z.number().positive(),
      tempusServerId: z.int().positive(),
    })
    .optional(),
});
