
const Notification = require("../models/Notification");

// Get customer notifications with pagination and filters
exports.getNotifications = async (req, res) => {
  try {
    // 1. Pagination validation
    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      10,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const skip = (page - 1) * limit;

    // 2. Read status filter
    const filter =
      req.query.filter === "unread" ? "unread" : "all";

    // 3. Allowed notification types
    const allowedTypes = [
      "booking_confirmed",
      "booking_cancelled",
      "booking_completed",
      "booking_rescheduled",
    ];

    const type = allowedTypes.includes(req.query.type)
      ? req.query.type
      : "all";

    // 4. Base query - logged-in customer only
    const query = {
      user: req.userId,
    };

    // 5. Apply unread filter
    if (filter === "unread") {
      query.isRead = false;
    }

    // 6. Apply notification type filter
    if (type !== "all") {
      query.type = type;
    }

    // 7. Fetch notifications
    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // 8. Total notifications matching selected filters
    const totalNotifications =
      await Notification.countDocuments(query);

    // 9. Global unread count
    const unreadCount = await Notification.countDocuments({
      user: req.userId,
      isRead: false,
    });

    // 10. Pagination details
    const totalPages = Math.ceil(
      totalNotifications / limit
    );

    res.status(200).json({
      success: true,
      notifications,
      unreadCount,
      filter,
      type,

      pagination: {
        currentPage: page,
        totalPages,
        totalNotifications,
        limit,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get Notifications Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch notifications",
    });
  }
};


// Mark notification as read
exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.userId,
      },
      {
        isRead: true,
      },
      {
        new: true,
      }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    res.status(200).json({
      success: true,
      notification,
    });
  } catch (error) {
    console.error("Mark As Read Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update notification",
    });
  }
};


// Mark all notifications as read
exports.markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      {
        user: req.userId,
        isRead: false,
      },
      {
        isRead: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "All notifications marked as read",
    });
  } catch (error) {
    console.error("Mark All As Read Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update notifications",
    });
  }
};


// Delete notification
exports.deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Notification deleted",
    });
  } catch (error) {
    console.error("Delete Notification Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete notification",
    });
  }
};
