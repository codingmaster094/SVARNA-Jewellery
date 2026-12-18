import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, Package, ArrowRight } from "lucide-react";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import Order from "@/models/Order";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?redirect=/order-confirmation/${id}`);
  }

  await connectDB();
  const order = await Order.findById(id).lean();

  if (
    !order ||
    (order.user.toString() !== user._id.toString() && user.role !== "admin")
  ) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center space-y-4">
        <h1 className="font-heading text-3xl font-bold text-primary">
          Order Not Found
        </h1>
        <Link
          href="/shop"
          className="inline-block px-6 py-2.5 rounded-full bg-primary text-cream text-sm"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-8">
      {/* Stepper */}
      <div className="flex items-center justify-center gap-3 text-xs font-semibold">
        <span className="text-muted">1. Bag</span>
        <span className="h-px w-8 bg-accent/40" />
        <span className="text-muted">2. Checkout</span>
        <span className="h-px w-8 bg-accent/40" />
        <span className="px-3 py-1 rounded-full bg-primary text-cream">
          3. Confirmed
        </span>
      </div>

      <div className="bg-white rounded-3xl p-8 border border-accent/35 luxury-shadow text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto border border-emerald-200">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <div>
          <p className="font-script text-3xl text-accent">Thank You</p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-primary">
            Your Svarna Order is Confirmed!
          </h1>
          <p className="text-sm text-muted mt-2">
            Order Number:{" "}
            <strong className="text-primary">{order.orderNumber}</strong>
          </p>
        </div>

        <div className="bg-cream rounded-2xl p-5 border border-accent/25 text-left space-y-2.5 text-sm">
          <div className="flex justify-between">
            <span className="text-muted">Status</span>
            <span className="font-semibold text-primary">{order.status}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Payment Method</span>
            <span className="uppercase font-medium">
              {order.payment.method} ({order.payment.status})
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Total Amount</span>
            <span className="font-bold text-primary">
              {formatPrice(order.totalAmount)}
            </span>
          </div>
          <div className="pt-2.5 border-t border-accent/20 text-xs text-muted">
            Delivering to: {order.shippingAddress.fullName},{" "}
            {order.shippingAddress.line1}, {order.shippingAddress.city} -{" "}
            {order.shippingAddress.pincode}
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href={`/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}`}
            className="px-6 py-3 rounded-full bg-primary text-cream text-sm font-semibold inline-flex items-center gap-2 hover:bg-primary-dark transition shadow-md"
          >
            <Package className="w-4 h-4" /> Track Order
          </Link>
          <Link
            href="/shop"
            className="px-6 py-3 rounded-full border border-primary text-primary text-sm font-semibold inline-flex items-center gap-2 hover:bg-blush transition"
          >
            Continue Shopping <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
