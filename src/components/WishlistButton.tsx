'use client';
import { Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/components/StoreProvider';

export function WishlistButton({ productId, label = false }: { productId: string; label?: boolean }) {
  const { wishlist, toggleWishlist, userId } = useStore();
  const router = useRouter();
  const on = wishlist.has(productId);
  return (
    <button
      type="button" aria-pressed={on} aria-label={on ? 'Remove from wishlist' : 'Add to wishlist'}
      className={label ? 'btn-outline' : 'rounded-full bg-white/90 p-2 text-navy shadow-soft hover:text-coral'}
      onClick={async () => { if (!userId) return router.push(`/login?next=${encodeURIComponent(location.pathname)}`); await toggleWishlist(productId); }}
    >
      <Heart size={18} aria-hidden className={on ? 'fill-coral text-coral' : ''} />
      {label && <span>{on ? 'Saved' : 'Wishlist'}</span>}
    </button>
  );
}
