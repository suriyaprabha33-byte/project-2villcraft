const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connect to MongoDB using MONGODB_URI.
 * Uses mongodb-memory-server when USE_MEMORY_DB=true, or as an ephemeral fallback
 * in production when MONGODB_URI is not configured.
 */
async function connectDB() {
  let uri = process.env.MONGODB_URI && process.env.MONGODB_URI.trim();
  const useMemory =
    process.env.USE_MEMORY_DB === 'true' ||
    (!uri && process.env.NODE_ENV === 'production');

  if (useMemory) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    if (!process.env.MONGODB_URI && process.env.NODE_ENV === 'production') {
      console.warn(
        '[DB] MONGODB_URI is not set; using ephemeral in-memory MongoDB. Data will reset on restart. Set MONGODB_URI in Render Environment Variables for persistent MongoDB Atlas storage.'
      );
    } else {
      console.log('[DB] Using in-memory MongoDB instance for local dev/testing');
    }
  } else if (!uri) {
    uri = 'mongodb://127.0.0.1:27017/villcraft';
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log(`[DB] Connected to MongoDB (${useMemory ? 'memory-server' : mongoose.connection.name})`);
  return mongoose.connection;
}

function isUsingMemoryDB() {
  return Boolean(memoryServer);
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB, isUsingMemoryDB };
