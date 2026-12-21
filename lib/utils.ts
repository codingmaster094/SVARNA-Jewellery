export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function calculateDiscountPercent(mrp: number, price: number): number {
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function sanitizeString(input: string): string {
  return input.replace(/[<>]/g, "").trim();
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export interface CartCustomizationShape {
  engravingText?: string;
  giftWrap?: boolean;
  ringSize?: string;
  customColor?: string;
  customSize?: string;
  note?: string;
}

/**
 * Normalizes and compares two cart item customization objects so identical
 * personalized items merge quantity cleanly regardless of Mongoose metadata or key order.
 */
export function isSameCustomization(
  a?: CartCustomizationShape | null,
  b?: CartCustomizationShape | null
): boolean {
  return (
    (a?.engravingText || "").trim() === (b?.engravingText || "").trim() &&
    Boolean(a?.giftWrap) === Boolean(b?.giftWrap) &&
    (a?.ringSize || "").trim() === (b?.ringSize || "").trim() &&
    (a?.customColor || "").trim() === (b?.customColor || "").trim() &&
    (a?.customSize || "").trim() === (b?.customSize || "").trim() &&
    (a?.note || "").trim() === (b?.note || "").trim()
  );
}
