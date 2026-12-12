export type ProductImage = { id: string; url: string; alt: string | null; sort_order: number; is_primary: boolean };
export type Spec = { label: string; value: string };
export type Product = {
  id: string; slug: string; name: string; description: string; specifications: Spec[];
  price: number; discount_price: number | null; effective_price: number;
  category_id: string | null; stock_quantity: number; low_stock_threshold: number;
  is_active: boolean; is_featured: boolean; is_new_arrival: boolean; is_archived: boolean;
  created_at: string; product_images: ProductImage[]; categories: { name: string; slug: string } | null;
};
export type Category = { id: string; name: string; slug: string; description: string | null; sort_order: number; is_active: boolean };
export type OrderStatus = 'pending_payment' | 'placed' | 'confirmed' | 'processing' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'returned';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type Address = { full_name: string; phone: string; line1: string; area: string; city: string; state: string; pincode: string };
export type OrderItem = { id: string; product_id: string | null; product_name: string; product_slug: string | null; image_url: string | null; unit_price: number; quantity: number; line_total: number };
export type Order = {
  id: string; order_number: string; user_id: string | null; customer_name: string; customer_phone: string; customer_email: string;
  shipping_address: Address; delivery_instructions: string | null; subtotal: number; shipping_charge: number; discount_amount: number; total: number;
  coupon_code: string | null; payment_method: 'razorpay' | 'cod'; payment_status: PaymentStatus; order_status: OrderStatus;
  cod_collection_status: 'not_applicable' | 'pending' | 'collected'; created_at: string; order_items?: OrderItem[];
};
export type CartLine = { product_id: string; quantity: number };
