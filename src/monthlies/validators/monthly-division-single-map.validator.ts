import { getDuplicates } from "#/util";

import { MonthlyEventValidator, CreateMonthlyEventDto } from "../monthlies.types";

export const monthlyDivisionSingleMapValidator: MonthlyEventValidator<number> = {
  validate(errors: string[], event: CreateMonthlyEventDto) {
    const duplicates = getDuplicates(event.maps, (m) => m.divisionId);
    errors.push(...this.getMessages(duplicates.map((d) => d.divisionId)));
  },

  getMessages(divisionsWithMultipleMaps: number[]) {
    return divisionsWithMultipleMaps.map((dId) => `Division with id '${dId}' has multiple maps`);
  },
};
