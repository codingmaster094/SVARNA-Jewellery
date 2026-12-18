import { connectDB } from "@/lib/db";
import Category from "@/models/Category";
import Product from "@/models/Product";
import { badRequest, created, handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { adminProductSchema } from "@/lib/validators/admin";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const products = await Product.find().sort({ createdAt: -1 }).limit(200).lean();
    return ok({
      products: products.map((p) => ({ ...p, _id: p._id.toString() })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = adminProductSchema.parse(body);

    await connectDB();
    const category = await Category.findOne({
      slug: parsed.categorySlug.toLowerCase(),
    });
    if (!category) {
      return badRequest(`Category '${parsed.categorySlug}' not found.`);
    }

    const baseSlug = slugify(parsed.slug || parsed.name);
    const exists = await Product.exists({ slug: baseSlug });
    const finalSlug = exists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const product = await Product.create({
      ...parsed,
      slug: finalSlug,
      category: category._id,
      categorySlug: category.slug,
      customization: {
        allowEngraving: true,
        engravingMaxChars: 16,
        engravingFee: 199,
        allowGiftWrap: true,
        giftWrapFee: 99,
        allowRingSize: category.slug === "rings",
        ringSizes: ["6", "7", "8", "9", "10"],
        allowCustomImage: false,
      },
    });

    return created(
      { product: { ...product.toObject(), _id: product._id.toString() } },
      "Product created"
    );
  } catch (err) {
    return handleApiError(err);
  }
}
