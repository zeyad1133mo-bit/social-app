import { createApp } from "./app";
import http from "node:http";
import mongoose from "mongoose";
import "./lib/db/connnection";
import { env } from "./lib/config/env";
import { initSocket } from "./lib/socket/socket";

const app = createApp();
const server = http.createServer(app);

// Initialize Socket.io
initSocket(server);

server.listen(env.port,()=>{
    console.log(`Server is running on port ${env.port}`);
});

async function shutdown(){

  await mongoose.disconnect();
  server.close();
  process.exit(0);

}

process.on("SIGINT",shutdown);
process.on("SIGTERM",shutdown);
