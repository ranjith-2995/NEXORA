
import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  ClipboardList,
  MapPin,
  CalendarClock,
  X,
  CheckCircle,
  RefreshCw,
  History,
  ChevronDown,
  ChevronUp,
  Phone,
  Star,
  BriefcaseBusiness,
  UserRound,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import ReviewForm from "../components/ReviewForm";
import BookingTimeline from "../components/BookingTimeline";
import generateInvoice from "../utils/generateInvoice";
import API_BASE_URL from "../config/api";
import "./MyBookings.css";

const API_URL = `${API_BASE_URL}/api`;

const TIME_SLOTS = [
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
];

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [rescheduleBooking, setRescheduleBooking] = useState(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [availableSlots, setAvailableSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [rescheduleLoading, setRescheduleLoading] = useState(false);

  const [expandedTimelines, setExpandedTimelines] = useState({});

  // ALWAYS GET THE LATEST CUSTOMER TOKEN
  const getToken = () => localStorage.getItem("nexoraToken");

  // FETCH CUSTOMER BOOKINGS
  const fetchBookings = useCallback(async (showLoader = false) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      setError("");

      const currentToken = getToken();

      if (!currentToken) {
        setBookings([]);
        setError("Please login to view your bookings.");
        return;
      }

      const response = await fetch(`${API_URL}/bookings/my-bookings`, {
        headers: {
          Authorization: `Bearer ${currentToken}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch bookings");
      }

      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.message || "Unable to fetch bookings");
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  }, []);

  // INITIAL FETCH + AUTOMATIC STATUS REFRESH
  useEffect(() => {
    fetchBookings(true);

    const refreshInterval = setInterval(() => {
      if (!document.hidden) {
        fetchBookings();
      }
    }, 10000);

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchBookings();
      }
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      clearInterval(refreshInterval);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [fetchBookings]);

  // TOGGLE BOOKING TIMELINE
  const toggleTimeline = (bookingId) => {
    setExpandedTimelines((prev) => ({
      ...prev,
      [bookingId]: !prev[bookingId],
    }));
  };

  // CANCEL BOOKING
  const cancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const currentToken = getToken();

      if (!currentToken) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        `${API_URL}/bookings/${encodeURIComponent(bookingId)}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${currentToken}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to cancel booking");
      }

      setSuccess("Booking cancelled successfully!");
      await fetchBookings();
    } catch (err) {
      setError(err.message || "Unable to cancel booking");
    }
  };

  // OPEN RESCHEDULE MODAL
  const openReschedule = (booking) => {
    setRescheduleBooking(booking);
    setNewDate("");
    setNewTime("");
    setAvailableSlots([]);
    setError("");
    setSuccess("");
  };

  // CLOSE RESCHEDULE MODAL
  const closeReschedule = () => {
    if (rescheduleLoading) return;

    setRescheduleBooking(null);
    setNewDate("");
    setNewTime("");
    setAvailableSlots([]);
    setError("");
  };

  // FETCH AVAILABLE SLOTS
  const fetchAvailableSlots = async (date) => {
    if (!date || !rescheduleBooking) return;

    try {
      setSlotsLoading(true);
      setNewTime("");
      setAvailableSlots([]);
      setError("");

      const currentToken = getToken();

      if (!currentToken) {
        throw new Error("Please login again.");
      }

      const params = new URLSearchParams({
        date,
        serviceId: rescheduleBooking.serviceId,
      });

      const response = await fetch(
        `${API_URL}/bookings/available-slots?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${currentToken}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to fetch available slots"
        );
      }

      const slots = data.availableSlots || [];

      const finalSlots =
        date === rescheduleBooking.date &&
        !slots.includes(rescheduleBooking.time)
          ? [...slots, rescheduleBooking.time].sort(
              (a, b) =>
                TIME_SLOTS.indexOf(a) - TIME_SLOTS.indexOf(b)
            )
          : slots;

      setAvailableSlots(finalSlots);
    } catch (err) {
      setError(err.message || "Unable to fetch available slots");
    } finally {
      setSlotsLoading(false);
    }
  };

  // SUBMIT RESCHEDULE REQUEST
  const handleReschedule = async (e) => {
    e.preventDefault();

    if (!rescheduleBooking || !newDate || !newTime) {
      setError("Please select a date and time");
      return;
    }

    if (
      newDate === rescheduleBooking.date &&
      newTime === rescheduleBooking.time
    ) {
      setError("Please select a different date or time");
      return;
    }

    try {
      setRescheduleLoading(true);
      setError("");
      setSuccess("");

      const currentToken = getToken();

      if (!currentToken) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        `${API_URL}/bookings/${encodeURIComponent(
          rescheduleBooking.bookingId
        )}/reschedule`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${currentToken}`,
          },
          body: JSON.stringify({
            date: newDate,
            time: newTime,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to reschedule booking"
        );
      }

      setRescheduleBooking(null);
      setNewDate("");
      setNewTime("");
      setAvailableSlots([]);

      setSuccess("Your booking has been rescheduled successfully!");

      await fetchBookings();
    } catch (err) {
      setError(err.message || "Unable to reschedule booking");
    } finally {
      setRescheduleLoading(false);
    }
  };

  // TODAY'S DATE IN LOCAL YYYY-MM-DD FORMAT
  const today = new Date();

  const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  if (loading) {
    return (
      <main className="my-bookings-page">
        <div className="my-bookings-container">
          <p>Loading your bookings...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="my-bookings-page">
      <div className="my-bookings-container">

        {/* PAGE HEADING */}
        <div className="my-bookings-heading">
          <div>
            <span className="section-tag">YOUR ACTIVITY</span>
            <h1>My Bookings</h1>
            <p>Manage and track your service bookings.</p>
          </div>

          <Link to="/" className="booking-back-btn">
            Back to Home
          </Link>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="booking-message booking-error">
            {error}
          </div>
        )}

        {/* SUCCESS MESSAGE */}
        {success && (
          <div className="booking-message booking-success">
            <CheckCircle size={18} />
            {success}
          </div>
        )}

        {/* BOOKINGS LIST */}
        {bookings.length === 0 ? (
          <div className="empty-bookings">
            <ClipboardList size={48} />
            <h2>No bookings yet</h2>
            <p>Your service bookings will appear here.</p>
            <Link to="/#services">Explore Services</Link>
          </div>
        ) : (
          <div className="my-bookings-list">
            {bookings.map((booking) => {
              const provider = booking.assignedProvider;

              return (
                <article
                  className="my-booking-card"
                  key={booking._id}
                >

                  {/* BOOKING HEADER */}
                  <div className="my-booking-top">
                    <div>
                      <span className="booking-label">
                        BOOKING ID
                      </span>
                      <h3>{booking.bookingId}</h3>
                    </div>

                    <span
                      className={`booking-status ${booking.status
                        ?.toLowerCase()
                        .replace(/\s+/g, "-")}`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  {/* SERVICE INFORMATION */}
                  <div className="my-booking-service">
                    <h2>{booking.serviceName}</h2>
                    <h3>₹{booking.price}</h3>
                  </div>

                  {/* BOOKING DETAILS */}
                  <div className="my-booking-details">
                    <div>
                      <CalendarDays size={18} />
                      <span>{booking.date}</span>
                    </div>

                    <div>
                      <Clock size={18} />
                      <span>{booking.time}</span>
                    </div>

                    <div>
                      <MapPin size={18} />
                      <span>{booking.address}</span>
                    </div>

                    <div>
                      <ClipboardList size={18} />
                      <span>{booking.customerName}</span>
                    </div>
                  </div>

                  {/* ASSIGNED PROVIDER */}
                  {provider ? (
                    <div className="assigned-provider-card">

                      <div className="assigned-provider-header">
                        <div>
                          <span className="provider-section-label">
                            YOUR SERVICE PROFESSIONAL
                          </span>
                          <h3>Assigned Provider</h3>
                        </div>

                        <span className="provider-assigned-badge">
                          <ShieldCheck size={15} />
                          Assigned
                        </span>
                      </div>

                      <div className="assigned-provider-content">
                        <div className="provider-avatar">
                          {provider.profileImage ? (
                            <img
                              src={provider.profileImage}
                              alt={provider.name}
                            />
                          ) : (
                            <UserRound size={30} />
                          )}
                        </div>

                        <div className="provider-main-info">
                          <h4>{provider.name}</h4>
                          <span className="provider-id">
                            ID: {provider.providerId}
                          </span>
                        </div>
                      </div>

                      <div className="provider-details-grid">

                        <div className="provider-detail-item">
                          <Phone size={17} />
                          <div>
                            <span>Contact Number</span>

                            {provider.phone ? (
                              <a href={`tel:${provider.phone}`}>
                                {provider.phone}
                              </a>
                            ) : (
                              <strong>Not available</strong>
                            )}
                          </div>
                        </div>

                        <div className="provider-detail-item">
                          <BriefcaseBusiness size={17} />
                          <div>
                            <span>Experience</span>
                            <strong>
                              {provider.experience
                                ? `${provider.experience} years`
                                : "Not specified"}
                            </strong>
                          </div>
                        </div>

                        <div className="provider-detail-item">
                          <Star size={17} />
                          <div>
                            <span>Provider Rating</span>
                            <strong>
                              {Number(provider.rating || 0).toFixed(1)} / 5
                            </strong>
                          </div>
                        </div>

                      </div>

                      <div className="provider-specialization">
                        <span>Specialization</span>

                        <div className="provider-specialization-tags">
                          {provider.specialization?.length > 0 ? (
                            provider.specialization.map((item, index) => (
                              <span key={`${item}-${index}`}>
                                {item}
                              </span>
                            ))
                          ) : (
                            <span>Not specified</span>
                          )}
                        </div>
                      </div>

                    </div>
                  ) : (
                    booking.status === "Confirmed" && (
                      <div className="provider-pending-card">
                        <div className="provider-pending-icon">
                          <UserRound size={22} />
                        </div>

                        <div>
                          <h4>Awaiting Provider Assignment</h4>
                          <p>
                            Your service provider will be assigned soon.
                            You can check this section for updates.
                          </p>
                        </div>
                      </div>
                    )
                  )}

                  {/* RESCHEDULE HISTORY */}
                  {booking.rescheduleHistory?.length > 0 && (
                    <div className="booking-history-info">
                      <CalendarClock size={16} />
                      Rescheduled {booking.rescheduleHistory.length} time(s)
                    </div>
                  )}

                  {/* BOOKING ACTIVITY TIMELINE */}
                  <div className="booking-timeline-section">
                    <button
                      type="button"
                      className="booking-timeline-toggle"
                      onClick={() => toggleTimeline(booking._id)}
                      aria-expanded={!!expandedTimelines[booking._id]}
                    >
                      <span>
                        <History size={18} />
                        Booking Activity

                        <span className="booking-timeline-count">
                          {booking.activityHistory?.length || 0}
                        </span>
                      </span>

                      {expandedTimelines[booking._id] ? (
                        <ChevronUp size={19} />
                      ) : (
                        <ChevronDown size={19} />
                      )}
                    </button>

                    {expandedTimelines[booking._id] && (
                      <div className="booking-timeline-wrapper">
                        <BookingTimeline
                          activities={booking.activityHistory || []}
                        />
                      </div>
                    )}
                  </div>

                  {/* BOOKING ACTIONS */}
                  <div className="my-booking-actions">

                    {booking.status === "Confirmed" && (
                      <>
                        <button
                          className="booking-invoice-btn"
                          onClick={() => generateInvoice(booking)}
                        >
                          Download Invoice
                        </button>

                        <button
                          className="booking-reschedule-btn"
                          onClick={() => openReschedule(booking)}
                        >
                          <RefreshCw size={16} />
                          Reschedule
                        </button>

                        <button
                          className="booking-cancel-btn"
                          onClick={() => cancelBooking(booking.bookingId)}
                        >
                          Cancel Booking
                        </button>
                      </>
                    )}

                    {booking.status === "In Progress" && (
                      <div className="booking-progress-note">
                        <Clock size={18} />
                        Your service is currently in progress.
                      </div>
                    )}

                    {booking.status === "Cancelled" && (
                      <p className="booking-cancelled-note">
                        This booking has been cancelled.
                      </p>
                    )}

                    {booking.status === "Completed" && (
                      <div className="booking-review-section">
                        <p>
                          Service completed. Share your experience!
                        </p>

                        <ReviewForm booking={booking} />
                      </div>
                    )}

                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* RESCHEDULE MODAL */}
      {rescheduleBooking && (
        <div className="reschedule-overlay">
          <div className="reschedule-modal">

            <div className="reschedule-modal-header">
              <div>
                <span className="section-tag">
                  UPDATE YOUR BOOKING
                </span>
                <h2>Reschedule Booking</h2>
                <p>{rescheduleBooking.serviceName}</p>
              </div>

              <button
                type="button"
                className="reschedule-close-btn"
                onClick={closeReschedule}
                disabled={rescheduleLoading}
                aria-label="Close reschedule modal"
              >
                <X size={21} />
              </button>
            </div>

            <div className="current-booking-info">
              <span>Current Schedule</span>
              <strong>
                {rescheduleBooking.date} · {rescheduleBooking.time}
              </strong>
            </div>

            <form onSubmit={handleReschedule}>

              <label htmlFor="reschedule-date">
                Select New Date
              </label>

              <input
                id="reschedule-date"
                type="date"
                min={localToday}
                value={newDate}
                onChange={(e) => {
                  const selectedDate = e.target.value;

                  setNewDate(selectedDate);
                  setNewTime("");
                  setAvailableSlots([]);

                  if (selectedDate) {
                    fetchAvailableSlots(selectedDate);
                  } else {
                    setSlotsLoading(false);
                  }
                }}
                required
              />

              <label>Select Available Time</label>

              {!newDate ? (
                <p className="reschedule-hint">
                  Select a date to view available time slots.
                </p>
              ) : slotsLoading ? (
                <p className="reschedule-hint">
                  Loading available slots...
                </p>
              ) : availableSlots.length === 0 ? (
                <p className="reschedule-no-slots">
                  No available slots for this date.
                </p>
              ) : (
                <div className="reschedule-slots">
                  {TIME_SLOTS.filter((slot) =>
                    availableSlots.includes(slot)
                  ).map((slot) => (
                    <button
                      type="button"
                      key={slot}
                      className={newTime === slot ? "selected" : ""}
                      onClick={() => setNewTime(slot)}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              )}

              {error && (
                <p className="reschedule-form-error">
                  {error}
                </p>
              )}

              <div className="reschedule-modal-actions">
                <button
                  type="button"
                  className="reschedule-cancel-btn"
                  onClick={closeReschedule}
                  disabled={rescheduleLoading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="reschedule-submit-btn"
                  disabled={
                    rescheduleLoading ||
                    slotsLoading ||
                    !newDate ||
                    !newTime
                  }
                >
                  {rescheduleLoading
                    ? "Updating..."
                    : "Confirm Reschedule"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default MyBookings;
