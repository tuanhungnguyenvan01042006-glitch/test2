import { Router } from "express";
import {
  breakUp,
  getPartner,
  receivedRequests,
  searchUsers,
  sendRequest,
  sentRequests,
  updateRequest,
} from "../controllers/couple.controller.js";
import { requireAuth, requireCouple } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);
router.get("/search", searchUsers);
router.post("/requests", sendRequest);
router.get("/requests/received", receivedRequests);
router.get("/requests/sent", sentRequests);
router.patch("/requests/:id", updateRequest);
router.get("/partner", requireCouple, getPartner);
router.post("/break-up", requireCouple, breakUp);
export default router;
