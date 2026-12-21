/**
 * Creates the schema and loads the starter content into whatever database
 * DATABASE_URL / TURSO_DATABASE_URL points at.
 *
 *   npm run db:init                       → local SQLite (data/nbhunter.db)
 *   DATABASE_URL=libsql://… TURSO_AUTH_TOKEN=… npm run db:init   → Turso
 *
 * Safe to run more than once: existing tables are left alone and the seed only
 * runs when there is no content yet.
 */
import fs from "node:fs";

function loadEnv(file: string) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) continue;
    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[match[1]]) process.env[match[1]] = value;
  }
}

async function main() {
  loadEnv(".env.local");
  loadEnv(".env");

  const { getDriver } = await import("../src/lib/db");
  const driver = await getDriver();
  const target =
    process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || "local file (data/nbhunter.db)";

  console.log(`\n  Database : ${target}`);
  console.log(`  Driver   : ${driver.kind}\n`);

  const tables = [
    "profile",
    "meta",
    "users",
    "sessions",
    "notes",
    "projects",
    "education",
    "certifications",
    "skills",
    "services",
    "milestones",
    "messages",
  ];

  for (const table of tables) {
    const row = await driver.get(`SELECT COUNT(*) AS n FROM ${table}`, []);
    console.log(`  ${table.padEnd(15)} ${String(row?.n ?? 0).padStart(4)} rows`);
  }

  const users = await driver.get("SELECT COUNT(*) AS n FROM users", []);
  if (Number(users?.n ?? 0) === 0) {
    console.log("\n  Next step: open /setup on the deployed site to create your admin account.\n");
  } else {
    console.log("\n  Admin account already exists — log in at /login.\n");
  }
}

main().catch((error) => {
  console.error("\n  db:init failed →", error instanceof Error ? error.message : error, "\n");
  process.exit(1);
});
