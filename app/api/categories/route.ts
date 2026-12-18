import { connectDB } from "@/lib/db";
import Category from "@/models/Category";
import { handleApiError, ok } from "@/lib/api-response";

export async function GET() {
  try {
    await connectDB();
    const categories = await Category.find({ isActive: true })
      .sort({ displayOrder: 1, name: 1 })
      .lean();
    return ok({
      categories: categories.map((c) => ({
        ...c,
        _id: c._id.toString(),
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
