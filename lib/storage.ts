import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

/**
 * Product files are stored outside the public folder and only ever served
 * through signed, expiring download tokens.
 */
export const UPLOAD_DIR = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(process.cwd(), "uploads");

export const MAX_UPLOAD_BYTES = 100 * 1024 * 1024; // 100MB
const ALLOWED = new Map([
  ["application/pdf", ".pdf"],
  ["application/zip", ".zip"],
  ["application/x-zip-compressed", ".zip"],
  ["application/epub+zip", ".epub"],
  ["image/png", ".png"],
  ["image/jpeg", ".jpg"],
  ["image/webp", ".webp"],
]);

export async function ensureUploadDir() {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
}

export async function saveProductFile(file: File) {
  if (!file || file.size === 0) return null;
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("File is larger than the 100MB limit.");
  const type = file.type || "application/octet-stream";
  const fallbackExt = path.extname(file.name).toLowerCase();
  const ext = ALLOWED.get(type) ?? (["pdf", "zip", "epub", "png", "jpg", "webp"].includes(fallbackExt.slice(1)) ? fallbackExt : "");
  if (!ext) throw new Error("Unsupported file type. Upload a PDF, EPUB, ZIP or image.");
  await ensureUploadDir();
  const name = `${crypto.randomBytes(10).toString("hex")}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  // magic-number sanity check for PDFs and zips
  if (ext === ".pdf" && buffer.subarray(0, 5).toString() !== "%PDF-")
    throw new Error("That file does not look like a valid PDF.");
  await fs.writeFile(path.join(UPLOAD_DIR, name), buffer);
  return { storedName: name, size: buffer.length, originalName: file.name, format: ext.slice(1).toUpperCase() };
}

export async function readProductFile(storedName: string) {
  const safe = path.basename(storedName);
  const full = path.join(UPLOAD_DIR, safe);
  return fs.readFile(full);
}

export async function deleteProductFile(storedName: string) {
  if (!storedName) return;
  try {
    await fs.unlink(path.join(UPLOAD_DIR, path.basename(storedName)));
  } catch {
    /* already gone */
  }
}

export function formatBytes(bytes: number) {
  if (!bytes) return "—";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[i]}`;
}
