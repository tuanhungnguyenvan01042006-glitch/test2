import { Router } from "express";
import { updateProfile, uploadAvatar } from "../controllers/profile.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { uploadImage } from "../middleware/upload.js";

const router = Router();
router.use(requireAuth);
router.put("/", updateProfile);
router.post("/avatar", uploadImage("avatars"), uploadAvatar);
export default router;
