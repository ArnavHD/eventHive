import { Router } from "express";
import { eventController } from "./events.controller";

const router = Router();

//! /api/v1/events
router.post("/", eventController.createEvent);
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);
router.patch("/:id", eventController.updateEvents);
router.delete("/:id", eventController.updateEvents);

export const eventsRoute = router;