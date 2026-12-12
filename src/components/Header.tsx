"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Heart, Menu, Search, ShoppingCart, User, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useStore } from "@/components/StoreProvider";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/about-us", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

const iconBtn =
  "rounded-full p-2.5 text-navy/90 transition-colors duration-200 hover:bg-white/60 hover:text-sky";

export function Header({ announcement }: { announcement: string | null }) {
  const { count, userId } = useStore();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const bigRef = useRef<HTMLElement>(null);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  const navLinkClass = (href: string) =>
    `relative text-[15px] font-semibold tracking-wide transition-colors duration-200
     after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:rounded-full after:bg-sky
     after:transition-[width] after:duration-300 hover:text-sky hover:after:w-full ${
       isActive(href) ? "text-sky after:w-full" : "text-navy/90 after:w-0"
     }`;

  /* Compact bar shows ONLY when the large header is fully out of view.
     Purely geometric, so the two bars can never be visible together. */
  useEffect(() => {
    const el = bigRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setCompact(!entry.isIntersecting),
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* Reset menus when switching bars or changing page */
  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
  }, [compact, pathname]);

  const renderActions = (size: number, withSearchToggle: boolean) => (
    <nav
      aria-label="Account and cart"
      className="ml-auto flex items-center gap-1 md:ml-0"
    >
      {withSearchToggle && (
        <button
          type="button"
          onClick={() => setSearchOpen((v) => !v)}
          aria-label="Search"
          aria-expanded={searchOpen}
          className={`${iconBtn} hidden md:block`}
        >
          {searchOpen ? <X size={size} /> : <Search size={size} />}
        </button>
      )}

      <Link href="/account/wishlist" className={iconBtn} aria-label="Wishlist">
        <Heart size={size} />
      </Link>

      <Link
        href={userId ? "/account" : "/login"}
        className={iconBtn}
        aria-label={userId ? "My account" : "Log in"}
      >
        <User size={size} />
      </Link>

      <Link
        href="/cart"
        className={`relative ${iconBtn}`}
        aria-label={`Cart, ${count} items`}
      >
        <ShoppingCart size={size} />
        {count > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-coral px-1 text-xs font-extrabold text-navy">
            {count}
          </span>
        )}
      </Link>

      <button
        className={`${iconBtn} md:hidden`}
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label="Menu"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
    </nav>
  );

  const mobileMenu = (idSuffix: string) => (
    <div
      id="mobile-nav"
      className="glass-header border-t border-white/60 px-5 py-4 shadow-lg md:hidden"
    >
      <form action="/shop" role="search" className="mb-4">
        <label htmlFor={`m-search-${idSuffix}`} className="sr-only">
          Search toys
        </label>
        <input
          id={`m-search-${idSuffix}`}
          name="q"
          type="search"
          placeholder="Search toys..."
          className="input rounded-full bg-white/90 text-navy placeholder:text-navy/50"
        />
      </form>
      <nav aria-label="Mobile main" className="space-y-1">
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            onClick={() => setOpen(false)}
            className={`block rounded-xl px-4 py-3 text-base font-semibold transition-colors hover:bg-white/60 hover:text-sky ${
              isActive(n.href) ? "bg-white/60 text-sky" : "text-navy"
            }`}
          >
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );

  return (
    <>
      {/* ───────── LARGE HEADER (normal flow, scrolls away) ───────── */}
      <header ref={bigRef} className="relative z-40">
        {announcement && (
          <div className="bg-gradient-to-r from-navy via-[#1e3a6e] to-navy px-4 py-2 text-center text-xs font-semibold tracking-wide text-white sm:text-sm">
            {announcement}
          </div>
        )}

        <div className="glass-header border-b border-white/50 shadow-[0_2px_12px_rgba(59,130,246,0.10)]">
          <div className="container-x flex items-center gap-3 py-3">
            <div className="shrink-0">
              <Logo width={100} priority />
            </div>

            {/* Search */}
            <form
              action="/shop"
              role="search"
              className="mx-auto hidden max-w-xl flex-1 md:block"
            >
              <label htmlFor="site-search" className="sr-only">
                Search toys
              </label>
              <div className="relative">
                <input
                  id="site-search"
                  name="q"
                  type="search"
                  placeholder="Search toys..."
                  className="input rounded-full border border-white/80 bg-white/85 pr-11 text-navy shadow-inner placeholder:text-navy/50"
                />
                <button
                  className="absolute right-1.5 top-1.5 rounded-full bg-sky p-1.5 text-white transition hover:scale-105 hover:bg-blue-600"
                  aria-label="Search"
                >
                  <Search size={18} />
                </button>
              </div>
            </form>

            {renderActions(22, false)}
          </div>

          {/* Desktop pill nav */}
          <div className="container-x hidden pb-3 md:block">
            <nav
              aria-label="Main"
              className="flex items-center justify-center gap-10 rounded-full border border-white/80 bg-gradient-to-b from-white/70 to-blue-100/70 px-6 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_10px_rgba(59,130,246,0.12)] backdrop-blur-md"
            >
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className={navLinkClass(n.href)}
                >
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>

          {open && !compact && mobileMenu("top")}
        </div>
      </header>

      {/* ───────── COMPACT BAR (fixed; slides in only when large header is gone) ───────── */}
      <div
        aria-hidden={!compact}
        className={`fixed inset-x-0 top-0 z-50 will-change-transform ${
          compact
            ? "visible translate-y-0 transition-[transform,visibility] duration-300 ease-out"
            : "invisible -translate-y-full transition-none"
        }`}
      >
        <div className="glass-header relative border-b border-white/70 shadow-[0_8px_30px_rgba(59,130,246,0.18)] backdrop-blur-xl backdrop-saturate-150">
          <div className="container-x flex items-center gap-3 py-1.5">
            <div className="shrink-0">
              <Logo width={56} />
            </div>

            <nav
              aria-label="Main compact"
              className="mx-auto hidden flex-1 items-center justify-center gap-8 md:flex"
            >
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className={navLinkClass(n.href)}
                >
                  {n.label}
                </Link>
              ))}
            </nav>

            {renderActions(20, true)}
          </div>

          {/* Search dropdown (desktop) */}
          <div
            className={`glass-header absolute inset-x-0 top-full hidden border-b border-white/60 shadow-lg backdrop-blur-xl transition-[opacity,transform] duration-300 md:block ${
              compact && searchOpen
                ? "translate-y-0 opacity-100"
                : "pointer-events-none invisible -translate-y-2 opacity-0"
            }`}
          >
            <form
              action="/shop"
              role="search"
              className="container-x mx-auto max-w-2xl py-3"
            >
              <label htmlFor="compact-search" className="sr-only">
                Search toys
              </label>
              <div className="relative">
                <input
                  id="compact-search"
                  name="q"
                  type="search"
                  autoFocus={searchOpen}
                  placeholder="Search toys..."
                  className="input rounded-full bg-white/90 pr-11 text-navy placeholder:text-navy/50"
                />
                <button
                  className="absolute right-1.5 top-1.5 rounded-full bg-sky p-1.5 text-white transition hover:scale-105 hover:bg-blue-600"
                  aria-label="Search"
                >
                  <Search size={18} />
                </button>
              </div>
            </form>
          </div>

          {open && compact && mobileMenu("compact")}
        </div>
      </div>
    </>
  );
}