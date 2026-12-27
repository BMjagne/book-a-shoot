import { Router } from "express";
import {
  uploadBookingPhotos,
  listBookingPhotos,
  deletePhoto,
} from "../controllers/photoController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { uploadPhotos } from "../middleware/upload.js";

const router = Router();

router.use(requireAuth);

router.get("/booking/:bookingId", listBookingPhotos);
router.post(
  "/booking/:bookingId",
  requireRole("admin"),
  uploadPhotos.array("photos", 20),
  uploadBookingPhotos
);
router.delete("/:id", requireRole("admin"), deletePhoto);

export default router;