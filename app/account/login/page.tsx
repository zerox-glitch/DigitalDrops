import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/account/AuthForms";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Digital Drops library.",
  robots: { index: false },
};

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect("/account");
  return (
    <div className="mesh-light flex min-h-[calc(100vh-160px)] items-center justify-center px-4 py-12">
      <AuthForm mode="login" />
    </div>
  );
}
