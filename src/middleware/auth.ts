import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../../config";
import { pool } from "../db";

const auth = async (req: Request, res: Response, next: NextFunction) => {
//   console.log("This is protected route!");
    // 1. check if the token exists
    // 2. verify token.
    // 3. check if user exists
    
    const token = req.headers.authorization;
    if(!token){
        res.status(401).json({
          success: false,
          message: "Unauthorized Access",
        });
    }
    console.log(req.headers.authorization);


    const decode = jwt.verify(token as string, config.jwt_secret) as JwtPayload;

    // console.log(decode);

    const user = await pool.query(`
        SELECT * FROM users WHERE email=$1
        
        `,[decode.email]);

        console.log(user.rows[0]);

    if(user.rowCount === 0){
     res.status(404).json({
       success: false,
       message: "User not found",
     });   
    }
    
    // console.log(req)  req: {body: "", user: ""}

    req.user = decode;
    console.log(req);


next();
};


export default auth;