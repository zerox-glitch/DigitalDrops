"use server";

import { redirect } from "next/navigation";
import { q, one } from "@/lib/db";
import { adminCount, createAdmin, findAdmin, startAdminSession, endAdminSession, audit } from "@/lib/admin";
import { verifyPassword } from "@/lib/auth";
import { generateSecret, verifyTotp } from "@/lib/totp";

export type AuthState = { error?: string; ok?: boolean } | null;

const LOCK_MINUTES = 15;
const MAX_ATTEMPTS = 5;

/* ---------------------------- one-time setup --------------------------- */
export async function setupAdmin(_prev: AuthState, form: FormData): Promise<AuthState> {
  if ((await adminCount()) > 0) return { error: "Setup is already complete. Sign in instead." };

  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const name = String(form.get("name") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  const secret = String(form.get("secret") ?? "");
  const code = String(form.get("code") ?? "");

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Enter a valid email address." };
  if (password.length < 12) return { error: "Use at least 12 characters for the password." };
  if (password !== confirm) return { error: "The two passwords don't match." };
  if (!verifyTotp(secret, code)) return { error: "That 6-digit code didn't match. Check your authenticator and try again." };

  try {
    const id = await createAdmin(email, password, name, secret);
    await audit(email, "admin.setup_completed", `Owner account ${id} created`);
    await startAdminSession(id);
  } catch (error) {
    return { error: (error as Error).message };
  }
  redirect("/admin");
}

/* ------------------------------- sign in ------------------------------ */
export async function loginAdmin(_prev: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const code = String(form.get("code") ?? "");

  if ((await adminCount()) === 0) return { error: "No admin account exists yet. Open /admin/setup." };

  const admin = await findAdmin(email);
  // Uniform message so we never reveal whether an email exists.
  const generic = { error: "Email, password or code is incorrect." };
  if (!admin) {
    await audit(email || "unknown", "admin.login_failed", "unknown email");
    return generic;
  }

  if (admin.locked_until && new Date(admin.locked_until).getTime() > Date.now()) {
    const minutes = Math.ceil((new Date(admin.locked_until).getTime() - Date.now()) / 60000);
    return { error: `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.` };
  }

  const passwordOk = await verifyPassword(password, admin.password_hash);
  const codeOk = verifyTotp(admin.totp_secret, code);

  if (!passwordOk || !codeOk) {
    const attempts = admin.failed_attempts + 1;
    const lock = attempts >= MAX_ATTEMPTS;
    await q("UPDATE admin_users SET failed_attempts = ?, locked_until = ? WHERE id = ?", [
      lock ? 0 : attempts,
      lock ? new Date(Date.now() + LOCK_MINUTES * 60000).toISOString() : null,
      admin.id,
    ]);
    await audit(email, "admin.login_failed", lock ? `locked for ${LOCK_MINUTES}m` : `attempt ${attempts}/${MAX_ATTEMPTS}`);
    return lock
      ? { error: `Too many failed attempts. Locked for ${LOCK_MINUTES} minutes.` }
      : generic;
  }

  await q("UPDATE admin_users SET failed_attempts = 0, locked_until = NULL WHERE id = ?", [admin.id]);
  await startAdminSession(admin.id);
  await audit(email, "admin.login", `role=${admin.role}`);
  redirect("/admin");
}

export async function logoutAdmin() {
  const admin = await findAdminBySession();
  await endAdminSession();
  if (admin) await audit(admin, "admin.signed_out", "");
  redirect("/admin/login");
}

async function findAdminBySession() {
  try {
    const { getAdmin } = await import("@/lib/admin");
    const admin = await getAdmin();
    return admin?.email ?? null;
  } catch {
    return null;
  }
}

export async function rotateTotpSecret(_prev: AuthState, form: FormData): Promise<AuthState> {
  const { requireAdmin } = await import("@/lib/admin");
  const admin = await requireAdmin();
  const code = String(form.get("code") ?? "");
  const secret = String(form.get("secret") ?? "");
  if (!verifyTotp(secret, code)) return { error: "Code didn't match — scan again and retry." };
  await q("UPDATE admin_users SET totp_secret = ?, totp_enabled = TRUE WHERE id = ?", [secret, admin.id]);
  await audit(admin.email, "admin.2fa_rotated", "");
  return { ok: true };
}

export async function seedFromEnv() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || (await adminCount()) > 0) return false;
  const secret = generateSecret();
  await createAdmin(email, password, "Owner", secret);
  return true;
}

void one;
