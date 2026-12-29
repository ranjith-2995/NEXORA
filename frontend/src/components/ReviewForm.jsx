
import { useEffect, useState } from "react";
import API_BASE_URL from "../config/api";
import "./ReviewForm.css";

const API_URL = `${API_BASE_URL}/api/reviews`;

function ReviewForm({ booking }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("nexoraToken");

  // Check whether this booking already has a review
  useEffect(() => {
    const checkReview = async () => {
      try {
        const response = await fetch(
          `${API_URL}/my-reviews`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) return;

        const reviews = Array.isArray(data)
          ? data
          : Array.isArray(data.reviews)
            ? data.reviews
            : [];

        const existingReview = reviews.find((review) => {
          const reviewedBooking =
            review.booking?.bookingId ||
            review.bookingId;

          return reviewedBooking === booking.bookingId;
        });

        if (existingReview) {
          setSubmitted(true);
        }
      } catch (error) {
        console.error("Review check failed:", error);
      }
    };

    checkReview();
  }, [booking.bookingId, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!comment.trim()) {
      alert("Please enter your review.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            bookingId: booking.bookingId,
            rating,
            comment: comment.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to submit review"
        );
      }

      setSubmitted(true);
      alert("Thank you! Your review has been submitted.");
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="review-submitted">
        <span>⭐</span>
        <strong>Review Submitted</strong>
        <p>Thank you for sharing your experience!</p>
      </div>
    );
  }

  return (
    <div className="review-form">
      <h3>Rate Your Experience</h3>
      <p>{booking.serviceName}</p>

      <form onSubmit={handleSubmit}>
        <div className="rating-stars">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              className={star <= rating ? "star active" : "star"}
              onClick={() => setRating(star)}
            >
              ★
            </button>
          ))}
        </div>

        <p className="rating-label">
          {rating} out of 5 stars
        </p>

        <textarea
          placeholder="Share your experience with us..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={500}
          required
        />

        <div className="review-footer">
          <span>{comment.length}/500</span>

          <button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit Review"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ReviewForm;
