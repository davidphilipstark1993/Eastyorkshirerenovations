// Admin API keys: let an assistant (e.g. Cocka) use the dashboard API without
// the emailed sign-in link. Each key is shown once when made; only its SHA-256
// hash is stored. Keys can do everything the signed-in owner can, except make,
// replace or turn off keys (that needs the emailed sign-in), so a leaked key
// can be switched off and can't make itself new ones.
import { sha, safeEqual, randomToken, tooMany } from "./auth.js";
import { readJson, updateJson } from "./store.js";
import { line } from "./form.js";

export const KEYS = "auth/admin-keys.json";
const LOG = (d = new Date()) => `auth/api-log/${d.toISOString().slice(0, 7)}.json`;
export const KEY_PREFIX = "eyr_admin_";
const MAX_KEYS = 5;

// The key from "Authorization: Bearer <key>" or "x-eyr-admin-key: <key>".
export function presentedKey(req) {
  const h = req.headers["x-eyr-admin-key"] || (/^Bearer\s+(\S+)$/i.exec(req.headers.authorization || "") || [])[1];
  return typeof h === "string" && h ? h.trim() : null;
}

// null: no key sent. { ok: false, status, error }: refused. { ok: true, key }: allowed.
export async function checkKey(req) {
  const presented = presentedKey(req);
  if (!presented) return null;
  if (tooMany(req, "admin-key", 600)) return { ok: false, status: 429, error: "Too many requests. Try again in 10 minutes." };
  const keys = (await readJson(KEYS))?.data?.keys || [];
  const hash = sha(presented);
  const key = presented.startsWith(KEY_PREFIX) ? keys.find((k) => safeEqual(hash, k.hash)) : null;
  if (!key) {
    if (tooMany(req, "admin-key-bad", 10)) return { ok: false, status: 429, error: "Too many attempts. Try again in 10 minutes." };
    return { ok: false, status: 401, error: "That API key isn't valid." };
  }
  // Note when it was last used (at most once every 10 minutes).
  if (!key.lastUsedAt || Date.now() - Date.parse(key.lastUsedAt) > 600000) {
    await updateJson(KEYS, (s) => { const k = (s.keys || []).find((x) => x.id === key.id); if (!k) return undefined; k.lastUsedAt = new Date().toISOString(); return s; }, { keys: [] }).catch(() => {});
  }
  return { ok: true, key: { id: key.id, label: key.label } };
}

export async function makeKey(label) {
  const name = line(label, 40) || "Assistant";
  const key = `${KEY_PREFIX}${randomToken()}`;
  const entry = { id: randomToken().slice(0, 10), label: name, hash: sha(key), hint: key.slice(-4), createdAt: new Date().toISOString(), lastUsedAt: null };
  await updateJson(KEYS, (s) => {
    const keys = (s.keys || []).filter((k) => k.label.toLowerCase() !== name.toLowerCase()); // same name: replaces the old key
    if (keys.length >= MAX_KEYS) throw new KeyError(`There are already ${MAX_KEYS} keys. Turn one off first.`);
    return { keys: [...keys, entry] };
  }, { keys: [] });
  return { key, entry: publicKey(entry) };
}
export async function removeKey(id) {
  let found = false;
  await updateJson(KEYS, (s) => { const keys = (s.keys || []).filter((k) => k.id !== id); found = keys.length !== (s.keys || []).length; return found ? { keys } : undefined; }, { keys: [] });
  return found;
}
const publicKey = ({ hash, ...k }) => k;
export const listKeys = async () => ((await readJson(KEYS))?.data?.keys || []).map(publicKey);

export class KeyError extends Error {}

// What each key did: action, record id and IP, kept by month.
export async function logApi(req, key, action, id) {
  const ip = req.headers["x-real-ip"] || (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "";
  const entry = { at: new Date().toISOString(), key: key.label, keyId: key.id, method: req.method, action: line(action, 40) || (req.method === "GET" ? "read dashboard" : ""), id: line(id, 40), ip };
  await updateJson(LOG(), (s) => ({ entries: [...(s.entries || []), entry].slice(-5000) }), { entries: [] }).catch((e) => console.error("api log failed", e.message));
}
export async function recentApi(n = 50) {
  const now = new Date();
  const prev = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 15));
  const [a, b] = await Promise.all([readJson(LOG(prev)), readJson(LOG(now))]);
  return [...(a?.data?.entries || []), ...(b?.data?.entries || [])].slice(-n).reverse();
}
