import "reflect-metadata";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { router } from "./routes";
import { globalErrorHandler } from "./lib/error/error-handler";
import { graphqlHandler } from "./app/graphql/index";

export function createApp() {
    const app = express();

    app.use(cookieParser());
    app.use(express.json());
    app.use(cors({
        origin: "*",
    }));
    app.use('/graphql', graphqlHandler);
    app.use("/api", router);
    app.use(globalErrorHandler);
    return app;
}
