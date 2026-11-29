import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { ContactDecor, ContactForm, FaqAccordion } from "@/components/contact/ContactForm";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & FAQ",
  description:
    "Questions about delivery, refunds, licensing or downloads? Contact Digital Drops — a real person replies within one working day.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getSettings();

  const faq = [
    ...settings.faq,
    { q: "Still stuck?", a: `Email ${settings.supportEmail} and include your order number — we'll sort it out.` },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Say hello"
        title="Talk to a person, not a bot"
        description="Delivery questions, licence queries, custom work — it all lands in the same inbox, and a human reads every one."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />

      <section className="container-drops py-10 sm:py-14">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
          <div id="newsletter" className="scroll-mt-24">
            <ContactForm supportEmail={settings.supportEmail} />
          </div>
          <ContactDecor />
        </div>
      </section>

      <section id="faq" className="scroll-mt-24 border-t border-mist bg-mist/30 py-12 sm:py-16">
        <div className="container-drops grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">Frequently asked</h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
              The six questions we get most. If yours isn&apos;t here, the form above works.
            </p>
          </div>
          <FaqAccordion items={faq} />
        </div>
      </section>
    </>
  );
}
