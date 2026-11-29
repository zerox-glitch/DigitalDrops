"use client";

import { useActionState } from "react";
import { Save } from "lucide-react";
import { saveContent, type ActionState } from "@/app/admin/actions";
import { Field, FormMessage, Panel, SubmitButton, Toggle } from "@/components/admin/ui";
import type { Settings } from "@/lib/settings";

export function ContentEditor({ settings, csrf }: { settings: Settings; csrf: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveContent, null);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="csrf" value={csrf} />
      <FormMessage state={state} />

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Homepage hero" description="The words at the very top of the store">
          <div className="grid gap-3">
            <Field label="Eyebrow" name="heroEyebrow" defaultValue={settings.heroEyebrow} />
            <Field label="Headline" name="heroHeadline" defaultValue={settings.heroHeadline} hint="Words animate in one by one." />
            <Field label="Subheadline">
              <textarea name="heroSub" rows={3} defaultValue={settings.heroSub} className="field resize-none !text-[13px]" />
            </Field>
            <div className="grid gap-2 sm:grid-cols-2">
              <Field label="Primary button" name="heroPrimaryCta" defaultValue={settings.heroPrimaryCta} />
              <Field label="Secondary button" name="heroSecondaryCta" defaultValue={settings.heroSecondaryCta} />
            </div>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Announcement bar">
            <div className="grid gap-3">
              <Field label="Text" name="announcement" defaultValue={settings.announcement} />
              <Toggle name="announcementEnabled" label="Show the announcement bar" defaultChecked={settings.announcementEnabled} />
            </div>
          </Panel>

          <Panel title="Store identity">
            <div className="grid gap-3">
              <Field label="Store name" name="storeName" defaultValue={settings.storeName} />
              <Field label="Tagline" name="tagline" defaultValue={settings.tagline} />
              <Field label="Footer note" name="footerNote" defaultValue={settings.footerNote} />
              <Field label="Newsletter blurb" name="freeMonthlyGift" defaultValue={settings.freeMonthlyGift} />
              <Field label="Marquee strip" name="marquee" defaultValue={settings.marquee} hint="Separate phrases with ·" />
            </div>
          </Panel>
        </div>
      </div>

      <Panel title="FAQ" description="Shown on the contact page. Leave a row blank to remove it.">
        <div className="grid gap-3 md:grid-cols-2">
          {Array.from({ length: Math.max(6, settings.faq.length) }).map((_, i) => {
            const item = settings.faq[i] ?? { q: "", a: "" };
            return (
              <div key={i} className="rounded-xl border border-mist p-3">
                <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wide text-slate-400">
                  Question {i + 1}
                </span>
                <input name={`faq_q_${i}`} defaultValue={item.q} placeholder="Question" className="field !py-2 !text-[12.5px]" />
                <textarea
                  name={`faq_a_${i}`}
                  defaultValue={item.a}
                  rows={2}
                  placeholder="Answer"
                  className="field mt-1.5 resize-none !py-2 !text-[12.5px]"
                />
              </div>
            );
          })}
        </div>
      </Panel>

      <div className="flex justify-end">
        <SubmitButton pending={pending}>
          <Save size={14} /> Save content
        </SubmitButton>
      </div>
    </form>
  );
}
