import { promises as fs } from "fs";
import os from "os";
import path from "path";
import type { DbShape } from "./types";
import { seedDb } from "./seed";

/**
 * Tiny JSON-file data store.
 *
 * All API route handlers read and write through these helpers so the whole
 * app shares one consistent view of the data. The database lives in
 * data/db.json and is created from the seed data on first run.
 *
 * On Vercel the deployment bundle is read-only, so the database file is
 * kept in the instance's writable temp directory instead (seeded on
 * first run, exactly like a local first run).
 */

const DB_PATH = process.env.VERCEL
  ? path.join(os.tmpdir(), "meetmind-db.json")
  : path.join(process.cwd(), "data", "db.json");

let cache: DbShape | null = null;

export async function readDb(): Promise<DbShape> {
  if (cache) return cache;
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    cache = JSON.parse(raw) as DbShape;
  } catch {
    // First run (or unreadable file): start from the seed data.
    cache = seedDb();
    await writeDb(cache);
  }
  return cache;
}

export async function writeDb(db: DbShape): Promise<void> {
  cache = db;
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

/** Generate a short unique id, e.g. newId("m") -> "m_k3j9x2ab12". */
export function newId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36)}`;
}
