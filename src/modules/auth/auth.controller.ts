import { Request, Response } from "express";
import { authService } from "./auth.service";

const loginUser = async(req: Request, res: Response)=>{

    try {
        const result = await authService.loginUserIntoDB(req.body);

        const {refreshToken} = result;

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
          message: "User logged in successfully",
          data: result,
        });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error?.message,
        error: error,
      });
    }

}

const generateToken = async (req: Request, res: Response) => {
  try {
    console.log(req.cookies.refreshToken);
    const result = await authService.generateAccessToken(
      req.cookies.refreshToken,
    );

    res.status(200).json({
      success: true,
      message: "Access token generated successfully",
      data: result,
    });
  } catch (error: any) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

export const authController={
    loginUser,
    generateToken,
}