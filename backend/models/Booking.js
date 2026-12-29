
const mongoose = require("mongoose");

// ============================================
// RESCHEDULE HISTORY SCHEMA
// ============================================

const rescheduleHistorySchema = new mongoose.Schema(
  {
    oldDate: {
      type: String,
      required: true,
    },
    newDate: {
      type: String,
      required: true,
    },
    oldTime: {
      type: String,
      required: true,
    },
    newTime: {
      type: String,
      required: true,
    },
    rescheduledAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

// ============================================
// BOOKING ACTIVITY HISTORY SCHEMA
// ============================================

const activityHistorySchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: [
        "created",
        "rescheduled",
        "cancelled",
        "completed",
        "started",
      ],
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    oldDate: {
      type: String,
      default: null,
    },
    oldTime: {
      type: String,
      default: null,
    },
    newDate: {
      type: String,
      default: null,
    },
    newTime: {
      type: String,
      default: null,
    },
  },
  { _id: false, timestamps: true }
);

// ============================================
// MAIN BOOKING SCHEMA
// ============================================

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    bookingId: {
      type: String,
      unique: true,
      required: true,
      trim: true,
    },

    serviceId: {
      type: String,
      required: true,
      trim: true,
    },

    serviceName: {
      type: String,
      required: true,
      trim: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    date: {
      type: String,
      required: true,
    },

    time: {
      type: String,
      required: true,
    },

    customerName: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    assignedProvider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Provider",
      default: null,
    },

    providerAssignedAt: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: [
        "Confirmed",
        "In Progress",
        "Cancelled",
        "Completed",
      ],
      default: "Confirmed",
    },

    rescheduleHistory: {
      type: [rescheduleHistorySchema],
      default: [],
    },

    rescheduleCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    activityHistory: {
      type: [activityHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// ============================================
// PREVENT DUPLICATE ACTIVE BOOKINGS
// Confirmed + In Progress
// ============================================

bookingSchema.index(
  {
    date: 1,
    time: 1,
    serviceId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      $or: [
        { status: "Confirmed" },
        { status: "In Progress" },
      ],
    },
    name: "unique_active_booking_slot",
  }
);

// ============================================
// EXPORT MODEL
// ============================================

module.exports = mongoose.model("Booking", bookingSchema);
