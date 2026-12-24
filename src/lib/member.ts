import crypto from "node:crypto";
import { cookies } from "next/headers";
import { all, get, run } from "./db";
import { hashPassword, verifyPassword } from "./auth";

/**
 * Public members — separate from the single admin account.
 *
 * Everything about a member session is deliberately boring and durable:
 * a 32-byte random token in an httpOnly, same-site cookie; the token is the
 * only thing the browser holds, and the database is the only place that knows
 * who it belongs to. No JWT in localStorage, nothing guessable.
 */

export const MEMBER_COOKIE = "nb_member";
const MAX_AGE = 60 * 60 * 24 * 30;

export type Member = { id: number; username: string; name: string; role: string };

const USERNAME = /^[a-z0-9_]{3,24}$/;

export function normaliseUsername(value: string) {
  return value.trim().toLowerCase();
}

export function validUsername(value: string) {
  return USERNAME.test(normaliseUsername(value));
}

export function cleanText(value: unknown, max: number) {
  return String(value ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

/* ------------------------------------------------------------------ limits */

/**
 * In-memory throttle. It resets on deploy and is per instance, which is fine
 * for its job: it makes password guessing and message flooding pointless
 * rather than impossible. Anything stronger belongs in the database.
 */
const buckets = new Map<string, { count: number; first: number }>();

export function allow(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || now - bucket.first > windowMs) {
    buckets.set(key, { count: 1, first: now });
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}

/** Called from route handlers — best effort, proxies included. */
export function clientKey(headerList: Headers) {
  const forwarded = headerList.get("x-forwarded-for");
  return (forwarded ? forwarded.split(",")[0] : headerList.get("x-real-ip"))?.trim() || "local";
}

/* ------------------------------------------------------------------- auth */

export async function findMember(username: string) {
  return get<{ id: number; username: string; name: string; password_hash: string; status: string }>(
    "SELECT id, username, name, password_hash, status FROM members WHERE username = ?",
    normaliseUsername(username)
  );
}

export async function createMember(username: string, name: string, password: string) {
  const user = normaliseUsername(username);
  const hash = hashPassword(password);
  const row = await get<{ id: number }>(
    "INSERT INTO members (username, name, password_hash) VALUES (?, ?, ?) RETURNING id",
    user,
    cleanText(name, 40) || user,
    hash
  );
  const id = Number(row?.id ?? 0);
  if (!id) return null;

  // Everyone lands in the front room, so the lobby is never empty.
  const lobby = await get<{ id: number }>("SELECT id FROM chat_rooms WHERE slug = 'lobby'");
  if (lobby) {
    await run("INSERT OR IGNORE INTO chat_members (room_id, member_id) VALUES (?, ?)", lobby.id, id);
  }
  return { id, username: user, name: cleanText(name, 40) || user, role: "member" } as Member;
}

export async function startMemberSession(memberId: number) {
  const token = crypto.randomBytes(32).toString("base64url");
  const expires = Date.now() + MAX_AGE * 1000;
  await run("INSERT INTO member_sessions (token, member_id, expires_at) VALUES (?, ?, ?)", token, memberId, expires);
  await run("DELETE FROM member_sessions WHERE expires_at < ?", Date.now());

  const jar = await cookies();
  jar.set(MEMBER_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endMemberSession() {
  const jar = await cookies();
  const token = jar.get(MEMBER_COOKIE)?.value;
  if (token) await run("DELETE FROM member_sessions WHERE token = ?", token);
  jar.delete(MEMBER_COOKIE);
}

export async function currentMember(): Promise<Member | null> {
  const jar = await cookies();
  const token = jar.get(MEMBER_COOKIE)?.value;
  if (!token) return null;
  const row = await get<{ id: number; username: string; name: string; role: string; status: string; expires_at: number }>(
    `SELECT m.id, m.username, m.name, m.role, m.status, s.expires_at
       FROM member_sessions s JOIN members m ON m.id = s.member_id
      WHERE s.token = ?`,
    token
  );
  if (!row) return null;
  if (row.expires_at < Date.now()) {
    await run("DELETE FROM member_sessions WHERE token = ?", token);
    return null;
  }
  if (row.status !== "active") return null;
  return { id: row.id, username: row.username, name: row.name, role: row.role };
}

export async function requireMember() {
  const member = await currentMember();
  return member;
}

export async function verifyMember(username: string, password: string) {
  const row = await findMember(username);
  if (!row || row.status !== "active") return null;
  if (!verifyPassword(password, row.password_hash)) return null;
  await run("UPDATE members SET last_seen = datetime('now') WHERE id = ?", row.id);
  return { id: row.id, username: row.username, name: row.name, role: "member" } as Member;
}

/** Public list — never exposes emails, hashes or sessions. */
export async function listMembers(limit = 40) {
  return all<{ id: number; username: string; name: string; bio: string; created_at: string }>(
    "SELECT id, username, name, bio, created_at FROM members WHERE status = 'active' ORDER BY id DESC LIMIT ?",
    limit
  );
}
