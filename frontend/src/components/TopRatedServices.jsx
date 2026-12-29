
import { useEffect, useMemo, useState } from "react";
import { Star } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { services as catalogServices } from "../data/services";
import API_BASE_URL from "../config/api";
import "./TopRatedServices.css";

const API_URL = `${API_BASE_URL}/api/reviews/service-ratings`;

function TopRatedServices({ ratings: suppliedRatings }) {
  const [fetchedRatings, setFetchedRatings] = useState(null);
  const [loading, setLoading] = useState(
    suppliedRatings === undefined
  );
  const [error, setError] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (suppliedRatings !== undefined) {
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();

    const fetchTopServices = async () => {
      try {
        setLoading(true);
        setError(false);

        const response = await fetch(API_URL, {
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load ratings"
          );
        }

        setFetchedRatings(
          Array.isArray(data.ratings) ? data.ratings : []
        );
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

    fetchTopServices();

    return () => controller.abort();
  }, [suppliedRatings]);

  const topServices = useMemo(() => {
    const ratings =
      suppliedRatings === undefined
        ? fetchedRatings || []
        : suppliedRatings;

    return ratings
      .filter(
        (rating) => Number(rating.totalReviews) > 0
      )
      .map((rating) => ({
        ...rating,
        service: catalogServices.find(
          (service) =>
            service.id === rating.serviceId ||
            service.name.toLowerCase() ===
              rating.serviceName?.toLowerCase()
        ),
      }))
      .filter((rating) => rating.service)
      .sort(
        (first, second) =>
          Number(second.averageRating) -
            Number(first.averageRating) ||
          Number(second.totalReviews) -
            Number(first.totalReviews)
      )
      .slice(0, 3);
  }, [fetchedRatings, suppliedRatings]);

  if (loading) {
    return (
      <p className="top-services-loading">
        Loading top services...
      </p>
    );
  }

  if (!topServices.length && !error) {
    return null;
  }

  return (
    <section className="top-rated-section">
      <div className="top-rated-heading">
        <span>TRUSTED BY OUR CUSTOMERS</span>
        <h2>Top Rated Services</h2>
        <p>
          Discover the services customers love the most.
        </p>
      </div>

      {error ? (
        <p className="top-services-error" role="status">
          Ratings are temporarily unavailable.
        </p>
      ) : (
        <div className="top-rated-grid">
          {topServices.map(
            ({ service, averageRating, totalReviews }, index) => (
              <article
                className="top-rated-card"
                key={service.id}
              >
                <div className="top-rated-rank">
                  #{index + 1} Top Rated
                </div>

                <div className="top-rated-icon">
                  <Star
                    size={26}
                    fill="currentColor"
                    aria-hidden="true"
                  />
                </div>

                <h3>{service.name}</h3>

                <div className="top-rated-score">
                  <strong>
                    {Number(averageRating).toFixed(1)}
                  </strong>
                  <span aria-label="5 stars">★★★★★</span>
                </div>

                <p>
                  {totalReviews}{" "}
                  {totalReviews === 1
                    ? "customer review"
                    : "customer reviews"}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      `/services/${encodeURIComponent(service.id)}`
                    )
                  }
                >
                  Explore Service
                </button>
              </article>
            )
          )}
        </div>
      )}
    </section>
  );
}

export default TopRatedServices;
