import bcrypt from "bcryptjs";
import { pool } from "../../db";
import  jwt, { JwtPayload }  from "jsonwebtoken";
import config from "../../../config";
import AppError from "../../utils/AppError";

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
    throw new AppError(401, "Invalid credentials");
  }

  // check if the password match
  const matchPassword = await bcrypt.compare(password, user.rows[0].password);

  if (!matchPassword) {
    throw new AppError(401, "Invalid credentials");
  }

  const jwtPayload = {
    id: user.rows[0].id,
    role: user.rows[0].role,
  }
  const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: config.jwt_expires_in,
  });


  const refreshToken = jwt.sign(jwtPayload, config.refresh_secret, {
    expiresIn: config.jwt_refresh_expires_in,
  });

  const justData = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role,
    created_at: user.rows[0].created_at,
    updated_at: user.rows[0].updated_at
  }

  return { accessToken, refreshToken, justData };
  
}

const generateAccessToken = async(token: string)=>{
    if (!token) {
      throw new AppError(401, "Invalid credentials");
    }

    const decode = jwt.verify(token as string, config.refresh_secret) as JwtPayload;

    const user = await pool.query(
      `
        SELECT * FROM users WHERE id=$1
        
        `,
      [decode.id],
    );

    // console.log(user.rows[0]);

    if (user.rowCount === 0) {
      throw new AppError(401, "Unauthorized Access");
    }

    const jwtPayload = {
      id: user.rows[0].id,
      role: user.rows[0].role,
    };
    const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
      expiresIn: config.jwt_expires_in,
    });
    return {accessToken};
}

export const authService = {
  loginUserIntoDB,
  generateAccessToken,
};