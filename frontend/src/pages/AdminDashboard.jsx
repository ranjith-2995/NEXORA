
import { useEffect, useState } from "react";
import {
  Users,
  CalendarCheck,
  IndianRupee,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
} from "lucide-react";

import API_BASE_URL from "../config/api";
import "./AdminDashboard.css";

function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const API_URL = `${API_BASE_URL}/api/admin/dashboard`;

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("nexoraToken");

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load dashboard");
      }

      setStats(data.stats);
      setBookings(data.recentBookings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const cards = [
    {
      title: "Total Customers",
      value: stats.totalCustomers ?? 0,
      icon: Users,
    },
    {
      title: "Total Bookings",
      value: stats.totalBookings ?? 0,
      icon: CalendarCheck,
    },
    {
      title: "Total Revenue",
      value: `₹${(stats.totalRevenue ?? 0).toLocaleString("en-IN")}`,
      icon: IndianRupee,
    },
    {
      title: "Active Bookings",
      value: stats.activeBookings ?? 0,
      icon: Clock,
    },
  ];

  return (
    <div className="admin-dashboard-content">
      <header className="admin-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to NEXORA Administration</p>
        </div>

        <button
          className="refresh-btn"
          onClick={fetchDashboard}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </header>

      {error && <div className="admin-error">{error}</div>}

      {loading ? (
        <p className="admin-loading">Loading dashboard...</p>
      ) : (
        !error && (
          <>
            <section className="stats-grid">
              {cards.map((card) => {
                const Icon = card.icon;

                return (
                  <div className="stat-card" key={card.title}>
                    <div className="stat-icon">
                      <Icon size={23} />
                    </div>

                    <p>{card.title}</p>
                    <h2>{card.value}</h2>
                  </div>
                );
              })}
            </section>

            <section className="booking-summary">
              <div className="summary-header">
                <div>
                  <h2>Recent Bookings</h2>
                  <p>Latest customer appointments</p>
                </div>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Customer</th>
                      <th>Service</th>
                      <th>Price</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {bookings.length > 0 ? (
                      bookings.map((booking) => (
                        <tr key={booking.bookingId}>
                          <td>{booking.bookingId}</td>

                          <td>
                            {booking.customerName}
                            <small>{booking.user?.email || ""}</small>
                          </td>

                          <td>{booking.serviceName}</td>

                          <td>
                            ₹{(booking.price ?? 0).toLocaleString("en-IN")}
                          </td>

                          <td>
                            <span
                              className={
                                booking.status === "Confirmed"
                                  ? "status-confirmed"
                                  : "status-cancelled"
                              }
                            >
                              {booking.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5">No bookings available.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="booking-status-cards">
              <div>
                <CheckCircle size={20} />
                <span>Confirmed: {stats.activeBookings ?? 0}</span>
              </div>

              <div>
                <XCircle size={20} />
                <span>Cancelled: {stats.cancelledBookings ?? 0}</span>
              </div>
            </section>
          </>
        )
      )}
    </div>
  );
}

export default AdminDashboard;
