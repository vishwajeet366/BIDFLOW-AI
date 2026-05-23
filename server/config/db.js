const mongoose = require('mongoose');

let mongod = null;

const connectDB = async () => {
  const isDev = process.env.NODE_ENV !== 'production';
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/bitflow';

  try {
    console.log(`🔌 Attempting to connect to MongoDB at: ${mongoUri}...`);
    // Connect to the configured MONGODB_URI
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 3000, // Fail fast so dev fallback can kick in
      socketTimeoutMS: 45000,
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    
    if (isDev) {
      console.log('🔄 Fallback: Setting up in-memory MongoDB for local development...');
      try {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        mongod = await MongoMemoryServer.create();
        const uri = mongod.getUri();
        console.log(`ℹ️ In-Memory MongoDB Server started. URI: ${uri}`);
        
        // Update the env variable so other parts use it
        process.env.MONGODB_URI = uri;

        const conn = await mongoose.connect(uri, {
          serverSelectionTimeoutMS: 5000,
          socketTimeoutMS: 45000,
        });
        console.log(`✅ Connected to In-Memory MongoDB: ${conn.connection.host}`);
        
        // Dynamically run the seeding script
        console.log('🌱 Seeding in-memory database with demo data...');
        const seedData = require('../seed/seed');
        await seedData(mongoose);
      } catch (fallbackError) {
        console.error(`❌ Fallback MongoDB Connection Error: ${fallbackError.message}`);
        console.log('🔄 Retrying database connection in 5 seconds...');
        setTimeout(connectDB, 5000);
      }
    } else {
      // In production, keep retrying the primary URI
      console.log('🔄 Retrying connection to primary database in 5 seconds...');
      setTimeout(connectDB, 5000);
    }
  }
};

// Handle cleanup on shutdown
process.on('SIGINT', async () => {
  try {
    await mongoose.disconnect();
    if (mongod) {
      await mongod.stop();
      console.log('🛑 In-memory MongoDB stopped.');
    }
  } catch (err) {
    console.error('Error during shutdown cleanup:', err.message);
  }
  process.exit(0);
});

module.exports = connectDB;
