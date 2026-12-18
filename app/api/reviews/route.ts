import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import Review from "@/models/Review";
import Product from "@/models/Product";
import Order from "@/models/Order";
import { badRequest, created, handleApiError, ok } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";
import { reviewSchema } from "@/lib/validators/catalog";

export async function GET(request: NextRequest) {
  try {
    const productId = request.nextUrl.searchParams.get("productId");
    if (!productId) {
      return badRequest("productId is required");
    }

    await connectDB();
    const reviews = await Review.find({ product: productId })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return ok({
      reviews: reviews.map((r) => ({
        ...r,
        _id: r._id.toString(),
        product: r.product.toString(),
        user: r.user.toString(),
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const parsed = reviewSchema.parse(body);

    await connectDB();

    const existing = await Review.findOne({
      product: parsed.productId,
      user: user._id,
    });
    if (existing) {
      return badRequest("You have already reviewed this product.");
    }

    const hasPurchased = await Order.exists({
      user: user._id,
      "items.product": parsed.productId,
      status: { $ne: "Cancelled" },
    });

    const review = await Review.create({
      product: parsed.productId,
      user: user._id,
      userName: user.name,
      rating: parsed.rating,
      title: parsed.title,
      comment: parsed.comment,
      verifiedPurchase: Boolean(hasPurchased),
    });

    const stats = await Review.aggregate([
      { $match: { product: review.product } },
      {
        $group: {
          _id: "$product",
          avgRating: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      await Product.findByIdAndUpdate(parsed.productId, {
        rating: Number(stats[0].avgRating.toFixed(1)),
        reviewCount: stats[0].count,
      });
    }

    return created(
      {
        review: {
          ...review.toObject(),
          _id: review._id.toString(),
        },
      },
      "Thank you for your review!"
    );
  } catch (err) {
    return handleApiError(err);
  }
}
