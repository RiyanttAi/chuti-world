'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, MapPin, Phone, ChevronDown } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { WhatsAppButton } from '@/components/Whatsappbutton';
import { BUSINESS, POLICY_SLUGS, POLICY_TITLES } from '@/config/business';

export function ContactDetails({ light = false }: { light?: boolean }) {
  const link = light
    ? 'transition-colors hover:text-sky-300 hover:underline'
    : 'transition-colors hover:text-sky';

  return (
    <ul className="space-y-4 text-sm leading-relaxed">
      <li className="flex items-start gap-3">
        <MapPin
          size={19}
          className="mt-0.5 shrink-0 text-sky-300"
          aria-hidden="true"
        />
        <address className="not-italic break-words">
          {BUSINESS.name}
          <br />
          {BUSINESS.address.map((l, i) => (
            <span key={i}>
              {l}
              {i < BUSINESS.address.length - 1 && <br />}
            </span>
          ))}
        </address>
      </li>

      <li className="flex items-start gap-3">
        <Phone
          size={19}
          className="mt-0.5 shrink-0 text-sky-300"
          aria-hidden="true"
        />
        <span className="min-w-0 break-words">
          {BUSINESS.phones.map((p, i) => (
            <span key={p.href}>
              {i > 0 && ' / '}
              <a
                className={link}
                href={p.href}
              >
                {p.display}
              </a>
            </span>
          ))}
        </span>
      </li>

      <li className="flex items-start gap-3">
        <Mail
          size={19}
          className="mt-0.5 shrink-0 text-sky-300"
          aria-hidden="true"
        />
        <span className="min-w-0 break-words">
          {BUSINESS.emails.map((e) => (
            <a
              key={e}
              className={`${link} block`}
              href={`mailto:${e}`}
            >
              {e}
            </a>
          ))}
        </span>
      </li>
    </ul>
  );
}

function FooterAccordion({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-white/15 md:border-0">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-3 text-left font-semibold md:pointer-events-none md:py-0"
      >
        <span className="text-lg">{title}</span>
        <ChevronDown
          size={19}
          className={`transition-transform duration-200 md:hidden ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <div className={`${open ? 'block' : 'hidden'} pb-3 md:block md:pb-0 md:pt-4`}>
        {children}
      </div>
    </div>
  );
}

export function Footer() {
  return (
    <>
      <footer className="mt-16 overflow-hidden bg-navy text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-5 py-10 sm:px-8 md:grid-cols-2 md:gap-10 md:py-14 lg:grid-cols-4 lg:gap-8">

          {/* Column 1: Brand */}
          <div className="min-w-0">
            <div className="inline-block rounded-2xl bg-cream p-2">
              <Logo width={110} />
            </div>

            <p className="mt-4 text-sm font-semibold leading-relaxed text-white/90">
              {BUSINESS.tagline}
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="min-w-0">
            <FooterAccordion title="Quick Links">
              <ul className="space-y-1 text-sm text-white/80">
                <li>
                  <Link className="block py-1.5 transition-colors hover:translate-x-1 hover:text-white" href="/shop">
                    All toys
                  </Link>
                </li>
                <li>
                  <Link className="block py-1.5 transition-colors hover:translate-x-1 hover:text-white" href="/cart">
                    Cart
                  </Link>
                </li>
                <li>
                  <Link className="block py-1.5 transition-colors hover:translate-x-1 hover:text-white" href="/account/orders">
                    My orders
                  </Link>
                </li>
                <li>
                  <Link className="block py-1.5 transition-colors hover:translate-x-1 hover:text-white" href="/about-us">
                    About us
                  </Link>
                </li>
                <li>
                  <Link className="block py-1.5 transition-colors hover:translate-x-1 hover:text-white" href="/contact">
                    Contact us
                  </Link>
                </li>
              </ul>
            </FooterAccordion>
          </div>

          {/* Column 3: Policies */}
          <div className="min-w-0">
            <FooterAccordion title="Policies">
              <ul className="space-y-1 text-sm text-white/80">
                {POLICY_SLUGS.map((s) => (
                  <li key={s}>
                    <Link
                      className="block py-1.5 transition-colors hover:translate-x-1 hover:text-white"
                      href={`/policies/${s}`}
                    >
                      {POLICY_TITLES[s]}
                    </Link>
                  </li>
                ))}
              </ul>
            </FooterAccordion>
          </div>

          {/* Column 4: Visit & Contact */}
          <div className="min-w-0">
            <h2 className="mb-5 text-lg font-semibold">
              Visit & contact
            </h2>

            <ContactDetails light />
          </div>

        </div>

        {/* Copyright */}
        <div className="border-t border-white/15 px-5 py-5 text-center text-xs text-white/70 sm:text-sm">
          © {new Date().getFullYear()} {BUSINESS.name}. All rights reserved.
        </div>
      </footer>

      {/* Floating WhatsApp button (shows on every page) */}
      <WhatsAppButton />
    </>
  );
}