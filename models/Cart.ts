import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICartCustomization {
  engravingText?: string;
  giftWrap?: boolean;
  ringSize?: string;
  customImageUrl?: string;
  note?: string;
}

export interface ICartItem {
  _id?: mongoose.Types.ObjectId;
  product: mongoose.Types.ObjectId;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
  customization?: ICartCustomization;
  savedForLater?: boolean;
}

export interface ICart extends Document {
  user: mongoose.Types.ObjectId;
  items: ICartItem[];
  couponCode?: string;
  updatedAt: Date;
  createdAt: Date;
}

const CartItemSchema = new Schema<ICartItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    selectedSize: { type: String, default: "" },
    selectedColor: { type: String, default: "" },
    customization: {
      engravingText: { type: String, default: "", maxlength: 30 },
      giftWrap: { type: Boolean, default: false },
      ringSize: { type: String, default: "" },
      customImageUrl: { type: String, default: "" },
      note: { type: String, default: "", maxlength: 200 },
    },
    savedForLater: { type: Boolean, default: false },
  },
  { _id: true }
);

const CartSchema = new Schema<ICart>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    items: { type: [CartItemSchema], default: [] },
    couponCode: { type: String, default: "" },
  },
  { timestamps: true }
);

const Cart: Model<ICart> =
  mongoose.models.Cart || mongoose.model<ICart>("Cart", CartSchema);

export default Cart;
