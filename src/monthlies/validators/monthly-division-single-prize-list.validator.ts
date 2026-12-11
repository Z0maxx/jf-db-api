import { getDuplicates } from "#/util";

import { MonthlyEventValidator, CreateMonthlyEventDto } from "../monthlies.types";

export const monthlyDivisionSinglePrizeListValidator: MonthlyEventValidator<number> = {
  validate(errors: string[], event: CreateMonthlyEventDto) {
    const duplicates = getDuplicates(event.prizes, (p) => p.divisionId);
    errors.push(...this.getMessages(duplicates.map((d) => d.divisionId)));
  },

  getMessages(divisionsWithMultiplePrizeLists: number[]) {
    return divisionsWithMultiplePrizeLists.map(
      (dId) => `Division with id '${dId}' has multiple prize lists`,
    );
  },
};
