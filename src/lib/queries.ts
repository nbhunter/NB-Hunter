import { all, get, parseTags } from "./db";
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

export function getProfile(): Profile {
  return get<Profile>("SELECT * FROM profile WHERE id = 1")!;
}

export function listEducation(includeHidden = false): Education[] {
  return all<Education>(
    `SELECT * FROM education ${includeHidden ? "" : "WHERE visible = 1"} ORDER BY sort ASC, id ASC`
  );
}

export function listCertifications(): Certification[] {
  return all<Certification>("SELECT * FROM certifications ORDER BY sort ASC, id DESC");
}

export function listSkills(): Skill[] {
  return all<Skill>("SELECT * FROM skills ORDER BY sort ASC, id ASC");
}

export function listProjects(opts: { featured?: boolean; status?: string; limit?: number } = {}): Project[] {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (opts.featured) where.push("featured = 1");
  if (opts.status) {
    where.push("status = ?");
    params.push(opts.status);
  }
  const sql = `SELECT * FROM projects ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
               ORDER BY sort ASC, id DESC ${opts.limit ? `LIMIT ${Number(opts.limit)}` : ""}`;
  return all<Project>(sql, ...params);
}

export function getProject(slug: string): Project | undefined {
  return get<Project>("SELECT * FROM projects WHERE slug = ?", slug);
}

export function listNotes(
  opts: { category?: string; limit?: number; includeDrafts?: boolean } = {}
): Note[] {
  const where: string[] = [];
  const params: (string | number)[] = [];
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

export function getNote(slug: string): Note | undefined {
  return get<Note>("SELECT * FROM notes WHERE slug = ? AND published = 1", slug);
}

export function adjacentNotes(id: number) {
  const older = get<Note>(
    "SELECT * FROM notes WHERE published = 1 AND id < ? ORDER BY id DESC LIMIT 1",
    id
  );
  const newer = get<Note>(
    "SELECT * FROM notes WHERE published = 1 AND id > ? ORDER BY id ASC LIMIT 1",
    id
  );
  return { older, newer };
}

export function listServices(): Service[] {
  return all<Service>("SELECT * FROM services ORDER BY sort ASC, id ASC");
}

export function listMilestones(kind?: string): Milestone[] {
  return kind
    ? all<Milestone>("SELECT * FROM milestones WHERE kind = ? ORDER BY sort ASC, year ASC", kind)
    : all<Milestone>("SELECT * FROM milestones ORDER BY sort ASC, year ASC");
}

export function listMessages(opts: { archived?: boolean } = {}): Message[] {
  return all<Message>(
    `SELECT * FROM messages WHERE is_archived = ? ORDER BY is_read ASC, created_at DESC`,
    opts.archived ? 1 : 0
  );
}

export function unreadCount(): number {
  return get<{ n: number }>("SELECT COUNT(*) AS n FROM messages WHERE is_read = 0 AND is_archived = 0")?.n ?? 0;
}

export type SearchHit = {
  kind: "note" | "project";
  title: string;
  href: string;
  snippet: string;
  meta: string;
};

export function search(q: string): SearchHit[] {
  const term = `%${q.trim()}%`;
  if (!q.trim()) return [];
  const notes = all<Note>(
    `SELECT * FROM notes WHERE published = 1 AND (title LIKE ? OR excerpt LIKE ? OR body LIKE ? OR tags LIKE ?)
     ORDER BY COALESCE(published_at, created_at) DESC LIMIT 20`,
    term,
    term,
    term,
    term
  ).map<SearchHit>((n) => ({
    kind: "note",
    title: n.title,
    href: `/notes/${n.slug}`,
    snippet: n.excerpt || n.body.slice(0, 160),
    meta: `${n.category} · ${readingMinutes(n.body)} min read`,
  }));

  const projects = all<Project>(
    `SELECT * FROM projects WHERE title LIKE ? OR summary LIKE ? OR body LIKE ? OR tags LIKE ? OR stack LIKE ?
     ORDER BY sort ASC LIMIT 20`,
    term,
    term,
    term,
    term,
    term
  ).map<SearchHit>((p) => ({
    kind: "project",
    title: p.title,
    href: `/projects/${p.slug}`,
    snippet: p.summary,
    meta: `${p.status} · ${p.stack}`,
  }));

  return [...projects, ...notes];
}

export function stats() {
  const row = get<{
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
