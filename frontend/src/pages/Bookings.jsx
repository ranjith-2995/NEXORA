
import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config/api";
import "./Bookings.css";

function Bookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [availableProviders, setAvailableProviders] = useState([]);
  const [selectedProviderIds, setSelectedProviderIds] = useState({});
  const [assigningBookingId, setAssigningBookingId] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const bookingsPerPage = 5;

  // Fetch bookings and available providers
  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("nexoraToken");

      const providerParams = new URLSearchParams({
        status: "Active",
        availability: "Available",
        limit: "50",
      });

      const [response, providersResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/admin/bookings`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),

        fetch(`${API_BASE_URL}/api/providers?${providerParams}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      const data = await response.json();
      const providersData = await providersResponse.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load bookings");
      }

      if (!providersResponse.ok) {
        throw new Error(
          providersData.message || "Unable to load available providers"
        );
      }

      setBookings(data.bookings || []);
      setAvailableProviders(providersData.providers || []);
      setSelectedProviderIds({});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Assign provider
  const assignProvider = async (bookingId) => {
    const providerId = selectedProviderIds[bookingId];

    if (!providerId) {
      setError("Select an available provider first.");
      return;
    }

    try {
      setAssigningBookingId(bookingId);
      setError("");

      const token = localStorage.getItem("nexoraToken");

      const response = await fetch(
        `${API_BASE_URL}/api/providers/assign/${encodeURIComponent(bookingId)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ providerId }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to assign provider");
      }

      await fetchBookings();
    } catch (err) {
      setError(err.message);
    } finally {
      setAssigningBookingId("");
    }
  };

  // Cancel booking
  const cancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      const token = localStorage.getItem("nexoraToken");

      const response = await fetch(
        `${API_BASE_URL}/api/admin/bookings/${bookingId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Cancellation failed");
      }

      await fetchBookings();
    } catch (err) {
      alert(err.message);
    }
  };

  // Complete booking
  const completeBooking = async (bookingId) => {
    if (!window.confirm("Mark this booking as completed?")) return;

    try {
      const token = localStorage.getItem("nexoraToken");

      const response = await fetch(
        `${API_BASE_URL}/api/admin/bookings/${encodeURIComponent(bookingId)}/complete`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to complete booking");
      }

      await fetchBookings();
    } catch (err) {
      alert(err.message);
    }
  };

  // Search, status and date filters
  const filteredBookings = bookings.filter((booking) => {
    const query = search.toLowerCase();

    const searchMatch =
      booking.bookingId?.toLowerCase().includes(query) ||
      booking.customerName?.toLowerCase().includes(query) ||
      booking.serviceName?.toLowerCase().includes(query);

    const statusMatch =
      statusFilter === "All" || booking.status === statusFilter;

    const dateMatch =
      (!startDate || booking.date >= startDate) &&
      (!endDate || booking.date <= endDate);

    return searchMatch && statusMatch && dateMatch;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, startDate, endDate]);

  // Pagination
  const totalPages = Math.ceil(
    filteredBookings.length / bookingsPerPage
  );

  const startIndex = (currentPage - 1) * bookingsPerPage;

  const currentBookings = filteredBookings.slice(
    startIndex,
    startIndex + bookingsPerPage
  );

  // Export CSV
  const exportCSV = () => {
    const headers = [
      "Booking ID",
      "Customer",
      "Service",
      "Price",
      "Date",
      "Time",
      "Status",
    ];

    const rows = filteredBookings.map((booking) => [
      booking.bookingId,
      booking.customerName || booking.user?.name || "",
      booking.serviceName,
      booking.price,
      booking.date,
      booking.time,
      booking.status,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "NEXORA_Bookings.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  return (
    <div className="bookings-page">
      <header className="bookings-header">
        <div>
          <button
            className="booking-back"
            onClick={() => navigate("/admin")}
          >
            <ArrowLeft size={17} /> Dashboard
          </button>

          <h1>Bookings Management</h1>
          <p>View and manage all customer appointments.</p>
        </div>

        <button
          className="booking-refresh"
          onClick={fetchBookings}
          disabled={loading}
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </header>

      <section className="booking-overview">
        <div className="booking-overview-icon">
          <CalendarDays size={25} />
        </div>

        <div>
          <p>Total Bookings</p>
          <h2>{bookings.length}</h2>
        </div>
      </section>

      <section className="bookings-card">
        <div className="bookings-toolbar">
          <div>
            <h2>All Appointments</h2>
            <p>Manage customer booking records.</p>
          </div>

          <div className="booking-filters">
            <div className="booking-search">
              <Search size={17} />
              <input
                placeholder="Search bookings..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <input
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(e) => setStartDate(e.target.value)}
              aria-label="Start date"
            />

            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => setEndDate(e.target.value)}
              aria-label="End date"
            />

            <button
              type="button"
              onClick={() => {
                setStartDate("");
                setEndDate("");
              }}
            >
              Clear Dates
            </button>

            <button type="button" onClick={exportCSV}>
              Export CSV
            </button>
          </div>
        </div>

        {error && (
          <div className="booking-error">{error}</div>
        )}

        {loading ? (
          <p className="booking-message">Loading bookings...</p>
        ) : !error && (
          <div className="bookings-table-wrapper">
            <table className="bookings-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Date & Time</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Assigned Provider</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {currentBookings.length > 0 ? (
                  currentBookings.map((booking) => (
                    <tr key={booking.bookingId}>
                      <td>{booking.bookingId}</td>

                      <td>
                        <strong>{booking.customerName}</strong>
                        <small>{booking.user?.email || ""}</small>
                      </td>

                      <td>{booking.serviceName}</td>

                      <td>
                        {booking.date}
                        <small>{booking.time}</small>
                      </td>

                      <td>
                        ₹{Number(booking.price).toLocaleString("en-IN")}
                      </td>

                      <td>
                        <span
                          className={`booking-status-${booking.status.toLowerCase()}`}
                        >
                          {booking.status}
                        </span>
                      </td>

                      <td>
                        {booking.assignedProvider?.name || "Not assigned"}
                      </td>

                      <td>
                        <button
                          type="button"
                          className="view-btn"
                          onClick={() => setSelectedBooking(booking)}
                        >
                          View Details
                        </button>

                        {booking.status === "Confirmed" ? (
                          <>
                            {!booking.assignedProvider && (
                              <div className="provider-assignment">
                                <select
                                  aria-label={`Assign provider to ${booking.bookingId}`}
                                  value={
                                    selectedProviderIds[booking.bookingId] || ""
                                  }
                                  onChange={(event) =>
                                    setSelectedProviderIds((previous) => ({
                                      ...previous,
                                      [booking.bookingId]: event.target.value,
                                    }))
                                  }
                                  disabled={
                                    availableProviders.length === 0 ||
                                    assigningBookingId === booking.bookingId
                                  }
                                >
                                  <option value="">
                                    {availableProviders.length
                                      ? "Select provider"
                                      : "No available providers"}
                                  </option>

                                  {availableProviders.map((provider) => (
                                    <option
                                      key={provider.providerId}
                                      value={provider.providerId}
                                    >
                                      {provider.name} (
                                      {provider.specialization.join(", ")})
                                    </option>
                                  ))}
                                </select>

                                <button
                                  type="button"
                                  className="assign-provider-btn"
                                  onClick={() =>
                                    assignProvider(booking.bookingId)
                                  }
                                  disabled={
                                    !selectedProviderIds[booking.bookingId] ||
                                    assigningBookingId === booking.bookingId
                                  }
                                >
                                  {assigningBookingId === booking.bookingId
                                    ? "Assigning..."
                                    : "Assign"}
                                </button>
                              </div>
                            )}

                            <button
                              type="button"
                              className="complete-btn"
                              onClick={() =>
                                completeBooking(booking.bookingId)
                              }
                            >
                              <CheckCircle2 size={15} />
                              Complete
                            </button>

                            <button
                              type="button"
                              className="booking-cancel-btn"
                              onClick={() =>
                                cancelBooking(booking.bookingId)
                              }
                            >
                              <XCircle size={15} />
                              Cancel
                            </button>
                          </>
                        ) : (
                          <span className="booking-no-action">
                            No action
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="booking-empty">
                      No bookings found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && (
          <div className="pagination">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((page) => page - 1)}
            >
              Previous
            </button>

            <span>
              Page {currentPage} of {Math.max(totalPages, 1)}
            </span>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((page) => page + 1)}
            >
              Next
            </button>
          </div>
        )}
      </section>

      {selectedBooking && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="booking-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setSelectedBooking(null)}
              aria-label="Close booking details"
            >
              ×
            </button>

            <h2 id="booking-modal-title">Booking Details</h2>

            <div className="booking-details">
              <p>
                <strong>Booking ID:</strong>{" "}
                {selectedBooking.bookingId}
              </p>

              <p>
                <strong>Customer:</strong>{" "}
                {selectedBooking.customerName ||
                  selectedBooking.user?.name ||
                  "N/A"}
              </p>

              <p>
                <strong>Email:</strong>{" "}
                {selectedBooking.user?.email || "N/A"}
              </p>

              <p>
                <strong>Phone:</strong>{" "}
                {selectedBooking.phone ||
                  selectedBooking.user?.phone ||
                  "N/A"}
              </p>

              <p>
                <strong>Service:</strong>{" "}
                {selectedBooking.serviceName}
              </p>

              <p>
                <strong>Price:</strong>{" "}
                ₹{Number(selectedBooking.price).toLocaleString("en-IN")}
              </p>

              <p>
                <strong>Date:</strong>{" "}
                {selectedBooking.date}
              </p>

              <p>
                <strong>Time:</strong>{" "}
                {selectedBooking.time}
              </p>

              <p>
                <strong>Address:</strong>{" "}
                {selectedBooking.address}
              </p>

              <p>
                <strong>Assigned Provider:</strong>{" "}
                {selectedBooking.assignedProvider?.name || "Not assigned"}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                {selectedBooking.status}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Bookings;
