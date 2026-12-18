import mongoose from "mongoose";
import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import { forbidden, handleApiError, notFound, ok } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    await connectDB();

    const query = mongoose.isValidObjectId(id)
      ? { _id: id }
      : { orderNumber: id.toUpperCase() };

    const order = await Order.findOne(query).lean();
    if (!order) return notFound("Order not found");

    if (
      order.user.toString() !== user._id.toString() &&
      user.role !== "admin"
    ) {
      return forbidden("You do not have access to this order.");
    }

    return ok({
      order: {
        ...order,
        _id: order._id.toString(),
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
