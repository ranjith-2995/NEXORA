const Provider = require("../models/Provider");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.providerLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    // Find provider and explicitly include password
    const provider = await Provider.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!provider) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Check account status
    if (provider.status !== "Active") {
      return res.status(403).json({
        message: "Your provider account is inactive",
      });
    }

    // Check whether password is configured
    if (!provider.password) {
      return res.status(403).json({
        message: "Password not configured. Contact administrator.",
      });
    }

    // Verify password
    const isMatch = await bcrypt.compare(
      password,
      provider.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Generate provider-specific JWT
    const token = jwt.sign(
      {
        providerId: provider._id,
        tokenVersion: provider.tokenVersion || 0,
        accountType: "provider",
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      message: "Provider login successful",
      token,
      provider: {
        id: provider._id,
        providerId: provider.providerId,
        name: provider.name,
        email: provider.email,
        phone: provider.phone,
        profileImage: provider.profileImage,
        specialization: provider.specialization,
        experience: provider.experience,
        availability: provider.availability,
        status: provider.status,
      },
    });
  } catch (error) {
    console.error("Provider login error:", error);

    return res.status(500).json({
      message: "Provider login failed",
    });
  }
};