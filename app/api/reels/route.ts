import { connectDB } from "@/lib/db";
import Reel from "@/models/Reel";
import "@/models/Product";
import { handleApiError, ok } from "@/lib/api-response";

export async function GET() {
  try {
    await connectDB();
    const reels = await Reel.find({ isActive: true })
      .populate("product", "name slug images price mrp")
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();
    return ok({ reels });
  } catch (err) {
    return handleApiError(err);
  }
}
