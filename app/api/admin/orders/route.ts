import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import { handleApiError, notFound, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { adminOrderStatusSchema } from "@/lib/validators/admin";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return ok({
      orders: orders.map((o) => ({ ...o, _id: o._id.toString() })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = adminOrderStatusSchema.parse(body);

    await connectDB();
    const order = await Order.findById(parsed.orderId);
    if (!order) return notFound("Order not found");

    order.status = parsed.status;
    order.statusHistory.push({
      status: parsed.status,
      timestamp: new Date(),
      note: parsed.note || `Updated to ${parsed.status}`,
    });

    if (parsed.status === "Delivered" && order.payment.method === "cod") {
      order.payment.status = "paid";
    }

    await order.save();

    return ok({ order: { ...order.toObject(), _id: order._id.toString() } }, "Order updated");
  } catch (err) {
    return handleApiError(err);
  }
}
