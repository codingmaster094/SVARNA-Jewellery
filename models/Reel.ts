import mongoose, { Schema, Document, Model } from "mongoose";

export interface IReel extends Document {
  title: string;
  videoUrl: string;
  thumbnailUrl: string;
  product?: mongoose.Types.ObjectId;
  caption?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ReelSchema = new Schema<IReel>(
  {
    title: { type: String, required: true, trim: true },
    videoUrl: { type: String, required: true, trim: true },
    thumbnailUrl: { type: String, required: true, trim: true },
    product: { type: Schema.Types.ObjectId, ref: "Product" },
    caption: { type: String, default: "" },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

ReelSchema.index({ displayOrder: 1 });

const Reel: Model<IReel> =
  mongoose.models.Reel || mongoose.model<IReel>("Reel", ReelSchema);

export default Reel;
