const Notification = require("../models/Notification");

const createNotification = async ({
  userId,
  title,
  message,
  type = "general",
  bookingId = null,
}) => {
  try {
    if (!userId || !title || !message) {
      throw new Error("Missing notification details");
    }

    const notification = await Notification.create({
      user: userId,
      title,
      message,
      type,
      bookingId,
    });

    return notification;
  } catch (error) {
    // Notification failure should not break booking operations
    console.error("Notification Creation Failed:", error.message);
    return null;
  }
};

module.exports = createNotification;