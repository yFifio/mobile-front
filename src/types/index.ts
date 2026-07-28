export interface Product {
  id: number;
  name: string;
  description?: string | null;
  price: number;
  image_url?: string | null;
  category?: 'digital' | 'physical';
  categoryId?: number | null;
  book_category?: string | null;
  is_active?: boolean;
  discount_percent?: number | null;
  is_featured?: boolean;
  age_range?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  customer_email: string;
  customer_name?: string | null;
  total_price: number;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  created_at: string;
  updated_at: string;
}

export interface User {
  id: number;
  email: string;
  full_name?: string;
  isAdmin?: boolean;
}
