import mongoose from "mongoose";
import { Booking } from "../models/Booking.js";
import { Photo } from "../models/Photo.js";
import { cloudinary } from "../config/cloudinary.js";

const uploadBufferToCloudinary = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
};

// Admin uploads one or more photos to a booking's gallery
export const uploadBookingPhotos = async (req, res, next) => {
  try {
    const { bookingId } = req.params;
    if (!mongoose.isValidObjectId(bookingId)) {
      return res.status(400).json({ message: "Invalid booking ID" });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "At least one image is required" });
    }

    const folder = `studio-bookings/${booking._id}`;
    const caption = req.body.caption?.trim();

    const createdPhotos = [];

    for (const file of req.files) {
      const uploaded = await uploadBufferToCloudinary(file.buffer, folder);
      const photo = await Photo.create({
        booking: booking._id,
        client: booking.client,
        url: uploaded.secure_url,
        storageKey: uploaded.public_id,
        caption,
        uploadedBy: req.user._id,
      });
      createdPhotos.push(photo);
    }

    return res.status(201).json({ photos: createdPhotos });
  } catch (err) {
    next(err);
  }
};

// Client (owner) or admin lists photos for a booking
export const listBookingPhotos = async (req, res, next) => {
  try {
    const { bookingId } = req.params;
    if (!mongoose.isValidObjectId(bookingId)) {
      return res.status(400).json({ message: "Invalid booking ID" });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const isAdmin = req.user.role === "admin";
    const isOwner = booking.client.toString() === req.user._id.toString();
    if (!isAdmin && !isOwner) {
      return res.status(403).json({ message: "Forbidden: not your booking" });
    }

    const photos = await Photo.find({ booking: booking._id }).sort({
      createdAt: -1,
    });

    return res.json({ photos });
  } catch (err) {
    next(err);
  }
};

// Admin deletes a photo from Cloudinary and MongoDB
export const deletePhoto = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid photo ID" });
    }

    const photo = await Photo.findById(id);
    if (!photo) {
      return res.status(404).json({ message: "Photo not found" });
    }

    if (photo.storageKey) {
      await cloudinary.uploader.destroy(photo.storageKey, {
        resource_type: "image",
      });
    }

    await photo.deleteOne();

    return res.json({ message: "Photo deleted" });
  } catch (err) {
    next(err);
  }
};