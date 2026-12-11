import z from "zod";

import { TournamentEventType } from "#/db-entities/TournamentEvent";
import { TournamentPrizeUnit } from "#/db-entities/TournamentPrize";

export const CreateTournamentParticipantSchema = z.object({
  userId: z.int().positive(),
  alias: z.string().max(30).optional(),
});

export const CreateTournamentEventSchema = z.object({
  type: z.enum(Object.values(TournamentEventType)),
  description: z.string().nonempty(),
  start: z.coerce.date(),
  maps: z.array(z.string().nonempty().max(100)),
  participants: z.array(CreateTournamentParticipantSchema),
  prizes: z.array(
    z.object({
      amount: z.int().positive(),
      unit: z.enum(["usd", "key"]),
    }),
  ),
});

export const SetTournamentMatchupsSchema = z.object({
  format: z.enum(["linear", "alternating"]),
  matchups: z.array(
    z.object({
      participantIds: z.array(z.int().positive()).length(2),
    }),
  ),
});

export const SetTournamentMatchupWinnerSchema = z.object({
  matchupId: z.int().positive(),
  winnerIndex: z.union([z.literal(0), z.literal(1)]),
});

export const TournamentPrizeSchema = z.object({
  amount: z.int().positive(),
  unit: z.enum(Object.values(TournamentPrizeUnit)),
});