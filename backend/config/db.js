const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connect to MongoDB using MONGODB_URI.
 * Optionally uses mongodb-memory-server only when USE_MEMORY_DB=true for isolated dev/tests.
 */
async function connectDB() {
  const useMemory = process.env.USE_MEMORY_DB === 'true';
  let uri = process.env.MONGODB_URI;

  if (useMemory) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log('[DB] Using in-memory MongoDB instance for local dev/testing');
  } else if (!uri) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'MONGODB_URI is not set. Add your MongoDB Atlas connection string as MONGODB_URI in Render Environment Variables.'
      );
    }
    uri = 'mongodb://127.0.0.1:27017/villcraft';
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log(`[DB] Connected to MongoDB (${useMemory ? 'memory-server' : mongoose.connection.name})`);
  return mongoose.connection;
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
