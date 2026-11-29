import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { AccountDashboard } from "@/components/account/Library";
import { getSessionUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { createDownloadToken, getOrdersForEmail } from "@/lib/store";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My library",
  robots: { index: false },
};

export default async function AccountPage() {
  const user = await getSessionUser();
  if (!user) redirect("/account/login");

  const settings = await getSettings();
  const orders = await getOrdersForEmail(user.email);

  const library: any[] = [];
  const seen = new Set<string>();
  for (const order of orders) {
    for (const item of order.items) {
      if (seen.has(item.product_id)) continue;
      seen.add(item.product_id);
      const token = await createDownloadToken(order.id, item.product_id, 24 * 30);
      library.push({
        productId: item.product_id,
        title: item.title,
        slug: item.product_slug ?? "",
        token,
        orderNumber: order.number,
        date: order.created_at,
        price: item.price_cents,
        cover: item.cover,
        format: item.file_name?.split(".").pop()?.toUpperCase() || "PDF",
      });
    }
  }

  const ordersForUi = orders.map((o: any) => ({
    id: o.id,
    number: o.number,
    total_cents: o.total_cents,
    created_at: o.created_at,
    items: o.items.map((i: any) => ({ title: i.title, price_cents: i.price_cents })),
  }));

  void q;

  return (
    <>
      <PageHeader
        eyebrow="Your account"
        title={`Welcome back${user.name ? `, ${user.name.split(" ")[0]}` : ""}`}
        description="Every file you own, every order you've placed, all in one place."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Account" }]}
      />
      <section className="container-drops py-8 sm:py-12">
        <AccountDashboard
          user={{ name: user.name, email: user.email }}
          library={library}
          orders={ordersForUi}
          currencySymbol={settings.currencySymbol}
        />
      </section>
    </>
  );
}
