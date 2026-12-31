import { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import BookingStatusBadge from "../components/BookingStatusBadge";
import BookingGalleryPanel from "../components/BookingGalleryPanel";
import { useBookingPhotos } from "../hooks/useBookingPhotos";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { dateStyle: "medium" });
}

export default function GalleryPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const {
    photosByBookingId,
    loadingByBookingId,
    errorByBookingId,
    deletingPhotoId,
    loadBookingPhotos,
    deleteBookingPhoto,
  } = useBookingPhotos();

  useEffect(() => {
    let active = true;

    const loadBookings = async () => {
      setLoading(true);
      setError("");

      try {
        const { data } = await api.get("/bookings");
        if (active) {
          setBookings(data.bookings || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err?.response?.data?.message || "Failed to load accessible shoots."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadBookings();

    return () => {
      active = false;
    };
  }, []);

  const filteredBookings = bookings.filter((booking) => {
    if (filterStatus === "all") return true;
    return booking.status === filterStatus;
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Photo Galleries
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            {isAdmin
              ? "Browse and manage photos across all client shoots."
              : "Expand a shoot below to view or download your photos."}
          </p>
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700"
        >
          <option value="all">All statuses</option>
          <option value="completed">Completed</option>
          <option value="confirmed">Confirmed</option>
          <option value="pending">Pending</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </header>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading && <p className="text-sm text-gray-500">Loading shoots...</p>}

      {!loading && !error && filteredBookings.length === 0 && (
        <div className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-600">
          No shoots match the selected filter.
        </div>
      )}

      {!loading && !error && filteredBookings.length > 0 && (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <article
              key={booking._id}
              className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {booking.sessionType?.name || "Photography Session"}
                  </h2>
                  <p className="mt-1 text-sm text-gray-600">
                    {formatDate(booking.startAt)}
                    {isAdmin && booking.client?.name
                      ? ` • ${booking.client.name}`
                      : ""}
                  </p>
                </div>

                <BookingStatusBadge status={booking.status} />
              </div>

              <BookingGalleryPanel
                bookingId={booking._id}
                photos={photosByBookingId[booking._id]}
                isLoading={Boolean(loadingByBookingId[booking._id])}
                error={errorByBookingId[booking._id]}
                onOpen={loadBookingPhotos}
                canDelete={isAdmin}
                deletingPhotoId={deletingPhotoId}
                onDeletePhoto={isAdmin ? deleteBookingPhoto : undefined}
              />
            </article>
          ))}
        </div>
      )}
    </div>
  );
}