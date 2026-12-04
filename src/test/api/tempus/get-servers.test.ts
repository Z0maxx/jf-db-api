import supertest from "supertest";
import { afterAll, assert, beforeAll, describe, it } from "vitest";

import { app } from "#/app";

import { setupApiTestSuiteAsync, teardownApiTestSuiteAsync } from "../util";

function request() {
  return supertest(app).get("/tempus/servers");
}

describe("GET /tempus/servers", () => {
  beforeAll(async () => {
    await setupApiTestSuiteAsync();
  });

  afterAll(async () => {
    await teardownApiTestSuiteAsync();
  });

  it("returns servers", async () => {
    const res = await request();

    assert(res.ok);
    assert.containsAllKeys(res.body[0], ["id", "name"]);
  });
});