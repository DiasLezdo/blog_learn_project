import mongoose, { Mongoose } from "mongoose";

/**
 * Cached Mongoose connection for serverless / hot-reload environments.
 *
 * The pending promise is stored synchronously (before awaiting) so that
 * concurrent callers on a cold start, such as the navbar, page body and
 * generateMetadata rendering in parallel, all share ONE connection attempt
 * instead of racing each other. A failed attempt clears the cache so the
 * next request retries.
 */
interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? { conn: null, promise: null };
if (!global.mongooseCache) global.mongooseCache = cached;

async function dbConnect(): Promise<Mongoose> {
  if (cached.conn) return cached.conn;

  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) {
    throw new Error("Please define the MONGODB_URI environment variable inside .env.local");
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, {
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10000,
      })
      .then((instance) => {
        console.log("Db connected");
        return instance;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    console.error("Db connection failed", err);
    throw err;
  }

  return cached.conn;
}

export default dbConnect;
