
import { useEffect, useState } from "react";
import API_BASE_URL from "../config/api";
import "./ServiceReviews.css";

const API_URL = `${API_BASE_URL}/api/reviews/service`;

function ServiceReviews({ serviceName }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!serviceName) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const fetchReviews = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/${encodeURIComponent(serviceName)}`,
          {
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load reviews"
          );
        }

        setReviews(data.reviews || []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchReviews();

    return () => controller.abort();
  }, [serviceName]);

  const averageRating = reviews.length
    ? (
        reviews.reduce(
          (total, review) =>
            total + Number(review.rating || 0),
          0
        ) / reviews.length
      ).toFixed(1)
    : "0.0";

  const getRatingCount = (rating) =>
    reviews.filter(
      (review) => Number(review.rating) === rating
    ).length;

  if (loading) {
    return (
      <div className="service-reviews-loading">
        Loading reviews...
      </div>
    );
  }

  return (
    <section className="service-reviews-section">
      <div className="service-reviews-heading">
        <div>
          <span className="service-reviews-eyebrow">
            CUSTOMER FEEDBACK
          </span>

          <h2>Reviews & Ratings</h2>

          <p>
            Real experiences shared by our customers.
          </p>
        </div>
      </div>

      {error && (
        <div className="service-reviews-error">
          {error}
        </div>
      )}

      {!error && (
        <>
          <div className="service-rating-summary">
            <div className="service-average-rating">
              <strong>{averageRating}</strong>

              <div className="service-average-stars">
                {"★".repeat(
                  Math.round(Number(averageRating))
                )}

                <span>
                  {"★".repeat(
                    5 - Math.round(Number(averageRating))
                  )}
                </span>
              </div>

              <small>
                {reviews.length} customer reviews
              </small>
            </div>

            <div className="service-rating-breakdown">
              {[5, 4, 3, 2, 1].map((rating) => {
                const count = getRatingCount(rating);

                const percentage = reviews.length
                  ? (count / reviews.length) * 100
                  : 0;

                return (
                  <div
                    className="service-rating-row"
                    key={rating}
                  >
                    <span>{rating} ★</span>

                    <div className="service-rating-bar">
                      <div
                        style={{
                          width: `${percentage}%`,
                        }}
                      />
                    </div>

                    <span>{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="service-customer-reviews">
            {reviews.length === 0 ? (
              <div className="service-no-reviews">
                <span>⭐</span>

                <h3>Be the first to review!</h3>

                <p>
                  No customer reviews are available for this service yet.
                </p>
              </div>
            ) : (
              reviews.map((review) => (
                <article
                  className="service-customer-review"
                  key={review._id}
                >
                  <div className="service-review-top">
                    <div className="service-review-avatar">
                      {(review.user?.name || "C")
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div className="service-review-user">
                      <h4>
                        {review.user?.name || "Customer"}
                      </h4>

                      <span>
                        {review.createdAt
                          ? new Date(
                              review.createdAt
                            ).toLocaleDateString()
                          : ""}
                      </span>
                    </div>

                    <div className="service-review-rating">
                      {"★".repeat(
                        Number(review.rating || 0)
                      )}

                      <span>
                        {"★".repeat(
                          5 - Number(review.rating || 0)
                        )}
                      </span>
                    </div>
                  </div>

                  <p className="service-review-comment">
                    {review.comment}
                  </p>
                </article>
              ))
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default ServiceReviews;
