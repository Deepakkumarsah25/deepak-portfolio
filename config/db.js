const dns = require('dns');
const mongoose = require('mongoose');

let cachedPromise = null;
let lastDbError = null;

async function connectDB() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    lastDbError = 'MONGO_URI environment variable is not set.';
    console.warn('[DB] MONGO_URI not found — running with local fallback data.');
    return false;
  }

  if (mongoose.connection.readyState === 1) {
    lastDbError = null;
    return true;
  }

  // Ensure SRV records resolve reliably on Windows networks
  if (process.platform === 'win32' && mongoUri.startsWith('mongodb+srv://')) {
    try {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    } catch (_) {}
  }

  if (!cachedPromise) {
    cachedPromise = mongoose
      .connect(mongoUri, {
        serverSelectionTimeoutMS: 8000,
        bufferCommands: false,
      })
      .then((conn) => {
        lastDbError = null;
        console.log(`[DB] MongoDB connected: ${conn.connection.host} (database: ${conn.connection.name})`);
        return true;
      })
      .catch((err) => {
        cachedPromise = null;
        lastDbError = err.message;
        console.error('[DB] MongoDB connection failed:', err.message);
        return false;
      });
  }

  return cachedPromise;
}

function getDbStatus() {
  return mongoose.connection.readyState === 1;
}

function getLastDbError() {
  return lastDbError;
}

module.exports = { connectDB, getDbStatus, getLastDbError };
