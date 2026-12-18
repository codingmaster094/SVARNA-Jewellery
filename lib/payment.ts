import crypto from "crypto";

export interface GatewayOrderResult {
  gateway: "cod" | "razorpay";
  gatewayOrderId?: string;
  keyId?: string;
  amountPaise?: number;
  currency?: string;
  configured: boolean;
}

/**
 * Pluggable payment gateway helper.
 * Supports Cash on Delivery (COD) and Razorpay via standard REST API.
 */
export async function createPaymentGatewayOrder(params: {
  method: "cod" | "razorpay";
  amountInr: number;
  receipt: string;
}): Promise<GatewayOrderResult> {
  if (params.method === "cod") {
    return { gateway: "cod", configured: true };
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return { gateway: "razorpay", configured: false };
  }

  const amountPaise = Math.round(params.amountInr * 100);
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: params.receipt,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Razorpay order creation failed: ${errText}`);
  }

  const data = (await res.json()) as { id: string };
  return {
    gateway: "razorpay",
    gatewayOrderId: data.id,
    keyId,
    amountPaise,
    currency: "INR",
    configured: true,
  };
}

export function verifyRazorpaySignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): boolean {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) return false;

  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${params.razorpayOrderId}|${params.razorpayPaymentId}`)
    .digest("hex");

  return expected === params.razorpaySignature;
}
