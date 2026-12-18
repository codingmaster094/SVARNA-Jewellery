import mongoose, { Schema, Document, Model } from "mongoose";

export interface IOffer extends Document {
  title: string;
  badgeText: string;
  scope: "product" | "category" | "all";
  targetProduct?: mongoose.Types.ObjectId;
  targetCategorySlug?: string;
  discountType: "percent" | "flat";
  discountValue: number;
  startDate: Date;
  endDate: Date;
  isDealOfTheDay: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const OfferSchema = new Schema<IOffer>(
  {
    title: { type: String, required: true, trim: true },
    badgeText: { type: String, default: "SPECIAL OFFER", trim: true },
    scope: {
      type: String,
      enum: ["product", "category", "all"],
      required: true,
    },
    targetProduct: { type: Schema.Types.ObjectId, ref: "Product" },
    targetCategorySlug: { type: String, lowercase: true, trim: true },
    discountType: {
      type: String,
      enum: ["percent", "flat"],
      required: true,
    },
    discountValue: { type: Number, required: true, min: 1 },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isDealOfTheDay: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

OfferSchema.index({ isActive: 1, startDate: 1, endDate: 1 });

const Offer: Model<IOffer> =
  mongoose.models.Offer || mongoose.model<IOffer>("Offer", OfferSchema);

export default Offer;
