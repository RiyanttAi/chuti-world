import clsx, { type ClassValue } from 'clsx';
import type { Product, ProductImage, OrderStatus } from '@/types';

export const cn = (...i: ClassValue[]) => clsx(i);

export const formatINR = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR',
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2,
  }).format(n);

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });

export const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export function safeNext(n?: string | null, fallback = '/account') {
  return n && n.startsWith('/') && !n.startsWith('//') ? n : fallback;
}

export function primaryImage(p: { product_images?: ProductImage[] | null }): ProductImage | null {
  const imgs = [...(p.product_images ?? [])].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order);
  return imgs[0] ?? null;
}

export const isInStock = (p: Pick<Product, 'stock_quantity'>) => p.stock_quantity > 0;

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: 'Awaiting payment', placed: 'Placed', confirmed: 'Confirmed', processing: 'Processing',
  shipped: 'Shipped', out_for_delivery: 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled', returned: 'Returned',
};
export const FLOW: OrderStatus[] = ['placed', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];
