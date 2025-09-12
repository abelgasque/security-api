import express from "express";
import cors from "cors";
import { connectToDatabase } from "../../infra/database/connect.js";
import ErrorMiddleware from "../middlewares/error.middleware.js";
import BearerAuthMiddleware from "../middlewares/bearer-auth.middleware.js";
import swaggerRoutes from "../../infra/routers/swagger.routes.js";
import healthRoutes from "../../infra/routers/health.routes.js";
import userRoutes from "../../infra/routers/user.routes.js";
import tenantRoutes from "../../infra/routers/tenant.routes.js";
import authRoutes from "../../infra/routers/auth.routes.js";

const allowedOrigins = process.env.CORS_ORIGINS.split(',');

const createApp = () => {
    const app = express();

    app.use(cors({
        origin: function (origin, callback) {
            if (!origin) return callback(null, true);
            if (allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
                callback(new Error('Not allowed by CORS'));
            }
        },
        credentials: true
    }));

    app.use(express.json());

    connectToDatabase();
    const authMiddleware = new BearerAuthMiddleware();

    app.use("/", swaggerRoutes);
    app.use("/api/health", healthRoutes);
    app.use("/api/user", authMiddleware.authenticate, userRoutes);
    app.use("/api/tenant", authMiddleware.authenticate, tenantRoutes);
    app.use("/api/auth", authRoutes);

    app.use(ErrorMiddleware.handle);

    return app;
};

export default createApp;   