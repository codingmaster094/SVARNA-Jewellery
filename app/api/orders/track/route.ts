import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import { badRequest, handleApiError, notFound, ok } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const orderNumber = request.nextUrl.searchParams
      .get("orderNumber")
      ?.trim()
      .toUpperCase();

    if (!orderNumber) {
      return badRequest("Order number is required (e.g., SV-261218-1234)");
    }

    await connectDB();
    const order = await Order.findOne({ orderNumber }).lean();
    if (!order) {
      return notFound("No order found with that Order ID.");
    }

    return ok({
      tracking: {
        orderNumber: order.orderNumber,
        status: order.status,
        statusHistory: order.statusHistory,
        createdAt: order.createdAt,
        shippingMethod: order.shippingMethod,
        city: order.shippingAddress.city,
        state: order.shippingAddress.state,
        itemsCount: order.items.reduce((s, i) => s + i.quantity, 0),
        totalAmount: order.totalAmount,
        paymentMethod: order.payment?.method?.toUpperCase(),
        items: order.items.map((i) => ({
          name: i.name,
          slug: i.slug,
          image: i.image,
          price: i.unitPrice,
          quantity: i.quantity,
          selectedSize: i.selectedSize,
          selectedColor: i.selectedColor,
          customizationFee: i.customizationFee || 0,
          customization: i.customization,
        })),
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
