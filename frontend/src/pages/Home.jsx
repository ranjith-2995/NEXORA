
import {
  useEffect,
  useMemo,
  useState,
  useDeferredValue,
} from "react";

import {
  ArrowRight,
  ArrowUpRight,
  House,
  Search,
  Sparkles,
  Wrench,
  Zap,
} from "lucide-react";

import { Link } from "react-router-dom";

import ServiceRating from "../components/ServiceRating";
import TopRatedServices from "../components/TopRatedServices";
import UserProfile from "../components/UserProfile";
import NotificationBell from "../components/NotificationBell";

import { services } from "../data/services";
import API_BASE_URL from "../config/api";

import "./Home.css";

const API_URL = `${API_BASE_URL}/api/reviews/service-ratings`;

const categoryIcons = {
  "Home Cleaning": House,
  Plumbing: Wrench,
  Electrical: Zap,
};

const categoryDescriptions = {
  "Home Cleaning": "A cleaner, fresher home",
  Plumbing: "Reliable repairs and maintenance",
  Electrical: "Safe fixes from skilled experts",
};

function Navbar() {
  return (
    <nav className="navbar">
      <Link className="logo" to="/" aria-label="NEXORA home">
        NEXORA<span>.</span>
      </Link>

      <Link to="/notifications">Notifications</Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <a href="#services">Services</a>
        <a href="#about">About</a>
        <Link to="/my-bookings">My Bookings</Link>
      </div>

      <div className="navbar-actions">
        <NotificationBell />
        <UserProfile />
      </div>
    </nav>
  );
}

function ServiceCard({ service, rating }) {
  const Icon = service.icon;

  return (
    <article className="service-card">
      <div className={`service-icon ${service.color}`}>
        <Icon size={27} aria-hidden="true" />
      </div>

      <div className="service-info">
        <ServiceRating
          serviceName={service.name}
          rating={rating}
          fallbackRating={service.rating}
        />

        <h3>{service.name}</h3>

        <p>{service.description}</p>

        <div className="service-bottom">
          <div>
            <small>Starting from</small>
            <h3>
              ₹{Number(service.price).toLocaleString("en-IN")}
            </h3>
          </div>

          <Link
            to={`/services/${encodeURIComponent(service.id)}`}
            className="view-btn"
            aria-label={`View ${service.name}`}
          >
            <ArrowUpRight size={19} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function Home() {
  const [searchTerm, setSearchTerm] = useState("");

  const deferredSearchTerm = useDeferredValue(searchTerm);

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("default");

  const [serviceRatings, setServiceRatings] = useState(null);
  const [ratingsError, setRatingsError] = useState("");

  // Fetch service ratings once when Home mounts
  useEffect(() => {
    const controller = new AbortController();

    const fetchRatings = async () => {
      try {
        const response = await fetch(API_URL, {
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load service ratings"
          );
        }

        setServiceRatings(
          Array.isArray(data.ratings) ? data.ratings : []
        );

        setRatingsError("");
      } catch (error) {
        if (error.name !== "AbortError") {
          setServiceRatings([]);

          setRatingsError(
            error.message ||
              "Unable to load live customer ratings"
          );
        }
      }
    };

    fetchRatings();

    return () => controller.abort();
  }, []);

  // Generate unique service categories
  const categories = useMemo(
    () =>
      [...new Set(services.map((service) => service.category))],
    []
  );

  // Generate category icon and color information once
  const categoryDetails = useMemo(() => {
    const details = new Map();

    categories.forEach((category) => {
      const service = services.find(
        (item) => item.category === category
      );

      details.set(category, {
        icon: categoryIcons[category] || Sparkles,
        color: service?.color || "purple",
        description:
          categoryDescriptions[category] ||
          "Trusted local professionals",
      });
    });

    return details;
  }, [categories]);

  // Convert ratings into a Map for faster lookup
  const ratingsByServiceId = useMemo(
    () =>
      new Map(
        (serviceRatings || []).map((rating) => [
          rating.serviceId,
          rating,
        ])
      ),
    [serviceRatings]
  );

  // Filter and sort services
  const filteredServices = useMemo(() => {
    const query = deferredSearchTerm.trim().toLowerCase();

    const matches = services.filter((service) => {
      const matchesSearch =
        !query ||
        `${service.name} ${service.description} ${service.category}`
          .toLowerCase()
          .includes(query);

      const matchesSelectedCategory =
        selectedCategory === "All" ||
        service.category === selectedCategory;

      return matchesSearch && matchesSelectedCategory;
    });

    switch (sortBy) {
      case "price-low":
        return matches.sort(
          (first, second) => first.price - second.price
        );

      case "price-high":
        return matches.sort(
          (first, second) => second.price - first.price
        );

      case "name":
        return matches.sort((first, second) =>
          first.name.localeCompare(second.name)
        );

      case "rating":
        return matches.sort((first, second) => {
          const firstRating =
            ratingsByServiceId.get(first.id)?.averageRating ??
            first.rating;

          const secondRating =
            ratingsByServiceId.get(second.id)?.averageRating ??
            second.rating;

          return Number(secondRating) - Number(firstRating);
        });

      default:
        return matches;
    }
  }, [
    deferredSearchTerm,
    selectedCategory,
    sortBy,
    ratingsByServiceId,
  ]);

  const exploreServices = (event) => {
    event.preventDefault();

    document
      .getElementById("popular")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const chooseCategory = (category) => {
    setSelectedCategory(category);

    document
      .getElementById("popular")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <Navbar />

      {/* HERO SECTION */}
      <section className="hero" id="about">
        <div className="hero-content">
          <span className="tag">
            <Sparkles size={15} aria-hidden="true" />
            SMART SERVICE BOOKING
          </span>

          <h1>
            Your Everyday Services,
            <br />
            <span>Simplified.</span>
          </h1>

          <p>
            Discover trusted professionals and book the services
            you need, all in one place.
          </p>

          <form className="search-box" onSubmit={exploreServices}>
            <Search size={20} aria-hidden="true" />

            <input
              type="search"
              placeholder="What service are you looking for?"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              aria-label="Search services"
            />

            <button type="submit">
              Explore
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </form>

          <div className="hero-stats">
            <div>
              <h3>500+</h3>
              <small>Professionals</small>
            </div>

            <div>
              <h3>10k+</h3>
              <small>Happy Customers</small>
            </div>

            <div>
              <h3>4.9/5</h3>
              <small>Customer Rating</small>
            </div>
          </div>
        </div>

        <div
          className="hero-visual"
          aria-label="NEXORA service booking"
        >
          <div className="visual-card">
            <span>YOUR TIME MATTERS</span>

            <h2>
              Find the right expert for every need.
            </h2>

            <div className="visual-circle" aria-hidden="true">
              N
            </div>

            <p>One platform. Endless possibilities.</p>
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <main className="services-section" id="services">
        <div className="section-heading">
          <div>
            <span className="section-tag">
              EXPLORE SERVICES
            </span>

            <h2>
              What can we help you with <span>today?</span>
            </h2>

            <p>
              Choose from a wide range of trusted local services.
            </p>
          </div>

          <a className="all-services" href="#popular">
            View all services
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>

        {/* CATEGORY CARDS */}
        <div className="category-grid">
          {categories.map((category) => {
            const details = categoryDetails.get(category);
            const Icon = details.icon;

            return (
              <button
                className="category-card"
                type="button"
                key={category}
                onClick={() => chooseCategory(category)}
              >
                <span
                  className={`category-icon ${details.color}`}
                >
                  <Icon size={25} aria-hidden="true" />
                </span>

                <h3>{category}</h3>

                <p>{details.description}</p>

                <ArrowUpRight
                  className="category-arrow"
                  size={18}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        {/* POPULAR SERVICES */}
        <section className="popular-section" id="popular">
          <div className="section-heading">
            <div>
              <span className="section-tag">
                MOST BOOKED
              </span>

              <h2>
                Popular <span>services</span>
              </h2>

              <p>
                Search, filter, and compare services before you book.
              </p>
            </div>
          </div>

          {/* SEARCH AND FILTER */}
          <div className="service-controls">
            <label className="service-search-label">
              <Search size={18} aria-hidden="true" />

              <input
                className="service-search"
                type="search"
                placeholder="Search services..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                aria-label="Search services"
              />
            </label>

            <div className="service-filter-row">
              <div
                className="category-filters"
                aria-label="Filter by category"
              >
                {["All", ...categories].map((category) => (
                  <button
                    className={`category-btn${
                      selectedCategory === category
                        ? " active"
                        : ""
                    }`}
                    type="button"
                    key={category}
                    aria-pressed={
                      selectedCategory === category
                    }
                    onClick={() =>
                      setSelectedCategory(category)
                    }
                  >
                    {category}
                  </button>
                ))}
              </div>

              <label className="service-sort-label">
                <span>Sort by</span>

                <select
                  className="service-sort"
                  value={sortBy}
                  onChange={(event) =>
                    setSortBy(event.target.value)
                  }
                  aria-label="Sort services"
                >
                  <option value="default">Recommended</option>
                  <option value="price-low">
                    Price: Low to High
                  </option>
                  <option value="price-high">
                    Price: High to Low
                  </option>
                  <option value="name">Name: A to Z</option>
                  <option value="rating">Top Rated</option>
                </select>
              </label>
            </div>
          </div>

          {/* RATINGS ERROR */}
          {ratingsError && (
            <p className="ratings-load-error" role="status">
              Live customer ratings are unavailable:{" "}
              {ratingsError}
            </p>
          )}

          {/* SERVICE CARDS */}
          {filteredServices.length > 0 ? (
            <div className="popular-grid">
              {filteredServices.map((service) => (
                <ServiceCard
                  service={service}
                  rating={
                    ratingsByServiceId.get(service.id) || null
                  }
                  key={service.id}
                />
              ))}
            </div>
          ) : (
            <div className="no-services">
              <Search size={30} aria-hidden="true" />

              <h3>No services found</h3>

              <p>
                Try another search or category.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("All");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </section>

        {/* TOP RATED SERVICES */}
        {serviceRatings !== null && (
          <TopRatedServices ratings={serviceRatings} />
        )}
      </main>
    </>
  );
}

export default Home;
