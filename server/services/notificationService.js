/**
 * Notification Service
 * Creates notifications in the database and emits them via Socket.IO.
 */
const Notification = require('../models/Notification');

// Reference to the Socket.IO instance (set from server.js)
let io = null;

const setIO = (socketIO) => {
  io = socketIO;
};

/**
 * Create and send a notification to a user.
 * @param {string} userId - Target user's ID
 * @param {Object} data - { title, message, type, link }
 */
const sendNotification = async (userId, { title, message, type = 'info', link = '' }) => {
  try {
    const notification = await Notification.create({
      user: userId,
      title,
      message,
      type,
      link,
    });

    // Emit real-time notification if Socket.IO is available
    if (io) {
      io.to(`user_${userId}`).emit('notification:new', notification);
    }

    return notification;
  } catch (error) {
    console.error('Notification service error:', error.message);
  }
};

/**
 * Send notification to multiple users.
 */
const sendBulkNotification = async (userIds, data) => {
  const promises = userIds.map((id) => sendNotification(id, data));
  return Promise.allSettled(promises);
};

module.exports = { sendNotification, sendBulkNotification, setIO };
