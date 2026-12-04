import supertest from "supertest";
import { afterAll, assert, beforeAll, describe, it } from "vitest";

import { app } from "#/app";
import { EventNotFoundError } from "#/errors";
import { getAppError } from "#/middlewares/error-handler.middleware";

import { testDemomanDivision, testSoldierDivision, testUser1, testUser2 } from "../test-entities";
import { setupApiTestSuiteAsync, teardownApiTestSuiteAsync } from "../util";
import {
  testAllOutEvent,
  testAllOutParticipant1,
  testAllOutParticipant2,
} from "./all-out-test-entities";

function request(id: number) {
  return supertest(app).get(`/all-out/events/${id}/participants`);
}

describe("GET /all-out/event/:eventId/participants", () => {
  beforeAll(async () => {
    await setupApiTestSuiteAsync();
  });

  afterAll(async () => {
    await teardownApiTestSuiteAsync();
  });

  it("returns event participants", async () => {
    const res = await request(testAllOutEvent.id);

    assert(res.ok);
    assert.lengthOf(res.body, 2);
    assert.hasAnyKeys(res.body[0], ["name", "avatar"]);
    assert.containsSubset(res.body, [
      {
        id: testAllOutParticipant1.id,
        steam64Id: testUser1.steam64Id,
        soldierDivision: {
          name: testSoldierDivision.name,
          color: testSoldierDivision.color,
        },
        demomanDivision: {
          name: testDemomanDivision.name,
          color: testDemomanDivision.color,
        },
      },
      {
        id: testAllOutParticipant2.id,
        steam64Id: testUser2.steam64Id,
        soldierDivision: {
          name: testSoldierDivision.name,
          color: testSoldierDivision.color,
        },
        demomanDivision: {
          name: testDemomanDivision.name,
          color: testDemomanDivision.color,
        },
      },
    ]);
  });

  it("returns event not found error when event doesn't exist", async () => {
    const res = await request(200000);

    assert.equal(res.statusCode, 404);
    assert.deepStrictEqual(res.body, getAppError(new EventNotFoundError(200_000)));
  });
});
