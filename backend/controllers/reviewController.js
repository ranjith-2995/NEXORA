const Review = require("../models/Review");
const Booking = require("../models/Booking");

const createReview = async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;
    const numericRating = Number(rating);

    if (!bookingId || !rating || !comment?.trim()) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    if (comment.trim().length > 500) {
      return res.status(400).json({ message: "Review cannot exceed 500 characters" });
    }

    const booking = await Booking.findOne({ bookingId, user: req.userId });
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status !== "Completed") {
      return res.status(400).json({
        message: "Only completed bookings can be reviewed",
      });
    }

    const existingReview = await Review.findOne({ booking: booking._id });
    if (existingReview) {
      return res.status(409).json({
        message: "You have already reviewed this booking",
      });
    }

    const review = await Review.create({
      booking: booking._id,
      user: req.userId,
      serviceId: booking.serviceId,
      serviceName: booking.serviceName,
      rating: numericRating,
      comment: comment.trim(),
    });

    return res.status(201).json({
      message: "Review submitted successfully!",
      review,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This booking has already been reviewed",
      });
    }

    return res.status(500).json({ message: "Failed to submit review" });
  }
};

const getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ user: req.userId })
      .populate("booking", "bookingId date time")
      .sort({ createdAt: -1 });

    return res.status(200).json(reviews);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch reviews" });
  }
};

const getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate("user", "name email")
      .populate("booking", "bookingId date")
      .sort({ createdAt: -1 });

    return res.status(200).json(reviews);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch reviews" });
  }
};


const buildServiceRatings = () =>
  Review.aggregate([
    {
      $match: {
        status: "Approved",
      },
    },
    {
      $group: {
        _id: "$serviceId",
        serviceName: { $first: "$serviceName" },
        averageRating: { $avg: "$rating" },
        totalReviews: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        serviceId: "$_id",
        serviceName: 1,
        averageRating: { $round: ["$averageRating", 1] },
        totalReviews: 1,
      },
    },
    { $sort: { averageRating: -1 } },
  ]);


const getServiceRatings = async (req, res) => {
  try {
    const ratings = await buildServiceRatings();
    return res.status(200).json({ ratings });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch service ratings" });
  }
};

const getPublicServiceRatings = async (req, res) => {
  try {
    const ratings = await buildServiceRatings();
    return res.status(200).json(ratings);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch service ratings" });
  }
};

const updateReviewStatus = async (req, res, status, message) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { status },
      { returnDocument: "after", runValidators: true }
    );

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    return res.status(200).json({ message, review });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update review" });
  }
};

const approveReview = (req, res) =>
  updateReviewStatus(req, res, "Approved", "Review approved successfully");

const hideReview = (req, res) =>
  updateReviewStatus(req, res, "Hidden", "Review hidden successfully");

const deleteReview = async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    return res.status(200).json({ message: "Review deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete review" });
  }
};

const getReviewsByService = async (req, res) => {
  try {
    const serviceName = String(req.params.serviceName || "").replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const reviews = await Review.find({
      serviceName: { $regex: `^${serviceName}$`, $options: "i" },
      $or: [{ status: "Approved" }, { status: { $exists: false } }],
    })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      totalReviews: reviews.length,
      reviews,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch service reviews",
    });
  }
};

module.exports = {
  createReview,
  getMyReviews,
  getAllReviews,
  getServiceRatings,
  getPublicServiceRatings,
  approveReview,
  hideReview,
  deleteReview,
  getReviewsByService,
};