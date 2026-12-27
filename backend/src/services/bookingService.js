import { Booking } from "../models/Booking.js";

/**
 * Checks whether [startAt, endAt) overlaps any CONFIRMED booking.
 * Standard interval overlap: existing.startAt < endAt && existing.endAt > startAt
 */
export const hasConfirmedOverlap = async ({
  startAt,
  endAt,
  excludeBookingId = null,
}) => {
  const query = {
    status: "confirmed",
    startAt: { $lt: endAt },
    endAt: { $gt: startAt },
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const conflict = await Booking.findOne(query).select("_id startAt endAt");
  return Boolean(conflict);
};

export const parseStartDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};