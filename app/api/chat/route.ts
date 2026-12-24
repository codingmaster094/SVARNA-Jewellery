import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { queryProducts } from "@/services/product-service";
import Order from "@/models/Order";
import Offer from "@/models/Offer";
import { handleApiError, ok } from "@/lib/api-response";

interface ChatProductCard {
  _id: string;
  name: string;
  slug: string;
  price: number;
  mrp: number;
  image: string;
  categorySlug: string;
}

async function askGemini(
  userMessage: string,
  contextData: string
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: "You are Svarna Concierge, a warm, luxury jewellery assistant for Svarna Jewellery (India). We sell certified lab-grown diamond & fine gold Rings, Necklaces, Studs, Bangles, Bracelets, and Pendants in Gold, Rose Gold, and Silver. Free insured shipping on ₹999+, 7-day easy returns. Reply concisely in the user's language (English or Hinglish) using ONLY the live store data provided in the context. Never invent prices or order statuses.",
              },
            ],
          },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `User message: ${userMessage}\n\nLive store context:\n${contextData}`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 250,
          },
        }),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const rawMessage = String(body?.message || "").trim();
    if (!rawMessage) {
      return ok({
        reply: "Please type a message so I can help you find jewellery or track your order.",
        products: [],
      });
    }

    const msg = rawMessage.toLowerCase();
    await connectDB();

    // 1. Order Tracking intent (e.g. SV-261218-1234 or "track order")
    const orderMatch = rawMessage.match(/SV-[A-Z0-9-]+/i);
    if (orderMatch) {
      const orderId = orderMatch[0].toUpperCase();
      const order = await Order.findOne({ orderNumber: orderId }).lean();
      if (!order) {
        return ok({
          reply: `I couldn't find an order with ID **${orderId}**. Please double-check your order number or visit our Track Order page.`,
          products: [],
        });
      }
      return ok({
        reply: `Order **${order.orderNumber}** is currently **${order.status}**. Total: ₹${order.totalAmount.toLocaleString("en-IN")}.`,
        products: [],
      });
    }

    if (msg.includes("order") || msg.includes("track") || msg.includes("status")) {
      return ok({
        reply:
          "Please share your **Order ID** (for example `SV-261218-1234`) and I'll check the live status for you right away!",
        products: [],
      });
    }

    // 2. Offers & Discounts intent
    if (
      msg.includes("offer") ||
      msg.includes("deal") ||
      msg.includes("discount") ||
      msg.includes("coupon")
    ) {
      const offers = await Offer.find({ isActive: true }).limit(4).lean();
      if (offers.length > 0) {
        const list = offers
          .map((o) => `• **${o.title}**${o.badgeText ? ` (${o.badgeText})` : ""}`)
          .join("\n");
        return ok({
          reply: `Here are our current active offers:\n${list}\n\nYou can also browse all discounted pieces on our Offers page!`,
          products: [],
        });
      }
    }

    // 3. Shipping / Return / Size / Certification FAQs
    if (msg.includes("return") || msg.includes("refund") || msg.includes("exchange")) {
      return ok({
        reply:
          "We offer a **7-Day Easy Return & Exchange** policy on all unworn jewellery with original packaging. Need help with an order? Share your Order ID!",
        products: [],
      });
    }
    if (msg.includes("shipping") || msg.includes("delivery")) {
      return ok({
        reply:
          "We provide **Free Insured Shipping** on all orders above **₹999** across India, with real-time order tracking.",
        products: [],
      });
    }
    if (msg.includes("size") && msg.includes("ring")) {
      return ok({
        reply:
          "Our rings are available in Indian sizes **6, 7, 8, 9, and 10**. You can also open the **Ring Size Guide** on any ring product page for exact millimeter measurements.",
        products: [],
      });
    }

    // 4. Product Search intent
    const categoryMap: Array<[string[], string]> = [
      [["ring", "rings", "solitaire"], "rings"],
      [["necklace", "necklaces", "choker", "haram"], "necklaces"],
      [["stud", "studs", "earring", "earrings", "jhumka"], "earrings"],
      [["bangle", "bangles", "kada"], "bangles"],
      [["bracelet", "bracelets"], "bracelets"],
      [["pendant", "pendants"], "pendants"],
    ];

    let matchedCategory: string | undefined;
    for (const [keywords, slug] of categoryMap) {
      if (keywords.some((k) => msg.includes(k))) {
        matchedCategory = slug;
        break;
      }
    }

    let matchedColor: string | undefined;
    if (msg.includes("rose gold") || msg.includes("rose")) matchedColor = "Rose Gold";
    else if (msg.includes("silver") || msg.includes("white gold")) matchedColor = "Silver";
    else if (msg.includes("gold")) matchedColor = "Gold";

    let maxPrice: number | undefined;
    const priceMatch = msg.match(/(?:under|below|less than|upto|up to)\s*(?:rs\.?|₹)?\s*(\d[\d,]*)/i);
    if (priceMatch) {
      maxPrice = Number(priceMatch[1].replace(/,/g, ""));
    }

    let matchedOccasion: string | undefined;
    if (msg.includes("bridal") || msg.includes("wedding")) matchedOccasion = "Bridal";
    else if (msg.includes("festive")) matchedOccasion = "Festive";
    else if (msg.includes("daily")) matchedOccasion = "Daily Wear";
    else if (msg.includes("gift")) matchedOccasion = "Gifting";

    const hasProductIntent =
      Boolean(matchedCategory || matchedColor || maxPrice || matchedOccasion) ||
      msg.includes("show") ||
      msg.includes("find") ||
      msg.includes("dikhao") ||
      msg.includes("chahiye") ||
      msg.includes("jewellery");

    if (hasProductIntent) {
      const res = await queryProducts({
        category: matchedCategory,
        color: matchedColor,
        maxPrice,
        occasion: matchedOccasion,
        limit: 4,
        sort: "bestseller",
      });

      const cards: ChatProductCard[] = (res.products || []).map((p) => {
        const colorImgs = matchedColor
          ? p.colorImages?.find((c) => c.color === matchedColor)?.images
          : undefined;
        return {
          _id: p._id,
          name: p.name,
          slug: p.slug,
          price: p.effectivePrice ?? p.price,
          mrp: p.mrp,
          image: colorImgs?.[0] || p.images?.[0] || "/images/placeholder.jpg",
          categorySlug: p.categorySlug,
        };
      });

      if (cards.length === 0) {
        return ok({
          reply:
            "I couldn't find exact matches for that filter. Try a slightly higher budget or browse our full collection!",
          products: [],
        });
      }

      const parts = [
        matchedColor,
        matchedOccasion,
        matchedCategory === "earrings" ? "studs" : matchedCategory,
        maxPrice ? `under ₹${maxPrice.toLocaleString("en-IN")}` : null,
      ].filter(Boolean);

      const fallbackReply = `Here are our top ${parts.length > 0 ? parts.join(" ") : "handcrafted"} pieces for you:`;
      const context = cards
        .map((c) => `- ${c.name}: ₹${c.price.toLocaleString("en-IN")}`)
        .join("\n");
      const aiReply = await askGemini(rawMessage, `Matching products:\n${context}`);

      return ok({
        reply: aiReply || fallbackReply,
        products: cards,
      });
    }

    // Default greeting / general AI response
    const aiReply = await askGemini(
      rawMessage,
      "Categories: Rings, Necklaces, Studs, Bangles, Bracelets, Pendants. Colors: Gold, Rose Gold, Silver. Free shipping above ₹999. 7-day easy returns."
    );
    return ok({
      reply:
        aiReply ||
        "Welcome to **Svarna Jewellery**! I can help you:\n• Find **Rings, Necklaces, Studs, Bangles, Bracelets & Pendants**\n• Filter by **Gold, Rose Gold, or Silver** and budget\n• **Track your order** (just share your Order ID like `SV-...`)\n\nWhat are you looking for today?",
      products: [],
    });
  } catch (err) {
    return handleApiError(err);
  }
}
