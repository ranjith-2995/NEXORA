
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  MessageSquare,
  RefreshCw,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";

import API_BASE_URL from "../config/api";
import "./Reviews.css";

const API_URL = `${API_BASE_URL}/api/reviews`;

function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [serviceRatings, setServiceRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRating, setSelectedRating] = useState("All");
  const [moderatingReviewId, setModeratingReviewId] = useState("");

  const fetchServiceRatings = useCallback(async () => {
    const token = localStorage.getItem("nexoraToken");

    const response = await fetch(`${API_URL}/service-ratings`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load service ratings");
    }

    setServiceRatings(
      Array.isArray(data) ? data : data.ratings || []
    );
  }, []);

  const fetchReviews = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);

      setError("");

      const token = localStorage.getItem("nexoraToken");

      if (!token) {
        throw new Error(
          "Please log in as an admin to view customer reviews."
        );
      }

      const [reviewsResponse, ratingsResponse] = await Promise.all([
        fetch(`${API_URL}/all`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),

        fetch(`${API_URL}/service-ratings`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      const [reviewsData, ratingsData] = await Promise.all([
        reviewsResponse.json(),
        ratingsResponse.json(),
      ]);

      if (!reviewsResponse.ok) {
        throw new Error(
          reviewsData.message || "Unable to load reviews"
        );
      }

      if (!ratingsResponse.ok) {
        throw new Error(
          ratingsData.message || "Unable to load service ratings"
        );
      }

      setReviews(
        Array.isArray(reviewsData) ? reviewsData : []
      );

      setServiceRatings(
        Array.isArray(ratingsData)
          ? ratingsData
          : ratingsData.ratings || []
      );
    } catch (fetchError) {
      setError(
        fetchError instanceof Error
          ? fetchError.message
          : "Unable to load customer reviews."
      );
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return "0.0";

    const total = reviews.reduce(
      (sum, review) => sum + Number(review.rating || 0),
      0
    );

    return (total / reviews.length).toFixed(1);
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    if (selectedRating === "All") return reviews;

    return reviews.filter(
      (review) =>
        Number(review.rating) === Number(selectedRating)
    );
  }, [reviews, selectedRating]);

  const getRatingCount = (rating) =>
    reviews.filter(
      (review) => Number(review.rating) === rating
    ).length;

  // Approve, hide or delete review
  const handleModeration = async (review, action) => {
    const actionLabels = {
      approve: "approve",
      hide: "hide",
      delete: "delete",
    };

    if (
      !window.confirm(
        `Are you sure you want to ${actionLabels[action]} this review?`
      )
    ) {
      return;
    }

    try {
      setError("");
      setModeratingReviewId(review._id);

      const token = localStorage.getItem("nexoraToken");

      const method = action === "delete" ? "DELETE" : "PATCH";

      const suffix =
        action === "delete" ? "" : `/${action}`;

      const response = await fetch(
        `${API_URL}/${review._id}${suffix}`,
        {
          method,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Review moderation failed"
        );
      }

      if (action === "delete") {
        setReviews((current) =>
          current.filter((item) => item._id !== review._id)
        );
      } else {
        setReviews((current) =>
          current.map((item) =>
            item._id === review._id
              ? { ...item, ...data.review }
              : item
          )
        );
      }

      await fetchServiceRatings();
    } catch (moderationError) {
      setError(
        moderationError instanceof Error
          ? moderationError.message
          : "Review moderation failed."
      );
    } finally {
      setModeratingReviewId("");
    }
  };

  if (loading) {
    return (
      <main className="admin-reviews-page reviews-loading">
        <RefreshCw size={20} aria-hidden="true" />
        <span>Loading customer reviews...</span>
      </main>
    );
  }

  return (
    <main className="admin-reviews-page">
      <header className="reviews-header">
        <div>
          <span className="reviews-eyebrow">
            CUSTOMER EXPERIENCE
          </span>

          <h1>Customer Reviews</h1>

          <p>
            Review customer feedback, service ratings, and moderation status.
          </p>
        </div>

        <button
          className="refresh-reviews-btn"
          type="button"
          onClick={() => fetchReviews()}
          disabled={loading || Boolean(moderatingReviewId)}
        >
          <RefreshCw size={16} aria-hidden="true" />
          Refresh Reviews
        </button>
      </header>

      {error && (
        <div className="reviews-error" role="alert">
          {error}
        </div>
      )}

      <section
        className="review-stats-grid"
        aria-label="Review summary"
      >
        <article className="review-stat-card">
          <div className="review-stat-icon purple">
            <MessageSquare />
          </div>

          <div>
            <p>Total Reviews</p>
            <h2>{reviews.length}</h2>
          </div>
        </article>

        <article className="review-stat-card">
          <div className="review-stat-icon orange">
            <Star />
          </div>

          <div>
            <p>Average Rating</p>
            <h2>{averageRating} / 5</h2>
          </div>
        </article>

        <article className="review-stat-card">
          <div className="review-stat-icon blue">
            <Users />
          </div>

          <div>
            <p>5-Star Reviews</p>
            <h2>{getRatingCount(5)}</h2>
          </div>
        </article>

        <article className="review-stat-card">
          <div className="review-stat-icon green">
            <TrendingUp />
          </div>

          <div>
            <p>Positive Reviews</p>

            <h2>
              {reviews.length
                ? Math.round(
                    (reviews.filter(
                      (review) => Number(review.rating) >= 4
                    ).length /
                      reviews.length) *
                      100
                  )
                : 0}
              %
            </h2>
          </div>
        </article>
      </section>

      <section className="service-ratings-section">
        <div className="section-heading">
          <div>
            <h2>Service-wise Ratings</h2>
            <p>Ratings from approved customer reviews.</p>
          </div>
        </div>

        {serviceRatings.length === 0 ? (
          <p className="service-ratings-empty">
            No approved service ratings available yet.
          </p>
        ) : (
          <div className="service-ratings-grid">
            {serviceRatings.map((service) => (
              <article
                className="service-rating-card"
                key={service.serviceId || service.serviceName}
              >
                <h3>{service.serviceName}</h3>

                <div className="service-rating-value">
                  <Star
                    size={18}
                    fill="currentColor"
                    aria-hidden="true"
                  />

                  {Number(
                    service.averageRating || 0
                  ).toFixed(1)}

                  <span>/ 5</span>
                </div>

                <p>
                  {service.totalReviews}{" "}
                  {service.totalReviews === 1
                    ? "customer review"
                    : "customer reviews"}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="rating-distribution">
        <div className="section-heading">
          <div>
            <h2>Rating Distribution</h2>
            <p>Breakdown of submitted customer ratings.</p>
          </div>
        </div>

        {[5, 4, 3, 2, 1].map((rating) => {
          const count = getRatingCount(rating);

          const percentage = reviews.length
            ? (count / reviews.length) * 100
            : 0;

          return (
            <div className="rating-row" key={rating}>
              <span>
                {rating} <span aria-hidden="true">★</span>
              </span>

              <div
                className="rating-progress"
                role="progressbar"
                aria-label={`${rating} star reviews`}
                aria-valuenow={Math.round(percentage)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div style={{ width: `${percentage}%` }} />
              </div>

              <span>{count}</span>
            </div>
          );
        })}
      </section>

      <section className="reviews-list-section">
        <div className="reviews-list-header">
          <div>
            <h2>Customer Feedback</h2>
            <p>{filteredReviews.length} reviews</p>
          </div>

          <label className="reviews-rating-filter">
            <span>Filter by rating</span>

            <select
              value={selectedRating}
              onChange={(event) =>
                setSelectedRating(event.target.value)
              }
            >
              <option value="All">All Ratings</option>

              {[5, 4, 3, 2, 1].map((rating) => (
                <option value={rating} key={rating}>
                  {rating} Stars
                </option>
              ))}
            </select>
          </label>
        </div>

        {filteredReviews.length === 0 ? (
          <div className="no-reviews">
            <MessageSquare size={35} aria-hidden="true" />

            <h3>No reviews found</h3>

            <p>
              Customer feedback matching this filter will appear here.
            </p>
          </div>
        ) : (
          <div className="reviews-list">
            {filteredReviews.map((review) => {
              const rating = Math.min(
                5,
                Math.max(0, Number(review.rating) || 0)
              );

              const status = review.status || "Approved";

              return (
                <article
                  className="admin-review-card"
                  key={review._id}
                >
                  <div className="admin-review-top">
                    <div>
                      <h3>
                        {review.user?.name || "Customer"}
                      </h3>

                      <p>
                        {review.user?.email || "Email unavailable"}
                      </p>
                    </div>

                    <time
                      className="review-date"
                      dateTime={review.createdAt || undefined}
                    >
                      {review.createdAt
                        ? new Date(
                            review.createdAt
                          ).toLocaleDateString()
                        : "Date unavailable"}
                    </time>
                  </div>

                  <div
                    className="admin-review-stars"
                    aria-label={`Rated ${rating} out of 5`}
                  >
                    {"★".repeat(rating)}
                    <span>{"★".repeat(5 - rating)}</span>
                    <small>{rating}/5</small>
                  </div>

                  <div className="admin-review-service">
                    <h4>
                      {review.serviceName || "Service"}
                    </h4>

                    <span
                      className={`moderation-status ${status.toLowerCase()}`}
                    >
                      {status}
                    </span>
                  </div>

                  <p className="admin-review-comment">
                    {review.comment}
                  </p>

                  <div className="review-booking-info">
                    Booking ID:{" "}
                    {review.booking?.bookingId || "N/A"}
                  </div>

                  <div className="review-moderation-actions">
                    {status !== "Approved" && (
                      <button
                        className="approve-review-btn"
                        type="button"
                        disabled={Boolean(moderatingReviewId)}
                        onClick={() =>
                          handleModeration(review, "approve")
                        }
                      >
                        Approve
                      </button>
                    )}

                    {status !== "Hidden" && (
                      <button
                        className="hide-review-btn"
                        type="button"
                        disabled={Boolean(moderatingReviewId)}
                        onClick={() =>
                          handleModeration(review, "hide")
                        }
                      >
                        Hide
                      </button>
                    )}

                    <button
                      className="delete-review-btn"
                      type="button"
                      disabled={Boolean(moderatingReviewId)}
                      onClick={() =>
                        handleModeration(review, "delete")
                      }
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default Reviews;
