export const ALLOWED_ADMIN_TRANSITIONS = {
  pending: ["confirm", "cancel"],
  confirmed: ["complete", "cancel"],
  completed: [],
  cancelled: [],
};

export function canAdminTransition(status, action) {
  return (ALLOWED_ADMIN_TRANSITIONS[status] ?? []).includes(action);
}

export function canReviewReschedule(booking) {
  const isActiveBooking =
    booking?.status === "pending" || booking?.status === "confirmed";
  const hasPendingRequest = booking?.rescheduleBooking?.status === "pending";

  return Boolean(isActiveBooking && hasPendingRequest);
}