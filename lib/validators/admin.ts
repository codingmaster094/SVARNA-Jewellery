import { z } from "zod";

export const adminProductSchema = z.object({
  name: z.string().trim().min(2).max(150),
  slug: z.string().trim().min(2).max(160).optional(),
  description: z.string().trim().min(5),
  shortDescription: z.string().trim().max(300).optional().default(""),
  images: z.array(z.string().min(1)).min(1, "At least one image is required"),
  colorImages: z
    .array(
      z.object({
        color: z.string().trim().min(1),
        images: z.array(z.string().min(1)).default([]),
      })
    )
    .optional()
    .default([]),
  videoUrl: z.string().trim().optional().default(""),
  price: z.number().min(1),
  mrp: z.number().min(1),
  stock: z.number().int().min(0).default(10),
  categorySlug: z.string().trim().min(1),
  collections: z.array(z.string()).optional().default([]),
  tags: z.array(z.string()).optional().default([]),
  material: z.string().trim().default("Gold-plated"),
  occasion: z.string().trim().default("Festive"),
  color: z.string().trim().default("Gold"),
  sizes: z.array(z.string()).optional().default(["Free Size"]),
  variants: z
    .array(
      z.object({
        size: z.string().trim().optional().default(""),
        color: z.string().trim().optional().default(""),
        sku: z.string().trim().optional().default(""),
        stock: z.number().int().min(0).default(5),
        priceDelta: z.number().default(0),
      })
    )
    .optional()
    .default([]),
  isFeatured: z.boolean().optional().default(false),
  isNewArrival: z.boolean().optional().default(true),
  isBestSeller: z.boolean().optional().default(false),
  isLimitedTime: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

export const adminCategorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().optional(),
  description: z.string().trim().optional().default(""),
  image: z.string().trim().optional().default(""),
  displayOrder: z.number().int().optional().default(0),
});

export const adminCollectionSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().optional(),
  tagline: z.string().trim().optional().default(""),
  description: z.string().trim().optional().default(""),
  bannerImage: z.string().trim().optional().default(""),
  displayOrder: z.number().int().optional().default(0),
});

export const adminCouponSchema = z.object({
  code: z.string().trim().min(2).max(30).toUpperCase(),
  description: z.string().trim().optional().default(""),
  discountType: z.enum(["percent", "flat"]),
  discountValue: z.number().min(1),
  minOrderValue: z.number().min(0).default(0),
  maxDiscount: z.number().min(0).default(0),
  expiresAt: z.string().min(1),
  usageLimit: z.number().int().min(1).default(500),
  perUserLimit: z.number().int().min(1).default(1),
});

export const adminOfferSchema = z.object({
  title: z.string().trim().min(2).max(120),
  badgeText: z.string().trim().default("SPECIAL OFFER"),
  scope: z.enum(["product", "category", "all"]),
  targetProduct: z.string().optional(),
  targetCategorySlug: z.string().optional(),
  discountType: z.enum(["percent", "flat"]),
  discountValue: z.number().min(1),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  isDealOfTheDay: z.boolean().optional().default(false),
});

export const adminOrderStatusSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum([
    "Placed",
    "Confirmed",
    "Packed",
    "Shipped",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
    "Return Requested",
    "Returned",
    "Exchange Requested",
    "Exchanged",
  ]),
  note: z.string().trim().max(200).optional().default(""),
});

export const adminBannerSchema = z.object({
  title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().optional().default(""),
  ctaText: z.string().trim().default("Shop Now"),
  ctaLink: z.string().trim().default("/shop"),
  image: z.string().trim().min(1),
  videoUrl: z.string().trim().optional().default(""),
  badgeText: z.string().trim().optional().default(""),
  slideIntervalSeconds: z.coerce.number().int().min(2).max(60).optional().default(6),
  displayOrder: z.number().int().optional().default(0),
});

export const adminReelSchema = z.object({
  title: z.string().trim().min(2).max(120),
  videoUrl: z.string().trim().min(1),
  thumbnailUrl: z.string().trim().min(1),
  product: z.string().optional(),
  caption: z.string().trim().optional().default(""),
  displayOrder: z.number().int().optional().default(0),
});
