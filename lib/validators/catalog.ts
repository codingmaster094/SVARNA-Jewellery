import { z } from "zod";

export const reviewSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(100).optional().default(""),
  comment: z.string().trim().min(5, "Review must be at least 5 characters").max(1000),
});

export const wishlistToggleSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
});
