export interface ProductDTO {
  _id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  images: string[];
  videoUrl?: string;
  price: number;
  mrp: number;
  effectivePrice: number;
  discountPercent: number;
  activeOffer?: {
    offerTitle: string;
    badgeText: string;
    discountAmount: number;
    effectivePrice: number;
    discountPercent: number;
  } | null;
  stock: number;
  category: string;
  categorySlug: string;
  categoryName?: string;
  collections: string[];
  tags: string[];
  material: string;
  occasion: string;
  color: string;
  colorImages?: Array<{ color: string; images: string[] }>;
  sizes: string[];
  variants?: Array<{
    _id?: string;
    size?: string;
    color?: string;
    sku?: string;
    stock: number;
    priceDelta: number;
  }>;
  customization: {
    allowEngraving: boolean;
    engravingMaxChars: number;
    engravingFee: number;
    allowGiftWrap: boolean;
    giftWrapFee: number;
    allowRingSize: boolean;
    ringSizes: string[];
    allowCustomImage: boolean;
  };
  soldCount: number;
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isLimitedTime: boolean;
}

export interface CartCustomization {
  engravingText?: string;
  giftWrap?: boolean;
  ringSize?: string;
  customImageUrl?: string;
  note?: string;
}

export interface CartItemDTO {
  _id?: string;
  productId: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  mrp: number;
  stock: number;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
  customization?: CartCustomization;
  customizationFee: number;
  savedForLater?: boolean;
}

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "user" | "admin";
}
