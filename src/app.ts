import "reflect-metadata";
import express from "express";
import cookieParser from "cookie-parser";
import { router } from "./routes";
import { globalErrorHandler } from "./lib/error/error-handler";
import cors from "cors";

export function createApp() {
    const app = express();

    app.use(cookieParser());
    app.use(express.json());
    app.use("/api", router);
    app.use(globalErrorHandler);
    app.use(cors({
        origin: "*",
    }));
    app.post('/', (req, res, next) => {

        console.log(req.body);
        res.send("ok");

    });
    return app;
}
