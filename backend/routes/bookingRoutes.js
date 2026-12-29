
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const {
  createBooking,
  getMyBookings,
  cancelBooking,
  getAvailableSlots,
  rescheduleBooking,
} = require("../controllers/bookingController");

router.get("/available-slots", getAvailableSlots);
router.post("/", protect, createBooking);
router.get("/my-bookings", protect, getMyBookings);
router.patch("/:bookingId/cancel", protect, cancelBooking);
router.patch("/:bookingId/reschedule", protect, rescheduleBooking);


module.exports = router;
