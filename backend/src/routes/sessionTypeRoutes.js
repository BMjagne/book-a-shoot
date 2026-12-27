import { Router } from "express";
import {
  listSessionTypes,
  createSessionType,
  updateSessionType,
  deleteSessionType,
} from "../controllers/sessionTypeController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", listSessionTypes);
router.post("/", requireAuth, requireRole("admin"), createSessionType);
router.patch("/:id", requireAuth, requireRole("admin"), updateSessionType);
router.delete("/:id", requireAuth, requireRole("admin"), deleteSessionType);

export default router;