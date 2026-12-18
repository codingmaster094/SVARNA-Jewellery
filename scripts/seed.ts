import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

dotenv.config({ path: ".env.local" });

import User from "../models/User";
import Category from "../models/Category";
import Collection from "../models/Collection";
import Product from "../models/Product";
import Coupon from "../models/Coupon";
import Offer from "../models/Offer";
import Banner from "../models/Banner";
import Reel from "../models/Reel";
import { slugify } from "../lib/utils";

const CATEGORIES_DATA = [
  { name: "Necklaces", slug: "necklaces", description: "Chokers, layered & bridal harams", displayOrder: 1 },
  { name: "Earrings", slug: "earrings", description: "Jhumkas, chandbalis & studs", displayOrder: 2 },
  { name: "Rings", slug: "rings", description: "Solitaires, cocktail & everyday rings", displayOrder: 3 },
  { name: "Bracelets", slug: "bracelets", description: "Delicate chains & cuff bracelets", displayOrder: 4 },
  { name: "Bangles", slug: "bangles", description: "Kadas, gold-plated & kundan bangles", displayOrder: 5 },
  { name: "Anklets", slug: "anklets", description: "Silver & bridal payals", displayOrder: 6 },
  { name: "Maangtikka", slug: "maangtikka", description: "Passa & bridal headpieces", displayOrder: 7 },
  { name: "Bridal Sets", slug: "bridal-sets", description: "Complete wedding ensembles", displayOrder: 8 },
  { name: "Gifting", slug: "gifting", description: "Curated gift boxes under ₹999", displayOrder: 9 },
];

const COLLECTIONS_DATA = [
  {
    name: "Bridal",
    slug: "bridal",
    tagline: "Heirloom sets crafted for your wedding pheras",
    description: "Opulent Kundan, Jadau, and antique gold-plated bridal ensembles.",
    displayOrder: 1,
  },
  {
    name: "Festive",
    slug: "festive",
    tagline: "Radiate warmth at every celebration",
    description: "Statement jhumkas, temple necklaces, and festive bangles.",
    displayOrder: 2,
  },
  {
    name: "Daily Wear",
    slug: "daily-wear",
    tagline: "Effortless elegance from desk to dinner",
    description: "Lightweight, skin-safe designs crafted for everyday comfort.",
    displayOrder: 3,
  },
  {
    name: "Minimal Gold",
    slug: "minimal-gold",
    tagline: "Subtle silhouettes with timeless charm",
    description: "Fine chains, delicate pendants, and stackable rings.",
    displayOrder: 4,
  },
  {
    name: "Gift Under Rs 999",
    slug: "gift-under-999",
    tagline: "Thoughtful keepsakes that fit every budget",
    description: "Ready-to-gift jewellery pieces priced under ₹999.",
    displayOrder: 5,
  },
];

const MATERIALS = ["Gold-plated", "Silver", "Oxidised", "Kundan", "Pearl"];
const OCCASIONS = ["Bridal", "Festive", "Daily Wear", "Party", "Gifting"];
const COLORS = ["Gold", "Rose Gold", "Silver", "Emerald", "Ruby"];

function guessCategorySlug(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.includes("necklace") || lower.includes("choker") || lower.includes("haram") || lower.includes("chain")) return "necklaces";
  if (lower.includes("earring") || lower.includes("jhumka") || lower.includes("stud") || lower.includes("chandbali")) return "earrings";
  if (lower.includes("ring")) return "rings";
  if (lower.includes("bracelet")) return "bracelets";
  if (lower.includes("bangle") || lower.includes("kada")) return "bangles";
  if (lower.includes("anklet") || lower.includes("payal")) return "anklets";
  if (lower.includes("maang") || lower.includes("tikka") || lower.includes("nath") || lower.includes("nose")) return "maangtikka";
  if (lower.includes("bridal") || lower.includes("wedding") || lower.includes("set")) return "bridal-sets";
  if (lower.includes("gift") || lower.includes("pendant")) return "gifting";

  const fallback = CATEGORIES_DATA[Math.floor(Math.random() * CATEGORIES_DATA.length)];
  return fallback.slug;
}

function cleanProductName(filename: string): string {
  const base = path.parse(filename).name;
  const cleaned = base
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("ERROR: MONGODB_URI is not set in .env.local");
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB:", mongoose.connection.name);

  // 1. Copy product images from IMAGES_SOURCE_DIR -> public/images/products
  const sourceDir =
    process.env.IMAGES_SOURCE_DIR ||
    "C:\\Users\\UI Designer\\Desktop\\kalyan-jewellery-images";
  const destDir = path.join(process.cwd(), "public", "images", "products");
  fs.mkdirSync(destDir, { recursive: true });

  let imageFiles: string[] = [];
  if (fs.existsSync(sourceDir)) {
    imageFiles = fs
      .readdirSync(sourceDir)
      .filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f));

    for (const file of imageFiles) {
      const src = path.join(sourceDir, file);
      const dst = path.join(destDir, file);
      if (!fs.existsSync(dst)) {
        fs.copyFileSync(src, dst);
      }
    }
    console.log(`Synced ${imageFiles.length} images to public/images/products`);
  } else {
    console.warn(`Source dir not found: ${sourceDir}. Checking public/images/products...`);
    if (fs.existsSync(destDir)) {
      imageFiles = fs
        .readdirSync(destDir)
        .filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f));
    }
  }

  // 2. Seed Categories
  const categoryMap = new Map<string, mongoose.Types.ObjectId>();
  for (const cat of CATEGORIES_DATA) {
    const sampleImg = imageFiles.find((f) => guessCategorySlug(f) === cat.slug);
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      {
        ...cat,
        image: sampleImg
          ? `/images/products/${sampleImg}`
          : "/images/products/" + (imageFiles[0] || "1g1.jpg"),
        isActive: true,
      },
      { upsert: true, new: true }
    );
    categoryMap.set(cat.slug, doc._id);
  }
  console.log(`Seeded ${CATEGORIES_DATA.length} categories`);

  // 3. Seed Collections
  for (let i = 0; i < COLLECTIONS_DATA.length; i++) {
    const col = COLLECTIONS_DATA[i];
    const bannerImg = imageFiles[i % Math.max(1, imageFiles.length)] || "1g1.jpg";
    await Collection.findOneAndUpdate(
      { slug: col.slug },
      {
        ...col,
        bannerImage: `/images/products/${bannerImg}`,
        isActive: true,
      },
      { upsert: true, new: true }
    );
  }
  console.log(`Seeded ${COLLECTIONS_DATA.length} collections`);

  // 4. Seed Products (1 per image, idempotent by slug)
  const seededProductIds: mongoose.Types.ObjectId[] = [];
  for (let i = 0; i < imageFiles.length; i++) {
    const file = imageFiles[i];
    const name = cleanProductName(file);
    const slug = slugify(path.parse(file).name) || `svarna-piece-${i + 1}`;
    const catSlug = guessCategorySlug(file);
    const catId = categoryMap.get(catSlug) || Array.from(categoryMap.values())[0];

    const isGiftBudget = catSlug === "gifting" || i % 6 === 0;
    const price = isGiftBudget
      ? 699 + (i % 3) * 100
      : 1299 + ((i * 350) % 7500);
    const mrp = Math.round(price * 1.25);

    const colSlugs: string[] = [];
    if (catSlug === "bridal-sets") colSlugs.push("bridal");
    if (price <= 999) colSlugs.push("gift-under-999");
    if (i % 3 === 0) colSlugs.push("festive");
    if (i % 4 === 0) colSlugs.push("daily-wear");
    if (i % 5 === 0) colSlugs.push("minimal-gold");

    const doc = await Product.findOneAndUpdate(
      { slug },
      {
        $setOnInsert: {
          name,
          slug,
          description: `Handcrafted ${name} by Svarna. Finished with anti-tarnish polish and skin-safe plating—designed to celebrate your story across festive evenings and cherished milestones.`,
          shortDescription: `Handcrafted ${name} with heirloom finish.`,
          images: [`/images/products/${file}`],
          price,
          mrp,
          stock: 8 + (i % 20),
          category: catId,
          categorySlug: catSlug,
          collections: colSlugs,
          tags: [catSlug, name.toLowerCase()],
          material: MATERIALS[i % MATERIALS.length],
          occasion: OCCASIONS[i % OCCASIONS.length],
          color: COLORS[i % COLORS.length],
          sizes: catSlug === "rings" ? ["6", "7", "8", "9", "10"] : ["Free Size"],
          customization: {
            allowEngraving: true,
            engravingMaxChars: 16,
            engravingFee: 199,
            allowGiftWrap: true,
            giftWrapFee: 99,
            allowRingSize: catSlug === "rings",
            ringSizes: ["6", "7", "8", "9", "10"],
            allowCustomImage: false,
          },
          soldCount: (i * 7) % 85,
          rating: Number((4.4 + ((i % 6) * 0.1)).toFixed(1)),
          reviewCount: 4 + (i % 18),
          isFeatured: i < 12,
          isNewArrival: i < 16,
          isBestSeller: i % 5 === 0,
          isLimitedTime: i % 9 === 0,
          isActive: true,
        },
      },
      { upsert: true, new: true }
    );
    seededProductIds.push(doc._id);
  }
  console.log(`Seeded ${seededProductIds.length} products`);

  // 5. Seed Coupons
  const futureDate = new Date(Date.now() + 180 * 86400000);
  await Coupon.findOneAndUpdate(
    { code: "WELCOME10" },
    {
      code: "WELCOME10",
      description: "10% off on your order (max ₹500)",
      discountType: "percent",
      discountValue: 10,
      minOrderValue: 499,
      maxDiscount: 500,
      expiresAt: futureDate,
      usageLimit: 1000,
      perUserLimit: 2,
      isActive: true,
    },
    { upsert: true }
  );

  await Coupon.findOneAndUpdate(
    { code: "SVARNA500" },
    {
      code: "SVARNA500",
      description: "Flat ₹500 off on orders above ₹2,999",
      discountType: "flat",
      discountValue: 500,
      minOrderValue: 2999,
      maxDiscount: 500,
      expiresAt: futureDate,
      usageLimit: 500,
      perUserLimit: 1,
      isActive: true,
    },
    { upsert: true }
  );
  console.log("Seeded coupons: WELCOME10, SVARNA500");

  // 6. Seed Offers (including Deal of the Day)
  if (seededProductIds.length > 0) {
    await Offer.findOneAndUpdate(
      { title: "24-Hour Bridal & Festive Spotlight" },
      {
        title: "24-Hour Bridal & Festive Spotlight",
        badgeText: "DEAL OF THE DAY · 15% OFF",
        scope: "product",
        targetProduct: seededProductIds[0],
        discountType: "percent",
        discountValue: 15,
        startDate: new Date(Date.now() - 3600000),
        endDate: new Date(Date.now() + 7 * 86400000),
        isDealOfTheDay: true,
        isActive: true,
      },
      { upsert: true }
    );
  }

  // 7. Seed Banners
  const bannerDefaults = [
    {
      title: "The Royal Bridal Edit",
      subtitle: "Heirloom Kundan & Antique Gold-Plated Sets crafted for your forever.",
      ctaText: "Explore Bridal",
      ctaLink: "/collections/bridal",
      image: "/images/hero-banner.jpg",
      videoUrl: "",
      badgeText: "NEW SEASON",
      displayOrder: 1,
    },
    {
      title: "Neena Kyra Gold Necklace",
      subtitle: "Handcrafted statement gold-plated necklace designed to illuminate every celebration.",
      ctaText: "Shop Necklace",
      ctaLink: "/product/neena-kyra-gold-necklace",
      image: "/images/hero-banner-2.jpg",
      badgeText: "FEATURED PIECE",
      displayOrder: 2,
    },
  ];
  for (const b of bannerDefaults) {
    await Banner.findOneAndUpdate({ displayOrder: b.displayOrder }, { ...b, isActive: true }, { upsert: true });
  }

  // 8. Seed Sample Reels
  const sampleReels = [
    {
      title: "The Royal Bridal Set Showcase",
      videoUrl: "/videos/hero-bridal.mp4",
      thumbnailUrl: "/images/products/50-pavan-wedding-gold-set1.jpg",
      product: seededProductIds[6] || seededProductIds[0],
      caption: "50 Pavan Wedding Gold Set in motion",
      displayOrder: 1,
    },
    {
      title: "Styling Royal Kundan Jhumkas",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-woman-wearing-gold-jewelry-42817-large.mp4",
      thumbnailUrl: `/images/products/${imageFiles[2] || imageFiles[0] || "1g1.jpg"}`,
      product: seededProductIds[2] || seededProductIds[0],
      caption: "Festive styling in 15 seconds",
      displayOrder: 2,
    },
    {
      title: "Minimal Gold Everyday Layering",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-girl-with-earrings-looking-at-camera-42815-large.mp4",
      thumbnailUrl: `/images/products/${imageFiles[3] || imageFiles[0] || "1g1.jpg"}`,
      product: seededProductIds[3] || seededProductIds[0],
      caption: "Desk to dinner effortless stack",
      displayOrder: 3,
    },
  ];
  for (const r of sampleReels) {
    await Reel.findOneAndUpdate({ title: r.title }, { ...r, isActive: true }, { upsert: true });
  }

  // 9. Seed Admin User
  const adminEmail = "admin@svarnajewels.in";
  const adminPass = "SvarnaAdmin@2026";
  const passwordHash = await bcrypt.hash(adminPass, 12);

  await User.findOneAndUpdate(
    { email: adminEmail },
    {
      $setOnInsert: {
        name: "Svarna Admin",
        email: adminEmail,
        passwordHash,
        role: "admin",
        phone: "9999999999",
      },
    },
    { upsert: true }
  );

  console.log("==========================================");
  console.log("Admin Login Credentials:");
  console.log(`Email:    ${adminEmail}`);
  console.log(`Password: ${adminPass}`);
  console.log("==========================================");

  await mongoose.disconnect();
  console.log("Seed completed successfully!");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
