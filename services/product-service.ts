import { unstable_cache } from "next/cache";
import { connectDB } from "@/lib/db";
import Product, { IProduct } from "@/models/Product";
import Order from "@/models/Order";
import Category from "@/models/Category";
import { computeEffectiveOffer, getActiveOffers } from "@/services/offer-service";

export interface ProductFilterInput {
  category?: string;
  collection?: string;
  material?: string;
  occasion?: string;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  color?: string;
  minRating?: number;
  minDiscount?: number;
  inStock?: boolean;
  offerOnly?: boolean;
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export async function queryProducts(filters: ProductFilterInput) {
  await connectDB();

  const query: Record<string, unknown> = { isActive: true };

  if (filters.category) {
    query.categorySlug = filters.category.toLowerCase();
  }
  if (filters.collection) {
    query.collections = filters.collection.toLowerCase();
  }
  if (filters.material) {
    const materials = filters.material.split(",").map((m) => m.trim());
    const matRegexes = materials.map((m) => new RegExp(`^${m}$`, "i"));
    query.$and = [
      ...(Array.isArray(query.$and) ? query.$and : []),
      {
        $or: [
          { material: { $in: matRegexes } },
          { "colorImages.color": { $in: matRegexes } },
        ],
      },
    ];
  }
  if (filters.occasion) {
    const occasions = filters.occasion.split(",").map((o) => o.trim());
    query.occasion = { $in: occasions.map((o) => new RegExp(`^${o}$`, "i")) };
  }
  if (filters.color) {
    const colorRegex = new RegExp(`^${filters.color}$`, "i");
    query.$and = [
      ...(Array.isArray(query.$and) ? query.$and : []),
      {
        $or: [{ color: colorRegex }, { "colorImages.color": colorRegex }],
      },
    ];
  }
  if (filters.size) {
    query.sizes = filters.size;
  }
  if (filters.minRating) {
    query.rating = { $gte: filters.minRating };
  }
  if (filters.inStock) {
    query.stock = { $gt: 0 };
  }
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    const priceCond: Record<string, number> = {};
    if (filters.minPrice !== undefined) priceCond.$gte = filters.minPrice;
    if (filters.maxPrice !== undefined) priceCond.$lte = filters.maxPrice;
    query.price = priceCond;
  }
  if (filters.search) {
    const escaped = filters.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escaped}`, "i");
    query.$or = [
      { name: regex },
      { tags: regex },
      { material: regex },
      { occasion: regex },
      { categorySlug: regex },
    ];
  }

  let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
  switch (filters.sort) {
    case "price_asc":
      sortObj = { price: 1 };
      break;
    case "price_desc":
      sortObj = { price: -1 };
      break;
    case "popularity":
      sortObj = { soldCount: -1, rating: -1 };
      break;
    case "discount":
      sortObj = { mrp: -1, price: 1 };
      break;
    default:
      sortObj = { createdAt: -1 };
  }

  const page = Math.max(1, filters.page || 1);
  const limit = Math.min(200, Math.max(1, filters.limit || 12));
  const skip = (page - 1) * limit;

  const [rawProducts, activeOffers] = await Promise.all([
    Product.find(query).sort(sortObj).lean(),
    getActiveOffers(),
  ]);

  let enriched = rawProducts.map((p) => {
    const offerInfo = computeEffectiveOffer(p, activeOffers);
    const effectivePrice = offerInfo ? offerInfo.effectivePrice : p.price;
    const baseMrp = Math.max(p.mrp, p.price);
    const discountPercent =
      baseMrp > effectivePrice
        ? Math.round(((baseMrp - effectivePrice) / baseMrp) * 100)
        : 0;

    return {
      ...p,
      _id: p._id.toString(),
      category: p.category?.toString(),
      completeTheLookIds: (p.completeTheLookIds || []).map((id) =>
        id.toString()
      ),
      effectivePrice,
      discountPercent,
      activeOffer: offerInfo,
    };
  });

  if (filters.offerOnly) {
    enriched = enriched.filter(
      (p) => p.activeOffer !== null || p.discountPercent > 0
    );
  }
  if (filters.minDiscount) {
    enriched = enriched.filter(
      (p) => p.discountPercent >= (filters.minDiscount || 0)
    );
  }
  if (filters.sort === "discount") {
    enriched.sort((a, b) => b.discountPercent - a.discountPercent);
  }

  const total = enriched.length;
  const paginated = enriched.slice(skip, skip + limit);

  return {
    products: paginated,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getProductBySlug(slug: string) {
  await connectDB();
  const product = await Product.findOne({ slug, isActive: true }).lean();
  if (!product) return null;

  const [activeOffers, categoryDoc, relatedRaw] = await Promise.all([
    getActiveOffers(),
    Category.findById(product.category).lean(),
    Product.find({
      categorySlug: product.categorySlug,
      _id: { $ne: product._id },
      isActive: true,
    })
      .sort({ soldCount: -1 })
      .limit(4)
      .lean(),
  ]);

  let completeLookRaw: IProduct[] = [];
  if (product.completeTheLookIds && product.completeTheLookIds.length > 0) {
    completeLookRaw = await Product.find({
      _id: { $in: product.completeTheLookIds },
      isActive: true,
    })
      .limit(4)
      .lean();
  } else {
    completeLookRaw = await Product.find({
      categorySlug: { $ne: product.categorySlug },
      occasion: product.occasion,
      isActive: true,
    })
      .sort({ soldCount: -1 })
      .limit(4)
      .lean();
  }

  const enrich = (p: IProduct) => {
    const offerInfo = computeEffectiveOffer(p, activeOffers);
    const effectivePrice = offerInfo ? offerInfo.effectivePrice : p.price;
    const baseMrp = Math.max(p.mrp, p.price);
    const discountPercent =
      baseMrp > effectivePrice
        ? Math.round(((baseMrp - effectivePrice) / baseMrp) * 100)
        : 0;
    return {
      ...p,
      _id: p._id.toString(),
      category: p.category?.toString(),
      completeTheLookIds: (p.completeTheLookIds || []).map((id) =>
        id.toString()
      ),
      effectivePrice,
      discountPercent,
      activeOffer: offerInfo,
    };
  };

  return {
    product: {
      ...enrich(product as unknown as IProduct),
      categoryName: categoryDoc?.name || product.categorySlug,
    },
    completeTheLook: completeLookRaw.map(enrich),
    relatedProducts: (relatedRaw as unknown as IProduct[]).map(enrich),
  };
}

/**
 * Most purchased products via MongoDB aggregation on orders (fallback to soldCount),
 * cached with Next.js unstable_cache.
 */
export const getBestSellers = unstable_cache(
  async (limit = 8) => {
    await connectDB();
    const agg = await Order.aggregate([
      { $match: { status: { $ne: "Cancelled" } } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.product",
          totalQty: { $sum: "$items.quantity" },
        },
      },
      { $sort: { totalQty: -1 } },
      { $limit: limit },
    ]);

    const activeOffers = await getActiveOffers();
    let products: IProduct[] = [];

    if (agg.length > 0) {
      const ids = agg.map((a) => a._id);
      products = await Product.find({ _id: { $in: ids }, isActive: true }).lean();
    }

    if (products.length < limit) {
      const existingIds = products.map((p) => p._id);
      const extra = await Product.find({
        _id: { $nin: existingIds },
        isActive: true,
      })
        .sort({ soldCount: -1, rating: -1 })
        .limit(limit - products.length)
        .lean();
      products = [...products, ...extra];
    }

    return products.map((p) => {
      const offerInfo = computeEffectiveOffer(p, activeOffers);
      const effectivePrice = offerInfo ? offerInfo.effectivePrice : p.price;
      const baseMrp = Math.max(p.mrp, p.price);
      const discountPercent =
        baseMrp > effectivePrice
          ? Math.round(((baseMrp - effectivePrice) / baseMrp) * 100)
          : 0;
      return {
        ...p,
        _id: p._id.toString(),
        category: p.category?.toString(),
        completeTheLookIds: (p.completeTheLookIds || []).map((id) =>
          id.toString()
        ),
        effectivePrice,
        discountPercent,
        activeOffer: offerInfo,
      };
    });
  },
  ["best-sellers"],
  { revalidate: 300, tags: ["products", "orders"] }
);
