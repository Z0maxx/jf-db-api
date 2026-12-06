import { ValidationError } from "#/errors";
import { steamService } from "#/steam/steam.service";

import { DivisionsHaveUsersError, UnassignedDivisionsDeletedError } from "./divisions.errors";
import { divisionsRepository } from "./divisions.repository";
import {
  DivisionsListDto,
  DivisionDto,
  DivisionValidator,
  ClassDivisionUsersDto,
} from "./divisions.types";
import { divisionUniqueNameValidator } from "./validators/division-unique-name.validator";

export const divisionsService = {
  async getAllDivisionsAsync(): Promise<DivisionsListDto> {
    const divisions = await divisionsRepository.getAllDivisionsAsync();
    const groups = Object.groupBy(divisions, (d) => d.type);
    return {
      soldier: groups.soldier!.map(({ id, name, color }) => ({ id, name, color })),
      demoman: groups.demoman!.map(({ id, name, color }) => ({ id, name, color })),
    };
  },

  async getAllDivisionUsersAsync(): Promise<ClassDivisionUsersDto> {
    const divisions = await divisionsRepository.getAllDivisionsWithUsersAsync();
    const groups = Object.groupBy(divisions, (d) => d.type);
    const [soldier, demoman] = [groups.soldier, groups.demoman].map(
      async (d) =>
        await Promise.all(
          d!.map(async ({ name, color, userCollection }) => {
            const users = await steamService.getUsersAsync(
              userCollection.$.map((u) => u.steam64Id),
            );
            return {
              users: Array.from(users.values()),
              division: {
                name,
                color,
              },
            };
          }),
        ),
    );

    return {
      soldier: await soldier,
      demoman: await demoman,
    };
  },

  async setDivisionsAsync(divisions: DivisionsListDto) {
    validate([divisionUniqueNameValidator], divisions);
    checkUnassignedDivisions(divisions);
    await checkDeletedDivisionsHaveNoUsersAsync(divisions);
    await divisionsRepository.setDivisionsAsync(divisions);
  },
};

async function checkDeletedDivisionsHaveNoUsersAsync(divisions: DivisionsListDto) {
  const divisionsMap = new Map<string, DivisionDto>([
    ...divisions.soldier.map((d) => [d.name, d] as const),
    ...divisions.demoman.map((d) => [d.name, d] as const),
  ]);

  const existing = await divisionsRepository.getAllDivisionsAsync();
  const deletedNames = existing.filter((e) => !divisionsMap.get(e.name)).map((d) => d.name);
  const deletedDivisions = await divisionsRepository.getDivisionsByNameAsync(deletedNames);
  const deletedWithUsers = deletedDivisions
    .filter((d) => d.userCollection.$.length > 0)
    .map((d) => d.name);
  if (deletedWithUsers.length > 0) {
    throw new DivisionsHaveUsersError(deletedWithUsers);
  }
}

function checkUnassignedDivisions(divisions: DivisionsListDto) {
  const deleted: string[] = [];
  if (!divisions.soldier.find((d) => d.name === "Unassigned Soldier")) {
    deleted.push("Unassigned Soldier");
  }

  if (!divisions.demoman.find((d) => d.name === "Unassigned Demoman")) {
    deleted.push("Unassigned Demoman");
  }

  if (deleted.length > 0) {
    throw new UnassignedDivisionsDeletedError(deleted);
  }
}

function validate(validators: DivisionValidator[], divisions: DivisionsListDto) {
  const errors: string[] = [];
  validators.forEach((v) => v.validate(errors, divisions));
  if (errors.length > 0) {
    throw new ValidationError(errors);
  }
}
