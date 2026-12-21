import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import Cart from "@/models/Cart";
import Product, { IProduct } from "@/models/Product";
import { badRequest, handleApiError, ok } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";
import {
  addCartItemSchema,
  updateCartItemSchema,
} from "@/lib/validators/cart";
import { hydrateCartItems } from "@/services/pricing-service";
import { isSameCustomization } from "@/lib/utils";

async function getHydratedUserCart(userId: string) {
  await connectDB();
  let cart = await Cart.findOne({ user: userId }).populate("items.product");
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  const items = await hydrateCartItems(
    cart.items as unknown as Array<{
      _id?: { toString(): string };
      product: IProduct | null;
      quantity: number;
      selectedSize?: string;
      selectedColor?: string;
      customization?: Record<string, unknown>;
      savedForLater?: boolean;
    }>
  );
  return { items, couponCode: cart.couponCode || "" };
}

export async function GET() {
  try {
    const user = await requireUser();
    const data = await getHydratedUserCart(user._id.toString());
    return ok(data);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const parsed = addCartItemSchema.parse(body);

    await connectDB();
    const product = await Product.findById(parsed.productId);
    if (!product || !product.isActive) {
      return badRequest("Product not found.");
    }
    if (product.stock < parsed.quantity) {
      return badRequest("Requested quantity exceeds available stock.");
    }

    let cart = await Cart.findOne({ user: user._id });
    if (!cart) {
      cart = await Cart.create({ user: user._id, items: [] });
    }

    const existing = cart.items.find(
      (i) =>
        !i.savedForLater &&
        i.product.toString() === parsed.productId &&
        (i.selectedSize || "") === (parsed.selectedSize || "") &&
        (i.selectedColor || "") === (parsed.selectedColor || "") &&
        isSameCustomization(i.customization, parsed.customization)
    );

    if (existing) {
      existing.quantity = Math.min(
        product.stock,
        existing.quantity + parsed.quantity
      );
    } else {
      cart.items.push({
        product: product._id,
        quantity: parsed.quantity,
        selectedSize: parsed.selectedSize,
        selectedColor: parsed.selectedColor,
        customization: parsed.customization,
        savedForLater: false,
      });
    }

    await cart.save();
    const data = await getHydratedUserCart(user._id.toString());
    return ok(data, "Added to bag");
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const parsed = updateCartItemSchema.parse(body);

    await connectDB();
    const cart = await Cart.findOne({ user: user._id });
    if (!cart) return badRequest("Cart not found");

    const item = cart.items.find((i) => i._id?.toString() === parsed.itemId);
    if (!item) return badRequest("Item not found in cart");

    if (parsed.quantity !== undefined) item.quantity = parsed.quantity;
    if (parsed.savedForLater !== undefined)
      item.savedForLater = parsed.savedForLater;

    await cart.save();
    const data = await getHydratedUserCart(user._id.toString());
    return ok(data);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await requireUser();
    const itemId = request.nextUrl.searchParams.get("itemId");
    if (!itemId) return badRequest("itemId is required");

    await connectDB();
    const cart = await Cart.findOne({ user: user._id });
    if (!cart) return ok({ items: [] });

    cart.items = cart.items.filter((i) => i._id?.toString() !== itemId);
    await cart.save();

    const data = await getHydratedUserCart(user._id.toString());
    return ok(data, "Removed from bag");
  } catch (err) {
    return handleApiError(err);
  }
}
