
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Heart,
  ShieldCheck,
  Sparkles,
  Smile,
  Gift,
  Star,
  Rocket,
  PartyPopper,
  Rainbow,
  ShoppingBag,
  Truck,
  Lightbulb,
} from 'lucide-react';
import { BUSINESS } from '@/config/business';

export const metadata: Metadata = {
  title: 'About Us | CHUTI WORLD',
  description:
    'Discover CHUTI WORLD – a colourful destination for exciting toys, playful discoveries and happy childhood memories.',
};

const features = [
  {
    number: '01',
    title: 'Imagination Starts Here',
    description:
      'Discover exciting toys that inspire creativity, curiosity and endless adventures. Every little toy opens up a world of possibilities.',
    icon: Lightbulb,
    color: 'bg-[#E4F1FF]',
    iconColor: 'bg-[#3A86FF]',
    textColor: 'text-[#2865C0]',
  },
  {
    number: '02',
    title: 'Shopping Made Simple',
    description:
      'Enjoy a convenient shopping experience with easy browsing, clear product details and a simple ordering process.',
    icon: ShoppingBag,
    color: 'bg-[#E7F8EE]',
    iconColor: 'bg-[#36B982]',
    textColor: 'text-[#21815E]',
  },
  {
    number: '03',
    title: 'Joy in Every Moment',
    description:
      'From everyday surprises to special gifts, we believe every toy has the power to create a wonderful childhood memory.',
    icon: Heart,
    color: 'bg-[#FFF0F2]',
    iconColor: 'bg-[#FF7189]',
    textColor: 'text-[#D94E6D]',
  },
];

const highlights = [
  { icon: ShieldCheck, title: 'Easy Shopping', color: 'text-[#3A86FF]' },
  { icon: Gift, title: 'Perfect Gifts', color: 'text-[#FF7189]' },
  { icon: Truck, title: 'Delivery Convenience', color: 'text-[#36B982]' },
];

export default function AboutUsPage() {
  return (
    <main className="overflow-hidden bg-[#FFFDF7] text-[#1D3557]">

      {/* HERO */}
      <section className="container-x pt-6 sm:pt-10">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#537FE8] via-[#788CEB] to-[#A98DE0] px-6 py-16 text-white shadow-xl sm:px-12 sm:py-24 lg:px-16">

          <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#FFE08A]/30 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#FF91AE]/30 blur-3xl" />
          <div className="absolute right-[35%] top-12 h-32 w-32 rounded-full bg-white/10 blur-3xl" />

          <Star className="absolute right-[13%] top-12 h-9 w-9 animate-pulse fill-[#FFE08A] text-[#FFE08A]" />
          <Sparkles className="absolute right-[35%] top-[38%] h-8 w-8 animate-pulse text-white/80" />
          <Star className="absolute bottom-16 right-[8%] h-7 w-7 fill-[#FFD6E3] text-[#FFD6E3]" />

          <div className="relative z-10 max-w-3xl">

            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-5 py-2.5 backdrop-blur-md">
              <Sparkles size={16} className="text-[#FFE08A]" />
              <span className="text-xs font-extrabold uppercase tracking-[0.18em]">
                Welcome to CHUTI WORLD
              </span>
            </div>

            <h1 className="text-4xl font-black leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl">
              Little Hands.
              <br />
              <span className="text-[#FFE08A]">Big Dreams.</span>
              <br />
              Endless Smiles.
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-white/90 sm:text-lg">
              Welcome to a world where imagination comes alive.
              Explore exciting toys, discover new adventures and
              make every little moment unforgettable.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <Link
                href="/contact"
                className="group inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-extrabold text-[#5375C5] shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-[#FFF0C9] hover:shadow-2xl"
              >
                Connect with us 
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <div className="flex items-center gap-2 text-sm font-semibold text-white/90">
                <Heart size={17} className="fill-[#FFD6E3] text-[#FFD6E3]" />
                Play. Explore. Imagine.
              </div>
            </div>
          </div>

          {/* HERO DECORATION */}
          <div className="absolute bottom-12 right-16 hidden lg:block">
            <div className="flex h-44 w-44 rotate-6 items-center justify-center rounded-[2.5rem] border border-white/30 bg-white/15 shadow-2xl backdrop-blur-lg transition-transform duration-500 hover:rotate-0">
              <Gift size={82} strokeWidth={1.4} className="text-[#FFE08A]" />
            </div>
            <div className="absolute -right-5 -top-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF91AE] shadow-lg">
              <Star size={25} fill="white" className="text-white" />
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="container-x py-20 sm:py-28">
        <div className="mx-auto max-w-3xl text-center">

          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-3xl bg-[#FFF0C9] text-[#E6A51D] shadow-lg shadow-yellow-100 transition-transform duration-300 hover:rotate-12 hover:scale-110">
            <Smile size={34} />
          </div>

          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#3A86FF]">
            A Little About Us
          </p>

          <h2 className="mt-4 text-3xl font-black leading-tight sm:text-5xl">
            More Than Toys.
            <br />
            <span className="text-[#3A86FF]">A World of Happiness.</span>
          </h2>

          <p className="mt-7 text-base leading-8 text-[#64788B] sm:text-lg">
            CHUTI WORLD is your destination for fun, imagination
            and playful discoveries. Based in Madurai, we bring
            together a collection of exciting toys designed to
            make playtime special and gift-giving memorable.
          </p>

          <p className="mt-4 text-base leading-8 text-[#64788B]">
            Whether you are looking for an exciting new toy, a
            thoughtful surprise or something to brighten a child&apos;s
            day, we want every shopping experience to feel simple,
            enjoyable and welcoming.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {[
              ['Fun', 'bg-[#E6F2FF] text-[#3278CF]'],
              ['Creativity', 'bg-[#FFF0C9] text-[#B58219]'],
              ['Happiness', 'bg-[#FFE9ED] text-[#D94E6D]'],
              ['Discovery', 'bg-[#E5F8EF] text-[#21815E]'],
            ].map(([label, style]) => (
              <span
                key={label}
                className={`rounded-full px-5 py-2.5 text-sm font-bold ${style}`}
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* OUR VALUES */}
      <section className="container-x pb-20 sm:pb-28">

        <div className="mb-12 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#FFF0C9] px-4 py-2 text-xs font-extrabold uppercase tracking-widest text-[#B58219]">
            <PartyPopper size={15} />
            What Makes Us Special
          </div>

          <h2 className="text-3xl font-black tracking-tight sm:text-5xl">
            The Joy Behind Every Toy
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#718397] sm:text-base">
            We believe great play experiences begin with
            imagination, thoughtful choices and a little happiness.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.number}
                className={`group relative overflow-hidden rounded-[2rem] border border-white ${feature.color} p-8 shadow-sm transition-all duration-500 hover:-translate-y-2 hover:shadow-xl`}
              >
                <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/50 transition-transform duration-700 group-hover:scale-150" />

                <div className="relative z-10 flex items-center justify-between">
                  <div className={`flex h-16 w-16 items-center justify-center rounded-2xl ${feature.iconColor} text-white shadow-lg transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110`}>
                    <Icon size={30} strokeWidth={1.8} />
                  </div>

                  <span className="text-4xl font-black text-black/[0.07]">
                    {feature.number}
                  </span>
                </div>

                <div className="relative z-10">
                  <h3 className={`mt-8 text-2xl font-extrabold ${feature.textColor}`}>
                    {feature.title}
                  </h3>

                  <p className="mt-4 text-sm leading-8 text-[#60758A]">
                    {feature.description}
                  </p>

                  <div className="mt-8 h-1.5 w-12 rounded-full bg-white transition-all duration-500 group-hover:w-24 group-hover:bg-current" />
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* BRAND PROMISE */}
      <section className="container-x pb-20">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#E9DFFF] via-[#E8F2FF] to-[#FFF0CE] px-6 py-16 text-center sm:px-12 sm:py-20">

          <div className="absolute -left-12 -top-12 h-48 w-48 rounded-full bg-[#B8A1F7]/30 blur-2xl" />
          <div className="absolute -bottom-20 -right-12 h-60 w-60 rounded-full bg-[#FFD166]/40 blur-2xl" />

          <Star className="absolute left-[12%] top-12 h-8 w-8 animate-pulse fill-[#FFD166] text-[#E5AF31]" />
          <Sparkles className="absolute right-[12%] top-16 h-8 w-8 animate-pulse text-[#8C70DA]" />
          <Heart className="absolute bottom-12 left-[20%] h-7 w-7 animate-pulse fill-[#FF7189] text-[#FF7189]" />

          <div className="relative mx-auto max-w-2xl">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-white text-[#FF7189] shadow-xl shadow-pink-200/50">
              <Heart size={33} fill="currentColor" />
            </div>

            <p className="mt-7 text-xs font-extrabold uppercase tracking-[0.22em] text-[#8063C9]">
              Our Promise
            </p>

            <h2 className="mt-4 text-3xl font-black leading-tight sm:text-5xl">
              Small Toys.
              <br />
              <span className="text-[#FF7189]">Big Memories.</span>
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-[#64788B]">
              A little toy can create a big moment. We want every
              discovery, surprise and playful adventure to become
              a happy memory worth remembering.
            </p>

            <div className="mt-8 inline-flex items-center gap-2 rounded-full bg-white/80 px-6 py-3 text-sm font-bold text-[#8063C9] shadow-sm">
              <Rainbow size={18} />
              Making Playtime Magical
            </div>
          </div>
        </div>
      </section>

      {/* SHOPPING HIGHLIGHTS */}
      <section className="container-x pb-20">
        <div className="grid gap-4 sm:grid-cols-3">
          {highlights.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="flex items-center justify-center gap-3 rounded-2xl border border-[#E9EDF2] bg-white px-5 py-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <Icon size={25} className={item.color} />
                <span className="text-sm font-bold text-[#1D3557]">
                  {item.title}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="container-x pb-20">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#FF7189] via-[#F47E9C] to-[#A98DE0] px-7 py-12 text-white shadow-xl shadow-pink-200/40 sm:px-12 sm:py-16">

          <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-white/15 blur-2xl" />
          <Star className="absolute right-[15%] top-10 h-8 w-8 animate-pulse fill-[#FFD166] text-[#FFD166]" />
          <Sparkles className="absolute bottom-10 right-[35%] h-7 w-7 animate-pulse text-white/80" />

          <div className="relative z-10 flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">

            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-sm font-extrabold text-white/90">
                <Rocket size={18} />
                WE&apos;RE HERE TO HELP
              </div>

              <h2 className="mt-4 text-3xl font-black sm:text-4xl">
                Let&apos;s Make Someone Smile!
              </h2>

              <p className="mt-4 text-sm leading-7 text-white/90 sm:text-base">
                Have a question or need help finding the right toy?
                We would love to hear from you.
              </p>
            </div>

            <Link
              href="/contact"
              className="group inline-flex shrink-0 items-center gap-3 rounded-full bg-white px-8 py-4 text-sm font-extrabold text-[#D94E6D] shadow-xl transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:bg-[#FFF0C9]"
            >
              Contact Us
              <ArrowRight
                size={18}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}
