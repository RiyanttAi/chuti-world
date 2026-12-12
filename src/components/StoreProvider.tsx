'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { CartLine } from '@/types';

type Ctx = {
  userId: string | null; ready: boolean; lines: CartLine[]; count: number;
  add: (id: string, qty?: number, max?: number) => void; setQty: (id: string, qty: number) => void;
  remove: (id: string) => void; clear: () => void;
  wishlist: Set<string>; toggleWishlist: (id: string) => Promise<boolean>;
};
const StoreCtx = createContext<Ctx | null>(null);
const KEY = 'cw_cart_v1';

export function StoreProvider({ userId, children }: { userId: string | null; children: React.ReactNode }) {
  const sb = useRef(createClient()).current;
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [wishlist, setWishlist] = useState<Set<string>>(new Set());

  const persistLocal = (l: CartLine[]) => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* storage unavailable */ } };

  useEffect(() => {
    (async () => {
      let local: CartLine[] = [];
      try { local = JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { local = []; }
      if (!Array.isArray(local)) local = [];
      if (userId) {
        const [{ data: server }, { data: wl }] = await Promise.all([
          sb.from('cart_items').select('product_id,quantity'),
          sb.from('wishlists').select('product_id'),
        ]);
        const merged = new Map<string, number>();
        (server ?? []).forEach((r) => merged.set(r.product_id, r.quantity));
        local.forEach((r) => merged.set(r.product_id, Math.max(merged.get(r.product_id) ?? 0, r.quantity)));
        const next = [...merged].map(([product_id, quantity]) => ({ product_id, quantity }));
        if (local.length && next.length) {
          await sb.from('cart_items').upsert(next.map((n) => ({ ...n, user_id: userId })), { onConflict: 'user_id,product_id' });
        }
        try { localStorage.removeItem(KEY); } catch { /* ignore */ }
        setLines(next);
        setWishlist(new Set((wl ?? []).map((w) => w.product_id)));
      } else setLines(local.filter((l) => l?.product_id && l.quantity > 0));
      setReady(true);
    })();
  }, [userId, sb]);

  const sync = useCallback(async (next: CartLine[], changed: string) => {
    if (!userId) return persistLocal(next);
    const line = next.find((l) => l.product_id === changed);
    if (line) await sb.from('cart_items').upsert({ user_id: userId, product_id: changed, quantity: line.quantity }, { onConflict: 'user_id,product_id' });
    else await sb.from('cart_items').delete().eq('user_id', userId).eq('product_id', changed);
  }, [userId, sb]);

  const add = useCallback((id: string, qty = 1, max = 99) => {
    setLines((cur) => {
      const have = cur.find((l) => l.product_id === id)?.quantity ?? 0;
      const q = Math.min(have + qty, Math.max(1, Math.min(max, 99)));
      const next = have ? cur.map((l) => (l.product_id === id ? { ...l, quantity: q } : l)) : [...cur, { product_id: id, quantity: q }];
      void sync(next, id); return next;
    });
  }, [sync]);

  const setQty = useCallback((id: string, qty: number) => {
    setLines((cur) => {
      const next = qty <= 0 ? cur.filter((l) => l.product_id !== id) : cur.map((l) => (l.product_id === id ? { ...l, quantity: Math.min(qty, 99) } : l));
      void sync(next, id); return next;
    });
  }, [sync]);

  const remove = useCallback((id: string) => setQty(id, 0), [setQty]);

  const clear = useCallback(() => {
    setLines([]); persistLocal([]);
    if (userId) void sb.from('cart_items').delete().eq('user_id', userId);
  }, [userId, sb]);

  const toggleWishlist = useCallback(async (id: string) => {
    if (!userId) return false;
    const has = wishlist.has(id);
    setWishlist((s) => { const n = new Set(s); if (has) n.delete(id); else n.add(id); return n; });
    if (has) await sb.from('wishlists').delete().eq('user_id', userId).eq('product_id', id);
    else await sb.from('wishlists').insert({ user_id: userId, product_id: id });
    return true;
  }, [userId, wishlist, sb]);

  const value = useMemo<Ctx>(() => ({
    userId, ready, lines, count: lines.reduce((n, l) => n + l.quantity, 0), add, setQty, remove, clear, wishlist, toggleWishlist,
  }), [userId, ready, lines, add, setQty, remove, clear, wishlist, toggleWishlist]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('useStore must be used inside StoreProvider');
  return c;
}
