import { Router } from "express";
import { bookingController } from "./bookings.controller";
import auth from "../../middleware/auth";
import { USER_ROLE } from "../../types";


const router = Router();

//! /api/v1/bookings

router.post("/",auth(USER_ROLE.attendee, USER_ROLE.organizer),bookingController.createBooking,
);

router.get("/", auth(), bookingController.getUserBookings);

router.patch("/:id/cancel", auth(), bookingController.cancelBooking);

export const bookingsRoute = router;
