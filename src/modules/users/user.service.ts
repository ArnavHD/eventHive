import { pool } from "../../db";
import { IUser } from "./user.interfase";

const createUserIntoDB = async (payload: IUser) => {
  // console.log(req.body);
  const { name, email, role, password } = payload;
  console.log(role);

  const result = await pool.query(
    `
      
      INSERT INTO users(name, email, password, role) VALUES
      ($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *
      `,
    [name, email, password, role],
  );

//   console.log(result);
  return result;
};

const getAllUsersFromDB = async()=>{
    const result = await pool.query(`
      SELECT * FROM users

      `);
    return result;
}

const getSingleUserFromDB = async(id: string)=>{
    const result = await pool.query(
      `
      SELECT * FROM users where id=$1
      `,
      [id],
    );
    return result;
}

const updateUserFromDB = async(payload: Partial<IUser>, id: string)=>{
    const { name, password } = payload;
    const result = await pool.query(
      `
      
      UPDATE users 
      SET
      name = COALESCE($1, name),
      password = COALESCE($2, password),
      updated_at = NOW()

      WHERE id=$3 RETURNING *
      `,
      [name ?? null, password ?? null, id],
    );
    return result; 
}

const deleteUserFromDB = async(id: string)=>{
    const result = await pool.query(
      `
      DELETE FROM users
      WHERE id=$1
      
      `,
      [id],
    );
    return result;
}


export const userService = {
  createUserIntoDB,
  getAllUsersFromDB,
  getSingleUserFromDB,
  updateUserFromDB,
  deleteUserFromDB,
};