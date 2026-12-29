
import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  CalendarCheck,
  CalendarX,
  CircleCheck,
  Clock,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Trash2,
} from "lucide-react";

import { Link } from "react-router-dom";
import API_BASE_URL from "../config/api";
import "./Notifications.css";

const API_URL = `${API_BASE_URL}/api/notifications`;
const PAGE_LIMIT = 10;

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalNotifications: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [unreadCount, setUnreadCount] = useState(0);

  // FETCH NOTIFICATIONS
  const fetchNotifications = useCallback(
    async (pageNumber = page, showLoader = true) => {
      try {
        if (showLoader) setLoading(true);

        setError("");

        const token = localStorage.getItem("nexoraToken");

        if (!token) {
          throw new Error("Please login to view notifications.");
        }

        const response = await fetch(
          `${API_URL}?page=${pageNumber}&limit=${PAGE_LIMIT}&filter=${filter}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load notifications");
        }

        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);

        setPagination({
          currentPage: data.pagination?.currentPage || 1,
          totalPages: data.pagination?.totalPages || 0,
          totalNotifications: data.pagination?.totalNotifications || 0,
          hasNextPage: data.pagination?.hasNextPage || false,
          hasPreviousPage: data.pagination?.hasPreviousPage || false,
        });
      } catch (error) {
        console.error("Fetch Notifications Error:", error);
        setError(error.message || "Something went wrong.");
      } finally {
        if (showLoader) setLoading(false);
      }
    },
    [page, filter]
  );

  // INITIAL FETCH AND PAGE/FILTER CHANGES
  useEffect(() => {
    fetchNotifications(page);
  }, [page, filter, fetchNotifications]);

  // AUTO REFRESH EVERY 15 SECONDS
  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchNotifications(page, false);
      }
    }, 15000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchNotifications(page, false);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [fetchNotifications, page]);

  // CHANGE FILTER
  const handleFilterChange = (newFilter) => {
    setPage(1);
    setFilter(newFilter);
  };

  // MARK ONE NOTIFICATION AS READ
  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem("nexoraToken");

      const response = await fetch(`${API_URL}/${id}/read`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to mark as read");
      }

      await fetchNotifications(page, false);
    } catch (error) {
      console.error("Mark As Read Error:", error);
      setError(error.message);
    }
  };

  // MARK ALL NOTIFICATIONS AS READ
  const markAllAsRead = async () => {
    try {
      const token = localStorage.getItem("nexoraToken");

      const response = await fetch(`${API_URL}/read-all`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update notifications");
      }

      await fetchNotifications(page, false);
    } catch (error) {
      console.error("Mark All As Read Error:", error);
      setError(error.message);
    }
  };

  // DELETE NOTIFICATION
  const deleteNotification = async (id) => {
    try {
      const token = localStorage.getItem("nexoraToken");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete notification");
      }

      if (notifications.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      } else {
        await fetchNotifications(page, false);
      }
    } catch (error) {
      console.error("Delete Notification Error:", error);
      setError(error.message);
    }
  };

  // NOTIFICATION ICONS
  const getNotificationIcon = (type) => {
    switch (type) {
      case "booking_confirmed":
        return <CalendarCheck />;

      case "booking_cancelled":
        return <CalendarX />;

      case "booking_completed":
        return <CircleCheck />;

      case "booking_rescheduled":
        return <Clock />;

      case "booking_status_updated":
        return <ClipboardCheck />;

      default:
        return <Bell />;
    }
  };

  return (
    <main className="notifications-page">
      <div className="notifications-container">

        {/* HEADING */}
        <div className="notifications-heading">
          <div>
            <span className="section-tag">YOUR ACTIVITY</span>
            <h1>Notifications</h1>
            <p>Stay updated with your service bookings.</p>
          </div>

          <Link to="/" className="notification-back">
            Back to Home
          </Link>
        </div>

        {/* SUMMARY */}
        <div className="notification-summary">
          <div>
            <Bell size={23} />

            <div>
              <h3>{pagination.totalNotifications}</h3>
              <p>
                {filter === "unread"
                  ? "Unread Results"
                  : "Total Notifications"}
              </p>
            </div>
          </div>

          <div>
            <Clock size={23} />

            <div>
              <h3>{unreadCount}</h3>
              <p>Unread Notifications</p>
            </div>
          </div>
        </div>

        {/* FILTER TOOLBAR */}
        <div className="notifications-toolbar">
          <div className="notification-tabs">
            <button
              className={filter === "all" ? "active" : ""}
              onClick={() => handleFilterChange("all")}
            >
              All
            </button>

            <button
              className={filter === "unread" ? "active" : ""}
              onClick={() => handleFilterChange("unread")}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              className="mark-all-btn"
              onClick={markAllAsRead}
            >
              <CheckCheck size={17} />
              Mark all as read
            </button>
          )}
        </div>

        {/* ERROR */}
        {error && (
          <div className="notifications-error">
            {error}
          </div>
        )}

        {/* NOTIFICATIONS CONTENT */}
        {loading ? (
          <div className="notifications-empty">
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="notifications-empty">
            <Bell size={42} />

            <h3>No notifications found</h3>

            <p>
              {filter === "unread"
                ? "You're all caught up!"
                : "Your booking updates will appear here."}
            </p>
          </div>
        ) : (
          <div className="notifications-list">
            {notifications.map((item) => (
              <article
                className={`notification-card ${
                  !item.isRead ? "unread" : ""
                }`}
                key={item._id}
              >
                <div className="notification-card-icon">
                  {getNotificationIcon(item.type)}
                </div>

                <div className="notification-card-content">
                  <div className="notification-card-title">
                    <h3>{item.title}</h3>

                    {!item.isRead && (
                      <span className="unread-indicator">
                        New
                      </span>
                    )}
                  </div>

                  <p>{item.message}</p>

                  <small>
                    {new Date(item.createdAt).toLocaleString("en-IN")}
                  </small>

                  <div className="notification-card-actions">
                    {!item.isRead && (
                      <button onClick={() => markAsRead(item._id)}>
                        Mark as read
                      </button>
                    )}

                    <button
                      className="delete-notification"
                      onClick={() => deleteNotification(item._id)}
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* PAGINATION */}
        {!loading && pagination.totalPages > 1 && (
          <div className="notification-pagination">
            <button
              disabled={!pagination.hasPreviousPage}
              onClick={() => setPage((current) => current - 1)}
            >
              <ChevronLeft size={18} />
              Previous
            </button>

            <span>
              Page {pagination.currentPage} of {pagination.totalPages}
            </span>

            <button
              disabled={!pagination.hasNextPage}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

export default Notifications;
