import { Router } from "express";
import { eventController } from "./events.controller";

const router = Router();

//! /api/v1/events
router.post("/", eventController.createEvent);

export const eventsRoute = router;