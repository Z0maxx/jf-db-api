import supertest from "supertest";
import { afterAll, assert, beforeAll, describe, it } from "vitest";

import { app } from "#/app";
import { DivisionUsersDto } from "#/divisions/divisions.types";

import {
  testDemomanDivision,
  testHeadAdmin,
  testSoldierDivision,
  testUser1,
  testUser2,
  testUser3,
  testUser4,
} from "../test-entities";
import { setupApiTestSuiteAsync, teardownApiTestSuiteAsync } from "../util";

function request() {
  return supertest(app).get("/divisions/users");
}

describe("GET /divisions/users", () => {
  beforeAll(async () => {
    await setupApiTestSuiteAsync();
  });

  afterAll(async () => {
    await teardownApiTestSuiteAsync();
  });

  it("returns users in divisions", async () => {
    const res = await request();

    assert.equal(res.statusCode, 200);
    const testSoldierDivisionUsers = (res.body.soldier as DivisionUsersDto[]).find(
      (i) => i.division.name === testSoldierDivision.name,
    );
    assert.exists(testSoldierDivisionUsers);
    assert.containSubset(
      testSoldierDivisionUsers.users.map((u) => u.steam64Id),
      [
        testUser1.steam64Id,
        testUser2.steam64Id,
        testUser3.steam64Id,
        testUser4.steam64Id,
        testHeadAdmin.steam64Id,
      ],
    );
    const testDemomanDivisionUsers = (res.body.demoman as DivisionUsersDto[]).find(
      (i) => i.division.name === testDemomanDivision.name,
    );
    assert.exists(testDemomanDivisionUsers);
    assert.containSubset(
      testDemomanDivisionUsers.users.map((u) => u.steam64Id),
      [
        testUser1.steam64Id,
        testUser2.steam64Id,
        testUser3.steam64Id,
        testUser4.steam64Id,
        testHeadAdmin.steam64Id,
      ],
    );
  });
});
