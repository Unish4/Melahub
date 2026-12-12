import { Router } from "express";
import healthRoutes from "./health.routes.js";

const apiRouter = Router();

apiRouter.use("/health", healthRoutes);

// Phase 2: apiRouter.use('/auth', authRoutes);

export default apiRouter;
