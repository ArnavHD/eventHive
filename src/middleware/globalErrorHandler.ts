// import { NextFunction, Request, Response } from "express";

// const globalErrorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
//   console.error(err.stack); // Log the error

//   res.status(500).json({
//     success: false,
//     message: err.message || "Internal Server Error",
//   });
// };

// export default globalErrorHandler;

import { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";

const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
    return;
  }

  if (err.type === "entity.parse.failed") {
    res.status(400).json({
      success: false,
      message: "Invalid JSON body",
    });
    return;
  }

  console.error(err);

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
};

export default globalErrorHandler;