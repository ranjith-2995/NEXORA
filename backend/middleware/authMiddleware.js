const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  let decoded;

  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const token = authHeader.split(" ")[1];
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({
      message:
        error.name === "TokenExpiredError"
          ? "Session expired. Please login again."
          : "Invalid authentication token",
    });
  }

  const userId = decoded.userId || decoded.id;

  if (!userId) {
    return res.status(401).json({
      message: "Invalid authentication token",
    });
  }

  try {
    const user = await User.findById(userId).select("tokenVersion");

    if (!user || (user.tokenVersion || 0) !== (decoded.tokenVersion || 0)) {
      return res.status(401).json({
        message: "Session expired. Please login again.",
      });
    }

    req.userId = userId;
    req.tokenVersion = user.tokenVersion || 0;
    return next();
  } catch (error) {
    return res.status(500).json({
      message: "Unable to verify session",
    });
  }
};

module.exports = protect;