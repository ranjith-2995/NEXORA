
import {
  CalendarCheck,
  CalendarClock,
  CalendarX,
  CheckCircle2,
  Clock,
  History,
  PlayCircle,
} from "lucide-react";

import "./BookingTimeline.css";

const activityConfig = {
  created: {
    label: "Booking Created",
    icon: CalendarCheck,
    color: "created",
  },
  rescheduled: {
    label: "Booking Rescheduled",
    icon: CalendarClock,
    color: "rescheduled",
  },
  started: {
    label: "Service Started",
    icon: PlayCircle,
    color: "started",
  },
  cancelled: {
    label: "Booking Cancelled",
    icon: CalendarX,
    color: "cancelled",
  },
  completed: {
    label: "Booking Completed",
    icon: CheckCircle2,
    color: "completed",
  },
};

const formatDate = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date + "T00:00:00");

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTimestamp = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const BookingTimeline = ({ activities = [] }) => {
  const sortedActivities = [...activities].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  if (!sortedActivities.length) {
    return (
      <div className="booking-timeline-empty">
        <History size={18} />
        <span>No booking activity available yet.</span>
      </div>
    );
  }

  return (
    <div className="booking-timeline">
      {sortedActivities.map((activity, index) => {
        const config =
          activityConfig[activity.action] || activityConfig.created;

        const Icon = config.icon;

        return (
          <div
            className="booking-timeline-item"
            key={`${activity.action}-${activity.createdAt}-${index}`}
          >
            <div className={`booking-timeline-icon ${config.color}`}>
              <Icon size={17} />
            </div>

            <div className="booking-timeline-content">
              <div className="booking-timeline-heading">
                <h4>{config.label}</h4>

                <span>
                  <Clock size={12} />
                  {formatTimestamp(activity.createdAt)}
                </span>
              </div>

              <p>{activity.description || config.label}</p>

              {activity.action === "rescheduled" && (
                <div className="booking-timeline-date-change">
                  <div>
                    <small>Previous Schedule</small>
                    <strong>
                      {formatDate(activity.oldDate)} · {activity.oldTime}
                    </strong>
                  </div>

                  <div>
                    <small>New Schedule</small>
                    <strong>
                      {formatDate(activity.newDate)} · {activity.newTime}
                    </strong>
                  </div>
                </div>
              )}

              {activity.action === "created" && activity.newDate && (
                <div className="booking-timeline-schedule">
                  <CalendarCheck size={14} />
                  Scheduled for {formatDate(activity.newDate)}
                  {activity.newTime && ` · ${activity.newTime}`}
                </div>
              )}

              {activity.action === "started" && (
                <div className="booking-timeline-schedule">
                  <PlayCircle size={14} />
                  Your service is currently in progress.
                </div>
              )}

              {activity.action === "completed" && (
                <div className="booking-timeline-schedule">
                  <CheckCircle2 size={14} />
                  Your service has been completed successfully.
                </div>
              )}

              {activity.action === "cancelled" && activity.oldDate && (
                <div className="booking-timeline-schedule">
                  Previous schedule: {formatDate(activity.oldDate)}
                  {activity.oldTime && ` · ${activity.oldTime}`}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default BookingTimeline;
