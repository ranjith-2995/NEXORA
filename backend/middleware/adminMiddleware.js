const User = require("../models/User");

const adminOnly = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only!",
      });
    }

    return next();
  } catch (error) {
    return res.status(500).json({
      message: "Authorization failed",
    });
  }
};

module.exports = adminOnly;
