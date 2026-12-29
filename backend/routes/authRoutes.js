const {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
} = require("../controllers/authController");

const express = require("express");
const router = express.Router();
const validateRequest = require("../middleware/validateRequest");

const {
  registerValidator,
  loginValidator,
} = require("../validators/authValidator");
const protect = require("../middleware/authMiddleware");

router.get("/me", protect, getMe);
router.put("/update-profile", protect, updateProfile);
router.put("/change-password", protect, changePassword);
router.post(
  "/register",
  registerValidator,
  validateRequest,
  register
);

router.post(
  "/login",
  loginValidator,
  validateRequest,
  login
);
module.exports = router;
