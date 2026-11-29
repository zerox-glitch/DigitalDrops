import { requireOwner, csrfToken } from "@/lib/admin";
import { q } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { CouponManager } from "@/components/admin/CouponManager";

export const dynamic = "force-dynamic";

export default async function AdminCoupons() {
  await requireOwner();
  const [coupons, csrf, settings] = await Promise.all([
    q<any>("SELECT * FROM coupons ORDER BY created_at DESC"),
    csrfToken(),
    getSettings(),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-extrabold text-navy">Coupons</h2>
        <p className="text-[12px] text-slate-500">Owner-only. Codes work instantly at checkout.</p>
      </div>
      <CouponManager coupons={coupons.rows} csrf={csrf} currencySymbol={settings.currencySymbol} />
    </div>
  );
}
