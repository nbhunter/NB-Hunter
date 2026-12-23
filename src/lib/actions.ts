"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { CONTENT_TAG } from "./cache";
import { all, get, run } from "./db";
import { getCollection, slugify, type FieldDef } from "./collections";
import {
  adminExists,
  createAdmin,
  endSession,
  findUser,
  requireUser,
  startSession,
  verifyPassword,
} from "./auth";

function str(v: FormDataEntryValue | null): string {
  return typeof v === "string" ? v.trim() : "";
}

/**
 * Very small brute-force brake for the login form. Serverless instances keep
 * their own map, so this is a speed bump rather than a wall — the real
 * protection is scrypt + a long password.
 */
const attempts = new Map<string, { count: number; first: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;

function tooManyAttempts(key: string): boolean {
  const now = Date.now();
  const record = attempts.get(key);
  if (!record || now - record.first > WINDOW_MS) {
    attempts.set(key, { count: 0, first: now });
    return false;
  }
  return record.count >= MAX_ATTEMPTS;
}

function noteFailure(key: string) {
  const now = Date.now();
  const record = attempts.get(key);
  if (!record || now - record.first > WINDOW_MS) {
    attempts.set(key, { count: 1, first: now });
    return;
  }
  record.count += 1;
}

function refreshAll() {
  // Drop the cached reads (lib/cache.ts) and every rendered page in one go, so
  // an edit in /admin is visible on the very next request.
  revalidateTag(CONTENT_TAG);
  revalidatePath("/", "layout");
}

/* ---------------------------------------------------------------- auth ---- */

export async function setupAction(formData: FormData) {
  if (await adminExists()) redirect("/login");

  const username = str(formData.get("username")).toLowerCase();
  const name = str(formData.get("name")) || username;
  const password = str(formData.get("password"));
  const confirm = str(formData.get("confirm"));

  if (!/^[a-z0-9._-]{3,32}$/.test(username)) redirect("/setup?error=username");
  if (password.length < 8) redirect("/setup?error=short");
  if (password !== confirm) redirect("/setup?error=match");

  const user = await createAdmin(username, name, password);
  await startSession(user.id);
  redirect("/admin");
}

export async function loginAction(formData: FormData) {
  if (!(await adminExists())) redirect("/setup");
  const username = str(formData.get("username")).toLowerCase();
  const password = str(formData.get("password"));

  if (tooManyAttempts(username)) redirect("/login?error=locked");
  if (!username || !password) redirect("/login?error=invalid");

  const user = await findUser(username);
  if (!user || !verifyPassword(password, user.password_hash)) {
    noteFailure(username);
    redirect("/login?error=invalid");
  }

  attempts.delete(username);
  await startSession(user.id);
  redirect("/admin");
}

export async function logoutAction() {
  await endSession();
  redirect("/");
}

/* ------------------------------------------------------------ collection -- */

function valueFor(field: FieldDef, formData: FormData): string | number {
  if (field.type === "checkbox") return formData.get(field.name) ? 1 : 0;
  if (field.type === "number") {
    const n = Number(str(formData.get(field.name)));
    return Number.isFinite(n) ? n : 0;
  }
  if (field.type === "tags") {
    const tags = str(formData.get(field.name))
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 12);
    return JSON.stringify(tags);
  }
  return str(formData.get(field.name));
}

async function uniqueSlug(table: string, base: string, ignoreId?: number) {
  let slug = base;
  let n = 2;
  while (
    await get(`SELECT id FROM ${table} WHERE slug = ? AND id IS NOT ?`, slug, ignoreId ?? null)
  ) {
    slug = `${base}-${n++}`;
    if (n > 50) break;
  }
  return slug;
}

export async function saveItemAction(formData: FormData) {
  await requireUser();
  const collection = getCollection(str(formData.get("__collection")));
  if (!collection) redirect("/admin");

  const idRaw = str(formData.get("__id"));
  const id = idRaw ? Number(idRaw) : null;

  const values: Record<string, string | number> = {};
  for (const field of collection.fields) values[field.name] = valueFor(field, formData);

  if ("slug" in values) {
    const base = slugify(str(formData.get("slug")) || String(values.title || ""));
    values.slug = await uniqueSlug(collection.table, base, id ?? undefined);
  }
  if (!values.published_at && collection.slug === "notes") {
    values.published_at = new Date().toISOString().slice(0, 10);
  }
  if (collection.slug === "notes" && id) values.updated_at = new Date().toISOString();

  if (id) {
    const sets = Object.keys(values).map((k) => `${k} = ?`).join(", ");
    await run(`UPDATE ${collection.table} SET ${sets} WHERE id = ?`, ...Object.values(values), id);
  } else {
    const cols = Object.keys(values);
    await run(
      `INSERT INTO ${collection.table} (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`,
      ...Object.values(values)
    );
  }

  refreshAll();
  redirect(`/admin/${collection.slug}?saved=1`);
}

export async function deleteItemAction(formData: FormData) {
  await requireUser();
  const collection = getCollection(str(formData.get("__collection")));
  const id = Number(str(formData.get("__id")));
  if (!collection || !Number.isFinite(id)) redirect("/admin");
  await run(`DELETE FROM ${collection.table} WHERE id = ?`, id);
  refreshAll();
  redirect(`/admin/${collection.slug}?deleted=1`);
}

/* --------------------------------------------------------------- profile -- */

const PROFILE_FIELDS = [
  "brand",
  "full_name",
  "headline",
  "tagline",
  "bio",
  "now",
  "location",
  "email",
  "phone",
  "avatar_url",
  "resume_url",
  "github",
  "linkedin",
  "facebook",
  "x_url",
  "website",
  "company_name",
  "company_tagline",
  "company_vision",
  "company_status",
] as const;

export async function saveProfileAction(formData: FormData) {
  await requireUser();
  const values = PROFILE_FIELDS.map((f) => str(formData.get(f)));
  const sets = PROFILE_FIELDS.map((f) => `${f} = ?`).join(", ");
  await run(`UPDATE profile SET ${sets}, updated_at = datetime('now') WHERE id = 1`, ...values);
  refreshAll();
  redirect("/admin/profile?saved=1");
}

/* -------------------------------------------------------------- messages -- */

export async function contactAction(formData: FormData) {
  // honeypot: real humans never fill this in
  if (str(formData.get("website_field"))) redirect("/contact?sent=1");

  const name = str(formData.get("name")).slice(0, 120);
  const email = str(formData.get("email")).slice(0, 160);
  const subject = str(formData.get("subject")).slice(0, 160) || "New message from the website";
  const body = str(formData.get("body")).slice(0, 5000);
  const kind = str(formData.get("kind")) === "company" ? "company" : "contact";

  if (!name || !body || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    redirect("/contact?error=1");
  }

  const recent = await get<{ n: number }>(
    "SELECT COUNT(*) AS n FROM messages WHERE email = ? AND created_at > datetime('now', '-2 minutes')",
    email
  );
  if ((recent?.n ?? 0) >= 3) redirect("/contact?sent=1");

  await run(
    "INSERT INTO messages (name, email, subject, body, kind) VALUES (?, ?, ?, ?, ?)",
    name,
    email,
    subject,
    body,
    kind
  );
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
  redirect("/contact?sent=1");
}

export async function messageAction(formData: FormData) {
  await requireUser();
  const id = Number(str(formData.get("id")));
  const op = str(formData.get("op"));
  if (!Number.isFinite(id)) redirect("/admin/messages");

  if (op === "read") await run("UPDATE messages SET is_read = 1 WHERE id = ?", id);
  else if (op === "unread") await run("UPDATE messages SET is_read = 0 WHERE id = ?", id);
  else if (op === "archive") await run("UPDATE messages SET is_archived = 1, is_read = 1 WHERE id = ?", id);
  else if (op === "restore") await run("UPDATE messages SET is_archived = 0 WHERE id = ?", id);
  else if (op === "delete") await run("DELETE FROM messages WHERE id = ?", id);
  else if (op === "readall") await run("UPDATE messages SET is_read = 1");
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
  redirect(`/admin/messages${str(formData.get("view")) === "archived" ? "?view=archived" : ""}`);
}

export async function deleteMediaAction(formData: FormData) {
  await requireUser();
  const id = Number(str(formData.get("id")));
  if (Number.isInteger(id) && id > 0) {
    await run("DELETE FROM media WHERE id = ?", id);
  }
  refreshAll();
  revalidatePath("/admin/media");
  redirect("/admin/media?deleted=1");
}

export async function reorderAction(formData: FormData) {
  await requireUser();
  const collection = getCollection(str(formData.get("__collection")));
  const id = Number(str(formData.get("__id")));
  const direction = str(formData.get("direction"));
  if (!collection || !Number.isFinite(id)) redirect("/admin");

  const rows = await all<{ id: number; sort: number }>(
    `SELECT id, sort FROM ${collection.table} ORDER BY sort ASC, id ASC`
  );
  const index = rows.findIndex((r) => r.id === id);
  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (index >= 0 && swapWith >= 0 && swapWith < rows.length) {
    const a = rows[index];
    const b = rows[swapWith];
    const sa = a.sort;
    await run(`UPDATE ${collection.table} SET sort = ? WHERE id = ?`, b.sort, a.id);
    await run(`UPDATE ${collection.table} SET sort = ? WHERE id = ?`, sa, b.id);
  }
  refreshAll();
  redirect(`/admin/${collection.slug}`);
}

/* ------------------------------------------------------------------ misc -- */

export async function exportDataAction() {
  await requireUser();
  redirect("/admin/backup");
}
