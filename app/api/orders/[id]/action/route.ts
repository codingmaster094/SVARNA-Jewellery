import { NextRequest } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product";
import {
  badRequest,
  forbidden,
  handleApiError,
  notFound,
  ok,
} from "@/lib/api-response";
import { requireUser } from "@/lib/auth";

const actionSchema = z.object({
  action: z.enum(["cancel", "return", "exchange"]),
  reason: z.string().trim().min(3, "Please provide a reason").max(300),
  exchangeNote: z.string().trim().max(200).optional().default(""),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const body = await request.json();
    const parsed = actionSchema.parse(body);

    await connectDB();
    const order = await Order.findById(id);
    if (!order) return notFound("Order not found");

    if (order.user.toString() !== user._id.toString()) {
      return forbidden("You do not have permission to modify this order.");
    }

    if (parsed.action === "cancel") {
      if (!["Placed", "Confirmed", "Packed"].includes(order.status)) {
        return badRequest(
          "Order can only be cancelled before it is shipped."
        );
      }

      order.status = "Cancelled";
      if (order.payment.status === "paid") {
        order.payment.status = "refunded";
      }
      order.statusHistory.push({
        status: "Cancelled",
        timestamp: new Date(),
        note: `Cancelled by customer: ${parsed.reason}`,
      });

      // Restore product stock
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity, soldCount: -item.quantity },
        });
      }

      await order.save();
      return ok({ order }, "Order cancelled successfully.");
    }

    if (order.status !== "Delivered") {
      return badRequest(
        "Return or exchange can only be requested after delivery."
      );
    }

    if (parsed.action === "return") {
      order.status = "Return Requested";
      order.returnOrExchange = {
        type: "return",
        reason: parsed.reason,
        requestedAt: new Date(),
      };
      order.statusHistory.push({
        status: "Return Requested",
        timestamp: new Date(),
        note: `Return requested: ${parsed.reason}`,
      });
      await order.save();
      return ok({ order }, "Return request submitted. Pickup will be scheduled.");
    }

    // exchange
    order.status = "Exchange Requested";
    order.returnOrExchange = {
      type: "exchange",
      reason: parsed.reason,
      exchangeNote: parsed.exchangeNote,
      requestedAt: new Date(),
    };
    order.statusHistory.push({
      status: "Exchange Requested",
      timestamp: new Date(),
      note: `Exchange requested: ${parsed.reason}${
        parsed.exchangeNote ? ` (${parsed.exchangeNote})` : ""
      }`,
    });
    await order.save();
    return ok(
      { order },
      "Exchange request submitted. Our team will contact you shortly."
    );
  } catch (err) {
    return handleApiError(err);
  }
}
