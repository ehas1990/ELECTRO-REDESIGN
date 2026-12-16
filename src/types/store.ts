export type CategorySlug =
  | "printers-office"
  | "smart-devices-security"
  | "laptops-computers"
  | "mobiles-tablets"
  | "headphones-speakers"
  | "tv-audio"
  | "general-electronics"
  | "watch-smart-fitness-bands"
  | "games"
  | "home-appliances"
  | "kitchen-appliances"
  | "mobile-tablet-accessories"
  | "car-accessories";

export interface Category {
  slug: CategorySlug;
  name: string;
  description: string;
  image: string;
  itemCount: number;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verified: boolean;
}

export interface ProductColorVariation {
  id: string;
  name: string;
  hex: string;
  sku: string;
  priceDelta: number;
  stockCount: number;
  inStock: boolean;
  image: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: CategorySlug;
  categoryName: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stockCount: number;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  image: string;
  gallery: string[];
  shortDescription: string;
  description: string;
  specs: Record<string, string>;
  reviews: ProductReview[];
  colorVariations?: ProductColorVariation[];
  model3dUrl?: string;
  videoUrl?: string;
  spinImages?: string[];
}

export interface CartItem {
  productId: string;
  quantity: number;
  colorId?: string;
  colorName?: string;
  editionId?: string;
  editionName?: string;
  unitPrice?: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export type OrderStatus =
  | "Order Placed"
  | "Processing"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered";

export interface OrderRecord {
  id: string;
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  paymentMethod: "card_gateway" | "cod";
  estimatedDelivery: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
}
