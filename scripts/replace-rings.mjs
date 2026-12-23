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

function toTitle(handle) {
  return handle
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

async function main() {
  loadEnv();
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI not found in .env.local");

  await mongoose.connect(uri);
  const db = mongoose.connection.db;

  let ringsCat = await db.collection("categories").findOne({ slug: "rings" });
  if (!ringsCat) {
    const res = await db.collection("categories").insertOne({
      name: "Rings",
      slug: "rings",
      description: "Fine diamond & gold rings",
      isActive: true,
      sortOrder: 1,
    });
    ringsCat = { _id: res.insertedId, slug: "rings" };
  }

  const ringsDir = path.join(process.cwd(), "public", "images", "rings");
  const files = fs.readdirSync(ringsDir);
  const colorMapPath = path.join(process.cwd(), "scripts", "ring-color-map.json");
  const colorMap = fs.existsSync(colorMapPath)
    ? JSON.parse(fs.readFileSync(colorMapPath, "utf8").replace(/^\uFEFF/, ""))
    : {};

  const grouped = new Map();
  for (const file of files) {
    const m = file.match(/^(.+)_(\d+)\.(jpg|jpeg|png|webp)$/i);
    if (!m) continue;
    const handle = m[1];
    const num = parseInt(m[2], 10);
    if (!grouped.has(handle)) grouped.set(handle, []);
    grouped.get(handle).push({ num, url: `/images/rings/${file}` });
  }

  const docs = [];
  let idx = 0;
  for (const [handle, items] of grouped.entries()) {
    items.sort((a, b) => a.num - b.num);
    const urls = items.map((i) => i.url);
    const total = urls.length;
    if (total < 3) continue;

    let goldImgs = [];
    let roseImgs = [];
    let silverImgs = [];

    if (colorMap[handle]) {
      goldImgs = colorMap[handle]["Gold"] || [urls[0]];
      roseImgs = colorMap[handle]["Rose Gold"] || [urls[0]];
      silverImgs = colorMap[handle]["Silver"] || [urls[0]];
    } else if (total >= 3) {
      const chunk = Math.ceil(total / 3);
      roseImgs = urls.slice(0, chunk);
      silverImgs = urls.slice(chunk, chunk * 2);
      goldImgs = urls.slice(chunk * 2);
      if (silverImgs.length === 0) silverImgs = [urls[0]];
      if (goldImgs.length === 0) goldImgs = [urls[urls.length - 1]];
    } else {
      goldImgs = urls;
      roseImgs = urls;
      silverImgs = urls;
    }

    const mrp = 14999 + (idx % 6) * 2500;
    const discountOptions = [0, 10, 15, 20, 25, 30];
    const discountPercent = discountOptions[idx % discountOptions.length];
    const price = Math.round(mrp * (1 - discountPercent / 100));
    const sizeSets = [
      ["6", "7", "8", "9", "10"],
      ["6", "7", "8"],
      ["7", "8", "9"],
      ["8", "9", "10"],
    ];
    const ratings = [4.9, 4.7, 4.5, 4.2, 4.8];
    const stockVal = idx === 18 || idx === 19 ? 0 : 6 + (idx % 8);

    const materialsList = [
      "18K Gold & Lab-Grown Diamond",
      "Gold-plated",
      "Silver",
    ];
    const occasionsList = [
      "Engagement & Festive",
      "Bridal",
      "Festive",
      "Daily Wear",
      "Party",
      "Gifting",
    ];

    docs.push({
      name: toTitle(handle),
      slug: handle,
      description: `Handcrafted ${toTitle(handle)} available in Gold, Rose Gold, and Silver finishes.`,
      price,
      mrp,
      discountPercent,
      images: goldImgs,
      color: "Gold",
      colorImages: [
        { color: "Gold", images: goldImgs },
        { color: "Rose Gold", images: roseImgs },
        { color: "Silver", images: silverImgs },
      ],
      sizes: sizeSets[idx % sizeSets.length],
      variants: [],
      category: ringsCat._id,
      categorySlug: "rings",
      collections: ["solitaire", "festive"],
      tags: ["ring", "diamond", "gold", "rose-gold", "silver"],
      material: materialsList[idx % materialsList.length],
      occasion: occasionsList[idx % occasionsList.length],
      stock: stockVal,
      isBestSeller: idx < 8,
      isNewArrival: idx >= 8,
      isActive: true,
      soldCount: 20 + idx * 3,
      rating: ratings[idx % ratings.length],
      reviewCount: 12 + idx,
      customization: {
        allowEngraving: true,
        engravingMaxChars: 16,
        engravingFee: 199,
        allowGiftWrap: true,
      },
      completeTheLookIds: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    idx++;
  }

  await db.collection("products").deleteMany({});
  const result = await db.collection("products").insertMany(docs);
  console.log(`Replaced all products with ${result.insertedCount} ring products.`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
