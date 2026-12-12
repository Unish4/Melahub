import mongoose from "mongoose";
import { env } from "../config/env.js";

const DATABASE_STATES = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

export const getHealth = async (req, res, next) => {
  try {
    const databaseState =
      DATABASE_STATES[mongoose.connection.readyState] ?? "unknown";
    const isHealthy = databaseState === "connected";

    res.status(isHealthy ? 200 : 503).json({
      success: isHealthy,
      data: {
        status: isHealthy ? "ok" : "degraded",
        database: databaseState,
        environment: env.nodeEnv,
        uptimeSeconds: Math.round(process.uptime()),
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
};
