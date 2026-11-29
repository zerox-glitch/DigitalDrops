import type { Metadata } from "next";
import { AdminChrome } from "@/components/admin/AdminShell";
import { getAdmin } from "@/lib/admin";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Digital Drops Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdmin();

  // Login and setup render their own full-screen shells.
  if (!admin) return <>{children}</>;

  return (
    <AdminChrome admin={{ email: admin.email, name: admin.name, role: admin.role }}>
      {children}
    </AdminChrome>
  );
}
