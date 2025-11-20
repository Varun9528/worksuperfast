// lib/dbConnect.ts
import mongoose from "mongoose";

let isConnected = false;

export default async function dbConnect() {
  if (isConnected) return;

  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI as string, {
      dbName: "worksuperfast",
    });

    isConnected = !!conn.connections[0].readyState;
    console.log("✅ MongoDB connected with mongoose");
  } catch (err) {
    console.error("❌ Mongoose connection error:", err);
    throw err;
  }
}
