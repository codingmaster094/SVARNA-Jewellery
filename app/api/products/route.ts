import { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { queryProducts } from "@/services/product-service";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const isSuggest = sp.get("suggest") === "1";

    const result = await queryProducts({
      category: sp.get("category") || undefined,
      collection: sp.get("collection") || undefined,
      material: sp.get("material") || undefined,
      occasion: sp.get("occasion") || undefined,
      minPrice: sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined,
      maxPrice: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
      size: sp.get("size") || undefined,
      color: sp.get("color") || undefined,
      minRating: sp.get("minRating") ? Number(sp.get("minRating")) : undefined,
      minDiscount: sp.get("minDiscount")
        ? Number(sp.get("minDiscount"))
        : undefined,
      inStock: sp.get("inStock") === "true",
      offerOnly: sp.get("offerOnly") === "true",
      search: sp.get("search") || sp.get("q") || undefined,
      sort: sp.get("sort") || "newest",
      page: sp.get("page") ? Number(sp.get("page")) : 1,
      limit: isSuggest ? 6 : sp.get("limit") ? Number(sp.get("limit")) : 12,
    });

    if (isSuggest) {
      return ok({
        suggestions: result.products.map((p) => ({
          _id: p._id,
          name: p.name,
          slug: p.slug,
          image: p.images[0] || "/images/placeholder.jpg",
          price: p.effectivePrice,
          categorySlug: p.categorySlug,
        })),
      });
    }

    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}
