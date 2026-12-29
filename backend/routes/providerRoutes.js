const express = require("express");
const router = express.Router();
const providerProtect = require("../middleware/providerAuthMiddleware");

const {
  createProvider,
  getAllProviders,
  updateProvider,
  toggleProviderStatus,
  setProviderPassword,
  assignProviderToBooking,
  getProviderDashboard,
  updateProviderBookingStatus,
} = require("../controllers/providerController");


const {
  providerLogin,
} = require("../controllers/providerAuthController");

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

// Provider Login
router.post("/login", providerLogin);

// Get all providers (Admin)
router.get("/", protect, adminOnly, getAllProviders);

// Create provider (Admin)
router.post("/", protect, adminOnly, createProvider);

// Activate / Deactivate provider (Admin)
router.patch(
  "/:providerId/status",
  protect,
  adminOnly,
  toggleProviderStatus
);
router.patch(
  "/booking/:bookingId/status",
  providerProtect,
  updateProviderBookingStatus
);

// Update provider details (Admin)
router.patch(
  "/:providerId",
  protect,
  adminOnly,
  updateProvider
);
// Provider Dashboard
router.get(
  "/dashboard",
  providerProtect,
  getProviderDashboard
);

// Admin - Set Provider Password
router.patch(
  "/:providerId/password",
  protect,
  adminOnly,
  setProviderPassword
);

// Assign provider to booking (Admin)
router.patch(
  "/assign/:bookingId",
  protect,
  adminOnly,
  assignProviderToBooking
);

module.exports = router;