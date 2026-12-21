"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { CartCustomization, CartItemDTO, UserDTO } from "@/types/store";
import { isSameCustomization } from "@/lib/utils";

interface ToastMessage {
  id: number;
  text: string;
  type: "success" | "error" | "info";
}

interface AddToCartInput {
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
  customizationFee?: number;
}

interface StoreContextValue {
  user: UserDTO | null;
  authLoading: boolean;
  cartItems: CartItemDTO[];
  cartCount: number;
  cartSubtotal: number;
  miniCartOpen: boolean;
  setMiniCartOpen: (open: boolean) => void;
  wishlistIds: string[];
  refreshAuth: () => Promise<void>;
  refreshCart: () => Promise<void>;
  addToCart: (item: AddToCartInput, openDrawer?: boolean) => Promise<void>;
  updateCartQty: (index: number, itemId: string | undefined, qty: number) => Promise<void>;
  removeCartItem: (index: number, itemId?: string) => Promise<void>;
  toggleSaveForLater: (index: number, itemId?: string) => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  logout: () => Promise<void>;
  notify: (text: string, type?: "success" | "error" | "info") => void;
}

const GUEST_CART_KEY = "svarna_guest_cart";
const GUEST_WISHLIST_KEY = "svarna_guest_wishlist";

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<UserDTO | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cartItems, setCartItems] = useState<CartItemDTO[]>([]);
  const [miniCartOpen, setMiniCartOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback(
    (text: string, type: "success" | "error" | "info" = "success") => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, text, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const loadGuestCart = useCallback((): CartItemDTO[] => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem(GUEST_CART_KEY);
      return raw ? (JSON.parse(raw) as CartItemDTO[]) : [];
    } catch {
      return [];
    }
  }, []);

  const saveGuestCart = useCallback((items: CartItemDTO[]) => {
    if (typeof window === "undefined") return;
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  }, []);

  const loadGuestWishlist = useCallback((): string[] => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem(GUEST_WISHLIST_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  }, []);

  const saveGuestWishlist = useCallback((ids: string[]) => {
    if (typeof window === "undefined") return;
    localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(ids));
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setCartItems(json.data?.items || []);
        return;
      }
    } catch {
      // ignore if guest
    }
    setCartItems(loadGuestCart());
  }, [loadGuestCart]);

  const mergeGuestCartIfAny = useCallback(async () => {
    const guest = loadGuestCart();
    if (guest.length === 0) return;
    try {
      const res = await fetch("/api/cart/merge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: guest.map((g) => ({
            productId: g.productId,
            quantity: g.quantity,
            selectedSize: g.selectedSize,
            selectedColor: g.selectedColor,
            customization: g.customization,
            savedForLater: g.savedForLater,
          })),
        }),
      });
      if (res.ok) {
        localStorage.removeItem(GUEST_CART_KEY);
      }
    } catch {
      // keep guest cart if merge fails
    }
  }, [loadGuestCart]);

  const mergeGuestWishlistIfAny = useCallback(async () => {
    const guestIds = loadGuestWishlist();
    if (guestIds.length === 0) return;
    try {
      for (const productId of guestIds) {
        await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
      }
      localStorage.removeItem(GUEST_WISHLIST_KEY);
    } catch {
      // ignore
    }
  }, [loadGuestWishlist]);

  const refreshAuth = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setUser(json.data?.user || null);
        await Promise.all([mergeGuestCartIfAny(), mergeGuestWishlistIfAny()]);
        const [cartRes, wishRes] = await Promise.all([
          fetch("/api/cart", { cache: "no-store" }),
          fetch("/api/wishlist", { cache: "no-store" }),
        ]);
        if (cartRes.ok) {
          const cJson = await cartRes.json();
          setCartItems(cJson.data?.items || []);
        }
        if (wishRes.ok) {
          const wJson = await wishRes.json();
          setWishlistIds(
            (wJson.data?.products || []).map((p: { _id: string }) => p._id)
          );
        }
      } else {
        setUser(null);
        setWishlistIds(loadGuestWishlist());
        setCartItems(loadGuestCart());
      }
    } catch {
      setUser(null);
      setWishlistIds(loadGuestWishlist());
      setCartItems(loadGuestCart());
    } finally {
      setAuthLoading(false);
    }
  }, [loadGuestCart, loadGuestWishlist, mergeGuestCartIfAny, mergeGuestWishlistIfAny]);

  useEffect(() => {
    const timer = setTimeout(() => {
      refreshAuth();
    }, 0);
    return () => clearTimeout(timer);
  }, [refreshAuth]);

  const addToCart = useCallback(
    async (input: AddToCartInput, openDrawer = true) => {
      if (user) {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: input.productId,
            quantity: input.quantity,
            selectedSize: input.selectedSize,
            selectedColor: input.selectedColor,
            customization: input.customization,
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          notify(json.error || "Could not add to cart", "error");
          return;
        }
        setCartItems(json.data?.items || []);
      } else {
        const current = loadGuestCart();
        const idx = current.findIndex(
          (i) =>
            !i.savedForLater &&
            i.productId === input.productId &&
            (i.selectedSize || "") === (input.selectedSize || "") &&
            (i.selectedColor || "") === (input.selectedColor || "") &&
            isSameCustomization(i.customization, input.customization)
        );
        if (idx >= 0) {
          current[idx].quantity = Math.min(
            input.stock || 99,
            current[idx].quantity + input.quantity
          );
        } else {
          current.push({
            productId: input.productId,
            name: input.name,
            slug: input.slug,
            image: input.image,
            price: input.price,
            mrp: input.mrp,
            stock: input.stock,
            quantity: input.quantity,
            selectedSize: input.selectedSize,
            selectedColor: input.selectedColor,
            customization: input.customization,
            customizationFee: input.customizationFee || 0,
            savedForLater: false,
          });
        }
        saveGuestCart(current);
        setCartItems([...current]);
      }

      notify(`${input.name} added to bag`);
      if (openDrawer) setMiniCartOpen(true);
    },
    [user, loadGuestCart, saveGuestCart, notify]
  );

  const updateCartQty = useCallback(
    async (index: number, itemId: string | undefined, qty: number) => {
      if (qty < 1) return;
      if (user && itemId) {
        const res = await fetch("/api/cart", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId, quantity: qty }),
        });
        if (res.ok) {
          const json = await res.json();
          setCartItems(json.data?.items || []);
        }
      } else {
        const current = loadGuestCart();
        if (current[index]) {
          current[index].quantity = qty;
          saveGuestCart(current);
          setCartItems([...current]);
        }
      }
    },
    [user, loadGuestCart, saveGuestCart]
  );

  const removeCartItem = useCallback(
    async (index: number, itemId?: string) => {
      if (user && itemId) {
        const res = await fetch(`/api/cart?itemId=${encodeURIComponent(itemId)}`, {
          method: "DELETE",
        });
        if (res.ok) {
          const json = await res.json();
          setCartItems(json.data?.items || []);
          notify("Item removed from bag", "info");
        }
      } else {
        const current = loadGuestCart();
        current.splice(index, 1);
        saveGuestCart(current);
        setCartItems([...current]);
        notify("Item removed from bag", "info");
      }
    },
    [user, loadGuestCart, saveGuestCart, notify]
  );

  const toggleSaveForLater = useCallback(
    async (index: number, itemId?: string) => {
      if (user && itemId) {
        const item = cartItems.find((i) => i._id === itemId);
        const res = await fetch("/api/cart", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            itemId,
            savedForLater: !item?.savedForLater,
          }),
        });
        if (res.ok) {
          const json = await res.json();
          setCartItems(json.data?.items || []);
        }
      } else {
        const current = loadGuestCart();
        if (current[index]) {
          current[index].savedForLater = !current[index].savedForLater;
          saveGuestCart(current);
          setCartItems([...current]);
        }
      }
    },
    [user, cartItems, loadGuestCart, saveGuestCart]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!user) {
        const current = loadGuestWishlist();
        const exists = current.includes(productId);
        const next = exists
          ? current.filter((id) => id !== productId)
          : [...current, productId];
        saveGuestWishlist(next);
        setWishlistIds(next);
        notify(
          exists ? "Removed from wishlist" : "Saved to wishlist",
          "info"
        );
        return;
      }

      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const json = await res.json();
      if (res.ok) {
        setWishlistIds(json.data?.productIds || []);
        notify(
          json.data?.wishlisted
            ? "Added to your wishlist"
            : "Removed from wishlist",
          "info"
        );
      } else {
        notify(json.error || "Could not update wishlist", "error");
      }
    },
    [user, loadGuestWishlist, saveGuestWishlist, notify]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("svarna_coupon");
    }
    setUser(null);
    setWishlistIds(loadGuestWishlist());
    setCartItems(loadGuestCart());
    notify("Signed out successfully", "info");
    router.refresh();
    if (
      pathname.startsWith("/account") ||
      pathname.startsWith("/checkout") ||
      pathname.startsWith("/order-confirmation") ||
      pathname.startsWith("/admin")
    ) {
      router.push("/");
    }
  }, [loadGuestCart, loadGuestWishlist, notify, pathname, router]);

  const activeCartItems = useMemo(
    () => cartItems.filter((i) => !i.savedForLater),
    [cartItems]
  );

  const cartCount = useMemo(
    () => activeCartItems.reduce((sum, i) => sum + i.quantity, 0),
    [activeCartItems]
  );

  const cartSubtotal = useMemo(
    () =>
      activeCartItems.reduce(
        (sum, i) => sum + (i.price + (i.customizationFee || 0)) * i.quantity,
        0
      ),
    [activeCartItems]
  );

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        cartItems,
        cartCount,
        cartSubtotal,
        miniCartOpen,
        setMiniCartOpen,
        wishlistIds,
        refreshAuth,
        refreshCart,
        addToCart,
        updateCartQty,
        removeCartItem,
        toggleSaveForLater,
        toggleWishlist,
        logout,
        notify,
      }}
    >
      {children}

      {/* Toast Stack */}
      <div className="fixed top-24 right-4 z-[90] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto px-4 py-3 rounded-xl shadow-lg text-sm font-medium border backdrop-blur-md transition-all ${
              t.type === "error"
                ? "bg-red-950/95 text-white border-red-400/40"
                : t.type === "info"
                  ? "bg-white/95 text-ink border-accent/40"
                  : "bg-primary text-cream border-accent/60"
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
