import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { q, one, newId } from "./db";

const COOKIE = "dd_session";
const SESSION_DAYS = 30;

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: string;
};

function expiry() {
  return new Date(Date.now() + SESSION_DAYS * 86_400_000);
}

export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, 12);
}

export async function verifyPassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash);
}

export async function createSession(userId: string) {
  const token = newId() + newId();
  await q("INSERT INTO sessions (token, user_id, expires_at) VALUES (?,?,?)", [
    token,
    userId,
    expiry().toISOString(),
  ]);
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiry(),
  });
  return token;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const jar = await cookies();
    const token = jar.get(COOKIE)?.value;
    if (!token) return null;
    const row = await one<SessionUser & { expires_at: string }>(
      `SELECT u.id, u.email, u.name, u.role, s.expires_at
         FROM sessions s JOIN users u ON u.id = s.user_id
        WHERE s.token = ?`,
      [token]
    );
    if (!row) return null;
    if (new Date(row.expires_at).getTime() < Date.now()) {
      await q("DELETE FROM sessions WHERE token = ?", [token]);
      return null;
    }
    return { id: row.id, email: row.email, name: row.name, role: row.role };
  } catch {
    return null;
  }
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await q("DELETE FROM sessions WHERE token = ?", [token]);
  jar.delete(COOKIE);
}

export async function signUp(email: string, password: string, name: string) {
  const clean = email.trim().toLowerCase();
  const existing = await one("SELECT id FROM users WHERE email = ?", [clean]);
  if (existing) throw new Error("An account with that email already exists.");
  const id = newId("usr");
  await q("INSERT INTO users (id, email, name, password_hash, role) VALUES (?,?,?,?,'customer')", [
    id,
    clean,
    name.trim(),
    await hashPassword(password),
  ]);
  await createSession(id);
  return { id, email: clean, name: name.trim(), role: "customer" };
}

export async function signIn(email: string, password: string) {
  const clean = email.trim().toLowerCase();
  const user = await one<{ id: string; password_hash: string; name: string; role: string }>(
    "SELECT id, password_hash, name, role FROM users WHERE email = ?",
    [clean]
  );
  if (!user) throw new Error("Email or password is incorrect.");
  const ok = await verifyPassword(password, user.password_hash);
  if (!ok) throw new Error("Email or password is incorrect.");
  await createSession(user.id);
  return { id: user.id, email: clean, name: user.name, role: user.role };
}
