import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Missing MONGODB_URI in environment");
}

const mongoUri = MONGODB_URI;

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const developmentCache: MongooseCache =
  global.mongooseCache ?? { conn: null, promise: null };

if (process.env.NODE_ENV === "development") {
  global.mongooseCache = developmentCache;
}

export async function connectDB() {
  if (process.env.NODE_ENV === "development") {
    if (developmentCache.conn) {
      return developmentCache.conn;
    }

    if (!developmentCache.promise) {
      developmentCache.promise = mongoose.connect(mongoUri, {
        bufferCommands: false,
      });
    }

    developmentCache.conn = await developmentCache.promise;
    return developmentCache.conn;
  }

  return mongoose.connect(mongoUri, {
    bufferCommands: false,
  });
}
