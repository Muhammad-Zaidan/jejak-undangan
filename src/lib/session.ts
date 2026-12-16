import { createHmac, timingSafeEqual } from "node:crypto";

/** Signed cookie value for the local driver's optional password gate. */
export function signSession(secret: string, issuedAt = Date.now()) {
  const payload = `local.${issuedAt}`;
  const mac = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${mac}`;
}

export function verifySession(secret: string, value: string | undefined, maxAgeMs = 30 * 864e5, now = Date.now()) {
  if (!value) return false;
  const i = value.lastIndexOf(".");
  if (i < 0) return false;
  const payload = value.slice(0, i);
  const mac = Buffer.from(value.slice(i + 1));
  const expected = Buffer.from(createHmac("sha256", secret).update(payload).digest("base64url"));
  if (mac.length !== expected.length || !timingSafeEqual(mac, expected)) return false;
  const issued = Number(payload.split(".")[1]);
  return Number.isFinite(issued) && now - issued < maxAgeMs;
}

export function samePassword(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
