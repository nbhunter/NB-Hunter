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

export type Project = {
  id: number;
  title: string;
  slug: string;
  summary: string;
  body: string;
  tags: string;
  stack: string;
  cover_url: string;
  repo_url: string;
  live_url: string;
  status: string;
  year: string;
  featured: number;
  sort: number;
  created_at: string;
};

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

export type Service = { id: number; title: string; description: string; icon: string; sort: number };

export type Milestone = {
  id: number;
  year: string;
  title: string;
  description: string;
  kind: string;
  sort: number;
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

async function listProjectsRaw(
  opts: { featured?: boolean; status?: string; limit?: number } = {}
): Promise<Project[]> {
  const where: string[] = [];
  const params: Param[] = [];
  if (opts.featured) where.push("featured = 1");
  if (opts.status) {
    where.push("status = ?");
    params.push(opts.status);
  }
  const sql = `SELECT * FROM projects ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
               ORDER BY sort ASC, id DESC ${opts.limit ? `LIMIT ${Number(opts.limit)}` : ""}`;
  return all<Project>(sql, ...params);
}

async function getProjectRaw(slug: string): Promise<Project | undefined> {
  return get<Project>("SELECT * FROM projects WHERE slug = ?", slug);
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

async function listServicesRaw(): Promise<Service[]> {
  return all<Service>("SELECT * FROM services ORDER BY sort ASC, id ASC");
}

async function listMilestonesRaw(kind?: string): Promise<Milestone[]> {
  return kind
    ? all<Milestone>("SELECT * FROM milestones WHERE kind = ? ORDER BY sort ASC, year ASC", kind)
    : all<Milestone>("SELECT * FROM milestones ORDER BY sort ASC, year ASC");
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
  kind: "note" | "project";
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

  const projects = (
    await all<Project>(
      `SELECT * FROM projects WHERE title LIKE ? OR summary LIKE ? OR body LIKE ? OR tags LIKE ? OR stack LIKE ?
       ORDER BY sort ASC LIMIT 20`,
      term,
      term,
      term,
      term,
      term
    )
  ).map<SearchHit>((p) => ({
    kind: "project",
    title: p.title,
    href: `/projects/${p.slug}`,
    snippet: p.summary,
    meta: `${p.status} · ${p.stack}`,
  }));

  return [...projects, ...notes];
}

async function statsRaw() {
  const row = await get<{
    notes: number;
    projects: number;
    education: number;
    certificates: number;
    messages: number;
    unread: number;
  }>(`SELECT
      (SELECT COUNT(*) FROM notes WHERE published = 1) AS notes,
      (SELECT COUNT(*) FROM projects) AS projects,
      (SELECT COUNT(*) FROM education WHERE visible = 1) AS education,
      (SELECT COUNT(*) FROM certifications) AS certificates,
      (SELECT COUNT(*) FROM messages) AS messages,
      (SELECT COUNT(*) FROM messages WHERE is_read = 0) AS unread`);
  return row!;
}

export function tagsOf(note: Pick<Note, "tags"> | Pick<Project, "tags">): string[] {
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
export const listProjects = cachedRead("projects", listProjectsRaw);
export const getProject = cachedRead("project", getProjectRaw);
export const listNotes = cachedRead("notes", listNotesRaw);
export const getNote = cachedRead("note", getNoteRaw);
export const adjacentNotes = cachedRead("adjacent-notes", adjacentNotesRaw);
export const listServices = cachedRead("services", listServicesRaw);
export const listMilestones = cachedRead("milestones", listMilestonesRaw);
export const stats = cachedRead("stats", statsRaw);
