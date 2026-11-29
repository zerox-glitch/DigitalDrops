import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms, licence & privacy",
  description: "The personal licence, refund policy and privacy notes for Digital Drops digital products.",
  alternates: { canonical: "/terms" },
};

export default async function TermsPage() {
  const settings = await getSettings();

  const sections = [
    {
      id: "licence",
      title: "Personal licence",
      body: [
        "When you buy a product you get a lifetime, non-transferable licence to use it for personal projects. You can print it, use it on your own devices, and adapt it for your own workflow.",
        "You may not resell, redistribute, sublicense or include the source files in a product you sell. Team and commercial licences are available — email us with the product name and how many people need access.",
      ],
    },
    {
      id: "delivery",
      title: "Delivery",
      body: [
        "All products are digital and delivered instantly. Download links appear on the confirmation page and are emailed to the address you check out with.",
        "Links stay valid for 30 days; after that you can regenerate them any time from your account library.",
      ],
    },
    {
      id: "refunds",
      title: "Refunds",
      body: [
        "If a file is broken, mislabelled or not what was described, write to us within 30 days and we will fix it or refund you in full.",
        "Because digital files can be copied, change-of-mind refunds on downloaded products are handled case by case. We would rather keep you happy than argue.",
      ],
    },
    {
      id: "payments",
      title: "Payments & tax",
      body: [
        `Prices are listed in ${settings.currency}. Card details are handled by our payment processor — we never see or store them.`,
        "Where tax applies, it is calculated and shown at checkout before you pay.",
      ],
    },
    {
      id: "privacy",
      title: "Privacy",
      body: [
        "We store the minimum needed to deliver your purchase: your email, name, order history and download records. Passwords are hashed, never stored in plain text.",
        "We do not sell or rent your data. Newsletter subscribers receive one email a month and can unsubscribe from any email in one click.",
        "You can ask us to export or delete your account data at any time by emailing support.",
      ],
    },
    {
      id: "updates",
      title: "Updates & support",
      body: [
        "Every purchase includes free lifetime updates. When we revise a product, the new version appears in your library automatically.",
        `Support is included with every order: ${settings.supportEmail}.`,
      ],
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="The fine print, in plain English"
        title="Terms, licence & privacy"
        description="No thirty-page legal wall. The rules that actually matter, written the way we'd explain them over coffee."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Terms" }]}
      />
      <section className="container-drops grid gap-8 py-10 sm:py-14 lg:grid-cols-[220px_1fr]">
        <aside className="h-fit rounded-2xl border border-mist bg-white p-4 lg:sticky lg:top-24">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">On this page</p>
          <ul className="mt-2 space-y-1">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="block rounded-lg px-2 py-1.5 text-[13px] text-slate-600 transition hover:bg-mist hover:text-royal">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </aside>
        <div className="max-w-2xl space-y-8">
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24">
              <h2 className="font-display text-xl font-bold text-navy">{section.title}</h2>
              <div className="prose-drop mt-2 text-[14px]">
                {section.body.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
          <p className="rounded-xl bg-mist/50 p-4 text-[12px] text-slate-500">
            Last updated {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}. Questions about
            any of this? <a href="/contact" className="font-semibold text-royal hover:underline">Message us</a>.
          </p>
        </div>
      </section>
    </>
  );
}
