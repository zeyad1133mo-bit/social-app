import "reflect-metadata";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { router } from "./routes";
import { globalErrorHandler } from "./lib/error/error-handler";

export function createApp() {
    const app = express();

    app.use(cookieParser());
    app.use(express.json());
    app.use(cors({ origin: "*" }));
    app.use("/api", router);

    // must be registered last
    app.use(globalErrorHandler);
    return app;
}
