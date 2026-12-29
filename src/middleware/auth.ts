import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../../config";
import { pool } from "../db";
import { Role } from "../types";



const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    // console.log(roles);["organizer"]
    //   console.log("This is protected route!");
    // 1. check if the token exists
    // 2. verify token.
    // 3. check if user exists

    try {
      let token = req.headers.authorization;
      if (!token) {
        res.status(401).json({
          success: false,
          message: "Unauthorized Access",
        });
        return;
      }
      //   console.log(req.headers.authorization);

      if (token.toLowerCase().startsWith("bearer ")) {
        token = token.slice(7).trim();
      }

      const decode = jwt.verify(
        token as string,
        config.jwt_secret,
      ) as JwtPayload;

      // console.log(decode);

      const user = await pool.query(
        `
        SELECT * FROM users WHERE id=$1
        
        `,
        [decode.id],
      );

      //   console.log(user.rows[0]);

      if (user.rowCount === 0) {
        res.status(401).json({
          success: false,
          message: "Unauthorized Access",
        });
        return;
      }

      // roles = ["organizer", "attendee"]
      // user.role= "organizer";

      if (roles.length && !roles.includes(user.rows[0].role)) {
        res.status(403).json({
          success: false,
          message: "Forbidden Access",
        });
        return;
      }
      // console.log(req)  req: {body: "", user: ""}

      req.user = decode;
      //   console.log(req);

      next();
    } catch (error: any) {
      if (
        error.name === "JsonWebTokenError" ||
        error.name === "TokenExpiredError" ||
        error.name === "NotBeforeError"
      ) {
        res.status(401).json({
          success: false,
          message: "Unauthorized Access",
        });
        return;
      }

      console.log(error);

      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  };
};

export default auth;
