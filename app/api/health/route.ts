import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";

export async function GET() {
  const hasMongoUri = Boolean(process.env.MONGODB_URI);
  let dbConnected = false;

  if (hasMongoUri) {
    try {
      await connectDB();
      dbConnected = true;
    } catch {
      dbConnected = false;
    }
  }

  return NextResponse.json({
    success: true,
    status: "ok",
    brand: "Svarna",
    databaseConfigured: hasMongoUri,
    databaseConnected: dbConnected,
    timestamp: new Date().toISOString(),
  });
}
