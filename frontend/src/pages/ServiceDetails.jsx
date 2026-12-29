
import { useParams, Link } from "react-router-dom";

import ServiceReviews from "../components/ServiceReviews";

import {
  ArrowLeft,
  ArrowRight,
  Star,
  Clock,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

import { services } from "../data/services";

function ServiceDetails() {
  const { id } = useParams();

  const service = services.find(
    (item) => item.id === id
  );

  if (!service) {
    return (
      <div className="not-found">
        <h2>Service Not Found</h2>
        <Link to="/">Back to Home</Link>
      </div>
    );
  }

  const Icon = service.icon;

  return (
    <div className="details-page">
      <Link to="/" className="back-link">
        <ArrowLeft size={18} />
        Back to Home
      </Link>

      <div className="details-container">
        <div className="details-main">
          <div className="details-banner">
            <div className={`details-icon ${service.color}`}>
              <Icon size={75} />
            </div>

            <span className="section-tag">
              {service.category}
            </span>

            <h1>{service.name}</h1>

            <p>{service.description}</p>

            <div className="details-rating">
              <Star size={17} fill="currentColor" />
              <strong>{service.rating}</strong>
              <span>({service.reviews} reviews)</span>
            </div>
          </div>

          <div className="details-info">
            <h2>What's Included?</h2>

            <p>
              Everything you need for a professional
              service experience.
            </p>

            <div className="features-list">
              {service.features.map((feature) => (
                <div className="feature-item" key={feature}>
                  <CheckCircle2 size={19} />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="details-info">
            <h2>Why Choose NEXORA?</h2>

            <div className="trust-item">
              <ShieldCheck size={25} />

              <div>
                <h4>Verified Professionals</h4>
                <p>Trusted service experts.</p>
              </div>
            </div>

            <div className="trust-item">
              <Clock size={25} />

              <div>
                <h4>On-time Service</h4>
                <p>Convenient scheduling.</p>
              </div>
            </div>
          </div>

          {/* CUSTOMER REVIEWS */}
          <ServiceReviews serviceName={service.name} />
        </div>

        <aside className="booking-card">
          <span className="section-tag">
            SERVICE PRICE
          </span>

          <h2>₹{service.price}</h2>

          <p>Starting price</p>

          <div className="booking-divider"></div>

          <div className="booking-row">
            <span>Duration</span>
            <strong>{service.duration}</strong>
          </div>

          <div className="booking-row">
            <span>Rating</span>
            <strong>⭐ {service.rating}/5</strong>
          </div>

          <Link
            to={`/booking/${service.id}`}
            className="booking-btn"
          >
            Book Now <ArrowRight size={18} />
          </Link>

          <p className="booking-note">
            Professional service you can trust.
          </p>
        </aside>
      </div>
    </div>
  );
}

export default ServiceDetails;
