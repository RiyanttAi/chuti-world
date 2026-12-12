import Link from "next/link";
import { BadgeCheck, ShieldCheck, Smile, Truck } from "lucide-react";

const FEATURES = [
  { Icon: BadgeCheck, title: "Original Products", sub: "Genuine, quality-checked toys" },
  { Icon: Truck, title: "Fast Delivery", sub: "From Madurai to your door" },
  { Icon: Smile, title: "Friendly Support", sub: "Call or email, we're happy to help" },
  { Icon: ShieldCheck, title: "Secure Payments", sub: "Razorpay & Cash on Delivery" },
];

const AGES = [
  { big: "0-12", unit: "Months", bg: "#F7C03B", num: "#E8424A", label: "#1B2A4A", href: "/shop?age=0-12-months" },
  { big: "1-3", unit: "Years", bg: "#E8424A", num: "#F7C03B", label: "#1B2A4A", href: "/shop?age=1-3" },
  { big: "4-7", unit: "Years", bg: "#CFDB45", num: "#E8424A", label: "#1B2A4A", href: "/shop?age=4-7" },
  { big: "8-10", unit: "Years", bg: "#2A6DA8", num: "#F7C03B", label: "#FFFFFF", href: "/shop?age=8-10" },
  { big: "11-14", unit: "Years", bg: "#FF8A00", num: "#FFF1C2", label: "#1B2A4A", href: "/shop?age=11-14" },
  { big: "14+", unit: "Years", bg: "#F08CBB", num: "#FFF1C2", label: "#1B2A4A", href: "/shop?age=14-plus" },
];

/* Repeat each set so the strip is wider than any screen, then render the
   whole group twice. The track moves exactly -50%, so the loop is seamless. */
const featureLoop = [...FEATURES, ...FEATURES];
const ageLoop = [...AGES, ...AGES];

function FeatureGroup({ hidden }: { hidden?: boolean }) {
  return (
    <div className="flex shrink-0" aria-hidden={hidden || undefined}>
      {featureLoop.map(({ Icon, title, sub }, i) => (
        <div
          key={i}
          className="flex w-[260px] shrink-0 flex-col items-center border-r border-white/35 px-6 py-8 text-center text-white sm:w-[300px]"
        >
          <span className="grid h-12 w-12 place-items-center rounded-full bg-white/15 ring-1 ring-white/40">
            <Icon size={26} aria-hidden />
          </span>
          <h3 className="mt-3 text-lg font-extrabold tracking-wide text-white">{title}</h3>
          <p className="mt-1 text-sm font-medium text-white/90">{sub}</p>
        </div>
      ))}
    </div>
  );
}

function AgeGroup({ hidden }: { hidden?: boolean }) {
  return (
    <div className="flex shrink-0" aria-hidden={hidden || undefined}>
      {ageLoop.map((a, i) => (
        <Link
          key={i}
          href={a.href}
          tabIndex={hidden ? -1 : 0}
          aria-label={`Toys for ages ${a.big} ${a.unit}`}
          className="group mr-6 shrink-0 py-4 sm:mr-8"
        >
          <span
            className="grid h-36 w-36 place-items-center rounded-full border-[3px] border-dashed text-center shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 sm:h-44 sm:w-44"
            style={{
              backgroundColor: a.bg,
              borderColor: "rgba(232,66,74,0.85)",
              animation: `bubble-float 3.2s ease-in-out ${(i % 6) * 0.35}s infinite`,
            }}
          >
            <span className="flex flex-col items-center leading-none">
              <span
                className="text-4xl font-extrabold tracking-tight sm:text-5xl"
                style={{ color: a.num, textShadow: "0 2px 0 rgba(0,0,0,0.12)" }}
              >
                {a.big}
              </span>
              <span
                className="mt-1.5 text-sm font-extrabold uppercase tracking-wide sm:text-base"
                style={{ color: a.label }}
              >
                {a.unit}
              </span>
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}

export function HomeMarquees() {
  return (
    <>
      {/* ───── Why we love Chuti World  →  moves RIGHT ───── */}
      <section
        aria-labelledby="why-love"
        className="bg-gradient-to-b from-[#00A896] to-[#009684] pt-10"
      >
        <div className="container-x flex items-center gap-4 sm:gap-8">
          <span className="h-px flex-1 bg-white/70" />
          <h2
            id="why-love"
            className="text-center text-xl font-extrabold uppercase tracking-wider text-white sm:text-3xl"
          >
            Why we love Chuti World
          </h2>
          <span className="h-px flex-1 bg-white/70" />
        </div>

        <div className="marquee marquee-right mt-6" style={{ ["--dur" as string]: "45s" }}>
          <div className="marquee-track">
            <FeatureGroup />
            <FeatureGroup hidden />
          </div>
        </div>
      </section>

      {/* ───── Available for ages  →  moves LEFT ───── */}
      <section aria-labelledby="ages" className="bg-cream py-12">
        <div className="container-x relative text-center">
          <h2
            id="ages"
            className="text-3xl font-extrabold uppercase tracking-wide text-navy sm:text-5xl"
          >
            Available for ages
          </h2>
          <p className="mt-2 text-sm text-navy/80 sm:text-base">
            Perfect toys for every stage of childhood
          </p>
          <Link
            href="/shop"
            className="mt-3 inline-block text-sm font-bold text-coral underline decoration-2 underline-offset-4 hover:text-sky sm:absolute sm:right-4 sm:top-3 sm:mt-0"
          >
            View all
          </Link>
        </div>

        <div className="marquee marquee-left mt-8" style={{ ["--dur" as string]: "38s" }}>
          <div className="marquee-track">
            <AgeGroup />
            <AgeGroup hidden />
          </div>
        </div>
      </section>
    </>
  );
}