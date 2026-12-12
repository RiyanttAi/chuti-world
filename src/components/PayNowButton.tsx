'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CreditCard } from 'lucide-react';
import { payWithRazorpay } from '@/lib/razorpayClient';

export function PayNowButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <div>
      <button className="btn-coral" disabled={busy} onClick={async () => {
        setBusy(true); setMsg(null);
        const r = await fetch('/api/payments/razorpay/create', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { setMsg(j.error ?? 'Could not start payment.'); setBusy(false); return; }
        const res = await payWithRazorpay(j.razorpay);
        setBusy(false);
        if (res === 'paid') router.refresh();
        else if (res === 'pending') router.push(`/order-confirmation/${orderId}?status=pending`);
        else setMsg(res === 'failed' ? 'Payment could not be completed. Please try again.' : 'Payment window closed. Your order is saved – you can pay when ready.');
      }}><CreditCard size={18} aria-hidden />{busy ? 'Opening payment…' : 'Pay now'}</button>
      {msg && <p role="alert" className="alert-error mt-3">{msg}</p>}
    </div>
  );
}
