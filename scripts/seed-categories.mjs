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

const CATEGORIES_CONFIG = [
  {
    slug: "necklaces",
    name: "Necklaces",
    dir: "necklaces",
    sizes: ["Free Size", "16 in", "18 in"],
    collections: ["festive", "bridal"],
  },
  {
    slug: "bangles",
    name: "Bangles",
    dir: "bangles",
    sizes: ["2.4", "2.6", "2.8"],
    collections: ["festive", "bridal"],
  },
  {
    slug: "earrings",
    name: "Studs",
    dir: "earrings",
    sizes: ["Free Size"],
    collections: ["daily-wear", "festive"],
  },
  {
    slug: "pendants",
    name: "Pendants",
    dir: "pendants",
    sizes: ["Free Size", "16 in", "18 in"],
    collections: ["daily-wear", "gifting"],
  },
  {
    slug: "bracelets",
    name: "Bracelets",
    dir: "bracelets",
    sizes: ["Free Size", "2.4", "2.6"],
    collections: ["daily-wear", "festive"],
  },
];

async function main() {
  loadEnv();
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI not found in .env.local");

  await mongoose.connect(uri);
  const db = mongoose.connection.db;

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
  const discountOptions = [0, 10, 15, 20, 25];
  const ratings = [4.9, 4.7, 4.5, 4.8, 4.6];

  const colorMapPath = path.join(
    process.cwd(),
    "scripts",
    "categories-color-map.json"
  );
  const colorMap = fs.existsSync(colorMapPath)
    ? JSON.parse(fs.readFileSync(colorMapPath, "utf8").replace(/^\uFEFF/, ""))
    : {};

  let totalInserted = 0;

  for (const cfg of CATEGORIES_CONFIG) {
    let cat = await db.collection("categories").findOne({ slug: cfg.slug });
    if (!cat) {
      const res = await db.collection("categories").insertOne({
        name: cfg.name,
        slug: cfg.slug,
        description: `Fine ${cfg.name.toLowerCase()} collection`,
        isActive: true,
        sortOrder: 2,
      });
      cat = { _id: res.insertedId, slug: cfg.slug };
    } else if (cat.name !== cfg.name) {
      await db
        .collection("categories")
        .updateOne({ _id: cat._id }, { $set: { name: cfg.name } });
    }

    const dirPath = path.join(process.cwd(), "public", "images", cfg.dir);
    if (!fs.existsSync(dirPath)) continue;
    const files = fs.readdirSync(dirPath);

    const grouped = new Map();
    for (const file of files) {
      const m = file.match(/^(.+)_(\d+)\.(jpg|jpeg|png|webp)$/i);
      if (!m) continue;
      const handle = m[1];
      const num = parseInt(m[2], 10);
      if (!grouped.has(handle)) grouped.set(handle, []);
      grouped.get(handle).push({ num, url: `/images/${cfg.dir}/${file}` });
    }

    // Remove existing products in this category before re-seeding
    await db.collection("products").deleteMany({ categorySlug: cfg.slug });

    const docs = [];
    let idx = 0;
    for (const [handle, items] of grouped.entries()) {
      items.sort((a, b) => a.num - b.num);
      const urls = items.map((i) => i.url);
      if (urls.length === 0) continue;

      let goldImgs = [];
      let roseImgs = [];
      let silverImgs = [];

      const mapEntry = colorMap[`${cfg.slug}/${handle}`];
      let colorImagesArr = [];
      if (mapEntry) {
        for (const cName of ["Gold", "Rose Gold", "Silver"]) {
          if (mapEntry[cName] && mapEntry[cName].length > 0) {
            colorImagesArr.push({ color: cName, images: mapEntry[cName] });
          }
        }
        goldImgs =
          colorImagesArr.find((c) => c.color === "Gold")?.images ||
          colorImagesArr[0]?.images ||
          urls;
      } else if (urls.length >= 3) {
        const chunk = Math.ceil(urls.length / 3);
        goldImgs = urls.slice(0, chunk);
        roseImgs = urls.slice(chunk, chunk * 2);
        silverImgs = urls.slice(chunk * 2);
        if (goldImgs.length) colorImagesArr.push({ color: "Gold", images: goldImgs });
        if (roseImgs.length) colorImagesArr.push({ color: "Rose Gold", images: roseImgs });
        if (silverImgs.length) colorImagesArr.push({ color: "Silver", images: silverImgs });
      } else {
        goldImgs = urls;
        colorImagesArr.push({ color: "Gold", images: urls });
      }

      const mrp = 12999 + (idx % 6) * 2500;
      const discountPercent = discountOptions[idx % discountOptions.length];
      const price = Math.round(mrp * (1 - discountPercent / 100));

      docs.push({
        name: toTitle(handle),
        slug: `${cfg.slug}-${handle}`,
        description: `Handcrafted ${toTitle(handle)} available in Gold, Rose Gold, and Silver finishes.`,
        price,
        mrp,
        discountPercent,
        images: goldImgs,
        color: colorImagesArr[0]?.color || "Gold",
        colorImages: colorImagesArr,
        sizes: cfg.sizes,
        variants: [],
        category: cat._id,
        categorySlug: cfg.slug,
        collections: cfg.collections,
        tags: [cfg.slug, "diamond", "gold", "rose-gold", "silver"],
        material: materialsList[idx % materialsList.length],
        occasion: occasionsList[idx % occasionsList.length],
        stock: 8 + (idx % 6),
        isBestSeller: idx < 5,
        isNewArrival: idx >= 5,
        isActive: true,
        soldCount: 15 + idx * 2,
        rating: ratings[idx % ratings.length],
        reviewCount: 8 + idx,
        customization: {
          allowEngraving: false,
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

    if (docs.length > 0) {
      const res = await db.collection("products").insertMany(docs);
      totalInserted += res.insertedCount;
      console.log(`Seeded ${res.insertedCount} products for ${cfg.slug}`);
    }
  }

  console.log(`Done! Total new products seeded: ${totalInserted}`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
