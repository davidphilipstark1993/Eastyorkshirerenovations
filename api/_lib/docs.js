// Quotes (and, later, invoices): records, numbering, totals, private links,
// views and status. Records are JSON files in the private store:
//   quotes/<id>.json      one quotation
//   links/<sha>.json      a customer link token (hashed) -> which document
//   counters.json         the next quote number
//   sendlog/<YYYY-MM>.json every email sent or (in dry runs) not sent
// Money is worked out in whole pence and shown in pounds.
import { randomBytes } from "crypto";
import { readJson, writeJson, updateJson, listFiles, deleteFiles, ConflictError } from "./store.js";
import { sha } from "./auth.js";
import { line, text, validEmail } from "./form.js";
import { londonDay, addDays, cleanPostcode, isTest, LEAD_ID } from "./leads.js";

export class DocError extends Error {}
export const DOC_ID = /^[a-z]{1,3}_[A-Za-z0-9]{16}$/;
const KIND = { quote: { dir: "quotes/", prefix: "q", label: "Q" }, invoice: { dir: "invoices/", prefix: "i", label: "INV" }, contract: { dir: "contracts/", prefix: "c", label: "C" } };
export const pathOf = (kind, id) => `${KIND[kind].dir}${id}.json`;
const newId = (kind) => `${KIND[kind].prefix}_${randomBytes(12).toString("base64url").replace(/[-_]/g, "").padEnd(16, "0").slice(0, 16)}`;

// --- Money -----------------------------------------------------------------
export const pence = (pounds) => Math.round(Number(pounds) * 100);
export const pounds = (p) => Math.round(p) / 100;
export const gbp = (p) => `£${(Math.round(p) / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function totals(doc) {
  const net = doc.items.reduce((t, i) => t + Math.round(i.qty * pence(i.unitPrice)), 0);
  const vat = Math.round((net * (doc.vatRate || 0)) / 100);
  return { net, vat, total: net + vat };
}

// --- Cleaning input from the dashboard -------------------------------------
const num = (v, what, { min = 0, max = 1e7, int = false } = {}) => {
  const n = Number(v);
  if (v === "" || v === null || v === undefined || !Number.isFinite(n) || n < min || n > max || (int && !Number.isInteger(n))) throw new DocError(`${what} must be a number${int ? " (whole)" : ""} from ${min} to ${max}.`);
  return n;
};
export function cleanCustomer(c = {}) {
  const email = line(c.email, 254);
  if (email && !validEmail(email)) throw new DocError("That customer email doesn't look right.");
  return { name: line(c.name, 100), email, phone: line(c.phone, 30), address: text(c.address, 300), postcode: c.postcode ? cleanPostcode(c.postcode) : "", business: Boolean(c.business) };
}
export function cleanItems(items) {
  if (!Array.isArray(items) || !items.length) throw new DocError("Add at least one line.");
  if (items.length > 80) throw new DocError("That's too many lines (80 at most).");
  return items.map((i, n) => {
    const description = text(i.description, 600);
    if (!description) throw new DocError(`Line ${n + 1} needs a description.`);
    return { description, qty: num(i.qty, `Line ${n + 1} quantity`, { min: 0.01, max: 100000 }), unit: line(i.unit, 20) || "item", unitPrice: Math.round(num(i.unitPrice, `Line ${n + 1} price`, { min: -1e6, max: 1e6 }) * 100) / 100 };
  });
}
export function cleanStages(stages) {
  if (!Array.isArray(stages) || !stages.length) return [];
  const out = stages.map((s, n) => ({ label: line(s.label, 120) || `Stage ${n + 1}`, percent: num(s.percent, `Stage ${n + 1} percentage`, { min: 0.01, max: 100 }) }));
  const sum = Math.round(out.reduce((t, s) => t + s.percent, 0) * 100) / 100;
  if (sum !== 100) throw new DocError(`Payment stages add up to ${sum}%; they need to make 100%.`);
  return out;
}

// --- Numbers -----------------------------------------------------------------
export async function nextNumber(kind) {
  let n;
  await updateJson("counters.json", (c) => { n = (c[kind] || 0) + 1; c[kind] = n; return c; }, {});
  return `${KIND[kind].label}-${String(n).padStart(4, "0")}`;
}

// Lets David continue his existing invoice numbering. It never goes
// backwards, so a number can't be issued twice.
export async function setNextNumber(kind, next) {
  if (!Number.isInteger(next) || next < 1 || next > 999999) throw new DocError("The next number must be a whole number.");
  let current;
  await updateJson("counters.json", (c) => { current = c[kind] || 0; if (next - 1 <= current) return undefined; c[kind] = next - 1; return c; }, {});
  if (next - 1 < current) throw new DocError(`Number ${next} has already been used; the next one is ${current + 1}.`);
}
export async function peekNextNumber(kind) {
  return ((await readJson("counters.json"))?.data?.[kind] || 0) + 1;
}

// --- Records ----------------------------------------------------------------
export async function getDoc(kind, id) {
  if (!KIND[kind] || !DOC_ID.test(id || "")) return null;
  return (await readJson(pathOf(kind, id)))?.data ?? null;
}
export async function allDocs(kind) {
  const files = (await listFiles(KIND[kind].dir)).filter((f) => f.pathname.endsWith(".json"));
  const out = [];
  const queue = [...files];
  await Promise.all(Array.from({ length: 12 }, async () => {
    for (let f; (f = queue.shift()); ) { const d = (await readJson(f.pathname))?.data; if (d) out.push(d); }
  }));
  return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
export async function changeDoc(kind, id, fn) {
  if (!DOC_ID.test(id || "")) return null;
  // Returning nothing from fn means "no change": nothing is written.
  return updateJson(pathOf(kind, id), async (d) => {
    const next = await fn(d);
    if (next === undefined) return undefined;
    next.updatedAt = new Date().toISOString();
    return next;
  });
}
export const note = (d, t, at = new Date()) => { d.history.push({ at: at.toISOString(), text: t }); };

export async function createQuote(input, settings, lead = null, now = new Date()) {
  const customer = cleanCustomer(input.customer || (lead ? { name: lead.name, email: lead.email, phone: lead.phone, postcode: lead.postcode } : {}));
  if (!customer.name) throw new DocError("Add the customer's name.");
  const q = {
    id: newId("quote"),
    kind: "quote",
    number: await nextNumber("quote"),
    leadId: lead ? lead.id : null,
    test: lead ? Boolean(lead.test) : isTest(customer),
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    issuedOn: null,
    customer,
    title: line(input.title, 160),
    items: input.items ? cleanItems(input.items) : [{ description: lead ? `${lead.message || "Works as discussed"}`.slice(0, 600) : "Works as discussed", qty: 1, unit: "item", unitPrice: 0 }],
    vatRate: input.vatRate === undefined ? 20 : num(input.vatRate, "VAT rate", { max: 20 }),
    validityDays: input.validityDays ? num(input.validityDays, "Validity", { min: 1, max: 365, int: true }) : settings.quotes.validityDays,
    notes: text(input.notes, 3000),
    exclusions: text(input.exclusions, 3000),
    stages: cleanStages(input.stages),
    status: "draft",
    sentAt: null,
    link: null,
    views: [],
    followUps: { paused: false, replied: false, sent: [] },
    acceptance: null,
    declined: null,
    confirmedAt: null,
    history: [{ at: now.toISOString(), text: lead ? `Quote created from enquiry ${lead.id}` : "Quote created" }],
  };
  await writeJson(pathOf("quote", q.id), q, { create: true });
  return q;
}

// Dashboard edits to a quote. A sent quote can still be corrected; the change
// is recorded, and the customer sees the new version on the same link.
export function editQuote(q, e) {
  if (["accepted", "declined"].includes(q.status)) throw new DocError("This quote has been answered; make a new one instead.");
  if (e.customer) q.customer = cleanCustomer({ ...q.customer, ...e.customer });
  if ("title" in e) q.title = line(e.title, 160);
  if (e.items) q.items = cleanItems(e.items);
  if ("vatRate" in e) q.vatRate = num(e.vatRate, "VAT rate", { max: 20 });
  if ("validityDays" in e) q.validityDays = num(e.validityDays, "Validity", { min: 1, max: 365, int: true });
  if ("notes" in e) q.notes = text(e.notes, 3000);
  if ("exclusions" in e) q.exclusions = text(e.exclusions, 3000);
  if ("stages" in e) q.stages = cleanStages(e.stages);
  if ("paused" in e) { q.followUps.paused = Boolean(e.paused); note(q, e.paused ? "Follow-up emails paused" : "Follow-up emails restarted"); }
  if ("replied" in e) { q.followUps.replied = Boolean(e.replied); note(q, e.replied ? "Customer replied: follow-ups stopped" : "Follow-ups restarted"); }
  if (q.status !== "draft" && (e.items || "vatRate" in e || e.customer)) note(q, "Quote changed after sending");
  return q;
}

export const validUntil = (q) => (q.issuedOn ? addDays(q.issuedOn, q.validityDays) : null);

// What the dashboard and the customer see. Opened is worked out from the
// views, expired from the date, so neither can go stale.
export function quoteStatus(q, today = londonDay()) {
  if (["draft", "accepted", "declined"].includes(q.status)) return q.status;
  if (validUntil(q) && today > validUntil(q)) return "expired";
  return q.views.length ? "opened" : "sent";
}
export function openedHow(d) {
  const page = d.views.find((v) => v.via === "page");
  const email = d.views.find((v) => v.via === "email");
  return page ? `opened (page) ${page.at}` : email ? `opened (email) ${email.at}` : null;
}

// --- Customer links ---------------------------------------------------------
// The token is a random 32-byte value. Only its hash is used as the store
// key; the token itself is kept on the private record so follow-up emails
// can repeat the link. It never contains customer details.
export const token = () => randomBytes(32).toString("base64url");
export async function makeLink(kind, d, expiresOn) {
  if (d.link) await deleteFiles([`links/${sha(d.link.token)}.json`, ...(d.link.pixel ? [`links/${sha(d.link.pixel)}.json`] : [])]);
  const t = token(), pixel = token();
  await writeJson(`links/${sha(t)}.json`, { kind, id: d.id }, { create: true });
  await writeJson(`links/${sha(pixel)}.json`, { kind, id: d.id, pixel: true }, { create: true });
  d.link = { token: t, pixel, expiresOn, createdAt: new Date().toISOString() };
  return d;
}
export async function revokeLink(d) {
  if (!d.link) return d;
  await deleteFiles([`links/${sha(d.link.token)}.json`, `links/${sha(d.link.pixel)}.json`]);
  d.link = null;
  return d;
}
// Finds the document a token opens. Pixel tokens only count views.
export async function resolveLink(t, { pixel = false } = {}) {
  if (typeof t !== "string" || !/^[\w-]{40,50}$/.test(t)) return null;
  const idx = (await readJson(`links/${sha(t)}.json`))?.data;
  if (!idx || Boolean(idx.pixel) !== pixel) return null;
  const d = await getDoc(idx.kind, idx.id);
  if (!d || !d.link || (pixel ? d.link.pixel : d.link.token) !== t) return null;
  if (d.link.expiresOn && londonDay() > d.link.expiresOn) return { expired: true, doc: d };
  return { doc: d };
}

export function deviceOf(ua = "") {
  if (/iPad/.test(ua)) return "iPad";
  if (/iPhone/.test(ua)) return "iPhone";
  if (/Android/.test(ua)) return /Mobile/.test(ua) ? "Android phone" : "Android tablet";
  if (/Macintosh/.test(ua)) return "Mac";
  if (/Windows/.test(ua)) return "Windows PC";
  if (/CrOS/.test(ua)) return "Chromebook";
  if (/Linux/.test(ua)) return "Linux";
  return "Unknown device";
}

// One view per device per hour is enough; reloads don't pile up.
export async function logView(kind, id, via, ua) {
  const at = new Date();
  const device = via === "email" ? "Email app" : deviceOf(ua);
  return changeDoc(kind, id, (d) => {
    const last = d.views.findLast((v) => v.via === via && v.device === device);
    if (last && at - Date.parse(last.at) < 3600000) return undefined;
    if (d.views.length >= 200) d.views.splice(0, 1);
    d.views.push({ at: at.toISOString(), via, device });
    if (!d.views.some((v, i) => i < d.views.length - 1 && v.via === via)) note(d, via === "page" ? `Customer opened the ${kind} page (${device})` : "Customer's email app loaded the email (may be automatic)", at);
    return d;
  });
}

// --- Send log ----------------------------------------------------------------
export async function logSend(entry) {
  const at = new Date().toISOString();
  await updateJson(`sendlog/${at.slice(0, 7)}.json`, (log) => { log.push({ at, ...entry }); return log; }, []);
}
export async function recentSends(months = 2) {
  const out = [];
  for (let i = 0; i < months; i++) {
    const d = new Date(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - i);
    out.push(...((await readJson(`sendlog/${d.toISOString().slice(0, 7)}.json`))?.data || []));
  }
  return out.sort((a, b) => b.at.localeCompare(a.at));
}

export { ConflictError, LEAD_ID };
