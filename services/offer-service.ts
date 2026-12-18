import Offer, { IOffer } from "@/models/Offer";
import { connectDB } from "@/lib/db";

export interface EffectiveOfferInfo {
  offerTitle: string;
  badgeText: string;
  discountAmount: number;
  effectivePrice: number;
  discountPercent: number;
}

export async function getActiveOffers(): Promise<IOffer[]> {
  await connectDB();
  const now = new Date();
  return Offer.find({
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
  }).lean();
}

export function computeEffectiveOffer(
  product: {
    _id: { toString(): string } | string;
    categorySlug: string;
    price: number;
    mrp: number;
  },
  activeOffers: IOffer[]
): EffectiveOfferInfo | null {
  const productId =
    typeof product._id === "string" ? product._id : product._id.toString();

  let bestDiscount = 0;
  let bestOffer: IOffer | null = null;

  for (const offer of activeOffers) {
    const matchesProduct =
      offer.scope === "product" &&
      offer.targetProduct?.toString() === productId;
    const matchesCategory =
      offer.scope === "category" &&
      offer.targetCategorySlug === product.categorySlug;
    const matchesAll = offer.scope === "all";

    if (!matchesProduct && !matchesCategory && !matchesAll) continue;

    const discount =
      offer.discountType === "percent"
        ? Math.round((product.price * offer.discountValue) / 100)
        : offer.discountValue;

    if (discount > bestDiscount) {
      bestDiscount = discount;
      bestOffer = offer;
    }
  }

  if (!bestOffer || bestDiscount <= 0) return null;

  const effectivePrice = Math.max(1, product.price - bestDiscount);
  const mrpBase = Math.max(product.mrp, product.price);
  const discountPercent = Math.round(((mrpBase - effectivePrice) / mrpBase) * 100);

  return {
    offerTitle: bestOffer.title,
    badgeText: bestOffer.badgeText || `${discountPercent}% OFF`,
    discountAmount: bestDiscount,
    effectivePrice,
    discountPercent,
  };
}
