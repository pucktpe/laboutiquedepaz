
export type ReservationStatus = 'pendiente' | 'aceptada' | 'rechazada';

export interface Variant {
  id: string;
  color: string;
  colorHex?: string;
  size: string;
  stock: number;
  imageUrl?: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  variants: Variant[];
}

export interface BannerImage {
  id: string;
  url: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountPercentage: number;
  isActive: boolean;
  usageLimit?: number | null;
  startDate?: number | null;
  endDate?: number | null;
}

export interface CartItem {
  id: string; // unique id for cart item instance
  productId: string;
  variantId: string;
  name: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
  imageUrl: string;
}

export interface Reservation {
  id: string;
  customerName: string;
  customerPhone: string;
  items: CartItem[];
  total: number;
  status: ReservationStatus;
  createdAt: number;
  couponCode?: string;
  discountApplied?: number;
}

export type ViewMode = 'customer' | 'admin';
