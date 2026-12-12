'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { WHATSAPP_LINK } from '@/lib/contact';

function WhatsAppIcon({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

export function WhatsAppButton() {
  const [bubble, setBubble] = useState(false);

  // Show the "Chat with us" bubble after 3s, hide it again after 10s
  useEffect(() => {
    const show = window.setTimeout(() => setBubble(true), 3000);
    const hide = window.setTimeout(() => setBubble(false), 13000);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  return (
    <div className="wa-pop fixed bottom-5 right-4 z-40 flex items-center gap-3 sm:bottom-6 sm:right-6">
      {/* Speech bubble */}
      <div
        className={`relative hidden rounded-2xl bg-white px-4 py-2.5 pr-9 text-sm font-bold text-navy shadow-lg ring-1 ring-navy/5 transition-all duration-500 sm:block ${
          bubble ? 'translate-x-0 opacity-100' : 'pointer-events-none translate-x-3 opacity-0'
        }`}
        role="status"
      >
        Need help? Chat with us!
        <button
          type="button"
          onClick={() => setBubble(false)}
          aria-label="Close message"
          className="absolute right-2 top-2 rounded-full p-0.5 text-navy/40 hover:text-navy"
        >
          <X size={14} />
        </button>
        {/* Little pointer */}
        <span
          aria-hidden
          className="absolute -right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 bg-white ring-1 ring-navy/5"
          style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 0)' }}
        />
      </div>

      {/* Button */}
      <a
        href={WHATSAPP_LINK('Hi Chuti World! I have a question about a toy.')}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="group relative grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-xl transition-transform duration-300 hover:scale-110 active:scale-95 sm:h-16 sm:w-16"
      >
        {/* Pulsing rings */}
        <span aria-hidden className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#25D366]/60 motion-reduce:animate-none" />
        <span
          aria-hidden
          className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#25D366]/40 motion-reduce:animate-none"
          style={{ animationDelay: '0.8s' }}
        />
        <span className="wa-wiggle">
          <WhatsAppIcon size={32} />
        </span>
      </a>
    </div>
  );
}