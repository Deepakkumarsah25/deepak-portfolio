const dns = require('dns');
const mongoose = require('mongoose');

let isConnected = false;

async function connectDB() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.warn('[DB] MONGO_URI not found in .env — running with local fallback data.');
    return false;
  }

  // Ensure SRV records resolve reliably on Windows networks
  if (mongoUri.startsWith('mongodb+srv://')) {
    try {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    } catch (_) {}
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 8000,
    });
    isConnected = conn.connection.readyState === 1;
    console.log(`[DB] MongoDB connected: ${conn.connection.host} (database: ${conn.connection.name})`);
    return true;
  } catch (err) {
    console.error('[DB] MongoDB connection failed:', err.message);
    isConnected = false;
    return false;
  }
}

function getDbStatus() {
  return mongoose.connection.readyState === 1 && isConnected;
}

module.exports = { connectDB, getDbStatus };
