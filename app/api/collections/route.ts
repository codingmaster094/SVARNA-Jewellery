import { connectDB } from "@/lib/db";
import Collection from "@/models/Collection";
import { handleApiError, ok } from "@/lib/api-response";

export async function GET() {
  try {
    await connectDB();
    const collections = await Collection.find({ isActive: true })
      .sort({ displayOrder: 1, name: 1 })
      .lean();
    return ok({
      collections: collections.map((c) => ({
        ...c,
        _id: c._id.toString(),
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
