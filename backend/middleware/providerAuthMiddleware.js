
const jwt = require("jsonwebtoken");
const Provider = require("../models/Provider");

const providerProtect = async (req, res, next) => {
  try {
    // 1. Check JWT secret configuration
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is missing in environment variables");

      return res.status(500).json({
        success: false,
        message: "Server authentication configuration error",
      });
    }

    // 2. Read authorization header
    const authHeader = req.headers.authorization;

    if (
      typeof authHeader !== "string" ||
      !authHeader.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // 3. Extract token
    const token = authHeader.slice(7).trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access token is missing",
      });
    }

    // 4. Verify JWT
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // 5. Validate provider token
    if (
      !decoded ||
      decoded.accountType !== "provider" ||
      typeof decoded.providerId !== "string" ||
      !decoded.providerId.trim()
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid provider token",
      });
    }

    // 6. Validate MongoDB ObjectId
    if (!/^[0-9a-fA-F]{24}$/.test(decoded.providerId)) {
      return res.status(401).json({
        success: false,
        message: "Invalid provider identification",
      });
    }

    // 7. Fetch provider without exposing password
    const provider = await Provider.findById(
      decoded.providerId
    ).select("-password");

    if (!provider) {
      return res.status(401).json({
        success: false,
        message: "Provider account not found",
      });
    }

    // 8. Check account status
    if (provider.status !== "Active") {
      return res.status(403).json({
        success: false,
        message: "Provider account is inactive",
      });
    }

    // 9. Validate token version
    const currentTokenVersion = provider.tokenVersion || 0;
    const tokenVersion = decoded.tokenVersion ?? 0;

    if (
      !Number.isInteger(tokenVersion) ||
      tokenVersion !== currentTokenVersion
    ) {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please login again.",
      });
    }

    // 10. Attach authenticated provider to request
    req.providerId = provider._id;
    req.provider = provider;

    // 11. Continue
    return next();

  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    console.error("Provider authentication error:", error);

    return res.status(500).json({
      success: false,
      message: "Authentication failed",
    });
  }
};

module.exports = providerProtect;
