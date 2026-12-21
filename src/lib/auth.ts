import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { get, run } from "./db";

const COOKIE = "nb_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export type User = { id: number; username: string; name: string };

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const N = 16384;
  const hash = crypto.scryptSync(password, salt, 64, { N, r: 8, p: 1 });
  return `scrypt$${N}$8$1$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const [scheme, N, r, p, saltB64, hashB64] = stored.split("$");
    if (scheme !== "scrypt") return false;
    const salt = Buffer.from(saltB64, "base64");
    const expected = Buffer.from(hashB64, "base64");
    const actual = crypto.scryptSync(password, salt, expected.length, {
      N: Number(N),
      r: Number(r),
      p: Number(p),
    });
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

export async function adminExists(): Promise<boolean> {
  const row = await get<{ n: number }>("SELECT COUNT(*) AS n FROM users");
  return (row?.n ?? 0) > 0;
}

export async function createAdmin(username: string, name: string, password: string): Promise<User> {
  const hash = hashPassword(password);
  await run(
    "INSERT INTO users (username, name, password_hash) VALUES (?, ?, ?)",
    username.trim().toLowerCase(),
    name.trim() || username.trim(),
    hash
  );
  const user = await get<User>(
    "SELECT id, username, name FROM users WHERE username = ?",
    username.trim().toLowerCase()
  );
  return user!;
}

export async function findUser(username: string) {
  return await get<{ id: number; username: string; name: string; password_hash: string }>(
    "SELECT id, username, name, password_hash FROM users WHERE username = ?",
    username.trim().toLowerCase()
  );
}

export async function startSession(userId: number) {
  const token = crypto.randomBytes(32).toString("base64url");
  const expires = Date.now() + MAX_AGE * 1000;
  await run("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)", token, userId, expires);
  await run("DELETE FROM sessions WHERE expires_at < ?", Date.now());

  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await run("DELETE FROM sessions WHERE token = ?", token);
  jar.delete(COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const row = await get<{ id: number; username: string; name: string; expires_at: number }>(
    `SELECT u.id, u.username, u.name, s.expires_at
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token = ?`,
    token
  );
  if (!row) return null;
  if (row.expires_at < Date.now()) {
    await run("DELETE FROM sessions WHERE token = ?", token);
    return null;
  }
  return { id: row.id, username: row.username, name: row.name };
}

export async function requireUser(): Promise<User> {
  const user = await currentUser();
  if (!user) redirect("/login");
  return user;
}
