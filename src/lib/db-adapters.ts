import { DatabaseSync } from "node:sqlite";
import type { Client, InValue } from "@libsql/client";

/**
 * One tiny query interface, two implementations:
 *
 *  - file   → Node's built-in SQLite (local dev, VPS, Docker + volume)
 *  - libsql → Turso / libSQL over HTTP (Vercel, Render, serverless)
 *
 * Both speak the same SQLite dialect, so the SQL in this project never changes.
 */

export type Row = Record<string, unknown>;
export type Param = string | number | null | Uint8Array;

export interface Driver {
  kind: "file" | "libsql";
  all(sql: string, params: Param[]): Promise<Row[]>;
  get(sql: string, params: Param[]): Promise<Row | undefined>;
  /** Returns the number of rows the statement changed (INSERT OR IGNORE → 0 or 1). */
  run(sql: string, params: Param[]): Promise<number>;
}

export function createFileDriver(file: string): Driver {
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL");
  db.exec("PRAGMA foreign_keys = ON");

  return {
    kind: "file",
    async all(sql: string, params: Param[]) {
      return db.prepare(sql).all(...(params as never[])) as Row[];
    },
    async get(sql: string, params: Param[]) {
      return db.prepare(sql).get(...(params as never[])) as Row | undefined;
    },
    async run(sql: string, params: Param[]) {
      const result = db.prepare(sql).run(...(params as never[]));
      return Number(result.changes ?? 0);
    },
  };
}

export function createLibsqlDriver(client: Client): Driver {
  const exec = (sql: string, params: Param[]) =>
    client.execute({ sql, args: params as InValue[] });

  return {
    kind: "libsql",
    async all(sql: string, params: Param[]) {
      const result = await exec(sql, params);
      return result.rows as unknown as Row[];
    },
    async get(sql: string, params: Param[]) {
      const result = await exec(sql, params);
      return (result.rows[0] as unknown as Row) ?? undefined;
    },
    async run(sql: string, params: Param[]) {
      const result = await exec(sql, params);
      return Number(result.rowsAffected ?? 0);
    },
  };
}
