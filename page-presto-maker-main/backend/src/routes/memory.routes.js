import { Router } from "express";
import {
  createMemory,
  deleteMemory,
  listMemories,
  updateMemory,
} from "../controllers/memory.controller.js";
import { requireAuth, requireCouple } from "../middleware/auth.js";
import { uploadImage } from "../middleware/upload.js";

const router = Router();
router.use(requireAuth, requireCouple);
router.get("/", listMemories);
router.post("/", uploadImage("memories"), createMemory);
router.put("/:id", updateMemory);
router.delete("/:id", deleteMemory);
export default router;
