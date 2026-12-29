
import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  CheckCircle,
  Clock,
  XCircle,
  CalendarDays,
  MapPin,
  Phone,
  RefreshCw,
  LogOut,
  UserRound,
  Play,
  CheckCheck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config/api";
import "./ProviderDashboard.css";

const API_URL = `${API_BASE_URL}/api/providers`;

function ProviderDashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingBookingId, setUpdatingBookingId] = useState(null);
  const [actionError, setActionError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("providerToken");

      if (!token) {
        navigate("/provider/login");
        return;
      }

      const response = await fetch(`${API_URL}/dashboard`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("providerToken");
          localStorage.removeItem("providerUser");
          navigate("/provider/login");
          return;
        }

        throw new Error(data.message || "Failed to load dashboard");
      }

      setDashboard(data);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // PROVIDER - UPDATE BOOKING STATUS
  const handleUpdateBookingStatus = async (bookingId, status) => {
    try {
      setUpdatingBookingId(bookingId);
      setActionError("");

      const token = localStorage.getItem("providerToken");

      const response = await fetch(
        `${API_URL}/booking/${bookingId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("providerToken");
          localStorage.removeItem("providerUser");
          navigate("/provider/login");
          return;
        }

        throw new Error(data.message || "Failed to update booking status");
      }

      // Refresh dashboard after successful update
      await fetchDashboard();
    } catch (err) {
      setActionError(err.message || "Unable to update booking");
    } finally {
      setUpdatingBookingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("providerToken");
    localStorage.removeItem("providerUser");
    navigate("/provider/login");
  };

  if (loading) {
    return (
      <div className="provider-loading">
        <RefreshCw className="spin" size={28} />
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="provider-error">
        <p>{error}</p>
        <button onClick={fetchDashboard}>Try Again</button>
      </div>
    );
  }

  if (!dashboard) return null;

  const { provider, statistics, recentBookings } = dashboard;

  const statCards = [
    {
      title: "Total Jobs",
      value: statistics.totalJobs,
      icon: BriefcaseBusiness,
      color: "purple",
    },
    {
      title: "Active Jobs",
      value: statistics.activeJobs,
      icon: Clock,
      color: "orange",
    },
    {
      title: "Completed Jobs",
      value: statistics.completedJobs,
      icon: CheckCircle,
      color: "green",
    },
    {
      title: "Cancelled Jobs",
      value: statistics.cancelledJobs,
      icon: XCircle,
      color: "red",
    },
  ];

  return (
    <div className="provider-dashboard">
      <header className="provider-header">
        <div className="provider-brand">
          <div className="provider-brand-icon">
            <BriefcaseBusiness size={23} />
          </div>
          <div>
            <h2>NEXORA</h2>
            <span>Provider Portal</span>
          </div>
        </div>

        <button className="provider-logout" onClick={handleLogout}>
          <LogOut size={17} />
          Logout
        </button>
      </header>

      <main className="provider-main">
        <section className="provider-welcome">
          <div>
            <span className="provider-eyebrow">PROVIDER DASHBOARD</span>
            <h1>Welcome, {provider.name} 👋</h1>
            <p>Here's an overview of your service activities.</p>
          </div>

          <div className="provider-profile">
            {provider.profileImage ? (
              <img src={provider.profileImage} alt={provider.name} />
            ) : (
              <UserRound size={30} />
            )}

            <div>
              <strong>{provider.providerId}</strong>
              <span>{provider.availability}</span>
            </div>
          </div>
        </section>

        <section className="provider-stats">
          {statCards.map((card) => {
            const Icon = card.icon;

            return (
              <div className="provider-stat-card" key={card.title}>
                <div className={`provider-stat-icon ${card.color}`}>
                  <Icon size={23} />
                </div>

                <div>
                  <p>{card.title}</p>
                  <h2>{card.value}</h2>
                </div>
              </div>
            );
          })}
        </section>

        <section className="provider-section">
          <div className="provider-section-heading">
            <div>
              <h2>Recent Assigned Jobs</h2>
              <p>Your latest customer bookings</p>
            </div>

            <button
              className="provider-refresh"
              onClick={fetchDashboard}
              disabled={updatingBookingId !== null}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {actionError && (
            <div className="provider-action-error">
              {actionError}
            </div>
          )}

          {recentBookings.length === 0 ? (
            <div className="provider-empty">
              <BriefcaseBusiness size={38} />
              <h3>No assigned jobs yet</h3>
              <p>New bookings will appear here when assigned to you.</p>
            </div>
          ) : (
            <div className="provider-booking-list">
              {recentBookings.map((booking) => {
                const isUpdating =
                  updatingBookingId === booking.bookingId;

                return (
                  <article
                    className="provider-booking-card"
                    key={booking.bookingId}
                  >
                    <div className="provider-booking-top">
                      <div>
                        <span className="provider-booking-id">
                          {booking.bookingId}
                        </span>

                        <h3>{booking.serviceName}</h3>
                      </div>

                      <span
                        className={`provider-status ${booking.status
                          .toLowerCase()
                          .replace(/\s+/g, "-")}`}
                      >
                        {booking.status}
                      </span>
                    </div>

                    <div className="provider-booking-details">
                      <div>
                        <UserRound size={17} />
                        <span>{booking.customerName}</span>
                      </div>

                      <div>
                        <Phone size={17} />
                        <span>{booking.phone}</span>
                      </div>

                      <div>
                        <CalendarDays size={17} />
                        <span>
                          {booking.date} · {booking.time}
                        </span>
                      </div>

                      <div>
                        <MapPin size={17} />
                        <span>{booking.address}</span>
                      </div>
                    </div>

                    <div className="provider-booking-footer">
                      <span>Service Amount</span>
                      <strong>
                        ₹{Number(booking.price).toLocaleString("en-IN")}
                      </strong>
                    </div>

                    {/* JOB STATUS ACTIONS */}
                    <div className="provider-job-actions">
                      {booking.status === "Confirmed" && (
                        <button
                          className="provider-start-btn"
                          onClick={() =>
                            handleUpdateBookingStatus(
                              booking.bookingId,
                              "In Progress"
                            )
                          }
                          disabled={updatingBookingId !== null}
                        >
                          {isUpdating ? (
                            <RefreshCw size={17} className="spin" />
                          ) : (
                            <Play size={17} />
                          )}
                          {isUpdating ? "Starting..." : "Start Job"}
                        </button>
                      )}

                      {booking.status === "In Progress" && (
                        <button
                          className="provider-complete-btn"
                          onClick={() =>
                            handleUpdateBookingStatus(
                              booking.bookingId,
                              "Completed"
                            )
                          }
                          disabled={updatingBookingId !== null}
                        >
                          {isUpdating ? (
                            <RefreshCw size={17} className="spin" />
                          ) : (
                            <CheckCheck size={17} />
                          )}
                          {isUpdating ? "Completing..." : "Complete Job"}
                        </button>
                      )}

                      {booking.status === "Completed" && (
                        <div className="provider-job-completed">
                          <CheckCircle size={18} />
                          Job Successfully Completed
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default ProviderDashboard;
