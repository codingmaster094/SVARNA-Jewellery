import { connectDB } from "@/lib/db";
import Wishlist from "@/models/Wishlist";
import { handleApiError, ok } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";
import { wishlistToggleSchema } from "@/lib/validators/catalog";

export async function GET() {
  try {
    const user = await requireUser();
    await connectDB();
    const wishlist = await Wishlist.findOne({ user: user._id })
      .populate("products")
      .lean();

    return ok({
      products: wishlist?.products || [],
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const parsed = wishlistToggleSchema.parse(body);

    await connectDB();
    let wishlist = await Wishlist.findOne({ user: user._id });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: user._id,
        products: [parsed.productId],
      });
      return ok({ wishlisted: true, productIds: wishlist.products.map(String) });
    }

    const exists = wishlist.products.some(
      (id) => id.toString() === parsed.productId
    );

    if (exists) {
      wishlist.products = wishlist.products.filter(
        (id) => id.toString() !== parsed.productId
      );
    } else {
      wishlist.products.push(parsed.productId as never);
    }

    await wishlist.save();

    return ok({
      wishlisted: !exists,
      productIds: wishlist.products.map(String),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
