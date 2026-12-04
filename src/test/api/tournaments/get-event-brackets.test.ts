import { afterAll, assert, beforeAll, describe, it } from "vitest";
import { createServerAsync, getSingleSseResponseAsync, getSSeResponsesAsync, setupApiTestSuiteAsync, teardownApiTestSuiteAsync } from "../util";
import { BaseEntity } from "@mikro-orm/core";
import { ctx } from "#/db-context";
import { TournamentEventType } from "#/db-entities/TournamentEvent";
import { tournamentsService } from "#/tournaments/tournaments.service";
import { testUser1, testUser2, testUser3, testUser4 } from "../test-entities";
import { Server } from "http";
import { assortMatchups } from "./util";

let server: Server;

const entities: BaseEntity[] = [];
describe("GET /tournaments/events/:eventId/brackets", async () => {
  beforeAll(async () => {
    server = await createServerAsync(4003);
    await setupApiTestSuiteAsync();
  });

  afterAll(async () => {
    await teardownApiTestSuiteAsync(entities);
    server.close();
  });

  it("sends SSE of brackets", async () => {
    const event = await ctx.tournaments.events.upsert({
      type: TournamentEventType.SOLDIER,
      description: "description",
      start: new Date("2030-01-01 10:00"),
      end: new Date("2030-01-01 16:00"),
    });
    entities.push(event);
    const [participant1, participant2, participant3, participant4] =
      await ctx.tournaments.participants.upsertMany([
        {
          user: testUser1,
          event,
          alias: "p1",
        },
        {
          user: testUser2,
          event,
          alias: "p2",
        },
        {
          user: testUser3,
          event,
          alias: "p3",
        },
        {
          user: testUser4,
          event,
          alias: "p4",
        },
      ]);
    await tournamentsService.setMatchupsAsync(event.id, {
      format: "linear",
      matchups: [
        {
          participantIds: [participant1.id, participant2.id],
        },
        {
          participantIds: [participant3.id, participant4.id],
        },
      ],
    });

    const res = await getSingleSseResponseAsync(`http://localhost:4003/tournaments/events/${event.id}/brackets`)

    assert.containsSubset(res, {
      winnerBrackets: [
        {
          bracketIndex: 0,
          matchups: [
            {
              orderIndex: 1,
              participants: [
                {
                  id: participant1.id,
                  alias: participant1.alias,
                  steam64Id: testUser1.steam64Id
                },
                {
                  id: participant2.id,
                  alias: participant2.alias,
                  steam64Id: testUser2.steam64Id
                }
              ]
            },
            {
              orderIndex: 2,
              participants: [
                {
                  id: participant3.id,
                  alias: participant3.alias,
                  steam64Id: testUser3.steam64Id
                },
                {
                  id: participant4.id,
                  alias: participant4.alias,
                  steam64Id: testUser4.steam64Id
                }
              ]
            }
          ]
        },
        {
          bracketIndex: 1,
          matchups: [
            {
              orderIndex: 3,
              participants: [null, null]
            }
          ]
        },
        {
          bracketIndex: 2,
          matchups: [
            {
              orderIndex: 6,
              participants: [null, null]
            }
          ]
        }
      ],
      loserBrackets: [
        {
          bracketIndex: 0,
          matchups: [
            {
              orderIndex: 4,
              participants: [null, null]
            }
          ]
        },
        {
          bracketIndex: 1,
          matchups: [
            {
              orderIndex: 5,
              participants: [null, null]
            }
          ]
        }
      ]
    })

    assert.containsSubset(Object.keys(res.winnerBrackets[0].matchups[0].participants[0]), ["avatar", "name"])
  })

  it("sends SSE of brackets when brackets are reset", async () => {
    const event = await ctx.tournaments.events.upsert({
      type: TournamentEventType.SOLDIER,
      description: "description",
      start: new Date("2030-01-01 10:00"),
      end: new Date("2030-01-01 16:00"),
    });
    entities.push(event);
    const [participant1, participant2, participant3, participant4] =
      await ctx.tournaments.participants.upsertMany([
        {
          user: testUser1,
          event,
        },
        {
          user: testUser2,
          event,
        },
        {
          user: testUser3,
          event,
        },
        {
          user: testUser4,
          event,
        },
      ]);
    const setMatchupsAsync = async () => {
      return await tournamentsService.setMatchupsAsync(event.id, {
        format: "linear",
        matchups: [
          {
            participantIds: [participant1.id, participant2.id],
          },
          {
            participantIds: [participant3.id, participant4.id],
          },
        ],
      });
    }
    await setMatchupsAsync()

    const bracketsResponses = getSSeResponsesAsync(`http://localhost:4003/tournaments/events/${event.id}/brackets`, { responseCount: 2 })
    await setMatchupsAsync()

    const res = await bracketsResponses
    assert.lengthOf(res, 2)
  })

  it("sends SSE of brackets when winner is selected", async () => {
    const event = await ctx.tournaments.events.upsert({
      type: TournamentEventType.SOLDIER,
      description: "description",
      start: new Date("2030-01-01 10:00"),
      end: new Date("2030-01-01 16:00"),
    });
    entities.push(event);
    const [participant1, participant2, participant3, participant4] =
      await ctx.tournaments.participants.upsertMany([
        {
          user: testUser1,
          event,
        },
        {
          user: testUser2,
          event,
        },
        {
          user: testUser3,
          event,
        },
        {
          user: testUser4,
          event,
        },
      ]);
    await tournamentsService.setMatchupsAsync(event.id, {
      format: "linear",
      matchups: [
        {
          participantIds: [participant1.id, participant2.id],
        },
        {
          participantIds: [participant3.id, participant4.id],
        },
      ],
    });
    const matchups = await ctx.tournaments.matchups.find({ event })
    const { winnerMatchups } = assortMatchups(matchups)

    const bracketsResponses = getSSeResponsesAsync(`http://localhost:4003/tournaments/events/${event.id}/brackets`, { responseCount: 2 })
    await tournamentsService.setMatchupWinnerAsync({
      matchupId: winnerMatchups[0].id,
      winnerIndex: 0
    })

    const res = await bracketsResponses
    assert.lengthOf(res, 2)
  })
})