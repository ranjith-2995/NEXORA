
import { useEffect, useState } from "react";
import API_BASE_URL from "../config/api";
import "./ServiceRating.css";

const API_URL = `${API_BASE_URL}/api/reviews/service-ratings`;

function ServiceRating({
  serviceName,
  rating: suppliedRating,
  fallbackRating,
}) {
  const [fetchedRating, setFetchedRating] = useState(null);
  const [loading, setLoading] = useState(
    suppliedRating === undefined
  );
  const [error, setError] = useState(false);

  const rating =
    suppliedRating === undefined
      ? fetchedRating
      : suppliedRating;

  useEffect(() => {
    if (suppliedRating !== undefined) {
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();

    const fetchRating = async () => {
      try {
        setLoading(true);
        setError(false);

        const response = await fetch(API_URL, {
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load service rating"
          );
        }

        const ratings = Array.isArray(data.ratings)
          ? data.ratings
          : [];

        const match = ratings.find(
          (item) =>
            item.serviceName?.toLowerCase() ===
            serviceName?.toLowerCase()
        );

        setFetchedRating(match || null);
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchRating();

    return () => controller.abort();
  }, [serviceName, suppliedRating]);

  if (loading) {
    return (
      <div className="service-rating-loading">
        Loading rating...
      </div>
    );
  }

  if (rating?.totalReviews > 0) {
    return (
      <div className="homepage-service-rating">
        <span className="rating-star" aria-hidden="true">
          ★
        </span>

        <strong>
          {Number(rating.averageRating).toFixed(1)}
        </strong>

        <span className="rating-count">
          ({rating.totalReviews}{" "}
          {rating.totalReviews === 1 ? "review" : "reviews"})
        </span>
      </div>
    );
  }

  if (fallbackRating && !error) {
    return (
      <div className="homepage-service-rating">
        <span className="rating-star" aria-hidden="true">
          ★
        </span>

        <strong>
          {Number(fallbackRating).toFixed(1)}
        </strong>

        <span className="rating-count">
          Service rating
        </span>
      </div>
    );
  }

  return (
    <div className="service-rating-empty">
      {error
        ? "Rating temporarily unavailable"
        : "No reviews yet"}
    </div>
  );
}

export default ServiceRating;
