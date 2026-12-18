import { connectDB } from "@/lib/db";
import Coupon from "@/models/Coupon";
import Product, { IProduct } from "@/models/Product";
import { computeEffectiveOffer, getActiveOffers } from "@/services/offer-service";
import { CartCustomization, CartItemDTO } from "@/types/store";

export interface PricingBreakdown {
  subtotal: number;
  offerDiscount: number;
  couponDiscount: number;
  couponCode?: string;
  shippingCharge: number;
  taxAmount: number;
  totalAmount: number;
  freeShippingThreshold: number;
}

export function calculateCustomizationFee(
  product: Pick<IProduct, "customization">,
  customization?: CartCustomization
): number {
  if (!customization) return 0;
  let fee = 0;
  if (
    customization.engravingText?.trim() &&
    product.customization?.allowEngraving
  ) {
    fee += product.customization.engravingFee || 199;
  }
  if (customization.giftWrap && product.customization?.allowGiftWrap) {
    fee += product.customization.giftWrapFee || 99;
  }
  return fee;
}

export async function validateCouponForUser(
  code: string,
  subtotal: number,
  userId?: string
): Promise<{ valid: true; discount: number; code: string } | { valid: false; error: string }> {
  await connectDB();
  const normalized = code.trim().toUpperCase();
  const coupon = await Coupon.findOne({ code: normalized, isActive: true });

  if (!coupon) {
    return { valid: false, error: "Invalid coupon code." };
  }
  if (coupon.expiresAt < new Date()) {
    return { valid: false, error: "This coupon has expired." };
  }
  if (coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, error: "Coupon usage limit reached." };
  }
  if (subtotal < coupon.minOrderValue) {
    return {
      valid: false,
      error: `Minimum order of ₹${coupon.minOrderValue} required for ${normalized}.`,
    };
  }

  if (userId) {
    const userUsage = coupon.usedBy.find(
      (u) => u.user?.toString() === userId
    );
    if (userUsage && userUsage.count >= coupon.perUserLimit) {
      return {
        valid: false,
        error: "You have already used this coupon the maximum number of times.",
      };
    }
  }

  let discount =
    coupon.discountType === "percent"
      ? Math.round((subtotal * coupon.discountValue) / 100)
      : coupon.discountValue;

  if (coupon.maxDiscount && coupon.maxDiscount > 0) {
    discount = Math.min(discount, coupon.maxDiscount);
  }
  discount = Math.min(discount, subtotal);

  return { valid: true, discount, code: normalized };
}

export async function calculateServerOrderTotals(params: {
  items: Array<{
    productId: string;
    quantity: number;
    selectedSize?: string;
    selectedColor?: string;
    customization?: CartCustomization;
  }>;
  couponCode?: string;
  userId?: string;
  shippingMethod?: "standard" | "express";
}): Promise<{
  breakdown: PricingBreakdown;
  resolvedItems: Array<{
    product: IProduct;
    quantity: number;
    unitPrice: number;
    customizationFee: number;
    offerDiscountPerUnit: number;
    customization?: CartCustomization;
  }>;
}> {
  await connectDB();
  const activeOffers = await getActiveOffers();
  const productIds = params.items.map((i) => i.productId);
  const dbProducts = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  });

  const productMap = new Map<string, IProduct>(
    dbProducts.map((p) => [p._id.toString(), p])
  );

  let subtotal = 0;
  let offerDiscount = 0;

  const resolvedItems = params.items.map((item) => {
    const product = productMap.get(item.productId);
    if (!product) {
      throw new Error("One or more products in your bag are no longer available.");
    }
    if (product.stock < item.quantity) {
      throw new Error(`Insufficient stock for ${product.name}.`);
    }

    const offerInfo = computeEffectiveOffer(product, activeOffers);
    const matchingVariant = (product.variants || []).find(
      (v) =>
        (!v.size || v.size === item.selectedSize) &&
        (!v.color || v.color === item.selectedColor)
    );
    const variantDelta = matchingVariant?.priceDelta || 0;
    const unitPrice = Math.max(
      1,
      (offerInfo ? offerInfo.effectivePrice : product.price) + variantDelta
    );
    const offerDiscountPerUnit = offerInfo ? offerInfo.discountAmount : 0;
    const customizationFee = calculateCustomizationFee(product, item.customization);

    subtotal += (unitPrice + customizationFee) * item.quantity;
    offerDiscount += offerDiscountPerUnit * item.quantity;

    return {
      product,
      quantity: item.quantity,
      unitPrice,
      customizationFee,
      offerDiscountPerUnit,
      customization: item.customization,
    };
  });

  let couponDiscount = 0;
  let appliedCode: string | undefined;

  if (params.couponCode?.trim()) {
    const couponRes = await validateCouponForUser(
      params.couponCode,
      subtotal,
      params.userId
    );
    if (!couponRes.valid) {
      throw new Error(couponRes.error);
    }
    couponDiscount = couponRes.discount;
    appliedCode = couponRes.code;
  }

  const discountedSubtotal = Math.max(0, subtotal - couponDiscount);
  const freeShippingThreshold = Number(
    process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD || 999
  );
  const standardFee = Number(
    process.env.NEXT_PUBLIC_STANDARD_SHIPPING_FEE || 79
  );
  const expressFee = Number(process.env.NEXT_PUBLIC_EXPRESS_SHIPPING_FEE || 149);

  const shippingCharge =
    params.shippingMethod === "express"
      ? expressFee
      : discountedSubtotal >= freeShippingThreshold
        ? 0
        : standardFee;

  const taxAmount = Math.round(discountedSubtotal * 0.03); // 3% GST on jewellery
  const totalAmount = discountedSubtotal + shippingCharge + taxAmount;

  return {
    breakdown: {
      subtotal,
      offerDiscount,
      couponDiscount,
      couponCode: appliedCode,
      shippingCharge,
      taxAmount,
      totalAmount,
      freeShippingThreshold,
    },
    resolvedItems,
  };
}

export async function hydrateCartItems(
  rawItems: Array<{
    _id?: { toString(): string };
    product: IProduct | null;
    quantity: number;
    selectedSize?: string;
    selectedColor?: string;
    customization?: CartCustomization;
    savedForLater?: boolean;
  }>
): Promise<CartItemDTO[]> {
  const activeOffers = await getActiveOffers();
  return rawItems
    .filter((i) => i.product)
    .map((i) => {
      const p = i.product as IProduct;
      const offerInfo = computeEffectiveOffer(p, activeOffers);
      const effectivePrice = offerInfo ? offerInfo.effectivePrice : p.price;
      const customizationFee = calculateCustomizationFee(p, i.customization);
      return {
        _id: i._id?.toString(),
        productId: p._id.toString(),
        name: p.name,
        slug: p.slug,
        image: p.images?.[0] || "/images/placeholder.jpg",
        price: effectivePrice,
        mrp: p.mrp,
        stock: p.stock,
        quantity: i.quantity,
        selectedSize: i.selectedSize,
        selectedColor: i.selectedColor,
        customization: i.customization,
        customizationFee,
        savedForLater: Boolean(i.savedForLater),
      };
    });
}
