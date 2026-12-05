import { RequestContext } from "@mikro-orm/core";
import express from "express";
import "dotenv/config";

import { allOutRouter } from "./all-out/all-out.router";
import { authRouter } from "./auth/auth.router";
import { claimsRouter } from "./claims/claims.router";
import { ctx } from "./db-context";
import { divisionsRouter } from "./divisions/divisions.router";
import { envConfig } from "./env-config";
import { eventsRouter } from "./events/events.router";
import { lanRouter } from "./lan/lan.router";
import { errorHandler } from "./middlewares/error-handler.middleware";
import { monthliesRouter } from "./monthlies/monthlies.router";
import { openApiDocument } from "./openapi/document";
import { rolesRouter } from "./roles/roles.router";
import { tempusRouter } from "./tempus/tempus.router";
import { tournamentsRouter } from "./tournaments/tournaments.router";
import { usersRouter } from "./users/users.router";

process.env.TZ = "UTC";

export const app = express();
app.use(express.json());
app.use((_, res, next) => {
  res.header("Access-Control-Allow-Origin", envConfig.CORS_ALLOW_ORIGIN);
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization",
  );
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  next();
});

app.get("/openapi.json", (_, res) => {
  res.status(200).json(openApiDocument);
});

app.use((_, __, next) => {
  RequestContext.create(ctx.orm.em, next);
});

app.use("/monthlies", monthliesRouter);
app.use("/lan", lanRouter);
app.use("/tournaments", tournamentsRouter);
app.use("/all-out", allOutRouter);
app.use("/auth", authRouter);
app.use("/divisions", divisionsRouter);
app.use("/claims", claimsRouter);
app.use("/roles", rolesRouter);
app.use("/users", usersRouter);
app.use("/tempus", tempusRouter);
app.use("/events", eventsRouter);

app.use(errorHandler);
