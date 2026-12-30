import { NextFunction, Request, Response } from "express";
import { authService } from "./auth.service";
import AppError from "../../utils/AppError";

const loginUser = async(req: Request, res: Response, next: NextFunction)=>{

    try {

      const { email, password } = req.body ?? {};

      if (
        typeof email !== "string" ||
        email.trim() === "" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        typeof password !== "string" ||
        password.trim() === ""
      ) {
        throw new AppError(400, "Validation Error");
      }
      
      const result = await authService.loginUserIntoDB(req.body);

      const { refreshToken } = result;

      res.cookie("refreshToken", refreshToken, {
        //! in production true in local -> false
        secure: false,
        httpOnly: true, // prevent XSS attack
        sameSite: "lax", // "none", "strice", "lax" -> prevents CSRF
        // maxAge
        path: "/",
        domain: "localhost",
      });

      res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
          token: result.accessToken,
          user: {
            id: result.justData.id,
            name: result.justData.name,
            email: result.justData.email,
            role: result.justData.role,
          },
        },
      });
    } catch (error: any) {
    //   if (error.message === "Invalid credentials") {
    //     res.status(401).json({
    //       success: false,
    //       message: "Invalid credentials",
    //     });
    //     return;
    //   }

    //   console.log(error);

    //   res.status(500).json({
    //     success: false,
    //     message: "Internal Server Error",
    //   });
    // }
    next(error);
    }

}

const generateToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // console.log(req.cookies.refreshToken);
    const result = await authService.generateAccessToken(
      req.cookies.refreshToken,
    );

    res.status(200).json({
      success: true,
      message: "Access token generated successfully",
      data: result,
    });
  } catch (error: any) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError" ||
      error.message === "Unauthorized Access" ||
      error.message === "User not found"
    ) {
      // res.status(401).json({
      //   success: false,
      //   message: "Unauthorized Access",
      // });
      next(new AppError(401, "Unauthorized Access"));
      return;
    }

    next(error);
  }
};

export const authController={
    loginUser,
    generateToken,
}