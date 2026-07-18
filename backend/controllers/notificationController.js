import Notification from '../models/Notification.js';

// @desc    Get user or admin notifications
// @route   GET /api/notifications
// @access  Private
export const getMyNotifications = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'admin' || req.user.role === 'super_admin') {
      // Return admin notifications
      query = { isAdminNotification: true };
    } else {
      // Return user-specific notifications
      query = { recipient: req.user._id, isAdminNotification: false };
    }

    const notifications = await Notification.find(query).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark a notification or all notifications as read
// @route   PUT /api/notifications/:id/read
// @access  Private
export const markNotificationAsRead = async (req, res) => {
  const { id } = req.params;

  try {
    if (id === 'all') {
      let query = {};
      if (req.user.role === 'admin' || req.user.role === 'super_admin') {
        query = { isAdminNotification: true };
      } else {
        query = { recipient: req.user._id, isAdminNotification: false };
      }
      await Notification.updateMany(query, { read: true });
      res.json({ message: 'All notifications marked as read' });
    } else {
      const notification = await Notification.findById(id);

      if (notification) {
        // Ensure security: either recipient matches or it's an admin notification and user is admin
        if (
          (notification.isAdminNotification && (req.user.role === 'admin' || req.user.role === 'super_admin')) ||
          (notification.recipient && notification.recipient.toString() === req.user._id.toString())
        ) {
          notification.read = true;
          const updated = await notification.save();
          res.json(updated);
        } else {
          res.status(403).json({ message: 'Not authorized to read this notification' });
        }
      } else {
        res.status(404).json({ message: 'Notification not found' });
      }
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
