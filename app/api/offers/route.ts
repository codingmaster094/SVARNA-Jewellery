import { connectDB } from "@/lib/db";
import Offer from "@/models/Offer";
import "@/models/Product";
import { handleApiError, ok } from "@/lib/api-response";

export async function GET() {
  try {
    await connectDB();
    const now = new Date();
    const offers = await Offer.find({
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
    })
      .populate("targetProduct", "name slug images price mrp")
      .sort({ isDealOfTheDay: -1, createdAt: -1 })
      .lean();

    return ok({ offers });
  } catch (err) {
    return handleApiError(err);
  }
}
