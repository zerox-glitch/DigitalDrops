import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { CartView } from "@/components/cart/CartView";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your cart",
  description: "Review your Digital Drops cart before checkout.",
  robots: { index: false },
};

export default async function CartPage() {
  const settings = await getSettings();
  return (
    <>
      <PageHeader
        eyebrow="Almost yours"
        title="Your cart"
        description="Digital products only — no shipping, no waiting. Checkout takes under a minute."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Cart" }]}
      />
      <section className="container-drops py-10 sm:py-14">
        <CartView currencySymbol={settings.currencySymbol} taxPercent={settings.taxPercent} />
      </section>
    </>
  );
}
