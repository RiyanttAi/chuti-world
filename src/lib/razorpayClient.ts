'use client';

export type RzData = {
  keyId: string; razorpayOrderId: string; amount: number; currency: string; orderId: string; orderNumber: string;
  prefill: { name: string; email: string; contact: string };
};
type RzSuccess = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
declare global {
  interface Window { Razorpay?: new (o: Record<string, unknown>) => { open(): void; on(e: string, cb: () => void): void } }
}

function loadScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true); s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

/** Opens Razorpay Checkout. Resolves only after the SERVER has verified (or is still verifying) the payment. */
export async function payWithRazorpay(rz: RzData): Promise<'paid' | 'pending' | 'dismissed' | 'failed'> {
  if (!(await loadScript()) || !window.Razorpay) return 'failed';
  return new Promise((resolve) => {
    const instance = new window.Razorpay!({
      key: rz.keyId, amount: rz.amount, currency: rz.currency, order_id: rz.razorpayOrderId,
      name: 'CHUTI WORLD', description: `Order ${rz.orderNumber}`, prefill: rz.prefill, theme: { color: '#3A86FF' },
      handler: async (resp: RzSuccess) => {
        try {
          const r = await fetch('/api/payments/razorpay/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(resp) });
          const j = await r.json().catch(() => ({}));
          resolve(r.ok && j.status === 'paid' ? 'paid' : r.status === 202 ? 'pending' : 'failed');
        } catch { resolve('pending'); }
      },
      modal: { ondismiss: () => resolve('dismissed') },
    });
    instance.on('payment.failed', () => { /* customer can retry inside the modal */ });
    instance.open();
  });
}
