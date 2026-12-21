import { connectDB } from "@/lib/db";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import { handleApiError, ok } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";
import { mergeCartSchema } from "@/lib/validators/cart";
import { isSameCustomization } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const parsed = mergeCartSchema.parse(body);

    await connectDB();
    let cart = await Cart.findOne({ user: user._id });
    if (!cart) {
      cart = await Cart.create({ user: user._id, items: [] });
    }

    for (const guestItem of parsed.items) {
      const product = await Product.findById(guestItem.productId);
      if (!product || !product.isActive || product.stock <= 0) continue;

      const existing = cart.items.find(
        (i) =>
          Boolean(i.savedForLater) === Boolean(guestItem.savedForLater) &&
          i.product.toString() === guestItem.productId &&
          (i.selectedSize || "") === (guestItem.selectedSize || "") &&
          (i.selectedColor || "") === (guestItem.selectedColor || "") &&
          isSameCustomization(i.customization, guestItem.customization)
      );

      if (existing) {
        existing.quantity = Math.min(
          product.stock,
          existing.quantity + guestItem.quantity
        );
      } else {
        cart.items.push({
          product: product._id,
          quantity: Math.min(product.stock, guestItem.quantity),
          selectedSize: guestItem.selectedSize,
          selectedColor: guestItem.selectedColor,
          customization: guestItem.customization,
          savedForLater: guestItem.savedForLater,
        });
      }
    }

    await cart.save();
    return ok({ merged: true });
  } catch (err) {
    return handleApiError(err);
  }
}
