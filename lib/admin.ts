import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { q, one, newId } from "./db";

const COOKIE = "dd_admin";
/** Admin sessions die after 30 minutes of inactivity — no "remember me". */
export const ADMIN_IDLE_MS = 30 * 60 * 1000;

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  role: "owner" | "admin";
  totp_enabled: boolean;
};

export async function adminCount() {
  const row = await one<{ count: string }>("SELECT COUNT(*)::text AS count FROM admin_users");
  return Number(row?.count ?? 0);
}

export async function createAdmin(email: string, password: string, name: string, secret: string) {
  if (password.length < 12) throw new Error("Password must be at least 12 characters.");
  const id = newId("adm");
  await q(
    `INSERT INTO admin_users (id, email, name, password_hash, role, totp_secret, totp_enabled)
     VALUES (?,?,?,?,'owner',?,TRUE)`,
    [id, email.trim().toLowerCase(), name.trim() || "Owner", await bcrypt.hash(password, 12), secret]
  );
  await audit(email, "admin.created", "First owner account created via one-time setup.");
  return id;
}

export async function findAdmin(email: string) {
  return one<{
    id: string;
    email: string;
    name: string;
    role: "owner" | "admin";
    password_hash: string;
    totp_secret: string;
    totp_enabled: boolean;
    failed_attempts: number;
    locked_until: string | null;
  }>("SELECT * FROM admin_users WHERE email = ?", [email.trim().toLowerCase()]);
}

export async function getAdmin(): Promise<AdminUser | null> {
  try {
    const jar = await cookies();
    const token = jar.get(COOKIE)?.value;
    if (!token) return null;
    const row = await one<AdminUser & { expires_at: string; last_seen: string }>(
      `SELECT a.id, a.email, a.name, a.role, a.totp_enabled, s.expires_at, s.last_seen
         FROM admin_sessions s JOIN admin_users a ON a.id = s.admin_id
        WHERE s.token = ?`,
      [token]
    );
    if (!row) return null;
    const now = Date.now();
    if (new Date(row.expires_at).getTime() < now || now - new Date(row.last_seen).getTime() > ADMIN_IDLE_MS) {
      await q("DELETE FROM admin_sessions WHERE token = ?", [token]);
      return null;
    }
    // slide the idle window forward on activity
    await q(
      "UPDATE admin_sessions SET last_seen = NOW(), expires_at = NOW() + INTERVAL '30 minutes' WHERE token = ?",
      [token]
    );
    return { id: row.id, email: row.email, name: row.name, role: row.role, totp_enabled: row.totp_enabled };
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function requireOwner() {
  const admin = await requireAdmin();
  if (admin.role !== "owner") redirect("/admin?denied=settings");
  return admin;
}

export async function startAdminSession(adminId: string) {
  const token = newId() + newId();
  const csrf = csrfFor(token);
  await q(
    `INSERT INTO admin_sessions (token, admin_id, last_seen, expires_at)
     VALUES (?,?,NOW(), NOW() + INTERVAL '30 minutes')`,
    [token, adminId]
  );
  const jar = await cookies();
  const secure = process.env.NODE_ENV === "production";
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure,
    path: "/admin",
    maxAge: 60 * 30, // hard 30 minute cap, no persistence
  });
  return { token, csrf };
}

export async function endAdminSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await q("DELETE FROM admin_sessions WHERE token = ?", [token]);
  jar.delete(COOKIE);
}

/**
 * CSRF token, derived deterministically from the admin session token.
 * Every admin form embeds it; assertCsrf recomputes it server-side from the
 * httpOnly session cookie, so a cross-site attacker can never produce a
 * matching value without the session.
 */
export async function csrfToken() {
  const jar = await cookies();
  const session = jar.get(COOKIE)?.value;
  if (!session) return "";
  return csrfFor(session);
}

function csrfFor(session: string) {
  return crypto
    .createHmac("sha256", process.env.AUTH_SECRET || "digital-drops-local-dev-secret")
    .update(`csrf:${session}`)
    .digest("hex");
}

export async function assertCsrf(formToken: string | undefined) {
  const expected = await csrfToken();
  if (!expected || !formToken) throw new Error("Invalid or expired form token. Please reload the page.");
  const a = Buffer.from(String(formToken));
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    throw new Error("Invalid form token. Please reload the page.");
  }
}

export async function audit(actor: string, action: string, detail = "") {
  try {
    const { rows } = await q<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM audit_log WHERE action = ? AND actor_email = ? AND created_at > NOW() - INTERVAL '15 minutes'",
      [action, actor]
    );
    await q("INSERT INTO audit_log (id, actor_email, action, detail) VALUES (?,?,?,?)", [
      newId("aud"),
      actor,
      action,
      detail.slice(0, 500),
    ]);
    void rows;
  } catch {
    /* logging must never break the request */
  }
}

