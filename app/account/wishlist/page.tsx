import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { WishlistView } from "@/components/account/WishlistView";
import { getSessionUser } from "@/lib/auth";
import { wishlistFor } from "@/lib/store";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Wishlist",
  robots: { index: false },
};

export default async function WishlistPage() {
  const user = await getSessionUser();
  const [products, settings] = await Promise.all([
    user ? wishlistFor(user.id) : Promise.resolve([]),
    getSettings(),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="Saved for later"
        title="Your wishlist"
        description={
          user
            ? "The products you've marked. Saved to your account and on this device."
            : "Saved on this device. Create an account to keep it in sync everywhere."
        }
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Wishlist" }]}
      />
      <section className="container-drops py-8 sm:py-12">
        <WishlistView products={products} currencySymbol={settings.currencySymbol} loggedIn={!!user} />
      </section>
    </>
  );
}
