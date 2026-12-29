const notificationTemplates = {
  bookingConfirmed: (serviceName, bookingId) => ({
    title: "Booking Confirmed!",
    message: `Your ${serviceName} booking (${bookingId}) has been confirmed.`,
    type: "booking_confirmed",
  }),

  bookingCancelled: (serviceName, bookingId) => ({
    title: "Booking Cancelled",
    message: `Your ${serviceName} booking (${bookingId}) has been cancelled.`,
    type: "booking_cancelled",
  }),

  bookingCompleted: (serviceName, bookingId) => ({
    title: "Service Completed!",
    message: `Your ${serviceName} service (${bookingId}) has been completed. Please share your feedback.`,
    type: "booking_completed",
  }),

  bookingRescheduled: (serviceName, bookingId) => ({
    title: "Booking Rescheduled",
    message: `Your ${serviceName} booking (${bookingId}) has been rescheduled.`,
    type: "booking_rescheduled",
  }),
};

module.exports = notificationTemplates;