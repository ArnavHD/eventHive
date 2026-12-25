import express, { Application, Request, Response } from "express";
import dns from "node:dns";
import { get } from "node:http";
import net from "node:net";

import { userRoute } from "./modules/users/user.route";

dns.setDefaultResultOrder("ipv4first");
net.setDefaultAutoSelectFamily(false);

const app: Application = express();

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));



app.get("/", (req: Request, res: Response) => {
  // console.log(req);
  res.status(200).json({
    success: true,
    message: "EvantHive is thriving..",
    author: "Arnav Paul",
  });
});

app.use("/api/v1/users", userRoute);


export default app;
