import { BaseEntity, type Ref, defineEntity, p } from "@mikro-orm/core";

import { TournamentEvent } from "./TournamentEvent";

export class TournamentPrize extends BaseEntity {
  id!: number;
  amount!: number;
  unit!: TTournamentPrizeUnit;
  placement!: number;
  event!: Ref<TournamentEvent>;
}

export const TournamentPrizeUnit = {
  USD: "usd",
  KEY: "key",
} as const;

export type TTournamentPrizeUnit = (typeof TournamentPrizeUnit)[keyof typeof TournamentPrizeUnit];

export const TournamentPrizeSchema = defineEntity({
  class: TournamentPrize,
  uniques: [{ name: "unq_tournament_prize", properties: ["event", "placement"] }],
  checks: [
    { name: "chk_tournament_prize_amount", expression: "`amount` > 0" },
    { name: "chk_tournament_prize_placement", expression: "`placement` > 0" },
  ],
  properties: {
    id: p.integer().primary(),
    amount: p.integer().unsigned(),
    unit: p.enum(() => TournamentPrizeUnit),
    placement: p.integer().unsigned(),
    event: () =>
      p
        .manyToOne(TournamentEvent)
        .ref()
        .updateRule("restrict")
        .deleteRule("cascade")
        .index("idx_tournament_prize"),
  },
});
