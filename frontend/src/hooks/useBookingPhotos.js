import { useCallback, useState } from "react";
import api from "../api/client";

export function useBookingPhotos() {
  const [photosByBookingId, setPhotosByBookingId] = useState({});
  const [loadingByBookingId, setLoadingByBookingId] = useState({});
  const [errorByBookingId, setErrorByBookingId] = useState({});
  const [deletingPhotoId, setDeletingPhotoId] = useState(null);

  const loadBookingPhotos = useCallback(
    async (bookingId, { force = false } = {}) => {
      if (!bookingId) return [];

      if (!force && Object.prototype.hasOwnProperty.call(photosByBookingId, bookingId)) {
        return photosByBookingId[bookingId];
      }

      setLoadingByBookingId((prev) => ({ ...prev, [bookingId]: true }));
      setErrorByBookingId((prev) => ({ ...prev, [bookingId]: "" }));

      try {
        const { data } = await api.get(`/photos/booking/${bookingId}`);
        const list = data.photos || [];
        setPhotosByBookingId((prev) => ({ ...prev, [bookingId]: list }));
        return list;
      } catch (err) {
        const message =
          err?.response?.data?.message || "Failed to load booking photos.";
        setErrorByBookingId((prev) => ({ ...prev, [bookingId]: message }));
        return [];
      } finally {
        setLoadingByBookingId((prev) => ({ ...prev, [bookingId]: false }));
      }
    },
    [photosByBookingId]
  );

  const refreshBookingPhotos = useCallback(
    (bookingId) => loadBookingPhotos(bookingId, { force: true }),
    [loadBookingPhotos]
  );

  const deleteBookingPhoto = useCallback(async (bookingId, photoId) => {
    setDeletingPhotoId(photoId);
    try {
      await api.delete(`/photos/${photoId}`);
      setPhotosByBookingId((prev) => ({
        ...prev,
        [bookingId]: (prev[bookingId] || []).filter(
          (p) => (p._id || p.id) !== photoId
        ),
      }));
    } finally {
      setDeletingPhotoId(null);
    }
  }, []);

  return {
    photosByBookingId,
    loadingByBookingId,
    errorByBookingId,
    deletingPhotoId,
    loadBookingPhotos,
    refreshBookingPhotos,
    deleteBookingPhoto,
  };
}