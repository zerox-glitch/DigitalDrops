"use client";

import { useActionState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { saveCoupon, deleteCoupon, type ActionState } from "@/app/admin/actions";
import { Badge, Field, FormMessage, Panel, SubmitButton } from "@/components/admin/ui";
import { money } from "@/lib/money";

type Coupon = {
  code: string;
  type: string;
  value: number;
  min_subtotal_cents: number;
  expires_at: string | null;
  max_uses: number;
  uses: number;
  active: boolean;
};

export function CouponManager({ coupons, csrf, currencySymbol }: { coupons: Coupon[]; csrf: string; currencySymbol: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveCoupon, null);

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
      <Panel title="Coupons" description="Percentage or fixed-amount codes, with expiry and usage caps">
        <div className="space-y-2">
          {coupons.map((coupon) => {
            const expired = coupon.expires_at && new Date(coupon.expires_at).getTime() < Date.now();
            const exhausted = coupon.max_uses > 0 && coupon.uses >= coupon.max_uses;
            return (
              <div key={coupon.code} className="flex flex-wrap items-center gap-3 rounded-xl border border-mist p-3">
                <span className="rounded-lg bg-mist px-2.5 py-1 font-mono text-[12px] font-bold tracking-wider text-royal">
                  {coupon.code}
                </span>
                <span className="text-[12.5px] font-semibold text-navy">
                  {coupon.type === "percent" ? `${coupon.value}% off` : `${money(coupon.value, currencySymbol)} off`}
                </span>
                <span className="text-[11px] text-slate-500">
                  {coupon.uses}
                  {coupon.max_uses > 0 ? ` / ${coupon.max_uses}` : ""} uses
                  {coupon.min_subtotal_cents > 0 && ` · min ${money(coupon.min_subtotal_cents, currencySymbol)}`}
                </span>
                <span className="ml-auto flex items-center gap-2">
                  {expired && <Badge tone="rose">Expired</Badge>}
                  {exhausted && !expired && <Badge tone="amber">Used up</Badge>}
                  {!expired && !exhausted && <Badge tone="green">Active</Badge>}
                  <form action={deleteCoupon}>
                    <input type="hidden" name="csrf" value={csrf} />
                    <input type="hidden" name="code" value={coupon.code} />
                    <button aria-label={`Delete ${coupon.code}`} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500">
                      <Trash2 size={13} />
                    </button>
                  </form>
                </span>
              </div>
            );
          })}
          {coupons.length === 0 && <p className="py-6 text-center text-[12px] text-slate-400">No coupons yet.</p>}
        </div>
      </Panel>

      <Panel title="New / update coupon">
        <form action={action} className="space-y-3">
          <input type="hidden" name="csrf" value={csrf} />
          <FormMessage state={state} />
          <Field label="Code" name="code" required placeholder="DROP20" hint="Uppercase, no spaces. Re-using a code updates it." />
          <Field label="Type">
            <select name="type" className="field !py-2.5 !text-[13px]">
              <option value="percent">Percentage off</option>
              <option value="fixed">Fixed amount off (cents)</option>
            </select>
          </Field>
          <Field label="Value" name="value" type="number" min="1" required defaultValue="10" hint="10 = 10% or 10 cents depending on type." />
          <Field label={`Minimum subtotal (${currencySymbol})`} name="minSubtotal" type="number" step="0.01" min="0" defaultValue="0" />
          <Field label="Max uses (0 = unlimited)" name="maxUses" type="number" min="0" defaultValue="0" />
          <Field label="Expires on" name="expires" type="date" />
          <SubmitButton pending={pending} className="w-full">
            <Plus size={14} /> Save coupon
          </SubmitButton>
        </form>
      </Panel>
    </div>
  );
}
