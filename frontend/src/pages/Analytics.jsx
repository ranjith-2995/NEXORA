
import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config/api";
import "./Analytics.css";

function Analytics() {
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const API_URL = `${API_BASE_URL}/api/admin/analytics`;

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("nexoraToken");

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Analytics loading failed");
      }

      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const formatMonth = (item) => {
    const month = String(item._id.month).padStart(2, "0");
    return `${month}/${item._id.year}`;
  };

  const bookingsData = (data?.monthlyBookings || []).map((item) => ({
    month: formatMonth(item),
    bookings: item.total
  }));

  const revenueData = (data?.monthlyRevenue || []).map((item) => ({
    month: formatMonth(item),
    revenue: item.revenue
  }));

  const serviceData = (data?.topServices || []).map((item) => ({
    service: item._id,
    bookings: item.totalBookings
  }));

  const confirmed =
    data?.statusStats?.find((item) => item._id === "Confirmed")?.count || 0;

  const cancelled =
    data?.statusStats?.find((item) => item._id === "Cancelled")?.count || 0;

  return (
    <div className="analytics-page">

      <header className="analytics-header">
        <div>
          <button
            className="analytics-back"
            onClick={() => navigate("/admin")}
          >
            <ArrowLeft size={17} /> Dashboard
          </button>

          <h1>Analytics & Reports</h1>
          <p>Understand your business performance.</p>
        </div>

        <button
          className="analytics-refresh"
          onClick={fetchAnalytics}
          disabled={loading}
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </header>

      {error && <div className="analytics-error">{error}</div>}

      {loading ? (
        <p className="analytics-loading">Loading analytics...</p>
      ) : data && (
        <>
          <section className="analytics-summary">
            <div className="analytics-stat">
              <span>Total Bookings</span>
              <h2>{confirmed + cancelled}</h2>
            </div>

            <div className="analytics-stat">
              <span>Confirmed</span>
              <h2>{confirmed}</h2>
            </div>

            <div className="analytics-stat">
              <span>Cancelled</span>
              <h2>{cancelled}</h2>
            </div>
          </section>

          <section className="analytics-grid">

            <div className="analytics-card">
              <h2>Monthly Revenue</h2>
              <p>Confirmed booking value by creation month</p>

              <div className="analytics-chart">
                {revenueData.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="revenue"
                        stroke="#7657f6"
                        strokeWidth={3}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="chart-empty">No revenue data available.</p>
                )}
              </div>
            </div>

            <div className="analytics-card">
              <h2>Monthly Bookings</h2>
              <p>Number of bookings created each month</p>

              <div className="analytics-chart">
                {bookingsData.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={bookingsData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="bookings" fill="#7657f6" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="chart-empty">No booking data available.</p>
                )}
              </div>
            </div>

            <div className="analytics-card">
              <h2>Top Services</h2>
              <p>Services ranked by total bookings</p>

              <div className="analytics-chart">
                {serviceData.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={serviceData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" allowDecimals={false} />
                      <YAxis
                        type="category"
                        dataKey="service"
                        width={120}
                      />
                      <Tooltip />
                      <Bar dataKey="bookings" fill="#a78bfa" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="chart-empty">No service data available.</p>
                )}
              </div>
            </div>

            <div className="analytics-card">
              <h2>Booking Status</h2>
              <p>Current booking status distribution</p>

              <div className="status-comparison">
                <div>
                  <span className="status-dot confirmed-dot" />
                  Confirmed
                  <strong>{confirmed}</strong>
                </div>

                <div>
                  <span className="status-dot cancelled-dot" />
                  Cancelled
                  <strong>{cancelled}</strong>
                </div>
              </div>
            </div>

          </section>
        </>
      )}
    </div>
  );
}

export default Analytics;
