// Signed tokens (owner sign-in, photo uploads) and simple request limits.
// Everything is signed with CRM_SECRET; changing it signs everyone out.
import { createHmac, createHash, timingSafeEqual, randomBytes } from "crypto";

export const secretReady = () => (process.env.CRM_SECRET || "").length >= 32;
export const sha = (v) => createHash("sha256").update(String(v)).digest("hex");
export const randomToken = () => randomBytes(24).toString("base64url");

export function safeEqual(a, b) {
  const x = Buffer.from(sha(a));
  const y = Buffer.from(sha(b));
  return timingSafeEqual(x, y);
}

const mac = (purpose, payload) => createHmac("sha256", process.env.CRM_SECRET).update(`${purpose}.${payload}`).digest("base64url");

// `purpose` is part of the signature, so an upload token can't be used to sign in.
export function sign(purpose, data, seconds) {
  if (!secretReady()) throw new Error("CRM_SECRET is not set");
  const payload = Buffer.from(JSON.stringify({ ...data, exp: Math.floor(Date.now() / 1000) + seconds })).toString("base64url");
  return `${payload}.${mac(purpose, payload)}`;
}

export function verify(purpose, token) {
  if (!secretReady() || typeof token !== "string") return null;
  const [payload, sig, extra] = token.split(".");
  if (!payload || !sig || extra !== undefined || !safeEqual(sig, mac(purpose, payload))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return data.exp > Date.now() / 1000 ? data : null;
  } catch {
    return null;
  }
}

const COOKIE = "eyr_owner";
export const SESSION_SECONDS = 14 * 24 * 3600;
export const sessionCookie = (token, maxAge = SESSION_SECONDS) =>
  `${COOKIE}=${token}; Path=/api/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;

export function isOwner(req) {
  const found = (req.headers.cookie || "").split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`));
  return Boolean(found && verify("session", found.slice(COOKIE.length + 1)));
}

// Browsers send Origin on every POST; reject any that isn't this site.
export function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return false;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

// Per-instance limit. Not a hard guarantee across servers, but it stops one
// visitor hammering a form.
const hits = new Map();
export function tooMany(req, what, max, minutes = 10) {
  const ip = req.headers["x-real-ip"] || (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "local";
  const key = `${what}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < minutes * 60000);
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(key, recent);
  return recent.length > max;
}
