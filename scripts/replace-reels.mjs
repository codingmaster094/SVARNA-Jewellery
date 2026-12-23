import fs from "fs";
import path from "path";
import mongoose from "mongoose";

function loadEnv() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

const REELS = [
  {
    title: "Solitaire Diamond Rings",
    caption: "Crafted for timeless brilliance",
    videoUrl:
      "https://thejewelhouse.com/cdn/shop/videos/c/vp/101c6c6887624d5aad50cc2a06566e0a/101c6c6887624d5aad50cc2a06566e0a.HD-1080p-2.5Mbps-89590346.mp4?v=0",
    thumbnailUrl:
      "https://thejewelhouse.com/cdn/shop/files/preview_images/101c6c6887624d5aad50cc2a06566e0a.thumbnail.0000000000_small.jpg?v=1784716750",
    categorySlug: "rings",
    isActive: true,
    sortOrder: 1,
  },
  {
    title: "Diamond Tennis Necklaces",
    caption: "Effortless everyday sparkle",
    videoUrl:
      "https://thejewelhouse.com/cdn/shop/videos/c/vp/ca8867288998410a9230131bb1cb9316/ca8867288998410a9230131bb1cb9316.HD-1080p-2.5Mbps-89590530.mp4?v=0",
    thumbnailUrl:
      "https://thejewelhouse.com/cdn/shop/files/preview_images/ca8867288998410a9230131bb1cb9316.thumbnail.0000000000_small.jpg?v=1784716954",
    categorySlug: "necklaces",
    isActive: true,
    sortOrder: 2,
  },
  {
    title: "Lab-Grown Diamond Studs",
    caption: "Classic solitaire elegance",
    videoUrl:
      "https://thejewelhouse.com/cdn/shop/videos/c/vp/379def8a6f814735a144b425c229e27a/379def8a6f814735a144b425c229e27a.HD-1080p-2.5Mbps-89988268.mp4?v=0",
    thumbnailUrl:
      "https://thejewelhouse.com/cdn/shop/files/preview_images/379def8a6f814735a144b425c229e27a.thumbnail.0000000000_small.jpg?v=1785141203",
    categorySlug: "earrings",
    isActive: true,
    sortOrder: 3,
  },
  {
    title: "Signature Diamond Bangles",
    caption: "Hand-finished luxury",
    videoUrl:
      "https://thejewelhouse.com/cdn/shop/videos/c/vp/990ab611c5cc4a3bb3093969f52ef597/990ab611c5cc4a3bb3093969f52ef597.HD-1080p-2.5Mbps-89988647.mp4?v=0",
    thumbnailUrl:
      "https://thejewelhouse.com/cdn/shop/files/preview_images/990ab611c5cc4a3bb3093969f52ef597.thumbnail.0000000000_small.jpg?v=1785141510",
    categorySlug: "bangles",
    isActive: true,
    sortOrder: 4,
  },
  {
    title: "Fine Diamond Pendants",
    caption: "Designed for every milestone",
    videoUrl:
      "https://thejewelhouse.com/cdn/shop/videos/c/vp/217174a042394c8e8ef2ae43bd39eafe/217174a042394c8e8ef2ae43bd39eafe.HD-1080p-2.5Mbps-89997751.mp4?v=0",
    thumbnailUrl:
      "https://thejewelhouse.com/cdn/shop/files/preview_images/217174a042394c8e8ef2ae43bd39eafe.thumbnail.0000000000_small.jpg?v=1785147889",
    categorySlug: "pendants",
    isActive: true,
    sortOrder: 5,
  },
];

async function main() {
  loadEnv();
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI not found");
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  await db.collection("reels").deleteMany({});
  const res = await db.collection("reels").insertMany(REELS);
  console.log(`Replaced reels with ${res.insertedCount} videos.`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
