#!/usr/bin/env node
/**
 * Creates the schema and seeds the sample catalogue (safe to re-run).
 *
 *   npm run db:setup
 *
 * Reads .env.local (via --env-file-if-exists). With DATABASE_URL set it targets
 * that Postgres (e.g. Neon); otherwise it uses the bundled local PGlite database
 * in ./.data/pglite, which the app also falls back to automatically.
 *
 * Note: stop `npm run dev` first — the local PGlite database is single-process.
 */
try {
  const { getDriver, ensureSchema } = await import("../lib/db.ts");
  const driver = await getDriver();
  console.log(`[db] target: ${driver.kind}`);
  await ensureSchema(driver);
  console.log("[db] schema + seed complete");
  process.exit(0);
} catch (error) {
  const busy = /lock|mutex|in use|already/i.test(String(error?.message ?? ""));
  console.error(
    busy
      ? "[db] The local database is currently open in another process.\n" +
          "     Stop `npm run dev` and run this again (or set DATABASE_URL to use Postgres)."
      : `[db] Setup failed: ${error?.message ?? error}`
  );
  process.exit(1);
}
