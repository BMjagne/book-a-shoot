import mongoose from "mongoose";
import { Booking } from "../models/Booking.js";

export const requireBookingOwnerOrAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid booking ID" });
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const isAdmin = req.user.role === "admin";
    const isOwner = booking.client.toString() === req.user._id.toString();

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ message: "Forbidden: not your booking" });
    }

    req.booking = booking;
    next();
  } catch (err) {
    next(err);
  }
};