import "dotenv/config";
import './infra/monitoring/otel.js';
import app from './api/configs/http-server.js';
import http from 'http';
import { connectToDatabase } from "./infra/database/connect.js";
import connectToAmqp from "./api/configs/amqp.server.js";

const port = process.env.NODE_PORT || 8080;

await connectToDatabase();
await connectToAmqp();

const server = http.createServer(app());

server.listen(port, '0.0.0.0', () => {
    if (process.env.NODE_ENV === "development") {
        console.log(`Aplicação executando em: http://localhost:${port}`);
    }
});