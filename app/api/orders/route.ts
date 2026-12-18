import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import { badRequest, created, handleApiError, ok } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";
import { createOrderSchema } from "@/lib/validators/order";
import { createOrderFromUserCart } from "@/services/order-service";

export async function GET() {
  try {
    const user = await requireUser();
    await connectDB();
    const orders = await Order.find({ user: user._id })
      .sort({ createdAt: -1 })
      .lean();
    return ok({
      orders: orders.map((o) => ({
        ...o,
        _id: o._id.toString(),
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const parsed = createOrderSchema.parse(body);

    const { order, gatewayResult } = await createOrderFromUserCart({
      user,
      shippingAddress: parsed.shippingAddress,
      shippingMethod: parsed.shippingMethod,
      paymentMethod: parsed.paymentMethod,
      couponCode: parsed.couponCode,
    });

    return created(
      {
        order: {
          ...order.toObject(),
          _id: order._id.toString(),
        },
        gateway: gatewayResult,
      },
      "Order placed successfully"
    );
  } catch (err) {
    if (
      err instanceof Error &&
      (err.message.includes("empty") ||
        err.message.includes("stock") ||
        err.message.includes("coupon") ||
        err.message.includes("Razorpay"))
    ) {
      return badRequest(err.message);
    }
    return handleApiError(err);
  }
}
