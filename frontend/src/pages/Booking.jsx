
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
} from "lucide-react";

import { services } from "../data/services";
import API_BASE_URL from "../config/api";

const timeSlots = [
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
];

const getLocalDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

function Booking() {
  const { id } = useParams();
  const navigate = useNavigate();

  const service = services.find((item) => item.id === id);

  const [availableSlots, setAvailableSlots] = useState([]);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsError, setSlotsError] = useState("");

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [success, setSuccess] = useState(false);
  const [bookingId, setBookingId] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [slotRefreshKey, setSlotRefreshKey] = useState(0);

  // Fetch available time slots
  useEffect(() => {
    setTime("");
    setSlotsError("");
    setAvailableSlots([]);
    setBookedSlots([]);

    if (!date || !id) {
      setLoadingSlots(false);
      return undefined;
    }

    const controller = new AbortController();

    const fetchAvailableSlots = async () => {
      try {
        setLoadingSlots(true);

        const query = new URLSearchParams({
          date,
          serviceId: id,
        });

        const response = await fetch(
          `${API_BASE_URL}/api/bookings/available-slots?${query}`,
          {
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load available time slots"
          );
        }

        setAvailableSlots(
          Array.isArray(data.availableSlots)
            ? data.availableSlots
            : []
        );

        setBookedSlots(
          Array.isArray(data.bookedSlots)
            ? data.bookedSlots
            : []
        );
      } catch (error) {
        if (error.name !== "AbortError") {
          setSlotsError(
            error.message || "Unable to load available time slots"
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingSlots(false);
        }
      }
    };

    fetchAvailableSlots();

    return () => controller.abort();
  }, [date, id, slotRefreshKey]);

  if (!service) {
    return (
      <div className="not-found">
        <h2>Service Not Found</h2>
        <Link to="/">Back to Home</Link>
      </div>
    );
  }

  // Handle booking submission
  const handleBooking = async (event) => {
    event.preventDefault();
    setBookingError("");

    if (
      !date ||
      !time ||
      !name.trim() ||
      !phone ||
      !address.trim()
    ) {
      setBookingError(
        "Please complete all fields and select an available time."
      );
      return;
    }

    const token = localStorage.getItem("nexoraToken");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(
        `${API_BASE_URL}/api/bookings`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            serviceId: id,
            date,
            time,
            customerName: name.trim(),
            phone,
            address: address.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Booking failed");
      }

      setBookingId(data.booking.bookingId);
      setSuccess(true);
    } catch (error) {
      setBookingError(error.message || "Booking failed");

      if (error.message?.includes("already booked")) {
        setSlotRefreshKey((current) => current + 1);
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Booking success screen
  if (success) {
    return (
      <div className="booking-success">
        <div className="success-icon">
          <CheckCircle2 size={55} />
        </div>

        <span className="section-tag">
          BOOKING REQUEST CREATED
        </span>

        <h1>You're all set!</h1>

        <p>
          Your booking request for {service.name} has been
          created successfully.
        </p>

        <div className="success-reference">
          Booking Reference
          <h2>{bookingId}</h2>
        </div>

        <button
          className="booking-btn"
          type="button"
          onClick={() => navigate("/")}
        >
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="booking-page">
      <Link
        to={`/services/${encodeURIComponent(service.id)}`}
        className="back-link"
      >
        <ArrowLeft size={18} aria-hidden="true" />
        Back to Service
      </Link>

      <div className="booking-header">
        <span className="section-tag">
          COMPLETE YOUR BOOKING
        </span>

        <h1>Book Your Service</h1>

        <p>
          Choose your preferred schedule and provide your
          contact details.
        </p>
      </div>

      <form className="booking-layout" onSubmit={handleBooking}>
        <div className="booking-form">
          {/* SELECT DATE */}
          <section className="form-card">
            <h2>
              <CalendarDays size={21} aria-hidden="true" />
              Select Date
            </h2>

            <input
              type="date"
              className="booking-input"
              min={getLocalDate()}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </section>

          {/* SELECT TIME SLOT */}
          <section className="form-card">
            <h2>
              <Clock size={21} aria-hidden="true" />
              Select Time Slot
            </h2>

            {!date && (
              <p className="slot-hint">
                Choose a date to see available times.
              </p>
            )}

            {loadingSlots && (
              <p className="slot-hint">
                Loading time slots...
              </p>
            )}

            {slotsError && (
              <p className="slot-error" role="alert">
                {slotsError}
              </p>
            )}

            {date && !loadingSlots && !slotsError && (
              <>
                <div className="time-grid">
                  {timeSlots.map((slot) => {
                    const isBooked = bookedSlots.includes(slot);
                    const isAvailable =
                      availableSlots.includes(slot);

                    return (
                      <button
                        type="button"
                        key={slot}
                        className={`time-slot${
                          time === slot ? " selected" : ""
                        }${isBooked ? " booked" : ""}`}
                        disabled={!isAvailable}
                        aria-pressed={time === slot}
                        onClick={() => {
                          setTime(slot);
                          setBookingError("");
                        }}
                      >
                        {isBooked
                          ? `${slot} - Booked`
                          : slot}
                      </button>
                    );
                  })}
                </div>

                {availableSlots.length === 0 && (
                  <p className="slot-hint">
                    No time slots are available for this date.
                  </p>
                )}
              </>
            )}
          </section>

          {/* CUSTOMER DETAILS */}
          <section className="form-card">
            <h2>
              <MapPin size={21} aria-hidden="true" />
              Customer Details
            </h2>

            <label htmlFor="customer-name">
              Full Name
            </label>

            <input
              id="customer-name"
              type="text"
              className="booking-input"
              placeholder="Enter your full name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />

            <label htmlFor="customer-phone">
              Phone Number
            </label>

            <input
              id="customer-phone"
              type="tel"
              className="booking-input"
              placeholder="Enter 10-digit mobile number"
              pattern="[0-9]{10}"
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              required
            />

            <label htmlFor="service-address">
              Service Address
            </label>

            <textarea
              id="service-address"
              className="booking-input address-input"
              placeholder="Enter your complete address"
              autoComplete="street-address"
              value={address}
              onChange={(event) =>
                setAddress(event.target.value)
              }
              required
            />
          </section>
        </div>

        {/* BOOKING SUMMARY */}
        <aside className="booking-summary">
          <span className="section-tag">
            YOUR BOOKING
          </span>

          <h2>Booking Summary</h2>

          <div className="summary-service">
            <h3>{service.name}</h3>
            <p>{service.category}</p>
          </div>

          <div className="summary-row">
            <span>Service Price</span>
            <strong>
              ₹{Number(service.price).toLocaleString("en-IN")}
            </strong>
          </div>

          <div className="summary-row">
            <span>Booking Fee</span>
            <strong>₹0</strong>
          </div>

          <div className="summary-row total">
            <span>Total Amount</span>
            <strong>
              ₹{Number(service.price).toLocaleString("en-IN")}
            </strong>
          </div>

          {bookingError && (
            <p className="booking-form-error" role="alert">
              {bookingError}
            </p>
          )}

          <button
            type="submit"
            className="booking-btn"
            disabled={
              !date ||
              !time ||
              submitting ||
              loadingSlots
            }
          >
            {submitting ? "Booking..." : "Confirm Booking"}
          </button>

          <div className="secure-note">
            <ShieldCheck size={18} aria-hidden="true" />
            Your details are handled securely.
          </div>
        </aside>
      </form>
    </div>
  );
}

export default Booking;
