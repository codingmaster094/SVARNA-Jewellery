"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ShieldCheck,
  Truck,
  CreditCard,
  Banknote,
  MapPin,
  Tag,
  ShoppingBag,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice } from "@/lib/utils";

interface AddressItem {
  _id?: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, authLoading, cartItems, cartSubtotal, refreshCart, notify } =
    useStore();

  const activeItems = cartItems.filter((i) => !i.savedForLater);
  const [savedAddresses, setSavedAddresses] = useState<AddressItem[]>([]);
  const [selectedAddrIdx, setSelectedAddrIdx] = useState<number | "new">("new");
  const [saveNewAddress, setSaveNewAddress] = useState(true);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");

  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">(
    "standard"
  );
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "razorpay">("cod");
  const [couponInput, setCouponInput] = useState(() => {
    if (typeof window === "undefined") return "";
    return searchParams.get("coupon") || sessionStorage.getItem("svarna_coupon") || "";
  });
  const [couponCode, setCouponCode] = useState(() => {
    if (typeof window === "undefined") return "";
    return searchParams.get("coupon") || sessionStorage.getItem("svarna_coupon") || "";
  });
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetch("/api/auth/addresses")
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        setFullName((prev) => prev || user.name || "");
        setPhone((prev) => prev || user.phone || "");
        const list: AddressItem[] = json.data?.addresses || [];
        setSavedAddresses(list);
        if (list.length > 0) {
          const defIdx = list.findIndex((a) => a.isDefault);
          setSelectedAddrIdx(defIdx >= 0 ? defIdx : 0);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    let active = true;
    if (!couponCode.trim() || cartSubtotal <= 0) {
      Promise.resolve().then(() => {
        if (active) setCouponDiscount(0);
      });
      return () => {
        active = false;
      };
    }
    fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponCode, subtotal: cartSubtotal }),
    })
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        setCouponDiscount(json.success ? json.data.discount || 0 : 0);
      })
      .catch(() => {
        if (active) setCouponDiscount(0);
      });
    return () => {
      active = false;
    };
  }, [couponCode, cartSubtotal]);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setApplyingCoupon(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponInput.trim(),
          subtotal: cartSubtotal,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || "Invalid coupon code", "error");
        return;
      }
      setCouponCode(json.data.code);
      setCouponDiscount(json.data.discount || 0);
      if (typeof window !== "undefined") {
        sessionStorage.setItem("svarna_coupon", json.data.code);
      }
      notify(`Coupon ${json.data.code} applied!`);
    } finally {
      setApplyingCoupon(false);
    }
  };

  const removeCoupon = () => {
    setCouponCode("");
    setCouponInput("");
    setCouponDiscount(0);
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("svarna_coupon");
    }
  };

  const freeThreshold = Number(
    process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD || 999
  );
  const standardFee = Number(
    process.env.NEXT_PUBLIC_STANDARD_SHIPPING_FEE || 79
  );
  const expressFee = Number(
    process.env.NEXT_PUBLIC_EXPRESS_SHIPPING_FEE || 149
  );

  const discountedSubtotal = Math.max(0, cartSubtotal - couponDiscount);
  const shippingCharge =
    shippingMethod === "express"
      ? expressFee
      : discountedSubtotal >= freeThreshold
        ? 0
        : standardFee;
  const taxAmount = Math.round(discountedSubtotal * 0.03);
  const totalAmount = discountedSubtotal + shippingCharge + taxAmount;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeItems.length === 0) {
      notify("Your bag is empty", "error");
      return;
    }

    const address =
      selectedAddrIdx !== "new" && savedAddresses[selectedAddrIdx]
        ? savedAddresses[selectedAddrIdx]
        : { fullName, phone, line1, line2, city, state, pincode };

    setPlacing(true);
    try {
      if (selectedAddrIdx === "new" && saveNewAddress) {
        await fetch("/api/auth/addresses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            label: "Home",
            fullName: address.fullName,
            phone: address.phone,
            line1: address.line1,
            line2: address.line2 || "",
            city: address.city,
            state: address.state,
            pincode: address.pincode,
            isDefault: savedAddresses.length === 0,
          }),
        }).catch(() => {});
      }

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shippingAddress: {
            fullName: address.fullName,
            phone: address.phone,
            line1: address.line1,
            line2: address.line2 || "",
            city: address.city,
            state: address.state,
            pincode: address.pincode,
          },
          shippingMethod,
          paymentMethod,
          couponCode: couponCode.trim(),
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        notify(json.error || "Could not place order", "error");
        return;
      }

      const createdOrder = json.data.order;
      const gateway = json.data.gateway;

      if (paymentMethod === "razorpay" && gateway?.gatewayOrderId) {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          notify("Could not load Razorpay checkout.", "error");
          return;
        }

        const rzp = new window.Razorpay({
          key: gateway.keyId,
          amount: gateway.amountPaise,
          currency: gateway.currency || "INR",
          name: "Svarna Jewellery",
          description: `Order ${createdOrder.orderNumber}`,
          order_id: gateway.gatewayOrderId,
          prefill: {
            name: address.fullName,
            email: user?.email || "",
            contact: address.phone,
          },
          theme: { color: "#5B1A2E" },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const vRes = await fetch("/api/orders/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: createdOrder._id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            if (vRes.ok) {
              if (typeof window !== "undefined") {
                sessionStorage.removeItem("svarna_coupon");
              }
              await refreshCart();
              notify("Payment verified & order confirmed!");
              router.push(`/order-confirmation/${createdOrder._id}`);
            } else {
              notify("Payment verification failed.", "error");
            }
          },
        });
        rzp.open();
        return;
      }

      if (typeof window !== "undefined") {
        sessionStorage.removeItem("svarna_coupon");
      }
      await refreshCart();
      notify("Order placed successfully!");
      router.push(`/order-confirmation/${createdOrder._id}`);
    } finally {
      setPlacing(false);
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center text-sm text-muted">
        Preparing your checkout...
      </div>
    );
  }

  if (activeItems.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-blush flex items-center justify-center mx-auto text-primary">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h1 className="font-heading text-3xl font-bold text-primary">
          Your Bag is Empty
        </h1>
        <p className="text-sm text-muted">
          Add handcrafted jewellery to your bag before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="inline-block px-7 py-3 rounded-full bg-primary text-cream text-sm font-semibold hover:bg-primary-dark transition"
        >
          Explore Jewellery
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-12">
      {/* Stepper */}
      <div className="flex items-center justify-center gap-3 text-xs font-semibold mb-6">
        <Link href="/cart" className="text-muted hover:text-primary">
          1. Bag
        </Link>
        <span className="h-px w-8 bg-accent/40" />
        <span className="px-3 py-1 rounded-full bg-primary text-cream">
          2. Address &amp; Payment
        </span>
        <span className="h-px w-8 bg-accent/40" />
        <span className="text-muted">3. Confirmed</span>
      </div>

      <div className="border-b border-accent/25 pb-4 mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
          Secure Checkout
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-primary">
          Complete Your Order
        </h1>
      </div>

      <form
        onSubmit={handlePlaceOrder}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
      >
        <div className="lg:col-span-2 space-y-8">
          {/* Address */}
          <div className="bg-white rounded-2xl p-6 border border-accent/25 space-y-4 shadow-sm">
            <h2 className="font-heading text-2xl font-bold text-primary flex items-center gap-2">
              <MapPin className="w-5 h-5 text-accent" /> Delivery Address
            </h2>

            {savedAddresses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedAddresses.map((addr, idx) => (
                  <button
                    key={addr._id || idx}
                    type="button"
                    onClick={() => setSelectedAddrIdx(idx)}
                    className={`p-3.5 rounded-xl border text-left text-xs transition ${
                      selectedAddrIdx === idx
                        ? "border-primary bg-blush/50"
                        : "border-accent/30 hover:border-primary"
                    }`}
                  >
                    <p className="font-bold text-primary">
                      {addr.label} · {addr.fullName}
                    </p>
                    <p className="text-muted mt-1">{addr.line1}</p>
                    <p className="text-muted">
                      {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                    <p className="text-ink font-medium mt-1">📞 {addr.phone}</p>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setSelectedAddrIdx("new")}
                  className={`p-3.5 rounded-xl border border-dashed text-center text-xs font-semibold transition ${
                    selectedAddrIdx === "new"
                      ? "border-primary bg-blush/50 text-primary"
                      : "border-accent/40 text-muted hover:border-primary"
                  }`}
                >
                  + Use a New Address
                </button>
              </div>
            )}

            {selectedAddrIdx === "new" && (
              <div className="space-y-3.5 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full Name"
                    className="px-3.5 py-2.5 rounded-xl border border-accent/40 text-sm"
                  />
                  <input
                    type="tel"
                    required
                    pattern="[0-9]{10}"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit Phone Number"
                    className="px-3.5 py-2.5 rounded-xl border border-accent/40 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    placeholder="House / Flat / Street Address"
                    className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-accent/40 text-sm"
                  />
                  <input
                    type="text"
                    value={line2}
                    onChange={(e) => setLine2(e.target.value)}
                    placeholder="Landmark (optional)"
                    className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-accent/40 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="px-3.5 py-2.5 rounded-xl border border-accent/40 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="State"
                    className="px-3.5 py-2.5 rounded-xl border border-accent/40 text-sm"
                  />
                  <input
                    type="text"
                    required
                    pattern="[0-9]{6}"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="6-digit Pincode"
                    className="px-3.5 py-2.5 rounded-xl border border-accent/40 text-sm"
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={saveNewAddress}
                    onChange={(e) => setSaveNewAddress(e.target.checked)}
                    className="accent-primary"
                  />
                  <span>Save this address to my account for faster checkout</span>
                </label>
              </div>
            )}
          </div>

          {/* Shipping Method */}
          <div className="bg-white rounded-2xl p-6 border border-accent/25 space-y-4 shadow-sm">
            <h2 className="font-heading text-2xl font-bold text-primary flex items-center gap-2">
              <Truck className="w-5 h-5 text-accent" /> Delivery Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`p-4 rounded-xl border cursor-pointer flex items-center justify-between ${
                  shippingMethod === "standard"
                    ? "border-primary bg-blush/40"
                    : "border-accent/30"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="shipping"
                    checked={shippingMethod === "standard"}
                    onChange={() => setShippingMethod("standard")}
                    className="accent-primary"
                  />
                  <div>
                    <p className="text-sm font-semibold">Standard Delivery</p>
                    <p className="text-xs text-muted">3–5 business days</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-primary">
                  {discountedSubtotal >= freeThreshold
                    ? "FREE"
                    : formatPrice(standardFee)}
                </span>
              </label>

              <label
                className={`p-4 rounded-xl border cursor-pointer flex items-center justify-between ${
                  shippingMethod === "express"
                    ? "border-primary bg-blush/40"
                    : "border-accent/30"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="shipping"
                    checked={shippingMethod === "express"}
                    onChange={() => setShippingMethod("express")}
                    className="accent-primary"
                  />
                  <div>
                    <p className="text-sm font-semibold">Express Insured</p>
                    <p className="text-xs text-muted">1–2 business days</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-primary">
                  {formatPrice(expressFee)}
                </span>
              </label>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl p-6 border border-accent/25 space-y-4 shadow-sm">
            <h2 className="font-heading text-2xl font-bold text-primary flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-accent" /> Payment Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`p-4 rounded-xl border cursor-pointer flex items-center gap-3 ${
                  paymentMethod === "cod"
                    ? "border-primary bg-blush/40"
                    : "border-accent/30"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="accent-primary"
                />
                <Banknote className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm font-semibold">Cash on Delivery</p>
                  <p className="text-xs text-muted">Pay via cash or UPI at door</p>
                </div>
              </label>

              <label
                className={`p-4 rounded-xl border cursor-pointer flex items-center gap-3 ${
                  paymentMethod === "razorpay"
                    ? "border-primary bg-blush/40"
                    : "border-accent/30"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "razorpay"}
                  onChange={() => setPaymentMethod("razorpay")}
                  className="accent-primary"
                />
                <CreditCard className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm font-semibold">UPI / Card (Razorpay)</p>
                  <p className="text-xs text-muted">Instant secure checkout</p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-6 border border-accent/35 luxury-shadow space-y-5 sticky top-28">
            <h2 className="font-heading text-2xl font-bold text-primary">
              Order Summary ({activeItems.length})
            </h2>

            <div className="max-h-56 overflow-y-auto space-y-3 pr-1">
              {activeItems.map((item, idx) => (
                <div
                  key={item._id || `${item.productId}-${idx}`}
                  className="flex items-center justify-between text-xs gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-blush shrink-0">
                      <Image
                        src={item.image || "/images/placeholder.jpg"}
                        alt={item.name}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-ink truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-muted">
                        Qty: {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold shrink-0 text-primary">
                    {formatPrice(
                      (item.price + (item.customizationFee || 0)) * item.quantity
                    )}
                  </span>
                </div>
              ))}
            </div>

            {/* Coupon Box */}
            <div className="space-y-2 border-t border-accent/20 pt-4">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-accent" /> Coupon Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="WELCOME10"
                  className="flex-1 px-3 py-2 rounded-xl border border-accent/40 text-xs uppercase"
                />
                <button
                  type="button"
                  disabled={applyingCoupon}
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 rounded-xl bg-primary text-cream text-xs font-semibold hover:bg-primary-dark transition"
                >
                  {applyingCoupon ? "..." : "Apply"}
                </button>
              </div>
              {couponCode && couponDiscount > 0 && (
                <div className="flex items-center justify-between text-xs text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg">
                  <span>
                    <strong>{couponCode}</strong> (-{formatPrice(couponDiscount)})
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="underline font-semibold"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2 text-sm border-t border-accent/20 pt-4">
              <div className="flex justify-between">
                <span className="text-muted">Subtotal</span>
                <span>{formatPrice(cartSubtotal)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon ({couponCode})</span>
                  <span>-{formatPrice(couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted">Shipping</span>
                <span>
                  {shippingCharge === 0 ? "FREE" : formatPrice(shippingCharge)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">GST (3%)</span>
                <span>{formatPrice(taxAmount)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-primary border-t border-accent/20 pt-3">
                <span>Total Payable</span>
                <span>{formatPrice(totalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={placing || activeItems.length === 0}
              className="w-full py-3.5 rounded-full bg-primary text-cream font-semibold text-sm hover:bg-primary-dark disabled:opacity-50 transition shadow-md"
            >
              {placing
                ? "Placing Order..."
                : `Place Order · ${formatPrice(totalAmount)}`}
            </button>

            <p className="text-[11px] text-center text-muted flex items-center justify-center gap-1">
              <ShieldCheck className="w-4 h-4 text-accent" /> 100% Insured &amp;
              Encrypted Checkout
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm">Loading checkout...</div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
