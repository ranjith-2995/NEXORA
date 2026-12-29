
const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
      unique: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    serviceId: {
      type: String,
      required: true,
    },

    serviceName: {
      type: String,
      required: true,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    status: {
      type: String,
      enum: ["Approved", "Hidden"],
      default: "Approved",
    },

    comment: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
  },
  { timestamps: true }
);

// User reviews - latest first
reviewSchema.index({ user: 1, createdAt: -1 });

// Service ratings aggregation
reviewSchema.index({ status: 1, serviceId: 1 });

// Service review listing
reviewSchema.index({ status: 1, serviceName: 1, createdAt: -1 });

module.exports = mongoose.model("Review", reviewSchema);
