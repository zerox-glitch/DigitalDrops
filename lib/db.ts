import path from "node:path";
import fs from "node:fs";
import os from "node:os";
import { AsyncLocalStorage } from "node:async_hooks";
import { fileURLToPath } from "node:url";

const bootContext = new AsyncLocalStorage<boolean>();

export type Row = Record<string, any>;
export type Result<T = Row> = { rows: T[]; rowCount: number };

type Driver = {
  query: (text: string, params?: any[]) => Promise<{ rows: any[] }>;
  exec?: (text: string) => Promise<any>;
  kind: "postgres" | "pglite";
};

const globalForDb = globalThis as unknown as {
  __dropsDriver?: Promise<Driver>;
  __dropsReady?: Promise<void>;
  __dropsBooting?: boolean;
};

function pgPlaceholders(text: string) {
  // Template queries supply params positionally ($1..$n) already; this helper is
  // only used by the tagged template below which converts ? -> $n.
  let i = 0;
  return text.replace(/\?/g, () => `$${++i}`);
}

async function createDriver(): Promise<Driver> {
  const url = process.env.DATABASE_URL?.trim();
  if (url && /^postgres(ql)?:\/\//.test(url)) {
    const { default: pg } = await import("pg");
    const pool = new pg.Pool({
      connectionString: url,
      max: 5,
      ssl: url.includes("localhost") || url.includes("127.0.0.1") ? undefined : { rejectUnauthorized: false },
    });
    return {
      kind: "postgres",
      query: (text, params) => pool.query(text, params).then((r) => ({ rows: r.rows })),
    };
  }

  // Zero-config local fallback: real Postgres compiled to WASM, persisted to disk.
  // Loaded through Node's own resolver (not the bundler) so the WASM payload is
  // found on disk in production builds too.
  const { createRequire } = await import("node:module");
  const nodeRequire = createRequire(import.meta.url);
  const { PGlite } = nodeRequire("@electric-sql/pglite") as typeof import("@electric-sql/pglite");
  const root = (() => {
    try {
      // resolve relative to this module so it works from any cwd
      return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
    } catch {
      return process.cwd();
    }
  })();
  const dir = process.env.VERCEL
    ? path.join(os.tmpdir(), "digitaldrops-pglite")
    : path.join(root, ".data", "pglite");
  fs.mkdirSync(dir, { recursive: true });
  const db = new PGlite(dir);
  await db.waitReady;
  return {
    kind: "pglite",
    query: async (text, params) => {
      const res = await db.query(text, params);
      return { rows: (res.rows ?? []) as any[] };
    },
    exec: async (text) => db.exec(text),
  };
}

export function getDriver() {
  if (!globalForDb.__dropsDriver) globalForDb.__dropsDriver = createDriver();
  return globalForDb.__dropsDriver;
}

/** Run a query. Use `?` placeholders; they are converted to $1..$n. */
export async function q<T = Row>(text: string, params: any[] = []): Promise<Result<T>> {
  const driver = await getDriver();
  // Only skip ensureSchema for queries running inside the schema/seed boot context itself;
  // all concurrent user requests must wait for ensureSchema to finish.
  if (!bootContext.getStore()) await ensureSchema(driver);
  const res = await driver.query(pgPlaceholders(text), params);
  return { rows: res.rows as T[], rowCount: res.rows.length };
}

/** Run several statements at once (schema, seeds). */
export async function run(sqlText: string) {
  const driver = await getDriver();
  if (driver.kind === "pglite") {
    await driver.exec!(sqlText);
    return;
  }
  await driver.query(sqlText);
}

export async function one<T = Row>(text: string, params: any[] = []): Promise<T | null> {
  const { rows } = await q<T>(text, params);
  return rows[0] ?? null;
}

export function ensureSchema(driver?: Driver) {
  if (!globalForDb.__dropsReady) {
    globalForDb.__dropsReady = bootContext
      .run(true, async () => {
        const d = driver ?? (await getDriver());
        const { SCHEMA_SQL } = await import("./schema");
        if (d.kind === "pglite") {
          await d.exec!(SCHEMA_SQL);
        } else {
          await d.query(SCHEMA_SQL);
        }
        const { seedIfEmpty } = await import("./seed");
        await seedIfEmpty();
      })
      .catch((err) => {
        // let a later request retry instead of caching a broken promise forever
        globalForDb.__dropsReady = undefined;
        throw err;
      });
  }
  return globalForDb.__dropsReady;
}

export function newId(prefix = "") {
  const rand = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
  return prefix ? `${prefix}_${rand.replace(/-/g, "").slice(0, 20)}` : rand.replace(/-/g, "");
}
