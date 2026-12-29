import dotenv from "dotenv";
import path from "path";
import type { SignOptions } from "jsonwebtoken";
dotenv.config({
    path: path.join(process.cwd(),'.env')
})

const config = {
  port: process.env.PORT,
  connection_string: process.env.DATABASE_URL as string,
  jwt_secret: process.env.JWT_SECRET as string,
  refresh_secret: process.env.JWT_REFRESH_SECRET as string,
  jwt_expires_in: process.env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  jwt_refresh_expires_in: process.env.JWT_REFRESH_EXPIRES_IN as SignOptions["expiresIn"],
};


export default config;