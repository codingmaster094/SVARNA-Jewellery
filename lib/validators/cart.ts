import { z } from "zod";

export const cartCustomizationSchema = z
  .object({
    engravingText: z.string().trim().max(30).optional(),
    giftWrap: z.boolean().optional(),
    ringSize: z.string().trim().max(12).optional(),
    customImageUrl: z.string().trim().max(500).optional(),
    note: z.string().trim().max(200).optional(),
  })
  .optional();

export const addCartItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(20).default(1),
  selectedSize: z.string().trim().max(20).optional().default(""),
  selectedColor: z.string().trim().max(30).optional().default(""),
  customization: cartCustomizationSchema,
});

export const updateCartItemSchema = z.object({
  itemId: z.string().min(1),
  quantity: z.number().int().min(1).max(20).optional(),
  savedForLater: z.boolean().optional(),
});

export const mergeCartSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().min(1),
      quantity: z.number().int().min(1).max(20).default(1),
      selectedSize: z.string().optional().default(""),
      selectedColor: z.string().optional().default(""),
      customization: cartCustomizationSchema,
      savedForLater: z.boolean().optional().default(false),
    })
  ),
});

export const validateCouponSchema = z.object({
  code: z.string().trim().min(2, "Enter a coupon code").max(30),
  subtotal: z.number().min(0).optional(),
  shippingMethod: z.enum(["standard", "express"]).optional().default("standard"),
});
