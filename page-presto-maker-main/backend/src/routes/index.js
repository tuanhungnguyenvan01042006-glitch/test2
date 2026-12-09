import { Router } from "express";
import authRoutes from "./auth.routes.js";
import profileRoutes from "./profile.routes.js";
import coupleRoutes from "./couple.routes.js";
import todoRoutes from "./todo.routes.js";
import memoryRoutes from "./memory.routes.js";

const router = Router();
router.get("/health", (_req, res) => res.json({ status: "ok" }));
router.use("/auth", authRoutes);
router.use("/profile", profileRoutes);
router.use("/couple", coupleRoutes);
router.use("/todos", todoRoutes);
router.use("/memories", memoryRoutes);
export default router;
