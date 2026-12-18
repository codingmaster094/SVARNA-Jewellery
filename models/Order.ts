import mongoose, { Schema, Document, Model } from "mongoose";

export type OrderStatus =
  | "Placed"
  | "Confirmed"
  | "Packed"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled"
  | "Return Requested"
  | "Returned"
  | "Exchange Requested"
  | "Exchanged";

export interface IOrderItem {
  product: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  image: string;
  quantity: number;
  unitPrice: number;
  customizationFee: number;
  selectedSize?: string;
  selectedColor?: string;
  customization?: {
    engravingText?: string;
    giftWrap?: boolean;
    ringSize?: string;
    customImageUrl?: string;
  };
}

export interface IStatusHistoryEntry {
  status: OrderStatus;
  timestamp: Date;
  note?: string;
}

export interface IOrder extends Document {
  orderNumber: string;
  user: mongoose.Types.ObjectId;
  items: IOrderItem[];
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
  subtotal: number;
  offerDiscount: number;
  couponCode?: string;
  couponDiscount: number;
  shippingCharge: number;
  taxAmount: number;
  totalAmount: number;
  payment: {
    method: "cod" | "razorpay";
    status: "pending" | "paid" | "failed" | "refunded";
    gatewayOrderId?: string;
    gatewayPaymentId?: string;
  };
  status: OrderStatus;
  statusHistory: IStatusHistoryEntry[];
  returnOrExchange?: {
    type: "return" | "exchange";
    reason: string;
    exchangeNote?: string;
    requestedAt: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, trim: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    items: [
      {
        product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
        name: { type: String, required: true },
        slug: { type: String, required: true },
        image: { type: String, default: "" },
        quantity: { type: Number, required: true, min: 1 },
        unitPrice: { type: Number, required: true },
        customizationFee: { type: Number, default: 0 },
        selectedSize: { type: String, default: "" },
        selectedColor: { type: String, default: "" },
        customization: {
          engravingText: { type: String, default: "" },
          giftWrap: { type: Boolean, default: false },
          ringSize: { type: String, default: "" },
          customImageUrl: { type: String, default: "" },
        },
      },
    ],
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      line1: { type: String, required: true },
      line2: { type: String, default: "" },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
    },
    shippingMethod: {
      type: String,
      enum: ["standard", "express"],
      default: "standard",
    },
    subtotal: { type: Number, required: true },
    offerDiscount: { type: Number, default: 0 },
    couponCode: { type: String, default: "" },
    couponDiscount: { type: Number, default: 0 },
    shippingCharge: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    payment: {
      method: { type: String, enum: ["cod", "razorpay"], required: true },
      status: {
        type: String,
        enum: ["pending", "paid", "failed", "refunded"],
        default: "pending",
      },
      gatewayOrderId: { type: String, default: "" },
      gatewayPaymentId: { type: String, default: "" },
    },
    status: {
      type: String,
      enum: [
        "Placed",
        "Confirmed",
        "Packed",
        "Shipped",
        "Out for Delivery",
        "Delivered",
        "Cancelled",
        "Return Requested",
        "Returned",
        "Exchange Requested",
        "Exchanged",
      ],
      default: "Placed",
    },
    returnOrExchange: {
      type: { type: String, enum: ["return", "exchange"] },
      reason: { type: String, default: "" },
      exchangeNote: { type: String, default: "" },
      requestedAt: { type: Date },
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        note: { type: String, default: "" },
      },
    ],
  },
  { timestamps: true }
);

OrderSchema.index({ user: 1, createdAt: -1 });
OrderSchema.index({ status: 1 });

const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);

export default Order;
