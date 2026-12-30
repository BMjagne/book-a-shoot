import mongoose from "mongoose";
import { Booking } from "../models/Booking.js";
import { SessionType } from "../models/SessionType.js";
import {
  hasConfirmedOverlap,
  parseStartDate,
} from "../services/bookingService.js";

// Client creates a booking (starts as "pending"; does not block slots until confirmed)
export const createBooking = async (req, res, next) => {
  try {
    const { sessionTypeId, startAt, durationMinutes, locationNote } = req.body;

    if (!sessionTypeId || !startAt) {
      return res
        .status(400)
        .json({ message: "sessionTypeId and startAt are required" });
    }

    if (!mongoose.isValidObjectId(sessionTypeId)) {
      return res.status(400).json({ message: "Invalid sessionTypeId" });
    }

    const startDate = parseStartDate(startAt);
    if (!startDate) {
      return res.status(400).json({ message: "Invalid startAt date" });
    }

    const sessionType = await SessionType.findById(sessionTypeId);
    if (!sessionType || !sessionType.isActive) {
      return res
        .status(404)
        .json({ message: "Session type not found or inactive" });
    }

    const duration =
      durationMinutes != null
        ? Number(durationMinutes)
        : sessionType.defaultDurationMinutes;

    if (!Number.isFinite(duration) || duration < 15) {
      return res
        .status(400)
        .json({ message: "durationMinutes must be at least 15" });
    }

    const endDate = new Date(startDate.getTime() + duration * 60 * 1000);

    const booking = await Booking.create({
      client: req.user._id,
      sessionType: sessionType._id,
      startAt: startDate,
      endAt: endDate,
      durationMinutes: duration,
      locationNote: locationNote?.trim(),
      status: "pending",
    });

    await booking.populate([
      { path: "sessionType", select: "name basePrice defaultDurationMinutes" },
      { path: "client", select: "name email phone" },
    ]);

    return res.status(201).json({ booking });
  } catch (err) {
    next(err);
  }
};

// Client sees their own bookings; admin sees all bookings (optional ?status= filter)
export const listBookings = async (req, res, next) => {
  try {
    const filter = {};

    if (req.user.role !== "admin") {
      filter.client = req.user._id;
    } else if (req.query.clientId && mongoose.isValidObjectId(req.query.clientId)) {
      filter.client = req.query.clientId;
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const bookings = await Booking.find(filter)
      .populate("sessionType", "name basePrice defaultDurationMinutes")
      .populate("client", "name email phone")
      .sort({ startAt: 1 });

    return res.json({ bookings });
  } catch (err) {
    next(err);
  }
};

// Owner or admin gets a single booking (req.booking attached by requireBookingOwnerOrAdmin)
export const getBooking = async (req, res, next) => {
  try {
    await req.booking.populate([
      { path: "sessionType", select: "name basePrice defaultDurationMinutes" },
      { path: "client", select: "name email phone" },
    ]);

    return res.json({ booking: req.booking });
  } catch (err) {
    next(err);
  }
};

// Admin confirms a booking (checks overlap against existing confirmed bookings)
export const confirmBooking = async (req, res, next) => {
  try {
    const booking = req.booking;

    if (booking.status === "cancelled") {
      return res
        .status(400)
        .json({ message: "Cannot confirm a cancelled booking" });
    }

    if (booking.status === "completed") {
      return res
        .status(400)
        .json({ message: "Booking is already completed" });
    }

    const overlap = await hasConfirmedOverlap({
      startAt: booking.startAt,
      endAt: booking.endAt,
      excludeBookingId: booking._id,
    });

    if (overlap) {
      return res.status(409).json({
        message: "Time slot conflicts with an already confirmed booking",
      });
    }

    booking.status = "confirmed";
    await booking.save();

    return res.json({ booking });
  } catch (err) {
    next(err);
  }
};

// Client or admin cancels a booking (also resolves any pending reschedule request)
export const cancelBooking = async (req, res, next) => {
  try {
    const booking = req.booking;

    if (booking.status === "completed") {
      return res
        .status(400)
        .json({ message: "Cannot cancel a completed booking" });
    }

    if (booking.status === "cancelled") {
      return res.json({ booking });
    }

    booking.status = "cancelled";
    booking.cancelledAt = new Date();

    if (booking.rescheduleRequest?.status === "pending") {
      booking.rescheduleRequest.status = "declined";
      booking.rescheduleRequest.reviewedAt = new Date();
    }

    await booking.save();

    return res.json({ booking });
  } catch (err) {
    next(err);
  }
};
 
// Admin marks a booking as completed
export const completeBooking = async (req, res, next) => {
  try {
    const booking = req.booking;

    if (booking.status === "cancelled") {
      return res
        .status(400)
        .json({ message: "Cannot complete a cancelled booking" });
    }

    if (booking.status === "pending") {
      return res
        .status(400)
        .json({message: "Pending bookings cannot be completed. Confirm booking first",});
    }

    booking.status = "completed";
    booking.completedAt = new Date();
    await booking.save();

    return res.json({ booking });
  } catch (err) {
    next(err);
  }
};

// Client requests to reschedule/postpone their booking
export const requestReschedule = async (req, res, next) => {
  try {
    const booking = req.booking;
    const { requestedStartAt, reason } = req.body;

    if (booking.status === "cancelled" || booking.status === "completed") {
      return res.status(400).json({
        message: `Cannot reschedule a ${booking.status} booking`,
      });
    }

    if (booking.rescheduleRequest?.status === "pending") {
      return res.status(409).json({
        message: "A reschedule request is already pending admin review",
      });
    }

    const newStart = parseStartDate(requestedStartAt);
    if (!newStart) {
      return res
        .status(400)
        .json({ message: "Valid requestedStartAt is required" });
    }

    const newEnd = new Date(
      newStart.getTime() + booking.durationMinutes * 60 * 1000
    );

    booking.rescheduleRequest = {
      requestedStartAt: newStart,
      requestedEndAt: newEnd,
      reason: reason?.trim(),
      status: "pending",
      requestedAt: new Date(),
      reviewedAt: undefined,
    };

    await booking.save();

    return res.json({ booking });
  } catch (err) {
    next(err);
  }
};

// Admin approves or declines a pending reschedule request
export const reviewReschedule = async (req, res, next) => {
  try {
    const booking = req.booking;
    const { decision } = req.body; // "approved" | "declined"

    if (!["approved", "declined"].includes(decision)) {
      return res
        .status(400)
        .json({ message: "decision must be 'approved' or 'declined'" });
    }

    const reqDoc = booking.rescheduleRequest;
    if (!reqDoc || reqDoc.status !== "pending") {
      return res
        .status(400)
        .json({ message: "No pending reschedule request to review" });
    }

    if (decision === "approved") {
      const overlap = await hasConfirmedOverlap({
        startAt: reqDoc.requestedStartAt,
        endAt: reqDoc.requestedEndAt,
        excludeBookingId: booking._id,
      });

      if (overlap) {
        return res.status(409).json({
          message:
            "Requested time slot conflicts with an already confirmed booking",
        });
      }

      booking.startAt = reqDoc.requestedStartAt;
      booking.endAt = reqDoc.requestedEndAt;
      reqDoc.status = "approved";
      reqDoc.reviewedAt = new Date();
    } else {
      reqDoc.status = "declined";
      reqDoc.reviewedAt = new Date();
    }

    await booking.save();

    return res.json({ booking });
  } catch (err) {
    next(err);
  }
};