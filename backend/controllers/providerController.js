
const Provider = require("../models/Provider");
const Booking = require("../models/Booking");
const Notification = require("../models/Notification");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const ACTIVE_STATUSES = ["Confirmed", "In Progress"];

// ============================================
// HELPER - COUNT ACTIVE JOBS
// ============================================

const getActiveJobsCount = async (providerObjectId) => {
  return Booking.countDocuments({
    assignedProvider: providerObjectId,
    status: { $in: ACTIVE_STATUSES },
  });
};

// ============================================
// ADMIN - CREATE PROVIDER
// ============================================

const createProvider = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      profileImage,
      experience,
      specialization,
      description,
      address,
    } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof phone !== "string" ||
      !phone.trim() ||
      experience === undefined ||
      !specialization ||
      typeof address !== "string" ||
      !address.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required provider details",
      });
    }

    const yearsOfExperience = Number(experience);

    if (!Number.isFinite(yearsOfExperience) || yearsOfExperience < 0) {
      return res.status(400).json({
        success: false,
        message: "Experience must be a valid non-negative number",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    const specialties = Array.isArray(specialization)
      ? specialization
      : [specialization];

    const cleanedSpecialties = [
      ...new Set(
        specialties
          .filter((item) => typeof item === "string")
          .map((item) => item.trim())
          .filter(Boolean)
      ),
    ];

    if (!cleanedSpecialties.length) {
      return res.status(400).json({
        success: false,
        message: "At least one specialization is required",
      });
    }

    const providerId = `NEX-PRO-${crypto
      .randomBytes(4)
      .toString("hex")
      .toUpperCase()}`;

    const temporaryPassword = crypto.randomBytes(8).toString("hex");
    const hashedPassword = await bcrypt.hash(temporaryPassword, 12);

    const provider = await Provider.create({
      providerId,
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone.trim(),
      profileImage:
        typeof profileImage === "string" ? profileImage.trim() : "",
      experience: yearsOfExperience,
      specialization: cleanedSpecialties,
      description:
        typeof description === "string" ? description.trim() : "",
      address: address.trim(),
    });

    const safeProvider = provider.toObject();
    delete safeProvider.password;

    return res.status(201).json({
      success: true,
      message: "Service provider added successfully",
      provider: safeProvider,
      temporaryPassword,
    });
  } catch (error) {
    console.error("Create provider error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Provider email or ID already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to add service provider",
    });
  }
};

// ============================================
// ADMIN - GET ALL PROVIDERS
// ============================================

const getAllProviders = async (req, res) => {
  try {
    const {
      search = "",
      specialization = "",
      status = "",
      availability = "",
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(
      50,
      Math.max(1, parseInt(limit, 10) || 10)
    );

    const filter = {};

    if (typeof search === "string" && search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const regex = new RegExp(escapedSearch, "i");

      filter.$or = [
        { name: regex },
        { email: regex },
        { providerId: regex },
        { phone: regex },
      ];
    }

    if (typeof specialization === "string" && specialization.trim()) {
      filter.specialization = specialization.trim();
    }

    if (["Active", "Inactive"].includes(status)) {
      filter.status = status;
    }

    if (
      ["Available", "Busy", "Unavailable"].includes(availability)
    ) {
      filter.availability = availability;
    }

    const totalProviders = await Provider.countDocuments(filter);

    const providers = await Provider.find(filter)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * pageSize)
      .limit(pageSize)
      .lean();

    return res.status(200).json({
      success: true,
      providers,
      pagination: {
        totalProviders,
        currentPage,
        totalPages: Math.ceil(totalProviders / pageSize),
        pageSize,
      },
    });
  } catch (error) {
    console.error("Get providers error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch providers",
    });
  }
};

// ============================================
// ADMIN - UPDATE PROVIDER
// ============================================

const updateProvider = async (req, res) => {
  try {
    const { providerId } = req.params;

    const allowedFields = [
      "name",
      "email",
      "phone",
      "profileImage",
      "experience",
      "specialization",
      "description",
      "address",
      "availability",
      "status",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (!Object.keys(updates).length) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    const provider = await Provider.findOne({ providerId });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found",
      });
    }

    const activeJobs = await getActiveJobsCount(provider._id);

    // Prevent disabling a provider with active jobs
    if (updates.status === "Inactive" && activeJobs > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot deactivate a provider with active bookings",
      });
    }

    // Prevent manual availability changes while jobs are active
    if (
      updates.availability !== undefined &&
      activeJobs > 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Cannot change availability while provider has active jobs",
      });
    }

    if (updates.name !== undefined) {
      if (typeof updates.name !== "string" || !updates.name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Valid provider name is required",
        });
      }

      updates.name = updates.name.trim();
    }

    if (updates.email !== undefined) {
      if (typeof updates.email !== "string" || !updates.email.trim()) {
        return res.status(400).json({
          success: false,
          message: "Valid email is required",
        });
      }

      updates.email = updates.email.trim().toLowerCase();

      const existingEmail = await Provider.findOne({
        email: updates.email,
        _id: { $ne: provider._id },
      });

      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: "Email already belongs to another provider",
        });
      }
    }

    if (updates.phone !== undefined) {
      if (typeof updates.phone !== "string" || !updates.phone.trim()) {
        return res.status(400).json({
          success: false,
          message: "Valid phone number is required",
        });
      }

      updates.phone = updates.phone.trim();
    }

    if (updates.experience !== undefined) {
      updates.experience = Number(updates.experience);

      if (
        !Number.isFinite(updates.experience) ||
        updates.experience < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Experience must be a valid non-negative number",
        });
      }
    }

    if (updates.specialization !== undefined) {
      const values = Array.isArray(updates.specialization)
        ? updates.specialization
        : [updates.specialization];

      updates.specialization = [
        ...new Set(
          values
            .filter((item) => typeof item === "string")
            .map((item) => item.trim())
            .filter(Boolean)
        ),
      ];

      if (!updates.specialization.length) {
        return res.status(400).json({
          success: false,
          message: "At least one specialization is required",
        });
      }
    }

    if (
      updates.availability !== undefined &&
      !["Available", "Busy", "Unavailable"].includes(
        updates.availability
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid availability status",
      });
    }

    if (
      updates.status !== undefined &&
      !["Active", "Inactive"].includes(updates.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid provider status",
      });
    }

    if (
      updates.profileImage !== undefined &&
      typeof updates.profileImage !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid profile image",
      });
    }

    if (
      updates.description !== undefined &&
      typeof updates.description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid description",
      });
    }

    if (updates.address !== undefined) {
      if (typeof updates.address !== "string" || !updates.address.trim()) {
        return res.status(400).json({
          success: false,
          message: "Valid address is required",
        });
      }

      updates.address = updates.address.trim();
    }

    Object.assign(provider, updates);

    await provider.save();

    const safeProvider = provider.toObject();
    delete safeProvider.password;

    return res.status(200).json({
      success: true,
      message: "Provider updated successfully",
      provider: safeProvider,
    });
  } catch (error) {
    console.error("Update provider error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update provider",
    });
  }
};

// ============================================
// ADMIN - TOGGLE PROVIDER STATUS
// ============================================

const toggleProviderStatus = async (req, res) => {
  try {
    const { providerId } = req.params;

    const provider = await Provider.findOne({ providerId });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found",
      });
    }

    if (provider.status === "Active") {
      const activeJobs = await getActiveJobsCount(provider._id);

      if (activeJobs > 0) {
        return res.status(400).json({
          success: false,
          message: "Cannot deactivate a provider with active bookings",
        });
      }

      provider.status = "Inactive";
    } else {
      provider.status = "Active";
    }

    await provider.save();

    const safeProvider = provider.toObject();
    delete safeProvider.password;

    return res.status(200).json({
      success: true,
      message: `Provider ${provider.status.toLowerCase()} successfully`,
      provider: safeProvider,
    });
  } catch (error) {
    console.error("Toggle provider status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update provider status",
    });
  }
};

// ============================================
// ADMIN - SET PROVIDER PASSWORD
// ============================================

const setProviderPassword = async (req, res) => {
  try {
    const { providerId } = req.params;
    const { newPassword } = req.body;

    if (
      typeof newPassword !== "string" ||
      newPassword.length < 8 ||
      newPassword.length > 128
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must contain between 8 and 128 characters",
      });
    }

    const provider = await Provider.findOne({ providerId })
      .select("+password");

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found",
      });
    }

    provider.password = await bcrypt.hash(newPassword, 12);
    provider.tokenVersion = (provider.tokenVersion || 0) + 1;

    await provider.save();

    return res.status(200).json({
      success: true,
      message: "Provider password updated successfully",
    });
  } catch (error) {
    console.error("Set provider password error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update provider password",
    });
  }
};

// ============================================
// ADMIN - ASSIGN PROVIDER TO BOOKING
// ============================================

const assignProviderToBooking = async (req, res) => {
  let reservedProvider = null;

  try {
    const { bookingId } = req.params;
    const { providerId } = req.body;

    if (
      typeof bookingId !== "string" ||
      !bookingId.trim() ||
      typeof providerId !== "string" ||
      !providerId.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid booking ID and provider ID are required",
      });
    }

    const booking = await Booking.findOne({ bookingId });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (booking.status !== "Confirmed") {
      return res.status(400).json({
        success: false,
        message: "Only confirmed bookings can be assigned",
      });
    }

    if (booking.assignedProvider) {
      return res.status(400).json({
        success: false,
        message: "A provider is already assigned to this booking",
      });
    }

    const serviceSpecializations = {
      "deep-cleaning": [
        "deep cleaning",
        "deep home cleaning",
        "cleaning",
      ],
      plumbing: ["plumbing", "plumbing service"],
      electrical: ["electrical", "electrical repair"],
    };

    const requiredSpecializations =
      serviceSpecializations[booking.serviceId];

    if (!requiredSpecializations) {
      return res.status(400).json({
        success: false,
        message: "No specialization mapping found for this service",
      });
    }

    // Atomically reserve an available, active, qualified provider.
    // Only one request can change Available -> Busy successfully.
    reservedProvider = await Provider.findOneAndUpdate(
      {
        providerId: providerId.trim(),
        status: "Active",
        availability: "Available",
        specialization: {
          $in: requiredSpecializations,
        },
      },
      {
        $set: { availability: "Busy" },
        $inc: { totalJobs: 1 },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!reservedProvider) {
      const existingProvider = await Provider.findOne({
        providerId: providerId.trim(),
      });

      if (!existingProvider) {
        return res.status(404).json({
          success: false,
          message: "Provider not found",
        });
      }

      if (existingProvider.status !== "Active") {
        return res.status(400).json({
          success: false,
          message: "Cannot assign an inactive provider",
        });
      }

      if (existingProvider.availability !== "Available") {
        return res.status(400).json({
          success: false,
          message: "Provider is currently unavailable",
        });
      }

      return res.status(400).json({
        success: false,
        message: "Provider does not have the required specialization",
      });
    }

    // Atomically assign only if booking is still unassigned and Confirmed.
    const updatedBooking = await Booking.findOneAndUpdate(
      {
        _id: booking._id,
        status: "Confirmed",
        assignedProvider: null,
      },
      {
        $set: {
          assignedProvider: reservedProvider._id,
          providerAssignedAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedBooking) {
      // Release reservation if booking assignment did not succeed.
      const remainingActiveJobs = await getActiveJobsCount(
        reservedProvider._id
      );

      await Provider.updateOne(
        {
          _id: reservedProvider._id,
          totalJobs: { $gt: 0 },
        },
        {
          $set: {
            availability:
              remainingActiveJobs > 0 ? "Busy" : "Available",
          },
          $inc: { totalJobs: -1 },
        }
      );

      reservedProvider = null;

      return res.status(409).json({
        success: false,
        message: "Booking was changed or assigned by another request",
      });
    }

    try {
      await Notification.create({
        user: updatedBooking.user,
        title: "Service Provider Assigned",
        message: `${reservedProvider.name} has been assigned to your ${updatedBooking.serviceName} booking.`,
        type: "provider_assigned",
        bookingId: updatedBooking.bookingId,
      });
    } catch (notificationError) {
      console.error(
        "Provider assignment notification error:",
        notificationError
      );
    }

    return res.status(200).json({
      success: true,
      message: "Provider assigned successfully",
      booking: updatedBooking,
      provider: {
        providerId: reservedProvider.providerId,
        name: reservedProvider.name,
        phone: reservedProvider.phone,
        availability: reservedProvider.availability,
      },
    });
  } catch (error) {
    console.error("Provider assignment error:", error);

    // Best-effort rollback if an unexpected error occurs after reservation.
    if (reservedProvider) {
      try {
        const remainingActiveJobs = await getActiveJobsCount(
          reservedProvider._id
        );

        // If booking was assigned successfully, do not roll back.
        const assignedBookingExists = await Booking.exists({
          assignedProvider: reservedProvider._id,
          status: { $in: ACTIVE_STATUSES },
          providerAssignedAt: { $gte: new Date(Date.now() - 60000) },
        });

        if (!assignedBookingExists) {
          await Provider.updateOne(
            {
              _id: reservedProvider._id,
              totalJobs: { $gt: 0 },
            },
            {
              $set: {
                availability:
                  remainingActiveJobs > 0 ? "Busy" : "Available",
              },
              $inc: { totalJobs: -1 },
            }
          );
        }
      } catch (rollbackError) {
        console.error("Provider reservation rollback error:", rollbackError);
      }
    }

    return res.status(500).json({
      success: false,
      message: "Failed to assign provider",
    });
  }
};

// ============================================
// PROVIDER - GET PROVIDER DASHBOARD
// ============================================

const getProviderDashboard = async (req, res) => {
  try {
    const providerId = req.providerId;

    if (!providerId || !req.provider) {
      return res.status(401).json({
        success: false,
        message: "Provider authentication required",
      });
    }

    const [
      totalJobs,
      activeJobs,
      inProgressJobs,
      completedJobs,
      cancelledJobs,
      recentBookings,
    ] = await Promise.all([
      Booking.countDocuments({
        assignedProvider: providerId,
      }),

      Booking.countDocuments({
        assignedProvider: providerId,
        status: { $in: ACTIVE_STATUSES },
      }),

      Booking.countDocuments({
        assignedProvider: providerId,
        status: "In Progress",
      }),

      Booking.countDocuments({
        assignedProvider: providerId,
        status: "Completed",
      }),

      Booking.countDocuments({
        assignedProvider: providerId,
        status: "Cancelled",
      }),

      Booking.find({
        assignedProvider: providerId,
      })
        .select(
          "bookingId serviceName serviceId price date time customerName phone address status providerAssignedAt createdAt"
        )
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      message: "Provider dashboard fetched successfully",
      provider: {
        id: req.provider._id,
        providerId: req.provider.providerId,
        name: req.provider.name,
        email: req.provider.email,
        phone: req.provider.phone,
        profileImage: req.provider.profileImage,
        specialization: req.provider.specialization,
        experience: req.provider.experience,
        availability: req.provider.availability,
      },
      statistics: {
        totalJobs,
        activeJobs,
        inProgressJobs,
        completedJobs,
        cancelledJobs,
      },
      recentBookings,
    });
  } catch (error) {
    console.error("Provider dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch provider dashboard",
    });
  }
};

// ============================================
// PROVIDER - UPDATE ASSIGNED BOOKING STATUS
// ============================================

const updateProviderBookingStatus = async (req, res) => {
  try {
    const providerId = req.providerId;
    const { bookingId } = req.params;
    const { status } = req.body;

    if (!providerId) {
      return res.status(401).json({
        success: false,
        message: "Provider authentication required",
      });
    }

    if (!["In Progress", "Completed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status",
      });
    }

    const targetStatus = status;
    const expectedStatus =
      targetStatus === "In Progress" ? "Confirmed" : "In Progress";

    const action =
      targetStatus === "In Progress" ? "started" : "completed";

    const description =
      targetStatus === "In Progress"
        ? "Service provider started the job."
        : "Service provider completed the job.";

    // Atomic status transition prevents duplicate updates.
    const booking = await Booking.findOneAndUpdate(
      {
        bookingId,
        assignedProvider: providerId,
        status: expectedStatus,
      },
      {
        $set: { status: targetStatus },
        $push: {
          activityHistory: {
            action,
            description,
            createdAt: new Date(),
          },
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!booking) {
      const existingBooking = await Booking.findOne({
        bookingId,
        assignedProvider: providerId,
      }).select("status");

      if (!existingBooking) {
        return res.status(404).json({
          success: false,
          message: "Assigned booking not found",
        });
      }

      return res.status(400).json({
        success: false,
        message:
          targetStatus === "In Progress"
            ? "Only confirmed bookings can be started"
            : "Only in-progress bookings can be completed",
      });
    }

    // After completion, make provider Available only when no active jobs remain.
    if (targetStatus === "Completed") {
      const remainingActiveJobs = await getActiveJobsCount(providerId);

      if (remainingActiveJobs === 0) {
        await Provider.updateOne(
          {
            _id: providerId,
            status: "Active",
            availability: "Busy",
          },
          {
            $set: { availability: "Available" },
          }
        );
      }
    }

    try {
      await Notification.create({
        user: booking.user,
        title:
          targetStatus === "In Progress"
            ? "Your Service Has Started"
            : "Your Service Has Been Completed",
        message:
          targetStatus === "In Progress"
            ? `Your ${booking.serviceName} service is now in progress.`
            : `Your ${booking.serviceName} service has been completed.`,
        type: "booking_status_updated",
        bookingId: booking.bookingId,
      });
    } catch (notificationError) {
      console.error(
        "Booking status notification error:",
        notificationError
      );
    }

    return res.status(200).json({
      success: true,
      message: `Booking status updated to ${targetStatus}`,
      booking: {
        bookingId: booking.bookingId,
        serviceName: booking.serviceName,
        status: booking.status,
        activityHistory: booking.activityHistory,
      },
    });
  } catch (error) {
    console.error("Provider booking status update error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update booking status",
    });
  }
};

// ============================================
// EXPORT ALL CONTROLLERS
// ============================================

module.exports = {
  createProvider,
  getAllProviders,
  updateProvider,
  toggleProviderStatus,
  setProviderPassword,
  assignProviderToBooking,
  getProviderDashboard,
  updateProviderBookingStatus,
};
