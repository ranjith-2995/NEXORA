const express = require("express");
const router = express.Router();

const {
  createReview,
  getMyReviews,
  getAllReviews,
  getServiceRatings,
  getPublicServiceRatings,
  approveReview,
  hideReview,
  deleteReview,
  getReviewsByService,
} = require("../controllers/reviewController");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

router.post("/", protect, createReview);
router.get("/my-reviews", protect, getMyReviews);
router.get("/ratings", getPublicServiceRatings);
router.get("/service-ratings", getServiceRatings);
router.get("/all", protect, adminOnly, getAllReviews);
router.patch("/:id/approve", protect, adminOnly, approveReview);
router.patch("/:id/hide", protect, adminOnly, hideReview);
router.delete("/:id", protect, adminOnly, deleteReview);
router.get("/service/:serviceName", getReviewsByService);

module.exports = router;
