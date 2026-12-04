import supertest from "supertest";
import { afterAll, assert, beforeAll, describe, it } from "vitest";

import { app } from "#/app";
import { DivisionType } from "#/db-entities/Division";
import { EventNotFoundError } from "#/errors";
import { getAppError } from "#/middlewares/error-handler.middleware";

import { testDemomanDivision, testSoldierDivision } from "../test-entities";
import { setupApiTestSuiteAsync, teardownApiTestSuiteAsync } from "../util";
import {
  testAllOutEvent,
  testAllOutStage1DemomanMap,
  testAllOutStage1SoldierMap,
  testAllOutStage2DemomanMap,
  testAllOutStage2SoldierMap,
  testAllOutStage3DemomanMap,
  testAllOutStage3SoldierMap,
} from "./all-out-test-entities";

function request(eventId = 200000) {
  return supertest(app).get("/all-out/events/" + eventId);
}

describe("GET /all-out/events/:eventId", () => {
  beforeAll(async () => {
    await setupApiTestSuiteAsync();
  });

  afterAll(async () => {
    await teardownApiTestSuiteAsync();
  });

  it("returns event details", async () => {
    const res = await request(testAllOutEvent.id);

    assert(res.ok);
    assert.deepStrictEqual(res.body, {
      id: testAllOutEvent.id,
      canceled: false,
      description: testAllOutEvent.description,
      stage1: {
        description: testAllOutEvent.stage1Description,
        start: testAllOutEvent.stage1Start.toISOString(),
        end: testAllOutEvent.stage1End.toISOString(),
        maps: {
          soldier: [
            {
              id: testAllOutStage1SoldierMap.id,
              name: testAllOutStage1SoldierMap.name,
              timeLimit: testAllOutStage1SoldierMap.timeLimit,
              division: {
                name: testSoldierDivision.name,
                color: testSoldierDivision.color,
                type: DivisionType.SOLDIER,
              },
            },
          ],
          demoman: [
            {
              id: testAllOutStage1DemomanMap.id,
              name: testAllOutStage1DemomanMap.name,
              timeLimit: testAllOutStage1DemomanMap.timeLimit,
              division: {
                name: testDemomanDivision.name,
                color: testDemomanDivision.color,
                type: DivisionType.DEMOMAN,
              },
            },
          ],
        },
      },
      stage2: {
        description: testAllOutEvent.stage2Description,
        start: testAllOutEvent.stage2Start.toISOString(),
        end: testAllOutEvent.stage2End.toISOString(),
        maps: {
          soldier: [
            {
              id: testAllOutStage2SoldierMap.id,
              name: testAllOutStage2SoldierMap.name,
              division: {
                name: testSoldierDivision.name,
                color: testSoldierDivision.color,
                type: DivisionType.SOLDIER,
              },
            },
          ],
          demoman: [
            {
              id: testAllOutStage2DemomanMap.id,
              name: testAllOutStage2DemomanMap.name,
              division: {
                name: testDemomanDivision.name,
                color: testDemomanDivision.color,
                type: DivisionType.DEMOMAN,
              },
            },
          ],
        },
      },
      stage3: {
        description: testAllOutEvent.stage3Description,
        start: testAllOutEvent.stage3Start.toISOString(),
        end: testAllOutEvent.stage3End.toISOString(),
        maps: {
          soldier: [
            {
              id: testAllOutStage3SoldierMap.id,
              name: testAllOutStage3SoldierMap.name,
              division: {
                name: testSoldierDivision.name,
                color: testSoldierDivision.color,
                type: DivisionType.SOLDIER,
              },
            },
          ],
          demoman: [
            {
              id: testAllOutStage3DemomanMap.id,
              name: testAllOutStage3DemomanMap.name,
              division: {
                name: testDemomanDivision.name,
                color: testDemomanDivision.color,
                type: DivisionType.DEMOMAN,
              },
            },
          ],
        },
      },
    });
  });

  it("returns event not found error when event doesn't exist", async () => {
    const res = await request(200_000);

    assert.equal(res.statusCode, 404);
    assert.deepStrictEqual(res.body, getAppError(new EventNotFoundError(200_000)));
  });
});
