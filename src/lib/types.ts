export type OrderStatus =
  | "new"
  | "preparing"
  | "ready"
  | "delivered"
  | "cancelled";

export type OrderMode = "delivery" | "pickup";

export interface Restaurant {
  id: string;
  slug: string;
  name: string;
  category: string;
  cover_url: string | null;
  hero_url: string | null;
  rating: number;
  prep_time_min: number;
  is_open: boolean;
  delivery: boolean;
  pickup: boolean;
  min_order: number;
  delivery_fee: number;
  address: string | null;
  sort_order: number;
}

export interface MenuCategory {
  id: string;
  restaurant_id: string;
  name: string;
  sort_order: number;
}

export interface Product {
  id: string;
  restaurant_id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_available: boolean;
  sort_order: number;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  name: string;
  unit_price: number;
  quantity: number;
}

export interface Order {
  id: string;
  order_number: number;
  restaurant_id: string | null;
  status: OrderStatus;
  mode: OrderMode;
  customer_name: string;
  customer_phone: string;
  address: string | null;
  notes: string | null;
  slot_day: string | null;
  slot_time: string | null;
  subtotal: number;
  delivery_fee: number;
  total: number;
  created_at: string;
  order_items?: OrderItem[];
  restaurants?: { name: string } | null;
}

export interface CartLine {
  product_id: string;
  name: string;
  price: number;
  image_url: string | null;
  quantity: number;
}
