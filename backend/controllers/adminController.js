
const User = require("../models/User");
const Booking = require("../models/Booking");
const Provider = require("../models/Provider");
const createNotification = require("../utils/createNotification");
const notificationTemplates = require("../utils/notificationTemplates");

// Get all customers
const getAllCustomers = async (req, res) => {
  try {
    const customers = await User.find({
      role: "customer"
    })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: customers.length,
      customers
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch customers",
      error: error.message
    });
  }
};

// Get all bookings
const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email phone")
      .populate("assignedProvider", "providerId name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch bookings",
      error: error.message
    });
  }
};

// Admin cancels a booking
const adminCancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      bookingId: req.params.bookingId
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found"
      });
    }

    if (booking.status === "Cancelled") {
      return res.status(400).json({
        message: "Booking already cancelled"
      });
    }

    if (booking.status !== "Confirmed") {
      return res.status(400).json({
        message: "Only confirmed bookings can be cancelled"
      });
    }

    booking.status = "Cancelled";

    booking.activityHistory.push({
      action: "cancelled",
      description: "Booking cancelled by admin",
      oldDate: booking.date,
      oldTime: booking.time
    });

    await booking.save();

    if (booking.assignedProvider) {
      await Provider.findByIdAndUpdate(booking.assignedProvider, {
        availability: "Available",
      });
    }

    const notification = notificationTemplates.bookingCancelled(
      booking.serviceName,
      booking.bookingId
    );
    await createNotification({
      userId: booking.user,
      ...notification,
      bookingId: booking.bookingId
    });

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      booking
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to cancel booking",
      error: error.message
    });
  }
};

// Dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const totalCustomers = await User.countDocuments({
      role: "customer"
    });

    const totalBookings = await Booking.countDocuments();

    const activeBookings = await Booking.countDocuments({
      status: "Confirmed"
    });

    const cancelledBookings = await Booking.countDocuments({
      status: "Cancelled"
    });

    const recentBookings = await Booking.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(5);

    const revenueResult = await Booking.aggregate([
      {
        $match: {
          status: { $in: ["Confirmed", "Completed"] }
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$price" }
        }
      }
    ]);

    const totalRevenue =
      revenueResult.length > 0
        ? revenueResult[0].totalRevenue
        : 0;

    return res.status(200).json({
      success: true,
      stats: {
        totalCustomers,
        totalBookings,
        activeBookings,
        cancelledBookings,
        totalRevenue
      },
      recentBookings
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch dashboard statistics",
      error: error.message
    });
  }
};

// Analytics
const getAnalytics = async (req, res) => {
  try {
    const monthlyBookings = await Booking.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          total: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    const monthlyRevenue = await Booking.aggregate([
      {
        $match: {
          status: { $in: ["Confirmed", "Completed"] }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          revenue: { $sum: "$price" }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    const topServices = await Booking.aggregate([
      {
        $group: {
          _id: "$serviceName",
          totalBookings: { $sum: 1 }
        }
      },
      { $sort: { totalBookings: -1 } },
      { $limit: 5 }
    ]);

    const statusStats = await Booking.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      monthlyBookings,
      monthlyRevenue,
      topServices,
      statusStats
    });

  } catch (error) {
    return res.status(500).json({
      message: "Analytics loading failed",
      error: error.message
    });
  }
};

// Admin completes a booking
const completeBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      bookingId: req.params.bookingId
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found"
      });
    }

    if (booking.status !== "Confirmed") {
      return res.status(400).json({
        message:
          booking.status === "Completed"
            ? "Booking is already completed"
            : "Only confirmed bookings can be completed"
      });
    }

    booking.status = "Completed";

    booking.activityHistory.push({
      action: "completed",
      description: "Booking completed by admin",
      oldDate: booking.date,
      oldTime: booking.time
    });

    await booking.save();

    if (booking.assignedProvider) {
      await Provider.findByIdAndUpdate(booking.assignedProvider, {
        availability: "Available",
      });
    }

    // Notify customer
    const notification = notificationTemplates.bookingCompleted(
      booking.serviceName,
      booking.bookingId
    );

    await createNotification({
      userId: booking.user,
      ...notification,
      bookingId: booking.bookingId
    });

    return res.status(200).json({
      success: true,
      message: "Booking marked as completed successfully",
      booking
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to complete booking",
      error: error.message
    });
  }
};

module.exports = {
  getDashboardStats,
  getAllCustomers,
  getAllBookings,
  adminCancelBooking,
  getAnalytics,
  completeBooking
};
