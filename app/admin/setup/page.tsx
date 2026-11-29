import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminSetupFlow } from "@/components/admin/AdminLogin";
import { adminCount } from "@/lib/admin";
import { createEnrollment } from "@/lib/totp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin setup",
  robots: { index: false, follow: false },
};

export default async function AdminSetupPage() {
  if ((await adminCount()) > 0) redirect("/admin/login");
  const enrollment = await createEnrollment("owner@digitaldrops.store");
  return <AdminSetupFlow secret={enrollment.secret} qr={enrollment.qr} />;
}
