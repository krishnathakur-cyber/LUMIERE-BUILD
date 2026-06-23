// Shared between client and server so the data shape never drifts apart.

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  tags: string[];
  category: 'candle' | 'tea' | 'jewelry' | 'journal' | 'diffuser' | 'skincare' | 'wellness';
  image?: string;
  featured?: boolean;
  createdAt: string;
}

export interface BoxItem {
  productId: string;
  name: string;
  price: number;
}

export type OrderStatus = 'pending' | 'dispatched' | 'delivered';

export interface Order {
  id: string;
  items: BoxItem[];
  itemsTotal: number;
  boxFee: number;
  total: number;
  status: OrderStatus;
  customerName?: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export type ActivityType =
  | 'product_viewed'
  | 'wishlist_added'
  | 'wishlist_removed'
  | 'box_added'
  | 'box_removed'
  | 'gift_finder_run'
  | 'checkout_completed';

export interface ActivityEvent {
  id: string;
  type: ActivityType;
  detail: string;
  meta?: Record<string, string | number | undefined>;
  createdAt: string;
}

export interface GiftFinderRequest {
  occasion: string;
  recipient: string;
  budgetMin: number;
  budgetMax: number;
  notes?: string;
}

export interface GiftFinderResult {
  title: string;
  recommendations: Product[];
  source: 'ai' | 'fallback';
}

export interface PromptConfig {
  systemInstruction: string;
  updatedAt: string;
}

export interface DashboardSummary {
  totalOrders: number;
  totalRevenue: number;
  wishlistAdds: number;
  giftFinderRuns: number;
  topOccasions: { label: string; count: number }[];
  topRecipients: { label: string; count: number }[];
  topProducts: { id: string; name: string; count: number }[];
  funnel: {
    giftFinderRuns: number;
    boxAdds: number;
    checkouts: number;
  };
}
