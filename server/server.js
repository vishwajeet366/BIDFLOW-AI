/**
 * Server Entry Point
 * Starts HTTP server with Socket.IO support.
 */
require('dotenv').config();

const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const connectDB = require('./config/db');
const setupSocket = require('./socket/socketHandler');
const { setIO } = require('./services/notificationService');

const PORT = process.env.PORT || 5000;

// Create HTTP server
const server = http.createServer(app);

// Setup Socket.IO
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// Configure socket and pass IO to notification service
setupSocket(io);
setIO(io);

// Connect to database and start server
const startServer = async () => {
  await connectDB();

  server.listen(PORT, () => {
    console.log('');
    console.log('══════════════════════════════════════════');
    console.log('  🚀 BitFlow Server Started');
    console.log(`  📡 API:    http://localhost:${PORT}`);
    console.log(`  🔌 Socket: http://localhost:${PORT}`);
    console.log(`  🎯 Mode:   ${process.env.NODE_ENV || 'development'}`);
    console.log('══════════════════════════════════════════');
    console.log('');
  });
};

startServer();
