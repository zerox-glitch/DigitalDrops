import { q, one } from "./db";
import { DEFAULT_SETTINGS } from "./seed";

export type Settings = typeof DEFAULT_SETTINGS;

/** Deep-merge stored settings over defaults so new fields never break old rows. */
function merge<T>(base: T, patch: any): T {
  if (patch === null || patch === undefined) return base;
  if (Array.isArray(base)) return (Array.isArray(patch) ? patch : base) as T;
  if (typeof base === "object" && typeof patch === "object") {
    const out: any = { ...base };
    for (const key of Object.keys(patch)) {
      out[key] = key in (base as any) ? merge((base as any)[key], patch[key]) : patch[key];
    }
    return out;
  }
  return patch as T;
}

export async function getSettings(): Promise<Settings> {
  try {
    const row = await one<{ value: any }>("SELECT value FROM settings WHERE key = 'content'");
    return merge(DEFAULT_SETTINGS, row?.value ?? {});
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(patch: Partial<Settings>) {
  const current = await getSettings();
  const next = merge(current, patch);
  await q(
    `INSERT INTO settings (key, value) VALUES ('content', ?)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [JSON.stringify(next)]
  );
  return next;
}

export function money(cents: number, s?: Pick<Settings, "currencySymbol">) {
  const symbol = s?.currencySymbol || "$";
  const value = (cents || 0) / 100;
  return `${symbol}${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function priceNumber(cents: number) {
  return (cents || 0) / 100;
}
