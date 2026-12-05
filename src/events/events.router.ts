import express from "express";

import { eventsService } from "./events.service";

export const eventsRouter = express.Router();

eventsRouter.get("/", async (_, res) => {
  res.status(200).json(await eventsService.getAllEventPreviewsAsync());
});
