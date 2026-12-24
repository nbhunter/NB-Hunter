import fs from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";
import { createFileDriver, createLibsqlDriver, type Driver, type Param, type Row } from "./db-adapters";
import { seedIfEmpty } from "./seed";

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  brand TEXT NOT NULL DEFAULT 'NB Hunter',
  full_name TEXT NOT NULL DEFAULT '',
  headline TEXT NOT NULL DEFAULT '',
  tagline TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  now TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  avatar_url TEXT NOT NULL DEFAULT '',
  resume_url TEXT NOT NULL DEFAULT '/cv',
  github TEXT NOT NULL DEFAULT '',
  linkedin TEXT NOT NULL DEFAULT '',
  facebook TEXT NOT NULL DEFAULT '',
  x_url TEXT NOT NULL DEFAULT '',
  website TEXT NOT NULL DEFAULT '',
  company_name TEXT NOT NULL DEFAULT '',
  company_tagline TEXT NOT NULL DEFAULT '',
  company_vision TEXT NOT NULL DEFAULT '',
  company_status TEXT NOT NULL DEFAULT 'In planning',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS education (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  institution TEXT NOT NULL DEFAULT '',
  degree TEXT NOT NULL DEFAULT '',
  field TEXT NOT NULL DEFAULT '',
  start_year TEXT NOT NULL DEFAULT '',
  end_year TEXT NOT NULL DEFAULT '',
  grade TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  visible INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS certifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL DEFAULT '',
  issuer TEXT NOT NULL DEFAULT '',
  year TEXT NOT NULL DEFAULT '',
  credential_id TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL DEFAULT '',
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'General',
  level INTEGER NOT NULL DEFAULT 60,
  sort INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL DEFAULT '',
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  tags TEXT NOT NULL DEFAULT '[]',
  cover_url TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'personal',
  published INTEGER NOT NULL DEFAULT 1,
  published_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS media (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  filename TEXT NOT NULL DEFAULT '',
  mime TEXT NOT NULL DEFAULT 'image/jpeg',
  size INTEGER NOT NULL DEFAULT 0,
  alt TEXT NOT NULL DEFAULT '',
  data BLOB NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL DEFAULT 'contact',
  is_read INTEGER NOT NULL DEFAULT 0,
  is_archived INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT ''
);

/* ---------------------------------------------------------------- community */
CREATE TABLE IF NOT EXISTS members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  bio TEXT NOT NULL DEFAULT '',
  avatar_url TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'member',
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_seen TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS member_sessions (
  token TEXT PRIMARY KEY,
  member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS chat_rooms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  topic TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL DEFAULT 'public',
  created_by INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS chat_members (
  room_id INTEGER NOT NULL REFERENCES chat_rooms(id) ON DELETE CASCADE,
  member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  joined_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_read INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (room_id, member_id)
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id INTEGER NOT NULL REFERENCES chat_rooms(id) ON DELETE CASCADE,
  member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  deleted INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_room ON chat_messages(room_id, id);
CREATE INDEX IF NOT EXISTS idx_chat_members_member ON chat_members(member_id);
CREATE INDEX IF NOT EXISTS idx_members_session ON member_sessions(expires_at);

CREATE INDEX IF NOT EXISTS idx_notes_pub ON notes(published, published_at);
CREATE INDEX IF NOT EXISTS idx_projects_sort ON projects(sort, id);
CREATE INDEX IF NOT EXISTS idx_messages_read ON messages(is_read, created_at);
`;

export type { Param, Row, Driver };

export const SCHEMA_STATEMENTS = SCHEMA_SQL.split(";")
  .map((s) => s.trim())
  .filter(Boolean);

/**
 * Bump this whenever SCHEMA_SQL gains a table or column. Existing databases
 * (Turso included) are upgraded in place on the next request — no terminal,
 * no manual migration step.
 */
const SCHEMA_VERSION = 3;

declare global {
  // eslint-disable-next-line no-var
  var __nbDriver: Driver | undefined;
  // eslint-disable-next-line no-var
  var __nbReady: Promise<Driver> | undefined;
}

function createDriver(): Driver {
  const url = process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL;

  if (url && !url.startsWith("file:")) {
    const authToken = process.env.TURSO_AUTH_TOKEN;
    if (!authToken) {
      throw new Error("TURSO_AUTH_TOKEN is not set — it is required for a remote libSQL database.");
    }
    return createLibsqlDriver(createClient({ url, authToken }));
  }

  if (process.env.VERCEL) {
    throw new Error(
      "TURSO_DATABASE_URL is not set. Add TURSO_DATABASE_URL and TURSO_AUTH_TOKEN in Vercel → Settings → Environment Variables."
    );
  }

  const file = url?.startsWith("file:")
    ? url.slice("file:".length)
    : process.env.DB_PATH || path.join(process.cwd(), "data", "nbhunter.db");
  fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  return createFileDriver(file);
}

async function ensureColumn(driver: Driver, table: string, column: string, ddl: string) {
  const columns = await driver.all(`SELECT name FROM pragma_table_info('${table}')`, []);
  if (!columns.some((row) => String(row.name) === column)) {
    await driver.run(`ALTER TABLE ${table} ADD COLUMN ${column} ${ddl}`, []);
  }
}

/** Creates the schema once, then upgrades older databases in place. */
async function migrate(driver: Driver) {
  await driver.run("CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '')", []);

  const row = await driver.get("SELECT value FROM meta WHERE key = 'schema_version'", []);
  const current = row ? Number(row.value) || 0 : 0;
  if (current >= SCHEMA_VERSION) return;

  // Everything here is idempotent, so running the full script on an existing
  // database only fills in what is missing.
  for (const statement of SCHEMA_STATEMENTS) await driver.run(statement, []);

  await ensureColumn(driver, "projects", "cover_url", "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(driver, "notes", "cover_url", "TEXT NOT NULL DEFAULT ''");

  await driver.run(
    "INSERT INTO meta (key, value) VALUES ('schema_version', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    [String(SCHEMA_VERSION)]
  );
}

/** Opens the database once per process and makes sure the schema exists. */
function ready(): Promise<Driver> {
  if (!globalThis.__nbReady) {
    globalThis.__nbReady = (async () => {
      const driver = createDriver();
      await migrate(driver);

      await driver.run(
        "INSERT OR IGNORE INTO profile (id, brand, full_name, headline, tagline) VALUES (1, ?, ?, ?, ?)",
        ["NB Hunter", "NB Hunter", "Student · Builder · Founder in progress", "One place for everything."]
      );

      // Exactly one process may claim the seed. `INSERT OR IGNORE` on a primary
      // key is atomic, so two cold starts racing on a fresh database can never
      // both load the starter content.
      const claimed = await driver.run(
        "INSERT OR IGNORE INTO meta (key, value) VALUES ('seed', datetime('now'))",
        []
      );
      if (claimed > 0) await seedIfEmpty(driver);

      globalThis.__nbDriver = driver;
      return driver;
    })().catch((error) => {
      globalThis.__nbReady = undefined;
      throw error;
    });
  }
  return globalThis.__nbReady;
}

export function getDriver(): Promise<Driver> {
  return ready();
}

export async function all<T = Row>(sql: string, ...params: Param[]): Promise<T[]> {
  const driver = await ready();
  return (await driver.all(sql, params)) as T[];
}

export async function get<T = Row>(sql: string, ...params: Param[]): Promise<T | undefined> {
  const driver = await ready();
  return (await driver.get(sql, params)) as T | undefined;
}

export async function run(sql: string, ...params: Param[]) {
  const driver = await ready();
  await driver.run(sql, params);
}

export async function count(table: string, where = "1 = 1", ...params: Param[]): Promise<number> {
  const row = await get<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table} WHERE ${where}`, ...params);
  return row?.n ?? 0;
}

export function parseTags(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  if (typeof value !== "string" || !value.trim()) return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
  } catch {
    /* not json, treat as csv */
  }
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}
