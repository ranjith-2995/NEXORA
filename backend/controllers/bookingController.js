
const Booking = require("../models/Booking");
const Provider = require("../models/Provider");
const createNotification = require("../utils/createNotification");
const notificationTemplates = require("../utils/notificationTemplates");

const allSlots = [
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
];

const ACTIVE_STATUSES = ["Confirmed", "In Progress"];

const services = {
  "deep-cleaning": { name: "Deep Home Cleaning", price: 999 },
  plumbing: { name: "Plumbing Service", price: 499 },
  electrical: { name: "Electrical Repair", price: 599 },
};

const isValidDate = (date) => {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const [year, month, day] = date.split("-").map(Number);
  const value = new Date(year, month - 1, day);

  if (
    value.getFullYear() !== year ||
    value.getMonth() !== month - 1 ||
    value.getDate() !== day
  ) {
    return false;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return value >= today;
};

// CREATE BOOKING
exports.createBooking = async (req, res) => {
  try {
    const {
      serviceId,
      date,
      time,
      customerName,
      phone,
      address,
    } = req.body;

    const service = services[serviceId];

    if (!service) {
      return res.status(400).json({ message: "Invalid service" });
    }

    if (!isValidDate(date)) {
      return res.status(400).json({
        message: "Please select a valid future date",
      });
    }

    if (typeof time !== "string" || !allSlots.includes(time)) {
      return res.status(400).json({ message: "Invalid booking time" });
    }

    if (
      typeof customerName !== "string" ||
      typeof phone !== "string" ||
      typeof address !== "string" ||
      !customerName.trim() ||
      !phone.trim() ||
      !address.trim()
    ) {
      return res.status(400).json({
        message: "Customer details are required",
      });
    }

    const conflict = await Booking.findOne({
      date,
      time,
      serviceId,
      status: { $in: ACTIVE_STATUSES },
    });

    if (conflict) {
      return res.status(409).json({
        message: "This time slot is already booked. Please select another slot.",
      });
    }

    const booking = await Booking.create({
      user: req.userId,
      bookingId: `NX-${Date.now().toString().slice(-8)}-${Math.floor(
        Math.random() * 1000
      ).toString().padStart(3, "0")}`,
      serviceId,
      serviceName: service.name,
      price: service.price,
      date,
      time,
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      status: "Confirmed",
      activityHistory: [
        {
          action: "created",
          description: "Booking confirmed",
          newDate: date,
          newTime: time,
        },
      ],
    });

    try {
      const notification = notificationTemplates.bookingConfirmed(
        booking.serviceName,
        booking.bookingId
      );

      await createNotification({
        userId: req.userId,
        ...notification,
        bookingId: booking.bookingId,
      });
    } catch (notificationError) {
      console.error("Booking notification error:", notificationError);
    }

    return res.status(201).json({
      success: true,
      message: "Booking created successfully",
      booking,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This time slot is already booked. Please select another slot.",
      });
    }

    console.error("Create booking error:", error);

    return res.status(500).json({
      message: "Unable to create booking",
    });
  }
};

// GET CUSTOMER BOOKINGS
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.userId,
    })
      .populate({
        path: "assignedProvider",
        select:
          "providerId name email phone profileImage experience specialization rating",
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Get my bookings error:", error);

    return res.status(500).json({
      message: "Unable to fetch your bookings",
    });
  }
};

// CANCEL BOOKING
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      bookingId: req.params.bookingId,
      user: req.userId,
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status !== "Confirmed") {
      return res.status(400).json({
        message: "Only confirmed bookings can be cancelled",
      });
    }

    booking.status = "Cancelled";

    booking.activityHistory.push({
      action: "cancelled",
      description: "Booking cancelled",
      oldDate: booking.date,
      oldTime: booking.time,
    });

    await booking.save();

    if (booking.assignedProvider) {
      const remainingJobs = await Booking.countDocuments({
        assignedProvider: booking.assignedProvider,
        status: { $in: ACTIVE_STATUSES },
      });

      if (remainingJobs === 0) {
        await Provider.findByIdAndUpdate(
          booking.assignedProvider,
          { availability: "Available" }
        );
      }
    }

    try {
      const notification = notificationTemplates.bookingCancelled(
        booking.serviceName,
        booking.bookingId
      );

      await createNotification({
        userId: req.userId,
        ...notification,
        bookingId: booking.bookingId,
      });
    } catch (notificationError) {
      console.error("Cancellation notification error:", notificationError);
    }

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error) {
    console.error("Cancel booking error:", error);

    return res.status(500).json({
      message: "Unable to cancel booking",
    });
  }
};

// GET AVAILABLE SLOTS
exports.getAvailableSlots = async (req, res) => {
  try {
    const { date, serviceId } = req.query;

    if (!isValidDate(date) || !services[serviceId]) {
      return res.status(400).json({
        message: "A valid date and service are required",
      });
    }

    const bookings = await Booking.find({
      date,
      serviceId,
      status: { $in: ACTIVE_STATUSES },
    }).select("time");

    const bookedSlots = bookings.map((booking) => booking.time);

    const availableSlots = allSlots.filter(
      (slot) => !bookedSlots.includes(slot)
    );

    return res.status(200).json({
      success: true,
      bookedSlots,
      availableSlots,
    });
  } catch (error) {
    console.error("Available slots error:", error);

    return res.status(500).json({
      message: "Unable to fetch available slots",
    });
  }
};

// RESCHEDULE BOOKING
exports.rescheduleBooking = async (req, res) => {
  try {
    const { date, time } = req.body;
    const { bookingId } = req.params;

    if (
      typeof date !== "string" ||
      typeof time !== "string" ||
      !date ||
      !time
    ) {
      return res.status(400).json({
        message: "New date and time are required",
      });
    }

    if (!isValidDate(date)) {
      return res.status(400).json({
        message: "Please select a valid future date",
      });
    }

    if (!allSlots.includes(time)) {
      return res.status(400).json({
        message: "Invalid booking time",
      });
    }

    const booking = await Booking.findOne({
      bookingId,
      user: req.userId,
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status !== "Confirmed") {
      return res.status(400).json({
        message: "Only confirmed bookings can be rescheduled",
      });
    }

    if (booking.date === date && booking.time === time) {
      return res.status(400).json({
        message: "Please select a different date or time",
      });
    }

    const existingBooking = await Booking.findOne({
      date,
      time,
      serviceId: booking.serviceId,
      status: { $in: ACTIVE_STATUSES },
      _id: { $ne: booking._id },
    });

    if (existingBooking) {
      return res.status(409).json({
        message: "This time slot is already booked. Please select another slot.",
      });
    }

    const oldDate = booking.date;
    const oldTime = booking.time;

    booking.rescheduleHistory.push({
      oldDate,
      oldTime,
      newDate: date,
      newTime: time,
    });

    booking.rescheduleCount = (booking.rescheduleCount || 0) + 1;

    booking.activityHistory.push({
      action: "rescheduled",
      description: "Booking rescheduled",
      oldDate,
      oldTime,
      newDate: date,
      newTime: time,
    });

    booking.date = date;
    booking.time = time;

    await booking.save();

    try {
      const notification = notificationTemplates.bookingRescheduled(
        booking.serviceName,
        booking.bookingId
      );

      await createNotification({
        userId: req.userId,
        ...notification,
        bookingId: booking.bookingId,
      });
    } catch (notificationError) {
      console.error("Reschedule notification error:", notificationError);
    }

    return res.status(200).json({
      success: true,
      message: "Booking rescheduled successfully",
      booking,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This time slot is already booked. Please select another slot.",
      });
    }

    console.error("Reschedule booking error:", error);

    return res.status(500).json({
      message: "Unable to reschedule booking",
    });
  }
};
