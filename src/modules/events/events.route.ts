import { Router } from "express";
import { eventController } from "./events.controller";
import auth from "../../middleware/auth";
import { USER_ROLE } from "../../types";

const router = Router();

//! /api/v1/events
router.post("/", auth(USER_ROLE.organizer), eventController.createEvent);
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);
router.patch("/:id", auth(USER_ROLE.organizer) ,eventController.updateEvents);
router.delete("/:id", auth(USER_ROLE.organizer) ,eventController.deleteEvent);

export const eventsRoute = router;