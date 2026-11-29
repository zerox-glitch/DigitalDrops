import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { getSettings } from "@/lib/settings";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Secure checkout",
  description: "Complete your Digital Drops order and get instant download access.",
  robots: { index: false },
};

export default async function CheckoutPage() {
  const [settings, user] = await Promise.all([getSettings(), getSessionUser()]);
  return (
    <>
      <PageHeader
        eyebrow="Secure checkout"
        title="Two fields, then it's yours"
        description="No account required. Payments are encrypted and downloads unlock the second your order clears."
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Cart", href: "/cart" },
          { label: "Checkout" },
        ]}
      />
      <section className="container-drops py-10 sm:py-14">
        <CheckoutForm
          currencySymbol={settings.currencySymbol}
          stripeEnabled={Boolean(process.env.STRIPE_SECRET_KEY)}
          user={user ? { name: user.name, email: user.email } : null}
        />
      </section>
    </>
  );
}
