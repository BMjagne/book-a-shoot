import mongoose from "mongoose";

const rescheduleBookingSchema = new mongoose.Schema(
  {
    requestedStartAt: { type: Date, required: true },
    requestedEndAt: { type: Date, required: true },
    reason: { type: String, trim: true, maxlength: 500 },
    status: {
      type: String,
      enum: ["none", "pending", "approved", "declined"],
      default: "none",
    },
    requestedAt: { type: Date, default: Date.now },
    reviewedAt: { type: Date },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    sessionType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SessionType",
      required: true,
    },
    startAt: { type: Date, required: true, index: true },
    endAt: { type: Date, required: true, index: true },
    durationMinutes: { type: Number, required: true, min: 15 },
    locationNote: { type: String, trim: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "pending",
      index: true,
    },
    rescheduleBooking: {
      type: rescheduleBookingSchema,
      default: undefined,
    },
    cancelledAt: { type: Date },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

// Supports overlap checks across active bookings
bookingSchema.index({ status: 1, startAt: 1, endAt: 1 });

bookingSchema.pre("validate", function (next) {
  if (this.startAt && this.endAt && this.endAt <= this.startAt) {
    return next(new Error("endAt must be after startAt"));
  }
  next();
});

export const Booking = mongoose.model("Booking", bookingSchema);