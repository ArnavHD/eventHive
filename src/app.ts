import express, { Application, Request, Response } from "express";
import dns from "node:dns";

import net from "node:net";

// import { userRoute } from "./modules/users/user.route";
import { eventsRoute } from "./modules/events/events.route";
import { authRoute } from "./modules/auth/auth.route";
import logger from "./middleware/logger";
import { bookingsRoute } from "./modules/bookings/bookings.route";
import cors from "cors";
import cookieParser from "cookie-parser";
import globalErrorHandler from "./middleware/globalErrorHandler";


dns.setDefaultResultOrder("ipv4first");
net.setDefaultAutoSelectFamily(false);

const app: Application = express();

const corsOptions = {
  origin: ["http://localhost:3000"],
  optionsSuccessStatus: 200, 
};

app.use(cors(corsOptions));
app.use(cookieParser())
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

app.use(logger);

app.get("/", (req: Request, res: Response) => {
  // console.log(req);
  res.status(200).json({
    success: true,
    message: "EvantHive is thriving..",
    author: "Arnav Paul",
  });
});

// app.use("/api/v1/users", userRoute);
app.use("/api/v1/events", eventsRoute);
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/bookings", bookingsRoute);


// Global Error Handling Middleware
app.use(globalErrorHandler);


export default app;
