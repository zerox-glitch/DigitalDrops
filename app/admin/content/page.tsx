import { requireOwner, csrfToken } from "@/lib/admin";
import { getSettings } from "@/lib/settings";
import { ContentEditor } from "@/components/admin/ContentEditor";

export const dynamic = "force-dynamic";

export default async function AdminContent() {
  await requireOwner();
  const [settings, csrf] = await Promise.all([getSettings(), csrfToken()]);
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-extrabold text-navy">Content</h2>
        <p className="text-[12px] text-slate-500">Edit the storefront copy. Changes go live immediately.</p>
      </div>
      <ContentEditor settings={settings} csrf={csrf} />
    </div>
  );
}
