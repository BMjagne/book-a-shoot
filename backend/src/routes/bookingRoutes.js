import { Router } from "express";
import {
  createBooking,
  listBookings,
  getBooking,
  confirmBooking,
  cancelBooking,
  completeBooking,
  requestReschedule,
  reviewReschedule,
} from "../controllers/bookingController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { requireBookingOwnerOrAdmin } from "../middleware/ownership.js";

const router = Router();

router.use(requireAuth);

router.post("/", createBooking);
router.get("/", listBookings);
router.get("/:id", requireBookingOwnerOrAdmin, getBooking);

// Status transitions
router.patch(
  "/:id/confirm",
  requireRole("admin"),
  requireBookingOwnerOrAdmin,
  confirmBooking
);
router.patch("/:id/cancel", requireBookingOwnerOrAdmin, cancelBooking);
router.patch(
  "/:id/complete",
  requireRole("admin"),
  requireBookingOwnerOrAdmin,
  completeBooking
);

// Reschedule flow
router.post(
  "/:id/reschedule-request",
  requireBookingOwnerOrAdmin,
  requestReschedule
);
router.patch(
  "/:id/reschedule-review",
  requireRole("admin"),
  requireBookingOwnerOrAdmin,
  reviewReschedule
);

export default router;