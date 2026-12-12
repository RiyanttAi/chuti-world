"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

// ⬇️ Change these file names to match the files in src/heroimages
import hero1 from "@/heroimages/hero1.png";
import hero2 from "@/heroimages/hero2.png";
import hero3 from "@/heroimages/hero3.png";

type Slide = {
  src: StaticImageData;
  alt: string;
  eyebrow: string;
  title: string;
  text: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  /** "dark" = navy text (for light images), "light" = white text (for dark images) */
  tone?: "dark" | "light";
  /** CSS object-position: which part of the image stays visible when cropped */
  position?: string;
};

// ✏️ Edit the text, links and buttons of each slide here
const SLIDES: Slide[] = [
  {
    src: hero1,
    alt: "Teddy bear, rocket, building blocks and toy cars",
    eyebrow: "Welcome to Chuti World",
    title: "Toys that bring big smiles",
    text: "Remote control cars, drones, robots and more, delivered from Madurai.",
    primary: { label: "Shop now", href: "/shop" },
    secondary: { label: "Contact us", href: "/contact" },
    tone: "dark",
    position: "right center",
  },
  {
    src: hero2,
    alt: "Toys for every age",
    eyebrow: "For every age",
    title: "Find the perfect toy",
    text: "From little hands to big kids, pick toys that match their age and interests.",
    primary: { label: "Browse toys", href: "/shop" },
    secondary: { label: "About us", href: "/about-us" },
    tone: "dark",
    position: "right center",
  },
  {
    src: hero3,
    alt: "New toys",
    eyebrow: "Just in",
    title: "Fresh toys, new fun",
    text: "See the latest toys added to our store.",
    primary: { label: "New arrivals", href: "/shop?sort=newest" },
    secondary: { label: "Contact us", href: "/contact" },
    tone: "dark",
    position: "right center",
  },
];

const DURATION = 500; // slide animation (ms)
const INTERVAL = 3000; // time each slide stays (ms)

export function HeroCarousel() {
  const count = SLIDES.length;
  // Clone last slide to the front and first slide to the end for a seamless loop
  const extended = [SLIDES[count - 1], ...SLIDES, SLIDES[0]];

  const [pos, setPos] = useState(1); // position inside `extended`
  const [animate, setAnimate] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [kbFocus, setKbFocus] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [reduce, setReduce] = useState(false);

  const posRef = useRef(1);
  const busy = useRef(false);
  const settleTimer = useRef<number | undefined>(undefined);
  const durRef = useRef(DURATION);
  const touchX = useRef<number | null>(null);

  const dur = reduce ? 0 : DURATION;
  durRef.current = dur;

  const active = (((pos - 1) % count) + count) % count;
  const paused = hovered || kbFocus || userPaused;

  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    return () => window.clearTimeout(settleTimer.current);
  }, []);

  /* After sliding onto a clone, jump (without animation) to the real slide */
  const settle = useCallback(() => {
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => {
      if (posRef.current > count || posRef.current < 1) {
        posRef.current = posRef.current > count ? 1 : count;
        setAnimate(false);
        setPos(posRef.current);
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            setAnimate(true);
            busy.current = false;
          })
        );
      } else {
        busy.current = false;
      }
    }, durRef.current + 30);
  }, [count]);

  const slideTo = useCallback(
    (target: number) => {
      if (busy.current || target === posRef.current) return;
      busy.current = true;
      posRef.current = target;
      setAnimate(true);
      setPos(target);
      settle();
    },
    [settle]
  );

  const next = useCallback(() => slideTo(posRef.current + 1), [slideTo]);
  const prev = useCallback(() => slideTo(posRef.current - 1), [slideTo]);

  /* Auto-play: restarts after every slide change */
  useEffect(() => {
    if (paused || count < 2) return;
    const t = window.setTimeout(next, INTERVAL);
    return () => window.clearTimeout(t);
  }, [active, paused, count, next]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured offers"
      className="relative w-full overflow-hidden bg-cream"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => setKbFocus(e.target.matches(":focus-visible"))}
      onBlur={() => setKbFocus(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") prev();
        if (e.key === "ArrowRight") next();
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
        touchX.current = null;
      }}
    >
      <h1 className="sr-only">Chuti World – toys that bring big smiles</h1>

      {/* Fixed responsive height: clamp(minimum, preferred, maximum) */}
      <div className="relative h-[clamp(260px,32vw,450px)] w-full">
        <div
          className="flex h-full"
          style={{
            transform: `translateX(-${pos * 100}%)`,
            transition: animate && dur ? `transform ${dur}ms cubic-bezier(0.22, 0.61, 0.36, 1)` : "none",
          }}
        >
          {extended.map((s, i) => {
            const idx = (i - 1 + count) % count; // which real slide this is (clones included)
            const current = idx === active;
            const light = s.tone === "light";
            return (
              <div
                key={i}
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} of ${count}`}
                aria-hidden={!current}
                className="relative h-full w-full shrink-0"
              >
                <Image
                  src={s.src}
                  alt={s.alt}
                  fill
                  sizes="100vw"
                  priority={i === 1}
                  placeholder="blur"
                  className="object-cover"
                  style={{ objectPosition: s.position ?? "right center" }}
                />

                {/* Soft scrim so the text is readable on the left */}
                <div
                  aria-hidden
                  className={`absolute inset-0 ${
                    light
                      ? "bg-gradient-to-r from-navy/80 via-navy/40 to-transparent"
                      : "bg-gradient-to-r from-white/90 via-white/50 to-transparent md:via-white/25"
                  }`}
                />

                {/* Left-side text + buttons */}
                <div className="container-x relative flex h-full items-center">
                  <div
                    className={`max-w-[15rem] transition-all duration-700 motion-reduce:transition-none sm:max-w-md lg:max-w-xl ${
                      current ? "translate-y-0 opacity-100 delay-300" : "translate-y-4 opacity-0"
                    }`}
                  >
                    <p className="text-[11px] font-extrabold uppercase tracking-widest text-coral sm:text-sm">
                      {s.eyebrow}
                    </p>
                    <h2
                      className={`mt-1.5 text-2xl font-extrabold leading-tight sm:mt-2 sm:text-4xl lg:text-5xl ${
                        light ? "text-white" : "text-navy"
                      }`}
                    >
                      {s.title}
                    </h2>
                    <p
                      className={`mt-2 text-sm font-semibold sm:mt-4 sm:text-lg ${
                        light ? "text-white/90" : "text-navy/80"
                      }`}
                    >
                      {s.text}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2 sm:mt-7 sm:gap-3">
                      {/* Primary button: navy */}
                      <Link
                        href={s.primary.href}
                        tabIndex={current ? 0 : -1}
                        className="btn bg-navy px-5 py-2.5 text-sm text-white shadow-soft transition hover:bg-sky sm:px-7 sm:py-3 sm:text-lg"
                      >
                        {s.primary.label}
                      </Link>
                      {/* Secondary button: unchanged (white) */}
                      {s.secondary && (
                        <Link
                          href={s.secondary.href}
                          tabIndex={current ? 0 : -1}
                          className="btn bg-white px-5 py-2.5 text-sm text-navy shadow-soft hover:brightness-95 sm:px-7 sm:py-3 sm:text-lg"
                        >
                          {s.secondary.label}
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {count > 1 && (
          <>
            {/* Arrows */}
            <button
              type="button"
              aria-label="Previous slide"
              onClick={prev}
              className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/80 p-2.5 text-navy shadow-lg backdrop-blur transition hover:scale-110 hover:bg-white md:block"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={next}
              className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/80 p-2.5 text-navy shadow-lg backdrop-blur transition hover:scale-110 hover:bg-white md:block"
            >
              <ChevronRight size={24} />
            </button>

            {/* Dots */}
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
              {SLIDES.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === active}
                  onClick={() => slideTo(i + 1)}
                  className={`h-2.5 rounded-full shadow transition-all duration-300 ${
                    i === active ? "w-8 bg-sky" : "w-2.5 bg-navy/30 hover:bg-navy/60"
                  }`}
                />
              ))}
            </div>

            {/* Pause / play */}
            <button
              type="button"
              aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
              onClick={() => setUserPaused((v) => !v)}
              className="absolute bottom-3 right-3 rounded-full bg-white/80 p-2 text-navy shadow backdrop-blur transition hover:bg-white"
            >
              {userPaused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          </>
        )}
      </div>
    </section>
  );
}