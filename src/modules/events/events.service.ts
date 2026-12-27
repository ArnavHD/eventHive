import { pool } from "../../db";
import { Ievent, IUpdateEvent } from "./events.interfase";

// const createEventIntoDB = async(payload: any)=>{

//     const {
//       organizer_id,
//       title,
//       description,
//       category,
//       date,
//       location,
//       total_seats,
//       available_seats,
//       price,
//     } = payload;

//     const user = await pool.query(
//       `
//       SELECT * FROM users where id=$1
//       `,
//       [organizer_id],
//     );

//     if(user.rowCount === 0){
//         throw new Error("User does not exist in the database");
//     }
    

//     const result = await pool.query(
//       `
//       INSERT INTO events(
//         organizer_id,
//         title,
//         description,
//         category,
//         date,
//         location,
//         total_seats,
//         available_seats,
//         price) VALUES
//       ($1, $2, $3, $4, $5, $6, $7, $7, $8 ) RETURNING *
//       `,
//       [
//         organizer_id,
//         title,
//         description,
//         category,
//         date,
//         location,
//         total_seats,
//         price
//       ],
//     );
//     return result;
// }

const createEventIntoDB = async (payload: Ievent, organizer_id: number) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query(
    `
        INSERT INTO events (
            organizer_id,
            title,
            description,
            category,
            date,
            location,
            total_seats,
            available_seats,
            price
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8)
        RETURNING *
        `,
    [
      organizer_id,
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
    ],
  );

  return result;
};

const getAllEventsIntoDB = async()=>{
    const result = await pool.query(`
        SELECT * FROM events
        `,);

    return result;
}

const getSingleEventFromDB = async(id: string)=>{
    const result = await pool.query(`
        SELECT * FROM  events WHERE id=$1
        
        `,[id]);
    return result;
}

const updateEventIntoDB = async (
  payload: IUpdateEvent,
  id: string,
) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;
  const result = await pool.query(
    `
        UPDATE events
        SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        date = COALESCE($4, date),
        location = COALESCE($5, location),
        total_seats = COALESCE($6, total_seats),
        available_seats = available_seats + 
        (COALESCE($6, total_seats) - total_seats),
        price = COALESCE($7, price),
        updated_at = NOW()

        WHERE id=$8
        RETURNING *
        `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      price ?? null,
      id,
    ],
  );
  return result;
};


const deleteEventFromDB = async(id: string)=>{
    const result = await pool.query(`
        DELETE FROM events
        WHERE id=$1
        `,[id]);

    return result;
}

export const eventService = {
  createEventIntoDB,
  getAllEventsIntoDB,
  getSingleEventFromDB,
  updateEventIntoDB,
  deleteEventFromDB
};