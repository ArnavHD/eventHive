import { Request, Response } from "express";
import { authService } from "./auth.service";

const loginUser = async(req: Request, res: Response)=>{

    try {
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
      if (error.message === "Invalid credentials") {
        res.status(401).json({
          success: false,
          message: "Invalid credentials",
        });
        return;
      }

      console.log(error);

      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }

}

const generateToken = async (req: Request, res: Response) => {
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

export const authController={
    loginUser,
    generateToken,
}