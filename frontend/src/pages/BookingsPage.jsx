import { useCallback, useEffect, useState } from "react";
import api from "../api/client";
import BookingStatusBadge from "../components/BookingStatusBadge";
import BookingGalleryPanel from "../components/BookingGalleryPanel";
import { useBookingPhotos } from "../hooks/useBookingPhotos";

function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function toDateTimeLocalValue(dateValue) {
  if (!dateValue) return "";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyBookingId, setBusyBookingId] = useState(null);

  // Reschedule form state (scoped to one open booking card at a time)
  const [rescheduleTargetId, setRescheduleTargetId] = useState(null);
  const [requestedStartAt, setRequestedStartAt] = useState("");
  const [reason, setReason] = useState("");

  const {
    photosByBookingId,
    loadingByBookingId,
    errorByBookingId,
    loadBookingPhotos,
  } = useBookingPhotos();

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/bookings");
      setBookings(data.bookings || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const replaceBooking = (updated) => {
    if (!updated?._id) return;
    setBookings((prev) =>
      prev.map((item) => (item._id === updated._id ? updated : item))
    );
  };

  const handleCancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );
    if (!confirmed) return;

    setActionError("");
    setBusyBookingId(bookingId);

    try {
      const { data } = await api.patch(`/bookings/${bookingId}/cancel`);
      replaceBooking(data.booking);
      if (rescheduleTargetId === bookingId) {
        setRescheduleTargetId(null);
        setRequestedStartAt("");
        setReason("");
      }
    } catch (err) {
      setActionError(
        err?.response?.data?.message || "Failed to cancel booking."
      );
    } finally {
      setBusyBookingId(null);
    }
  };

  const openRescheduleForm = (booking) => {
    setActionError("");
    setRescheduleTargetId(booking._id);
    setRequestedStartAt(toDateTimeLocalValue(booking.startAt));
    setReason("");
  };

  const closeRescheduleForm = () => {
    setRescheduleTargetId(null);
    setRequestedStartAt("");
    setReason("");
  };

  const handleSubmitReschedule = async (e, bookingId) => {
    e.preventDefault();
    if (!requestedStartAt) {
      setActionError("Please choose a new start date and time.");
      return;
    }

    setActionError("");
    setBusyBookingId(bookingId);

    try {
      const { data } = await api.post(
        `/bookings/${bookingId}/reschedule-request`,
        {
          requestedStartAt: new Date(requestedStartAt).toISOString(),
          reason: reason.trim() || undefined,
        }
      );
      replaceBooking(data.booking);
      closeRescheduleForm();
    } catch (err) {
      setActionError(
        err?.response?.data?.message || "Failed to submit reschedule request."
      );
    } finally {
      setBusyBookingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-gray-900">My Bookings</h1>
        <p className="mt-1 text-sm text-gray-600">
          Track your sessions, request reschedules, and view your photos.
        </p>
      </header>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {actionError && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {actionError}
        </div>
      )}

      {loading && <p className="text-sm text-gray-500">Loading bookings...</p>}

      {!loading && !error && bookings.length === 0 && (
        <div className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-600">
          You don’t have any bookings yet. Browse Session Packages to book your
          first shoot.
        </div>
      )}

      {!loading && !error && bookings.length > 0 && (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const isTerminal =
              booking.status === "cancelled" || booking.status === "completed";
            const reschedule = booking.rescheduleRequest;
            const hasPendingReschedule = reschedule?.status === "pending";
            const isBusy = busyBookingId === booking._id;
            const isFormOpen = rescheduleTargetId === booking._id;

            return (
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
                      {formatDateTime(booking.startAt)} &ndash;{" "}
                      {formatDateTime(booking.endAt)} ({booking.durationMinutes}{" "}
                      mins)
                    </p>
                    {booking.locationNote && (
                      <p className="mt-1 text-sm text-gray-500">
                        Location: {booking.locationNote}
                      </p>
                    )}
                  </div>

                  <BookingStatusBadge status={booking.status} />
                </div>

                {/* Reschedule status summary if one exists */}
                {reschedule && reschedule.status !== "none" && (
                  <div className="mt-3 rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-700">
                    <span className="font-medium capitalize">
                      Reschedule {reschedule.status}:
                    </span>{" "}
                    Requested {formatDateTime(reschedule.requestedStartAt)}
                    {reschedule.reason ? ` — "${reschedule.reason}"` : ""}
                  </div>
                )}

                {/* Client actions */}
                {!isTerminal && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={isBusy || hasPendingReschedule}
                      onClick={() => openRescheduleForm(booking)}
                      className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-800 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {hasPendingReschedule
                        ? "Reschedule Pending"
                        : "Request Reschedule"}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleCancelBooking(booking._id)}
                      className="rounded-md border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isBusy ? "Working..." : "Cancel Booking"}
                    </button>
                  </div>
                )}

                {/* Inline reschedule request form */}
                {isFormOpen && (
                  <form
                    onSubmit={(e) => handleSubmitReschedule(e, booking._id)}
                    className="mt-4 space-y-3 rounded-md border border-gray-200 bg-gray-50 p-4"
                  >
                    <div>
                      <label className="block text-xs font-medium text-gray-700">
                        New Start Date &amp; Time
                      </label>
                      <input
                        type="datetime-local"
                        required
                        value={requestedStartAt}
                        onChange={(e) => setRequestedStartAt(e.target.value)}
                        className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm sm:max-w-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700">
                        Reason (optional)
                      </label>
                      <textarea
                        rows={2}
                        maxLength={500}
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="Let the photographer know why you need to move this session."
                        className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={isBusy}
                        className="rounded-md bg-gray-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                      >
                        {isBusy ? "Submitting..." : "Submit Request"}
                      </button>
                      <button
                        type="button"
                        onClick={closeRescheduleForm}
                        className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {/* Lazy-loaded per-booking photo gallery */}
                <BookingGalleryPanel
                  bookingId={booking._id}
                  photos={photosByBookingId[booking._id]}
                  isLoading={Boolean(loadingByBookingId[booking._id])}
                  error={errorByBookingId[booking._id]}
                  onOpen={loadBookingPhotos}
                />
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}