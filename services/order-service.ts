import { connectDB } from "@/lib/db";
import Cart from "@/models/Cart";
import Coupon from "@/models/Coupon";
import Order from "@/models/Order";
import Product from "@/models/Product";
import { calculateServerOrderTotals } from "@/services/pricing-service";
import { createPaymentGatewayOrder } from "@/lib/payment";
import { IUser } from "@/models/User";

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const randPart = Math.floor(1000 + Math.random() * 9000);
  return `SV-${datePart}-${randPart}`;
}

export async function createOrderFromUserCart(params: {
  user: IUser;
  shippingAddress: {
    fullName: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  shippingMethod: "standard" | "express";
  paymentMethod: "cod" | "razorpay";
  couponCode?: string;
}) {
  await connectDB();

  const cart = await Cart.findOne({ user: params.user._id });
  const activeCartItems = (cart?.items || []).filter((i) => !i.savedForLater);

  if (activeCartItems.length === 0) {
    throw new Error("Your shopping bag is empty.");
  }

  const { breakdown, resolvedItems } = await calculateServerOrderTotals({
    items: activeCartItems.map((i) => ({
      productId: i.product.toString(),
      quantity: i.quantity,
      selectedSize: i.selectedSize,
      selectedColor: i.selectedColor,
      customization: i.customization,
    })),
    couponCode: params.couponCode,
    userId: params.user._id.toString(),
    shippingMethod: params.shippingMethod,
  });

  const orderNumber = generateOrderNumber();
  const gatewayResult = await createPaymentGatewayOrder({
    method: params.paymentMethod,
    amountInr: breakdown.totalAmount,
    receipt: orderNumber,
  });

  if (params.paymentMethod === "razorpay" && !gatewayResult.configured) {
    throw new Error(
      "Razorpay is not configured yet. Please select Cash on Delivery or configure Razorpay keys."
    );
  }

  const initialStatus = params.paymentMethod === "cod" ? "Confirmed" : "Placed";

  const order = await Order.create({
    orderNumber,
    user: params.user._id,
    items: resolvedItems.map((r, idx) => ({
      product: r.product._id,
      name: r.product.name,
      slug: r.product.slug,
      image: r.product.images?.[0] || "",
      quantity: r.quantity,
      unitPrice: r.unitPrice,
      customizationFee: r.customizationFee,
      selectedSize: activeCartItems[idx]?.selectedSize || "",
      selectedColor: activeCartItems[idx]?.selectedColor || "",
      customization: r.customization,
    })),
    shippingAddress: params.shippingAddress,
    shippingMethod: params.shippingMethod,
    subtotal: breakdown.subtotal,
    offerDiscount: breakdown.offerDiscount,
    couponCode: breakdown.couponCode || "",
    couponDiscount: breakdown.couponDiscount,
    shippingCharge: breakdown.shippingCharge,
    taxAmount: breakdown.taxAmount,
    totalAmount: breakdown.totalAmount,
    payment: {
      method: params.paymentMethod,
      status: "pending",
      gatewayOrderId: gatewayResult.gatewayOrderId || "",
    },
    status: initialStatus,
    statusHistory: [
      { status: "Placed", timestamp: new Date(), note: "Order received" },
      ...(initialStatus === "Confirmed"
        ? [
            {
              status: "Confirmed" as const,
              timestamp: new Date(),
              note: "COD order confirmed",
            },
          ]
        : []),
    ],
  });

  // Decrement stock & increment soldCount
  for (const r of resolvedItems) {
    await Product.findByIdAndUpdate(r.product._id, {
      $inc: { stock: -r.quantity, soldCount: r.quantity },
    });
  }

  // Record coupon usage
  if (breakdown.couponCode) {
    const coupon = await Coupon.findOne({ code: breakdown.couponCode });
    if (coupon) {
      coupon.usedCount += 1;
      const existingUserEntry = coupon.usedBy.find(
        (u) => u.user?.toString() === params.user._id.toString()
      );
      if (existingUserEntry) {
        existingUserEntry.count += 1;
      } else {
        coupon.usedBy.push({ user: params.user._id, count: 1 });
      }
      await coupon.save();
    }
  }

  // Clear active items from DB cart (keep savedForLater items)
  if (cart) {
    cart.items = cart.items.filter((i) => i.savedForLater);
    cart.couponCode = "";
    await cart.save();
  }

  return { order, gatewayResult };
}
