import type { Metadata } from 'next';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ContactForm } from '@/components/Contactform';
import { BUSINESS } from '@/config/business';
import {
  MAPS_EMBED,
  MAPS_LINK,
  PRIMARY_EMAIL,
  PRIMARY_PHONE,
  WHATSAPP_LINK,
} from '@/lib/contact';

export const metadata: Metadata = {
  title: 'Contact us',
  description: 'Contact CHUTI WORLD, Madurai – phone, WhatsApp, email and address.',
};

const QUICK = [
  {
    Icon: Phone,
    label: 'Call us',
    value: PRIMARY_PHONE.display,
    href: PRIMARY_PHONE.href,
    tone: 'bg-sky text-white',
    external: false,
  },
  {
    Icon: MessageCircle,
    label: 'WhatsApp',
    value: 'Chat with us',
    href: WHATSAPP_LINK('Hi Chuti World! I have a question about a toy.'),
    tone: 'bg-[#25D366] text-white',
    external: true,
  },
  {
    Icon: Mail,
    label: 'Email',
    value: PRIMARY_EMAIL,
    href: `mailto:${PRIMARY_EMAIL}`,
    tone: 'bg-coral text-navy',
    external: false,
  },
];

export default function ContactPage() {
  return (
    <div className="container-x py-10">
      {/* Heading */}
      <header>
        <h1 className="text-3xl sm:text-4xl">Contact us</h1>
        <p className="mt-2 text-lg">
          Questions about a toy or an order? Call, message or email us and we will help.
        </p>
      </header>

      {/* Quick contact */}
      <section aria-label="Quick contact" className="mt-8 grid gap-4 md:grid-cols-3">
        {QUICK.map(({ Icon, label, value, href, tone, external }) => (
          <a
            key={label}
            href={href}
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-soft"
          >
            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full ${tone}`}>
              <Icon size={22} aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold text-navy/60">{label}</span>
              <span className="block truncate text-lg font-extrabold text-navy">{value}</span>
            </span>
          </a>
        ))}
      </section>

      {/* Form + details */}
      <section className="mt-8 grid gap-6 lg:grid-cols-5">
        <div className="card p-6 sm:p-8 lg:col-span-3">
          <h2 className="text-2xl">Send us a message</h2>
          <p className="mb-6 mt-1">Fill this in and send it straight to us.</p>
          <ContactForm />
        </div>

        <aside className="space-y-6 lg:col-span-2">
          <div className="card p-6">
            <h2 className="text-xl">Visit &amp; contact</h2>

            <ul className="mt-4 space-y-4 text-sm leading-relaxed text-navy">
              <li className="flex items-start gap-3">
                <MapPin size={19} className="mt-0.5 shrink-0 text-sky" aria-hidden />
                <address className="break-words not-italic">
                  <span className="font-bold">{BUSINESS.name}</span>
                  <br />
                  {BUSINESS.address.map((line, i) => (
                    <span key={i}>
                      {line}
                      {i < BUSINESS.address.length - 1 && <br />}
                    </span>
                  ))}
                </address>
              </li>
              <li className="flex items-start gap-3">
                <Phone size={19} className="mt-0.5 shrink-0 text-sky" aria-hidden />
                <span className="min-w-0 break-words">
                  {BUSINESS.phones.map((p, i) => (
                    <span key={p.href}>
                      {i > 0 && ' / '}
                      <a href={p.href} className="font-semibold transition-colors hover:text-sky">
                        {p.display}
                      </a>
                    </span>
                  ))}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Mail size={19} className="mt-0.5 shrink-0 text-sky" aria-hidden />
                <span className="min-w-0 break-words">
                  {BUSINESS.emails.map((e) => (
                    <a
                      key={e}
                      href={`mailto:${e}`}
                      className="block font-semibold transition-colors hover:text-sky"
                    >
                      {e}
                    </a>
                  ))}
                </span>
              </li>
            </ul>
          </div>

          <div className="card overflow-hidden">
            <iframe
              title="Chuti World location on Google Maps"
              src={MAPS_EMBED}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-52 w-full border-0"
            />
            <a
              href={MAPS_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 p-3 text-sm font-bold text-sky hover:underline"
            >
              <MapPin size={16} aria-hidden /> Open in Google Maps
            </a>
          </div>
        </aside>
      </section>

      <p className="mt-8 text-center text-lg font-bold text-navy">{BUSINESS.tagline}</p>
    </div>
  );
}