export type StoreSettings = {
  shipping_charge: number; free_shipping_threshold: number | null; min_order_amount: number;
  cod_enabled: boolean; delivery_areas: string[]; estimated_delivery_text: string | null;
  announcement: string | null; testimonials: { name: string; text: string }[];
};

export const DEFAULT_SETTINGS: StoreSettings = {
  shipping_charge: 0, free_shipping_threshold: null, min_order_amount: 0, cod_enabled: true,
  delivery_areas: [], estimated_delivery_text: null, announcement: null, testimonials: [],
};

export function parseSettings(rows: { key: string; value: unknown }[]): StoreSettings {
  const m = new Map(rows.map((r) => [r.key, r.value]));
  const num = (k: string, d: number) => (typeof m.get(k) === 'number' ? (m.get(k) as number) : d);
  const nnum = (k: string) => (typeof m.get(k) === 'number' ? (m.get(k) as number) : null);
  const str = (k: string) => (typeof m.get(k) === 'string' && (m.get(k) as string).trim() ? (m.get(k) as string) : null);
  const arr = <T,>(k: string): T[] => (Array.isArray(m.get(k)) ? (m.get(k) as T[]) : []);
  return {
    shipping_charge: num('shipping_charge', 0), free_shipping_threshold: nnum('free_shipping_threshold'),
    min_order_amount: num('min_order_amount', 0), cod_enabled: m.get('cod_enabled') !== false,
    delivery_areas: arr<string>('delivery_areas'), estimated_delivery_text: str('estimated_delivery_text'),
    announcement: str('announcement'), testimonials: arr<{ name: string; text: string }>('testimonials'),
  };
}

export function calcShipping(subtotal: number, s: StoreSettings) {
  if (subtotal <= 0) return 0;
  if (s.free_shipping_threshold != null && subtotal >= s.free_shipping_threshold) return 0;
  return s.shipping_charge;
}
