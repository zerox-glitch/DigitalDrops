import crypto from "node:crypto";

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function generateSecret(bytes = 20) {
  const buf = crypto.randomBytes(bytes);
  let out = "";
  let bits = 0;
  let value = 0;
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += B32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
}

function base32Decode(input: string) {
  const clean = input.replace(/=+$/, "").toUpperCase().replace(/\s/g, "");
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const char of clean) {
    const idx = B32.indexOf(char);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

export function totp(secret: string, forTime = Date.now(), step = 30, digits = 6) {
  const counter = Math.floor(forTime / 1000 / step);
  const buf = Buffer.alloc(8);
  buf.writeUInt32BE(Math.floor(counter / 2 ** 32), 0);
  buf.writeUInt32BE(counter % 2 ** 32, 4);
  const hmac = crypto.createHmac("sha1", base32Decode(secret)).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    (hmac[offset + 1] << 16) |
    (hmac[offset + 2] << 8) |
    hmac[offset + 3];
  return String(code % 10 ** digits).padStart(digits, "0");
}

/** Accept the current step and one step either side for clock drift. */
export function verifyTotp(secret: string, token: string) {
  const clean = (token || "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(clean) || !secret) return false;
  const now = Date.now();
  return [-1, 0, 1].some((drift) => totp(secret, now + drift * 30_000) === clean);
}

export function otpauthUrl(secret: string, email: string, issuer = "Digital Drops Admin") {
  const label = encodeURIComponent(`${issuer}:${email}`);
  const params = new URLSearchParams({
    secret,
    issuer,
    algorithm: "SHA1",
    digits: "6",
    period: "30",
  });
  return `otpauth://totp/${label}?${params.toString()}`;
}

/** Server-side TOTP enrollment payload for the one-time admin setup screen. */
export async function createEnrollment(email: string) {
  const QRCode = (await import("qrcode")).default;
  const secret = generateSecret();
  const url = otpauthUrl(secret, email || "owner@digitaldrops.store");
  const qr = await QRCode.toDataURL(url, {
    margin: 1,
    width: 260,
    color: { dark: "#06182E", light: "#FFFFFF" },
  });
  return { secret, qr, url };
}
