import { BaseEntity, type Ref, defineEntity, p } from "@mikro-orm/core";

import { Division } from "./Division";
import { MonthlyEvent } from "./MonthlyEvent";

export class MonthlyPrize extends BaseEntity {
  id!: number;
  keyAmount!: number;
  placement!: number;
  division!: Ref<Division>;
  event!: Ref<MonthlyEvent>;
}

export const MonthlyPrizeSchema = defineEntity({
  class: MonthlyPrize,
  uniques: [{ name: "unq_monthly_prize", properties: ["event", "division", "placement"] }],
  checks: [
    { name: "chk_monthly_prize_keys", expression: "`key_amount` > 0" },
    { name: "chk_monthly_prize_placement", expression: "`placement` > 0" },
  ],
  properties: {
    id: p.integer().primary(),
    keyAmount: p.integer().unsigned(),
    placement: p.integer().unsigned(),
    division: () =>
      p
        .manyToOne(Division)
        .ref()
        .updateRule("restrict")
        .deleteRule("restrict")
        .index("fk_monthly_prize_divison_id"),
    event: () =>
      p
        .manyToOne(MonthlyEvent)
        .ref()
        .updateRule("restrict")
        .deleteRule("cascade")
        .index("idx_monthly_prize"),
  },
});
