import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Brush, Compass, Gem, Heart, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { DropShape } from "@/components/WaterDrop";
import { StatsRow } from "@/components/home/Hero";
import { getStats } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About the studio",
  description:
    "Digital Drops is a small independent studio making ebooks, templates and toolkits for people who care about the details.",
  alternates: { canonical: "/about" },
};

const VALUES = [
  {
    icon: Gem,
    title: "Quality over volume",
    body: "We ship a handful of products a year. Each one is used on a real project before it's ever listed.",
  },
  {
    icon: Compass,
    title: "Calm by default",
    body: "No countdown timers, no fake scarcity. Just a price, a description and a file that does what it says.",
  },
  {
    icon: Brush,
    title: "Design is the product",
    body: "A worksheet can be beautiful and still be practical. We refuse to choose between the two.",
  },
  {
    icon: Heart,
    title: "Sold to people, not lists",
    body: "Every email is answered by a human. Every refund is a conversation, not a form.",
  },
];

export default async function AboutPage() {
  const stats = await getStats();

  return (
    <>
      <PageHeader
        eyebrow="Our story"
        title="A small studio, a short catalogue, no noise"
        description="Digital Drops started as a shared folder of worksheets between friends. It's still basically that — just with better typography."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "About" }]}
      />

      <section className="container-drops py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_.85fr]">
          <div className="prose-drop max-w-2xl text-[15px]">
            <h2 className="mb-4 font-display text-2xl font-bold text-navy">How this started</h2>
            <p>
              It began with a spreadsheet. A friend was launching a small ceramics business and needed a launch plan,
              a pricing sheet and something that looked good enough to send to a stockist. We made all three in a
              weekend, and she sold out in nine days.
            </p>
            <p>
              Word got around. Then a photographer asked for presets, then a designer asked for the UI kit, then
              someone asked if we&apos;d teach the type stuff properly. Every product here exists because somebody asked
              for it, and we said yes before we were sure we could do it well.
            </p>
            <p>
              We kept the catalogue small on purpose. Six categories, a dozen products, and a rule we don&apos;t break:
              if we wouldn&apos;t use it on paid work, it doesn&apos;t ship. That means the shop is quiet most months and
              very good when it isn&apos;t.
            </p>

            <h2 className="mb-4 mt-8 font-display text-2xl font-bold text-navy">How we work</h2>
            <p>
              Everything is made in-house, in the open, on real deadlines. Files are tested on a phone, a tablet, a
              printer and an old laptop before they go live. When something is wrong, we fix it and everyone who bought
              it gets the new version free — automatically, forever.
            </p>
          </div>

          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-navy via-ocean to-royal p-7 text-white">
              <div aria-hidden className="absolute -right-8 -top-8 size-40 rounded-full bg-sky/25 blur-2xl" />
              <DropShape size={64} idle />
              <p className="mt-5 font-display text-xl font-bold leading-snug">
                &ldquo;Make the small thing properly and people will notice.&rdquo;
              </p>
              <p className="mt-3 text-xs text-slate-400">The only rule on the studio wall</p>
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  aria-hidden
                  className="absolute rounded-full border border-white/10"
                  style={{ width: 100 + i * 70, height: 100 + i * 70, right: -20 - i * 20, bottom: -30 - i * 20 }}
                />
              ))}
            </div>

            <div className="rounded-[26px] border border-mist bg-mist/40 p-6">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-navy">
                <Sparkles size={15} className="text-royal" /> What you get, every time
              </h3>
              <ul className="mt-3 space-y-2 text-[13px] text-slate-600">
                {[
                  "Instant download, no waiting for approval",
                  "Print and tablet versions where it matters",
                  "Free lifetime updates to every edition",
                  "A real person answering your questions",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-aqua" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-mist bg-white py-12">
        <div className="container-drops">
          <h2 className="font-display text-2xl font-bold text-navy">What we believe</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value) => (
              <div key={value.title} className="rounded-2xl border border-mist bg-mist/20 p-5">
                <span className="grid size-10 place-items-center rounded-xl bg-white text-royal shadow-sm">
                  <value.icon size={18} />
                </span>
                <h3 className="mt-3 text-sm font-bold text-navy">{value.title}</h3>
                <p className="mt-1 text-[12.5px] leading-relaxed text-slate-500">{value.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-drops py-12">
        <StatsRow stats={stats} />
      </section>

      <section className="container-drops pb-16">
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-navy via-ocean to-royal px-6 py-12 text-center text-white sm:px-12">
          <div aria-hidden className="absolute inset-0">
            <div className="absolute left-1/2 top-0 size-72 -translate-x-1/2 rounded-full bg-sky/20 blur-[90px]" />
          </div>
          <div className="relative mx-auto max-w-lg">
            <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Start with something good</h2>
            <p className="mt-3 text-sm text-slate-300">
              Pick one product. If it isn&apos;t right, tell us and we&apos;ll make it right. That&apos;s the whole pitch.
            </p>
            <Link href="/shop" className="btn btn-primary mt-6">
              Browse the collection <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
