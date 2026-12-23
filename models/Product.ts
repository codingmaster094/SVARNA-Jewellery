import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProductVariant {
  size?: string;
  color?: string;
  sku?: string;
  stock: number;
  priceDelta: number;
}

export interface ICustomizationConfig {
  allowEngraving: boolean;
  engravingMaxChars: number;
  engravingFee: number;
  allowGiftWrap: boolean;
  giftWrapFee: number;
  allowRingSize: boolean;
  ringSizes: string[];
  allowCustomImage: boolean;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  images: string[];
  videoUrl?: string;
  price: number;
  mrp: number;
  stock: number;
  category: mongoose.Types.ObjectId;
  categorySlug: string;
  collections: string[];
  tags: string[];
  material: string;
  occasion: string;
  color: string;
  colorImages?: Array<{ color: string; images: string[] }>;
  sizes: string[];
  variants: IProductVariant[];
  customization: ICustomizationConfig;
  completeTheLookIds: mongoose.Types.ObjectId[];
  soldCount: number;
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isLimitedTime: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductVariantSchema = new Schema<IProductVariant>(
  {
    size: { type: String, trim: true },
    color: { type: String, trim: true },
    sku: { type: String, trim: true },
    stock: { type: Number, default: 0, min: 0 },
    priceDelta: { type: Number, default: 0 },
  },
  { _id: true }
);

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true },
    shortDescription: { type: String, default: "" },
    images: { type: [String], default: [] },
    videoUrl: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, default: 10, min: 0 },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    categorySlug: { type: String, required: true, lowercase: true, trim: true },
    collections: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    material: {
      type: String,
      required: true,
      default: "Gold-plated",
      trim: true,
    },
    occasion: {
      type: String,
      required: true,
      default: "Festive",
      trim: true,
    },
    color: { type: String, default: "Gold", trim: true },
    colorImages: {
      type: [
        {
          color: { type: String, required: true, trim: true },
          images: { type: [String], default: [] },
        },
      ],
      default: [],
    },
    sizes: { type: [String], default: ["Free Size"] },
    variants: { type: [ProductVariantSchema], default: [] },
    customization: {
      allowEngraving: { type: Boolean, default: true },
      engravingMaxChars: { type: Number, default: 16 },
      engravingFee: { type: Number, default: 199 },
      allowGiftWrap: { type: Boolean, default: true },
      giftWrapFee: { type: Number, default: 99 },
      allowRingSize: { type: Boolean, default: false },
      ringSizes: { type: [String], default: ["6", "7", "8", "9", "10"] },
      allowCustomImage: { type: Boolean, default: false },
    },
    completeTheLookIds: [{ type: Schema.Types.ObjectId, ref: "Product" }],
    soldCount: { type: Number, default: 0, min: 0 },
    rating: { type: Number, default: 4.7, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    isFeatured: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isLimitedTime: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

ProductSchema.index({ category: 1 });
ProductSchema.index({ categorySlug: 1 });
ProductSchema.index({ createdAt: -1 });
ProductSchema.index({ soldCount: -1 });
ProductSchema.index({ price: 1 });
ProductSchema.index({
  name: "text",
  description: "text",
  tags: "text",
  material: "text",
  occasion: "text",
});

const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);

export default Product;
