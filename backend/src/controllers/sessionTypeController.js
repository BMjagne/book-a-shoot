import mongoose from "mongoose";
import { SessionType } from "../models/SessionType.js";

export const listSessionTypes = async (req, res, next) => {
  try {
    const includeInactive =
      req.query.includeInactive === "true" && req.user?.role === "admin";

    const filter = includeInactive ? {} : { isActive: true };
    const sessionTypes = await SessionType.find(filter).sort({ name: 1 });

    return res.json({ sessionTypes });
  } catch (err) {
    next(err);
  }
};

export const createSessionType = async (req, res, next) => {
  try {
    const { name, description, defaultDurationMinutes, basePrice, isActive } =
      req.body;

    if (!name || defaultDurationMinutes == null || basePrice == null) {
      return res.status(400).json({
        message: "name, defaultDurationMinutes, and basePrice are required",
      });
    }

    const sessionType = await SessionType.create({
      name: name.trim(),
      description: description?.trim(),
      defaultDurationMinutes: Number(defaultDurationMinutes),
      basePrice: Number(basePrice),
      isActive: isActive ?? true,
    });

    return res.status(201).json({ sessionType });
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ message: "A session type with that name already exists" });
    }
    next(err);
  }
};

export const updateSessionType = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid session type ID" });
    }

    const allowedFields = [
      "name",
      "description",
      "defaultDurationMinutes",
      "basePrice",
      "isActive",
    ];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] =
          field === "name" || field === "description"
            ? String(req.body[field]).trim()
            : req.body[field];
      }
    }

    const sessionType = await SessionType.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!sessionType) {
      return res.status(404).json({ message: "Session type not found" });
    }

    return res.json({ sessionType });
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ message: "A session type with that name already exists" });
    }
    next(err);
  }
};

export const deleteSessionType = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid session type ID" });
    }

    const sessionType = await SessionType.findByIdAndDelete(id);
    if (!sessionType) {
      return res.status(404).json({ message: "Session type not found" });
    }

    return res.json({ message: "Session type deleted" });
  } catch (err) {
    next(err);
  }
};