'use client';

import { useRef, useState } from 'react';
import { Mail, MessageCircle } from 'lucide-react';
import { PRIMARY_EMAIL, WHATSAPP_LINK } from '@/lib/contact';

const TOPICS = ['Order question', 'Toy question', 'Delivery', 'Something else'];

export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [topic, setTopic] = useState(TOPICS[0]);

  const read = () => {
    const f = formRef.current;
    if (!f || !f.reportValidity()) return null;
    const d = new FormData(f);
    return {
      name: String(d.get('name') ?? '').trim(),
      phone: String(d.get('phone') ?? '').trim(),
      message: String(d.get('message') ?? '').trim(),
    };
  };

  const sendWhatsApp = () => {
    const d = read();
    if (!d) return;
    const text = `Hi Chuti World! (${topic})\n\n${d.message}\n\n– ${d.name}${d.phone ? `, ${d.phone}` : ''}`;
    window.open(WHATSAPP_LINK(text), '_blank', 'noopener,noreferrer');
  };

  const sendEmail = () => {
    const d = read();
    if (!d) return;
    const body = `${d.message}\n\n– ${d.name}${d.phone ? `\nPhone: ${d.phone}` : ''}`;
    window.location.href = `mailto:${PRIMARY_EMAIL}?subject=${encodeURIComponent(
      `${topic} – Chuti World`
    )}&body=${encodeURIComponent(body)}`;
  };

  const field =
    'w-full rounded-xl border border-navy/15 bg-white px-4 py-3 text-navy placeholder:text-navy/40 outline-none transition focus:border-sky focus:ring-4 focus:ring-sky/15';

  return (
    <form ref={formRef} onSubmit={(e) => e.preventDefault()} className="space-y-5">
      <fieldset>
        <legend className="mb-2 text-sm font-bold text-navy">What is it about?</legend>
        <div className="flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={topic === t}
              onClick={() => setTopic(t)}
              className={`rounded-full border px-4 py-2 text-sm font-bold transition ${
                topic === t
                  ? 'border-sky bg-sky text-white shadow'
                  : 'border-navy/15 bg-white text-navy hover:border-sky hover:text-sky'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="mb-1.5 block text-sm font-bold text-navy">
            Your name
          </label>
          <input id="c-name" name="name" required autoComplete="name" placeholder="Your name" className={field} />
        </div>
        <div>
          <label htmlFor="c-phone" className="mb-1.5 block text-sm font-bold text-navy">
            Phone <span className="font-medium text-navy/50">(optional)</span>
          </label>
          <input
            id="c-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="98765 43210"
            className={field}
          />
        </div>
      </div>

      <div>
        <label htmlFor="c-message" className="mb-1.5 block text-sm font-bold text-navy">
          Your message
        </label>
        <textarea
          id="c-message"
          name="message"
          required
          rows={5}
          placeholder="Tell us how we can help..."
          className={`${field} resize-y`}
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={sendWhatsApp}
          className="btn inline-flex items-center gap-2 bg-[#25D366] px-6 py-3 text-white hover:brightness-95"
        >
          <MessageCircle size={20} aria-hidden /> Send on WhatsApp
        </button>
        <button
          type="button"
          onClick={sendEmail}
          className="btn inline-flex items-center gap-2 bg-white px-6 py-3 text-navy ring-1 ring-navy/20 hover:text-sky"
        >
          <Mail size={20} aria-hidden /> Send by email
        </button>
      </div>
      <p className="text-sm text-navy/60">
        This opens WhatsApp or your email app with your message ready to send.
      </p>
    </form>
  );
}