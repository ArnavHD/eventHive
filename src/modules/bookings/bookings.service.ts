import { pool } from "../../db";
import { IBooking } from "./bookings.interface";

const createBookingIntoDB = async (
    payload: IBooking,
    attendee_id: number,
    total_price: number
) => {
    const { event_id, tickets_booked } = payload;

    const result = await pool.query(
        `
        INSERT INTO bookings
        (event_id, attendee_id, tickets_booked, total_price, status)
        VALUES ($1, $2, $3, $4, 'confirmed')
        RETURNING *
        `,
        [event_id, attendee_id, tickets_booked, total_price]
    );

    return result;
};


const decreaseAvailableSeats = async (
    event_id: number,
    tickets_booked: number
) =>{
  {
    const result = await pool.query(
      `
        UPDATE events SET
        available_seats = available_seats - $1,
        updated_at = NOW()
        WHERE id = $2 AND available_seats >= $1
        RETURNING *
        `,
      [tickets_booked, event_id],
    );

    return result;
  }
}

const getUserBookingsFromDB = async (attendee_id: number) => {
  const result = await pool.query(
    `
        SELECT
        bookings.id,

        json_build_object(
            'id', events.id,
            'title', events.title,
            'date', events.date,
            'location', events.location
        ) AS event,

        bookings.tickets_booked,
        bookings.total_price,
        bookings.status,
        bookings.created_at

        FROM bookings
        JOIN events ON bookings.event_id = events.id

        WHERE bookings.attendee_id = $1

        ORDER BY bookings.created_at DESC, bookings.id DESC
        `,
    [attendee_id],
  );

  return result;
};

const getSingleBookingFromDB = async (id: string) => {
  const result = await pool.query(
    `
        SELECT * FROM bookings
        WHERE id = $1
        `,
    [id],
  );

  return result;
};

const cancelBookingFromDB = async (id: string) => {
  const result = await pool.query(
    `
        UPDATE bookings SET
        status = 'cancelled',
        updated_at = NOW()
        WHERE id = $1 AND status = 'confirmed'
        RETURNING *
        `,
    [id],
  );

  return result;
};

const increaseAvailableSeats = async (
  event_id: number,
  tickets_booked: number,
) => {
  const result = await pool.query(
    `
        UPDATE events SET
        available_seats = available_seats + $1,
        updated_at = NOW()
        WHERE id = $2
        RETURNING *
        `,
    [tickets_booked, event_id],
  );

  return result;
};

export const bookingService = {
  createBookingIntoDB,
  decreaseAvailableSeats,
  getUserBookingsFromDB,
  getSingleBookingFromDB,
  cancelBookingFromDB,
  increaseAvailableSeats,
};
