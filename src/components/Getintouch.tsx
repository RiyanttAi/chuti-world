import Link from 'next/link';
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BUSINESS } from '@/config/business';
import { MAPS_LINK, PRIMARY_EMAIL, PRIMARY_PHONE, WHATSAPP_LINK } from '@/lib/contact';

const CARDS = [
  {
    Icon: Phone,
    label: 'Call us',
    value: PRIMARY_PHONE.display,
    href: PRIMARY_PHONE.href,
    color: 'bg-sky text-white',
  },
  {
    Icon: MessageCircle,
    label: 'WhatsApp',
    value: 'Chat with us',
    href: WHATSAPP_LINK('Hi Chuti World! I have a question about a toy.'),
    color: 'bg-[#25D366] text-white',
    external: true,
  },
  {
    Icon: Mail,
    label: 'Email',
    value: PRIMARY_EMAIL,
    href: `mailto:${PRIMARY_EMAIL}`,
    color: 'bg-coral text-navy',
  },
];

export function GetInTouch() {
  return (
    <section aria-labelledby="touch" className="container-x mt-14">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy via-[#1e3a6e] to-sky p-6 text-white shadow-soft sm:p-10">
        <span aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
        <span aria-hidden className="pointer-events-none absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-sun/20 blur-2xl" />

        <div className="relative grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Left */}
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-sun sm:text-sm">
              We&rsquo;re here to help
            </p>
            <h2 id="touch" className="mt-2 text-3xl font-extrabold leading-tight text-white sm:text-4xl">
              Get in touch
            </h2>
            <p className="mt-3 text-lg font-bold text-white/95">{BUSINESS.tagline}</p>
            <p className="mt-2 max-w-md text-white/85">
              Questions about an order or a toy? Call, message or email us and we will help.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/contact" className="btn-coral inline-flex items-center gap-2 px-6 py-3">
                Contact page <ArrowUpRight size={18} aria-hidden />
              </Link>
              <Link
                href="/shop"
                className="btn inline-flex items-center gap-2 bg-white px-6 py-3 text-navy hover:brightness-95"
              >
                Browse toys
              </Link>
            </div>

            <p className="mt-7 flex items-center gap-2 text-sm text-white/90">
              <MapPin size={16} className="shrink-0 text-sun" aria-hidden />
              {BUSINESS.address[0]}, {BUSINESS.address[2]}
            </p>
          </div>

          {/* Right */}
          <div className="grid gap-3">
            {CARDS.map(({ Icon, label, value, href, color, external }) => (
              <a
                key={label}
                href={href}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="group flex items-center gap-4 rounded-2xl border border-white/30 bg-white/90 p-4 text-navy shadow-lg backdrop-blur transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl"
              >
                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${color}`}>
                  <Icon size={24} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold uppercase tracking-wide text-navy/60">{label}</span>
                  <span className="block truncate text-base font-extrabold sm:text-lg">{value}</span>
                </span>
                <ArrowUpRight
                  size={20}
                  aria-hidden
                  className="shrink-0 text-navy/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sky"
                />
              </a>
            ))}

            <a
              href={MAPS_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/40 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/15"
            >
              <MapPin size={18} aria-hidden /> Find us on Google Maps
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}