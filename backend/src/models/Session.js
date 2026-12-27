import mongoose from "mongoose";

const sessionTypeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true }, // e.g. Wedding, Graduation
    description: { type: String, trim: true },
    defaultDurationMinutes: { type: Number, required: true, min:30 },
    basePrice: { type: Number, required: true, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const SessionType = mongoose.model("SessionType", sessionTypeSchema);