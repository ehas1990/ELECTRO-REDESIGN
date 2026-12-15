"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  FREE_SHIPPING_THRESHOLD,
  INITIAL_ORDERS,
  PRODUCTS,
  STANDARD_SHIPPING_FEE,
  getProductById,
} from "@/data/catalog";
import {
  CartItem,
  OrderRecord,
  Product,
  ProductReview,
  UserProfile,
} from "@/types/store";

export interface AddToCartOptions {
  colorId?: string;
  colorName?: string;
  editionId?: string;
  editionName?: string;
  unitPrice?: number;
  maxStock?: number;
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  recentlyViewed: string[];
  user: UserProfile | null;
  orders: OrderRecord[];
  quickViewProduct: Product | null;
  toastMessage: string | null;
  cartCount: number;
  cartSubtotal: number;
  shippingFee: number;
  cartTotal: number;
  addToCart: (
    productId: string,
    quantity?: number,
    options?: AddToCartOptions
  ) => void;
  updateCartQuantity: (
    productId: string,
    quantity: number,
    colorId?: string,
    editionId?: string
  ) => void;
  removeFromCart: (
    productId: string,
    colorId?: string,
    editionId?: string
  ) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  recordProductView: (productId: string) => void;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  loginUser: (email: string, name?: string) => void;
  logoutUser: () => void;
  updateUserProfile: (profile: UserProfile) => void;
  createOrder: (
    orderData: Omit<OrderRecord, "id" | "createdAt" | "status" | "estimatedDelivery">
  ) => OrderRecord;
  getReviewsForProduct: (productId: string) => ProductReview[];
  addProductReview: (
    productId: string,
    review: Omit<ProductReview, "id" | "date" | "verified">
  ) => void;
  showToast: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const STORAGE_KEYS = {
  CART: "electro_cart_v1",
  WISHLIST: "electro_wishlist_v1",
  RECENT: "electro_recent_v1",
  USER: "electro_user_v1",
  ORDERS: "electro_orders_v1",
  REVIEWS: "electro_reviews_v1",
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [customReviews, setCustomReviews] = useState<Record<string, ProductReview[]>>({});
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setCart(readStorage<CartItem[]>(STORAGE_KEYS.CART, []));
    setWishlist(readStorage<string[]>(STORAGE_KEYS.WISHLIST, []));
    setRecentlyViewed(readStorage<string[]>(STORAGE_KEYS.RECENT, []));
    setUser(readStorage<UserProfile | null>(STORAGE_KEYS.USER, null));
    setOrders(readStorage<OrderRecord[]>(STORAGE_KEYS.ORDERS, INITIAL_ORDERS));
    setCustomReviews(readStorage<Record<string, ProductReview[]>>(STORAGE_KEYS.REVIEWS, {}));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.RECENT, JSON.stringify(recentlyViewed));
  }, [recentlyViewed, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (user) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  }, [user, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(customReviews));
  }, [customReviews, hydrated]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2800);
  }, []);

  const addToCart = useCallback(
    (productId: string, quantity = 1, options?: AddToCartOptions) => {
      const product = getProductById(productId);
      if (!product || !product.inStock) return;
      const limit = options?.maxStock ?? product.stockCount;
      setCart((prev) => {
        const existing = prev.find(
          (item) =>
            item.productId === productId &&
            (item.colorId ?? "") === (options?.colorId ?? "") &&
            (item.editionId ?? "") === (options?.editionId ?? "")
        );
        if (existing) {
          return prev.map((item) =>
            item.productId === productId &&
            (item.colorId ?? "") === (options?.colorId ?? "") &&
            (item.editionId ?? "") === (options?.editionId ?? "")
              ? {
                  ...item,
                  quantity: Math.min(limit, item.quantity + quantity),
                  unitPrice: options?.unitPrice ?? item.unitPrice,
                }
              : item
          );
        }
        return [
          ...prev,
          {
            productId,
            quantity: Math.min(limit, quantity),
            colorId: options?.colorId,
            colorName: options?.colorName,
            editionId: options?.editionId,
            editionName: options?.editionName,
            unitPrice: options?.unitPrice,
          },
        ];
      });
      showToast(`Added ${product.name} to cart`);
    },
    [showToast]
  );

  const updateCartQuantity = useCallback(
    (
      productId: string,
      quantity: number,
      colorId?: string,
      editionId?: string
    ) => {
      const matches = (item: CartItem) =>
        item.productId === productId &&
        (colorId === undefined ? true : (item.colorId ?? "") === colorId) &&
        (editionId === undefined ? true : (item.editionId ?? "") === editionId);

      if (quantity <= 0) {
        setCart((prev) => prev.filter((item) => !matches(item)));
        return;
      }
      const product = getProductById(productId);
      const maxQty = product?.stockCount ?? 99;
      setCart((prev) =>
        prev.map((item) =>
          matches(item)
            ? { ...item, quantity: Math.min(maxQty, quantity) }
            : item
        )
      );
    },
    []
  );

  const removeFromCart = useCallback(
    (productId: string, colorId?: string, editionId?: string) => {
      const matches = (item: CartItem) =>
        item.productId === productId &&
        (colorId === undefined ? true : (item.colorId ?? "") === colorId) &&
        (editionId === undefined ? true : (item.editionId ?? "") === editionId);
      setCart((prev) => prev.filter((item) => !matches(item)));
      showToast("Removed item from cart");
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = getProductById(productId);
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          showToast(product ? `Removed ${product.name} from wishlist` : "Removed from wishlist");
          return prev.filter((id) => id !== productId);
        }
        showToast(product ? `Saved ${product.name} to wishlist` : "Saved to wishlist");
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const recordProductView = useCallback((productId: string) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((id) => id !== productId);
      return [productId, ...filtered].slice(0, 8);
    });
  }, []);

  const openQuickView = useCallback((product: Product) => {
    setQuickViewProduct(product);
  }, []);

  const closeQuickView = useCallback(() => {
    setQuickViewProduct(null);
  }, []);

  const loginUser = useCallback(
    (email: string, name?: string) => {
      const defaultName = name?.trim() || email.split("@")[0];
      setUser({
        name: defaultName,
        email,
        phone: "+968 9123 4567",
        address: "Al Qurum, Way 2415",
        city: "Muscat",
      });
      showToast(`Signed in as ${defaultName}`);
    },
    [showToast]
  );

  const logoutUser = useCallback(() => {
    setUser(null);
    showToast("Signed out");
  }, [showToast]);

  const updateUserProfile = useCallback(
    (profile: UserProfile) => {
      setUser(profile);
      showToast("Account details updated");
    },
    [showToast]
  );

  const createOrder = useCallback(
    (
      orderData: Omit<OrderRecord, "id" | "createdAt" | "status" | "estimatedDelivery">
    ): OrderRecord => {
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const deliveryDate = new Date(Date.now() + 3 * 86400000).toISOString().split("T")[0];
      const newOrder: OrderRecord = {
        ...orderData,
        id: `ELC-2026-${randomNum}`,
        createdAt: new Date().toISOString(),
        status: "Order Placed",
        estimatedDelivery: deliveryDate,
      };
      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);
      return newOrder;
    },
    []
  );

  const getReviewsForProduct = useCallback(
    (productId: string): ProductReview[] => {
      const base = PRODUCTS.find((p) => p.id === productId)?.reviews ?? [];
      const extra = customReviews[productId] ?? [];
      return [...extra, ...base];
    },
    [customReviews]
  );

  const addProductReview = useCallback(
    (
      productId: string,
      review: Omit<ProductReview, "id" | "date" | "verified">
    ) => {
      const entry: ProductReview = {
        ...review,
        id: `rev-${Date.now()}`,
        date: new Date().toISOString().split("T")[0],
        verified: true,
      };
      setCustomReviews((prev) => ({
        ...prev,
        [productId]: [entry, ...(prev[productId] ?? [])],
      }));
      showToast("Thank you for your review");
    },
    [showToast]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const product = getProductById(item.productId);
        const unit = item.unitPrice ?? product?.price ?? 0;
        return sum + unit * item.quantity;
      }, 0),
    [cart]
  );

  const shippingFee = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    return cartSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  }, [cartSubtotal]);

  const cartTotal = useMemo(() => cartSubtotal + shippingFee, [cartSubtotal, shippingFee]);

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      wishlist,
      recentlyViewed,
      user,
      orders,
      quickViewProduct,
      toastMessage,
      cartCount,
      cartSubtotal,
      shippingFee,
      cartTotal,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      recordProductView,
      openQuickView,
      closeQuickView,
      loginUser,
      logoutUser,
      updateUserProfile,
      createOrder,
      getReviewsForProduct,
      addProductReview,
      showToast,
    }),
    [
      cart,
      wishlist,
      recentlyViewed,
      user,
      orders,
      quickViewProduct,
      toastMessage,
      cartCount,
      cartSubtotal,
      shippingFee,
      cartTotal,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      recordProductView,
      openQuickView,
      closeQuickView,
      loginUser,
      logoutUser,
      updateUserProfile,
      createOrder,
      getReviewsForProduct,
      addProductReview,
      showToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
