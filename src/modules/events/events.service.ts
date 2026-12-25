import { pool } from "../../db";

const createEventIntoDB = async(payload: any)=>{

    const {
      organizer_id,
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
    } = payload;

    const user = await pool.query(
      `
      SELECT * FROM users where id=$1
      `,
      [organizer_id],
    );

    if(user.rowCount === 0){
        throw new Error("User does not exist in the database");
    }
    

    const result = await pool.query(
      `
      INSERT INTO events(
        organizer_id,
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price) VALUES
      ($1, $2, $3, $4, $5, $6, $7, $7, $8 ) RETURNING *
      `,
      [
        organizer_id,
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price
      ],
    );
    return result;
}


export const eventService = {
    createEventIntoDB,
}