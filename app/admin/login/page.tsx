import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLogin";
import { adminCount, getAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const [count, admin] = await Promise.all([adminCount(), getAdmin()]);
  if (count === 0) redirect("/admin/setup");
  if (admin) redirect("/admin");
  return <AdminLoginForm />;
}
