import { z } from 'zod';

export const phoneSchema = z.string().trim()
  .transform((s) => s.replace(/\D/g, '').replace(/^(?:91|0)(?=\d{10}$)/, ''))
  .pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'));

export const addressSchema = z.object({
  full_name: z.string().trim().min(2, 'Enter the full name').max(120),
  phone: phoneSchema,
  line1: z.string().trim().min(3, 'Enter house number / street').max(200),
  area: z.string().trim().min(2, 'Enter the area').max(120),
  city: z.string().trim().min(2, 'Enter the city').max(80),
  state: z.string().trim().min(2, 'Enter the state').max(80),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit PIN code'),
});

export const checkoutSchema = z.object({
  customer_name: z.string().trim().min(2, 'Enter your full name').max(120),
  customer_phone: phoneSchema,
  customer_email: z.string().trim().email('Enter a valid email').max(200),
  address: addressSchema.omit({ full_name: true, phone: true }),
  instructions: z.string().trim().max(500).optional().default(''),
  payment_method: z.enum(['razorpay', 'cod']),
  coupon: z.string().trim().max(30).optional().default(''),
  idempotency_key: z.string().trim().min(8).max(100),
  items: z.array(z.object({ product_id: z.string().uuid(), quantity: z.number().int().min(1).max(99) })).min(1).max(50),
});

export const registerSchema = z.object({
  full_name: z.string().trim().min(2, 'Enter your name').max(120),
  phone: phoneSchema,
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(8, 'Use at least 8 characters').max(72),
});

export const productSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, 'Name is required').max(200),
  slug: z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens'),
  description: z.string().max(10000).default(''),
  specifications: z.array(z.object({ label: z.string().trim().min(1).max(80), value: z.string().trim().min(1).max(300) })).max(40),
  price: z.number().min(0).max(10000000),
  discount_price: z.number().min(0).nullable(),
  category_id: z.string().uuid().nullable(),
  stock_quantity: z.number().int().min(0).max(1000000),
  low_stock_threshold: z.number().int().min(0).max(100000),
  is_active: z.boolean(), is_featured: z.boolean(), is_new_arrival: z.boolean(),
  images: z.array(z.object({ url: z.string().url().refine((u) => u.startsWith('https://'), 'Image URL must be https'), alt: z.string().max(200).nullable() })).max(12),
}).refine((p) => p.discount_price == null || p.discount_price < p.price, { message: 'Discount price must be lower than the price', path: ['discount_price'] });

export const couponSchema = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,30}$/, 'Code: 3–30 letters, numbers, - or _'),
  discount_type: z.enum(['percent', 'fixed']),
  value: z.coerce.number().positive(),
  min_order_amount: z.coerce.number().min(0).default(0),
  max_uses: z.coerce.number().int().positive().optional(),
  expires_at: z.string().optional(),
}).refine((c) => c.discount_type !== 'percent' || c.value <= 100, { message: 'Percentage cannot exceed 100', path: ['value'] });

export const firstError = (e: z.ZodError) => e.issues[0]?.message ?? 'Invalid input';
