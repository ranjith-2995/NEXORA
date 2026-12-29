
const mongoose = require("mongoose");

const providerSchema = new mongoose.Schema(
  {
    providerId: {
      type: String,
      unique: true,
      required: true,
      trim: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    // Provider authentication
    password: {
      type: String,
      select: false,
    },

    tokenVersion: {
      type: Number,
      default: 0,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    profileImage: {
      type: String,
      default: "",
    },

    experience: {
      type: Number,
      required: true,
      min: 0,
    },

    specialization: {
      type: [String],
      required: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    availability: {
      type: String,
      enum: ["Available", "Busy", "Unavailable"],
      default: "Available",
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    totalJobs: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
providerSchema.index({ status: 1, availability: 1 });
providerSchema.index({ specialization: 1 });

module.exports = mongoose.model("Provider", providerSchema);
