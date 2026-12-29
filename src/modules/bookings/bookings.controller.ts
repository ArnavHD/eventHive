import { Request, Response } from "express";
import { eventService } from "../events/events.service";
import { bookingService } from "./bookings.service";

const createBooking = async (req: Request, res: Response) => {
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
      res.status(400).json({
        success: false,
        message: "Valid event_id and tickets_booked are required",
      });
      return;
    }

    const eventResult = await eventService.getSingleEventFromDB(
      event_id.toString(),
    );

    if (eventResult.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "Event not found",
      });
      return;
    }

    const event = eventResult.rows[0];

    if (event.organizer_id === attendee_id) {
      res.status(403).json({
        success: false,
        message: "Organizers cannot book their own events",
      });
      return;
    }

    if (new Date(event.date) <= new Date()) {
      res.status(400).json({
        success: false,
        message: "Event has already passed",
      });
      return;
    }

    if (event.available_seats < tickets_booked) {
      res.status(400).json({
        success: false,
        message: "Insufficient available seats for this event",
      });
      return;
    }

    const total_price = Number(
      (Number(event.price) * tickets_booked).toFixed(2),
    );

    if (
      !Number.isFinite(total_price) ||
      total_price < 0 ||
      total_price > 99999999.99
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid total booking price",
      });
      return;
    }

    const seatResult = await bookingService.decreaseAvailableSeats(
      event_id,
      tickets_booked,
    );

    if (seatResult.rowCount === 0) {
      res.status(400).json({
        success: false,
        message: "Insufficient available seats for this event",
      });
      return;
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
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const getUserBookings = async (req: Request, res: Response) => {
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
      console.log(error);

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const cancelBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const attendee_id = req.user!.id;

    if (
      !Number.isInteger(Number(id)) ||
      Number(id) <= 0 ||
      Number(id) > 2147483647
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
      return;
    }

    const bookingResult = await bookingService.getSingleBookingFromDB(id as string);

    if (bookingResult.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "Booking not found",
      });
      return;
    }

    const booking = bookingResult.rows[0];

    if (booking.attendee_id !== attendee_id) {
      res.status(403).json({
        success: false,
        message: "Forbidden Access",
      });
      return;
    }

    if (booking.status === "cancelled") {
      res.status(409).json({
        success: false,
        message: "Booking is already cancelled",
      });
      return;
    }

    const eventResult = await eventService.getSingleEventFromDB(
      booking.event_id.toString(),
    );

    if (eventResult.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "Event not found",
      });
      return;
    }
    const event = eventResult.rows[0];
    if (new Date(event.date) <= new Date()) {
      res.status(400).json({
        success: false,
        message: "Cannot cancel booking after the event has started",
      });
      return;
    }

    const result = await bookingService.cancelBookingFromDB(id as string);

    if (result.rowCount === 0) {
      res.status(409).json({
        success: false,
        message: "Booking is already cancelled or unavailable",
      });
      return;
    }
    const seatResult = await bookingService.increaseAvailableSeats(
      booking.event_id,
      booking.tickets_booked,
    );

    if (seatResult.rowCount === 0) {
      res.status(500).json({
        success: false,
        message: "Failed to restore available seats",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result.rows[0],
    });
  } catch (error: any) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const bookingController = {
  createBooking,
  getUserBookings,
  cancelBooking,
};
