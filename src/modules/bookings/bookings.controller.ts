import { NextFunction, Request, Response } from "express";
import { eventService } from "../events/events.service";
import { bookingService } from "./bookings.service";
import AppError from "../../utils/AppError";

const createBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const attendee_id = req.user!.id;
    const { event_id, tickets_booked } = req.body ?? {};

    if (
      !Number.isInteger(event_id) ||
      event_id <= 0 ||
      event_id > 2147483647 ||
      !Number.isInteger(tickets_booked) ||
      tickets_booked <= 0 ||
      tickets_booked > 2147483647
    ) {
      throw new AppError(400, "Valid event_id and tickets_booked are required");
    }

    const eventResult = await eventService.getSingleEventFromDB(
      event_id.toString(),
    );

    if (eventResult.rowCount === 0) {
      throw new AppError(404, "Event not found");
    }

    const event = eventResult.rows[0];

    if (event.organizer_id === attendee_id) {
      throw new AppError(403, "Organizers cannot book their own events");
    }

    if (new Date(event.date) <= new Date()) {
      throw new AppError(400, "Event has already passed");
    }

    if (event.available_seats < tickets_booked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    const total_price = Number(
      (Number(event.price) * tickets_booked).toFixed(2),
    );

    if (
      !Number.isFinite(total_price) ||
      total_price < 0 ||
      total_price > 99999999.99
    ) {
      throw new AppError(400, "Invalid total booking price");
    }

    const seatResult = await bookingService.decreaseAvailableSeats(
      event_id,
      tickets_booked,
    );

    if (seatResult.rowCount === 0) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    const result = await bookingService.createBookingIntoDB(
      req.body,
      attendee_id,
      total_price,
    );

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    next(error);
  }
};

const getUserBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const attendee_id = req.user!.id;
    console.log("Authenticated user ID:", attendee_id);

    const result = await bookingService.getUserBookingsFromDB(attendee_id);
    console.log("Retrieved bookings:", result.rows);
    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result.rows,
    });
  } catch (error: any) {
      next(error);
  }
};

const cancelBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const attendee_id = req.user!.id;

    if (
      !Number.isInteger(Number(id)) ||
      Number(id) <= 0 ||
      Number(id) > 2147483647
    ) {
      throw new AppError(400, "Invalid booking ID");
    }

    const bookingResult = await bookingService.getSingleBookingFromDB(id as string);

    if (bookingResult.rowCount === 0) {
      throw new AppError(404, "Booking not found");
    }

    const booking = bookingResult.rows[0];

    if (booking.attendee_id !== attendee_id) {
      throw new AppError(403, "Forbidden Access");
    }

    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    const eventResult = await eventService.getSingleEventFromDB(
      booking.event_id.toString(),
    );

    if (eventResult.rowCount === 0) {
      throw new AppError(404, "Event not found");
    }
    const event = eventResult.rows[0];
    if (new Date(event.date) <= new Date()) {
      throw new AppError(
        400,
        "Cannot cancel booking after the event has started",
      );
    }

    const result = await bookingService.cancelBookingFromDB(id as string);

    if (result.rowCount === 0) {
      throw new AppError(409, "Booking is already cancelled or unavailable");
    }
    const seatResult = await bookingService.increaseAvailableSeats(
      booking.event_id,
      booking.tickets_booked,
    );

    if (seatResult.rowCount === 0) {
      throw new AppError(500, "Failed to restore available seats");
    }

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    next(error);
  }
};

export const bookingController = {
  createBooking,
  getUserBookings,
  cancelBooking,
};
