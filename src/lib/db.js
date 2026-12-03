import mongoose from "mongoose";

// Reuse one connection across hot reloads in dev and across invocations in serverless.
const cached = globalThis._mongoose ?? { conn: null, promise: null };
globalThis._mongoose = cached;

export function isDbConfigured() {
  return Boolean(process.env.MONGODB_URI);
}

export async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!process.env.MONGODB_URI) {
    throw new Error(
      "MONGODB_URI is not set. Copy .env.example to .env.local and fill it in.",
    );
  }
  cached.promise ??= mongoose.connect(process.env.MONGODB_URI, {
    bufferCommands: false,
  });
  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }
  return cached.conn;
}
