import { all, get, parseTags, type Param } from "./db";
import { cachedRead } from "./cache";
import { readingMinutes } from "./markdown";

export type Profile = {
  id: number;
  brand: string;
  full_name: string;
  headline: string;
  tagline: string;
  bio: string;
  now: string;
  location: string;
  email: string;
  phone: string;
  avatar_url: string;
  resume_url: string;
  github: string;
  linkedin: string;
  facebook: string;
  x_url: string;
  website: string;
  company_name: string;
  company_tagline: string;
  company_vision: string;
  company_status: string;
  updated_at: string;
};

export type Education = {
  id: number;
  institution: string;
  degree: string;
  field: string;
  start_year: string;
  end_year: string;
  grade: string;
  description: string;
  visible: number;
  sort: number;
};

export type Certification = {
  id: number;
  title: string;
  issuer: string;
  year: string;
  credential_id: string;
  url: string;
  sort: number;
};

export type Skill = { id: number; name: string; category: string; level: number; sort: number };

export type Note = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  tags: string;
  cover_url: string;
  category: string;
  published: number;
  published_at: string;
  created_at: string;
  updated_at: string;
};

export type Message = {
  id: number;
  name: string;
  email: string;
  subject: string;
  body: string;
  kind: string;
  is_read: number;
  is_archived: number;
  created_at: string;
};

async function getProfileRaw(): Promise<Profile> {
  return (await get<Profile>("SELECT * FROM profile WHERE id = 1"))!;
}

async function listEducationRaw(includeHidden = false): Promise<Education[]> {
  return all<Education>(
    `SELECT * FROM education ${includeHidden ? "" : "WHERE visible = 1"} ORDER BY sort ASC, id ASC`
  );
}

async function listCertificationsRaw(): Promise<Certification[]> {
  return all<Certification>("SELECT * FROM certifications ORDER BY sort ASC, id DESC");
}

async function listSkillsRaw(): Promise<Skill[]> {
  return all<Skill>("SELECT * FROM skills ORDER BY sort ASC, id ASC");
}

async function listNotesRaw(
  opts: { category?: string; limit?: number; includeDrafts?: boolean } = {}
): Promise<Note[]> {
  const where: string[] = [];
  const params: Param[] = [];
  if (!opts.includeDrafts) where.push("published = 1");
  if (opts.category) {
    where.push("category = ?");
    params.push(opts.category);
  }
  const sql = `SELECT * FROM notes ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
               ORDER BY COALESCE(published_at, created_at) DESC, id DESC
               ${opts.limit ? `LIMIT ${Number(opts.limit)}` : ""}`;
  return all<Note>(sql, ...params);
}

async function getNoteRaw(slug: string): Promise<Note | undefined> {
  return get<Note>("SELECT * FROM notes WHERE slug = ? AND published = 1", slug);
}

async function adjacentNotesRaw(id: number) {
  const older = await get<Note>(
    "SELECT * FROM notes WHERE published = 1 AND id < ? ORDER BY id DESC LIMIT 1",
    id
  );
  const newer = await get<Note>(
    "SELECT * FROM notes WHERE published = 1 AND id > ? ORDER BY id ASC LIMIT 1",
    id
  );
  return { older, newer };
}

export type MediaItem = {
  id: number;
  filename: string;
  mime: string;
  size: number;
  alt: string;
  created_at: string;
};

async function listMediaRaw(mimePrefix?: string): Promise<MediaItem[]> {
  const base =
    "SELECT id, filename, mime, size, alt, created_at FROM media";
  return mimePrefix
    ? all<MediaItem>(`${base} WHERE mime LIKE ? ORDER BY id DESC LIMIT 48`, `${mimePrefix}%`)
    : all<MediaItem>(`${base} ORDER BY id DESC LIMIT 48`);
}

export async function listMessages(opts: { archived?: boolean } = {}): Promise<Message[]> {
  return all<Message>(
    `SELECT * FROM messages WHERE is_archived = ? ORDER BY is_read ASC, created_at DESC`,
    opts.archived ? 1 : 0
  );
}

export async function unreadCount(): Promise<number> {
  return (
    (await get<{ n: number }>(
      "SELECT COUNT(*) AS n FROM messages WHERE is_read = 0 AND is_archived = 0"
    ))?.n ?? 0
  );
}

export type SearchHit = {
  kind: "note";
  title: string;
  href: string;
  snippet: string;
  meta: string;
};

export async function search(q: string): Promise<SearchHit[]> {
  const term = `%${q.trim()}%`;
  if (!q.trim()) return [];
  const notes = (
    await all<Note>(
      `SELECT * FROM notes WHERE published = 1 AND (title LIKE ? OR excerpt LIKE ? OR body LIKE ? OR tags LIKE ?)
       ORDER BY COALESCE(published_at, created_at) DESC LIMIT 20`,
      term,
      term,
      term,
      term
    )
  ).map<SearchHit>((n) => ({
    kind: "note",
    title: n.title,
    href: `/notes/${n.slug}`,
    snippet: n.excerpt || n.body.slice(0, 160),
    meta: `${n.category} · ${readingMinutes(n.body)} min read`,
  }));

  return notes;
}

async function statsRaw() {
  const row = await get<{
    notes: number;
    education: number;
    certificates: number;
    messages: number;
    unread: number;
  }>(`SELECT
      (SELECT COUNT(*) FROM notes WHERE published = 1) AS notes,
      (SELECT COUNT(*) FROM education WHERE visible = 1) AS education,
      (SELECT COUNT(*) FROM certifications) AS certificates,
      (SELECT COUNT(*) FROM messages) AS messages,
      (SELECT COUNT(*) FROM messages WHERE is_read = 0) AS unread`);
  return row!;
}

export function tagsOf(note: Pick<Note, "tags">): string[] {
  return parseTags(note.tags);
}
/* ------------------------------------------------------------------------- *
 * Cached surface
 *
 * The Raw functions above are the queries. Everything the public pages import
 * is the same query behind Next's data cache (lib/cache.ts): a warm visit reads
 * from memory instead of paying a round trip per query. `search` and the admin
 * message list stay uncached on purpose — they are per-request.
 * ------------------------------------------------------------------------- */

export const getProfile = cachedRead("profile", getProfileRaw);
export const listEducation = cachedRead("education", listEducationRaw);
export const listCertifications = cachedRead("certifications", listCertificationsRaw);
export const listSkills = cachedRead("skills", listSkillsRaw);
export const listNotes = cachedRead("notes", listNotesRaw);
export const getNote = cachedRead("note", getNoteRaw);
export const adjacentNotes = cachedRead("adjacent-notes", adjacentNotesRaw);
export const listMedia = cachedRead("media", listMediaRaw);
export const stats = cachedRead("stats", statsRaw);
