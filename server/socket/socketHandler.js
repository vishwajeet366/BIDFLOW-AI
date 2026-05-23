/**
 * Socket.IO Handler
 * Manages real-time WebSocket connections.
 * Each authenticated user joins a personal room for targeted notifications.
 */
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');

const setupSocket = (io) => {
  // Authenticate socket connections using JWT
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const decoded = jwt.verify(token, jwtConfig.secret);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 User connected: ${socket.userId}`);

    // Join personal room for targeted notifications
    socket.join(`user_${socket.userId}`);

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`🔌 User disconnected: ${socket.userId}`);
    });
  });
};

module.exports = setupSocket;
