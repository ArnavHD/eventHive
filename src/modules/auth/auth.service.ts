import bcrypt from "bcryptjs";
import { pool } from "../../db";
import  jwt  from "jsonwebtoken";
import config from "../../../config";

const loginUserIntoDB = async(payload: {email: string, password: string})=>{
  // check user exists or not
  // if all passes then generate jwt token

  const { email, password } = payload;
  const user = await pool.query(
    `
        SELECT * FROM users WHERE email=$1

        `,
    [email],
  );
  // console.log(user.rows[0]);
  if (user.rowCount === 0) {
    throw new Error("Invalid credentials");
  }

  // check if the password match
  const matchPassword = await bcrypt.compare(password, user.rows[0].password);

  if (!matchPassword) {
    throw new Error("Invalid credentials");
  }

  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role,
  }
  const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: "1d",
  });

  const justData = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role,
    created_at: user.rows[0].created_at,
    updated_at: user.rows[0].updated_at
  }

  return  {accessToken , justData};
  
}

export const authService = {
    loginUserIntoDB,
}