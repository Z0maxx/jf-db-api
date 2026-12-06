import z from "zod";

import { SteamUser } from "#/steam/steam.types";

import { DivisionSchema, DivisionsListSchema } from "./divisions.schemas";

export type DivisionDto = z.infer<typeof DivisionSchema>;

export type DivisionsListDto = z.infer<typeof DivisionsListSchema>;

export type DivisionUsersDto = {
  division: DivisionDto;
  users: SteamUser[];
};

export type ClassDivisionUsersDto = {
  soldier: DivisionUsersDto[];
  demoman: DivisionUsersDto[];
};

export type DivisionValidator = {
  validate(errors: string[], divisions: DivisionsListDto): void;
  getMessages(divisions: DivisionsListDto): string[];
};
