import express from "express";
import { tempusService } from "./tempus.service";

export const tempusRouter = express.Router()

tempusRouter.get("/servers", async (_, res) => {
  res.status(200).json(await tempusService.getServersAsync())
})