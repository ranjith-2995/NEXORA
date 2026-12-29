
import { useEffect, useRef, useState } from "react";
import {
  Bell,
  CheckCheck,
  Trash2,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

import API_BASE_URL from "../config/api";
import "./NotificationBell.css";

const API_URL = `${API_BASE_URL}/api/notifications`;

function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const dropdownRef = useRef(null);

  const getToken = () => localStorage.getItem("nexoraToken");

  const fetchNotifications = async () => {
    const token = getToken();

    if (!token) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load notifications"
        );
      }

      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (error) {
      console.error("Notification Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchNotifications();
      }
    }, 15000);

    const handleFocus = () => fetchNotifications();

    window.addEventListener("focus", handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () =>
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
  }, []);

  const markAsRead = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}/read`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      if (!response.ok) {
        throw new Error("Unable to update notification");
      }

      await fetchNotifications();
    } catch (error) {
      console.error(error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const response = await fetch(`${API_URL}/read-all`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      if (!response.ok) {
        throw new Error("Unable to update notifications");
      }

      await fetchNotifications();
    } catch (error) {
      console.error(error);
    }
  };

  const deleteNotification = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      if (!response.ok) {
        throw new Error("Unable to delete notification");
      }

      await fetchNotifications();
    } catch (error) {
      console.error(error);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case "booking_confirmed":
        return "calendar-check";
      case "booking_cancelled":
        return "calendar-x";
      case "booking_completed":
        return "check-circle";
      default:
        return "bell";
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  return (
    <div className="notification-wrapper" ref={dropdownRef}>
      <button
        className="notification-trigger"
        type="button"
        onClick={() => {
          setIsOpen((previous) => !previous);

          if (!isOpen) fetchNotifications();
        }}
        aria-label="Notifications"
        aria-expanded={isOpen}
      >
        <Bell size={21} />

        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <div>
              <h3>Notifications</h3>
              <span>{unreadCount} unread messages</span>
            </div>

            <div className="notification-actions">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  title="Mark all as read"
                >
                  <CheckCheck size={18} />
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close"
              >
                <X size={19} />
              </button>
            </div>
          </div>

          <div className="notification-list">
            {loading ? (
              <p className="notification-empty">
                Loading notifications...
              </p>
            ) : notifications.length === 0 ? (
              <div className="notification-empty">
                <Bell size={30} />
                <h4>No notifications yet</h4>
                <p>Your booking updates will appear here.</p>
              </div>
            ) : (
              notifications.map((item) => (
                <div
                  className={`notification-item ${
                    !item.isRead ? "unread" : ""
                  }`}
                  key={item._id}
                >
                  <div className="notification-item-icon">
                    <Bell size={19} />
                  </div>

                  <div className="notification-item-content">
                    <h4>{item.title}</h4>
                    <p>{item.message}</p>
                    <small>{formatDate(item.createdAt)}</small>

                    <div className="notification-item-actions">
                      {!item.isRead && (
                        <button
                          type="button"
                          onClick={() => markAsRead(item._id)}
                        >
                          Mark as read
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          deleteNotification(item._id)
                        }
                        aria-label="Delete notification"
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {notifications.length > 0 && (
            <div className="notification-footer">
              <Link
                to="/notifications"
                onClick={() => setIsOpen(false)}
              >
                View All Notifications
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
