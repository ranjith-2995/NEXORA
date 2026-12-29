const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const {
  getDashboardStats,
  getAllCustomers,
  getAllBookings,
  adminCancelBooking,
  getAnalytics,
  completeBooking,
} = require("../controllers/adminController");

router.get("/dashboard", protect, adminOnly, getDashboardStats);

router.get("/customers", protect, adminOnly, getAllCustomers);

router.get("/bookings", protect, adminOnly, getAllBookings);

router.patch(
  "/bookings/:bookingId/cancel",
  protect,
  adminOnly,
  adminCancelBooking
);
router.patch(
  "/bookings/:bookingId/complete",
  protect,
  adminOnly,
  completeBooking
);

router.get("/analytics", protect, adminOnly, getAnalytics);

module.exports = router;