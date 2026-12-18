import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import {
  badRequest,
  forbidden,
  handleApiError,
  notFound,
  ok,
} from "@/lib/api-response";
import { requireUser } from "@/lib/auth";
import { verifyRazorpaySignature } from "@/lib/payment";
import { verifyPaymentSchema } from "@/lib/validators/order";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const parsed = verifyPaymentSchema.parse(body);

    await connectDB();
    const order = await Order.findById(parsed.orderId);
    if (!order) return notFound("Order not found");
    if (order.user.toString() !== user._id.toString()) {
      return forbidden("Unauthorized order access");
    }

    const valid = verifyRazorpaySignature({
      razorpayOrderId: parsed.razorpayOrderId,
      razorpayPaymentId: parsed.razorpayPaymentId,
      razorpaySignature: parsed.razorpaySignature,
    });

    if (!valid) {
      order.payment.status = "failed";
      await order.save();
      return badRequest("Payment signature verification failed");
    }

    order.payment.status = "paid";
    order.payment.gatewayPaymentId = parsed.razorpayPaymentId;
    order.status = "Confirmed";
    order.statusHistory.push({
      status: "Confirmed",
      timestamp: new Date(),
      note: "Online payment verified",
    });
    await order.save();

    return ok({ orderId: order._id.toString(), status: order.status });
  } catch (err) {
    return handleApiError(err);
  }
}
