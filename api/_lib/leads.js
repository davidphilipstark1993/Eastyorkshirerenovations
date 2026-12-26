// The enquiry record: how one is made, matched to earlier ones, and changed.
import { randomInt } from "crypto";
import { storeReady, listFiles, readJson, writeJson, updateJson, deleteFiles, ConflictError } from "./store.js";
import { SERVICES, isService, startingValue } from "./services.js";
import { line, text, validEmail } from "./form.js";

const ALPHABET = "23456789ABCDEFGHJKMNPQRSTVWXYZ";
export const LEAD_ID = /^EYR-\d{6}-[2-9A-Z]{6}$/;
const pathOf = (id) => `leads/${id}.json`;

export const londonDay = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date(d));
export const addDays = (day, n) => new Date(Date.parse(`${day}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

export function newId(now = new Date()) {
  let tail = "";
  for (let i = 0; i < 6; i++) tail += ALPHABET[randomInt(ALPHABET.length)];
  return `EYR-${londonDay(now).slice(2).replace(/-/g, "")}-${tail}`;
}

export const cleanPhone = (p) => {
  let d = String(p || "").replace(/[^\d+]/g, "").replace(/^\+44|^0044/, "0").replace(/\D/g, "").replace(/^00/, "0");
  if (/^44\d{10}$/.test(d)) d = `0${d.slice(2)}`;
  return d.length >= 10 ? d : "";
};
export const validPhone = (p) => { const d = cleanPhone(p); return d.length >= 10 && d.length <= 15; };
export const cleanPostcode = (p) => {
  const c = String(p || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return /^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(c) ? `${c.slice(0, -3)} ${c.slice(-3)}` : line(p, 12).toUpperCase();
};
export const outward = (p) => (String(p || "").toUpperCase().match(/^[A-Z]{1,2}\d[A-Z\d]?/) || [""])[0];

// Test enquiries never count in any figure. Use a name starting "TEST" or an
// address at example.com (which can never receive mail).
export const isTest = (l) => /^test\b/i.test(l.name || "") || /@example\.(com|org|net)$/i.test(l.email || "");

const SEARCH = /(^|\.)(google|bing|duckduckgo|yahoo|ecosia|brave|qwant)\./;
const AI = /(chatgpt|openai|perplexity|claude|gemini\.google|copilot\.microsoft|grok|x\.ai)/;
const SOCIAL = /(facebook|instagram|fb\.|linkedin|pinterest|tiktok|youtube|nextdoor|t\.co|twitter|(^|\.)x\.com)/;
export function channelOf({ utmSource = "", utmMedium = "", utmCampaign = "", referrer = "" } = {}) {
  const s = utmSource.toLowerCase(), m = utmMedium.toLowerCase(), r = referrer.toLowerCase();
  if (/gbp|gmb|business[-_ ]?profile/.test(`${s} ${m} ${utmCampaign.toLowerCase()}`)) return "Google Business Profile";
  if (/cpc|ppc|paid/.test(m)) return "Paid adverts";
  if (/email|newsletter/.test(m)) return "Email";
  const from = `${s} ${r}`;
  if (AI.test(from)) return "AI assistants";
  if (/hulltrades|cleanershull/.test(from)) return "Hull Trades or Cleaners Hull";
  if (SOCIAL.test(from)) return "Social media";
  if (SEARCH.test(r) || /organic/.test(m)) return "Organic search";
  if (s) return "Other campaign";
  if (r) return "Other website";
  return "Direct or unknown";
}
export const CHANNELS = ["Organic search", "Google Business Profile", "AI assistants", "Social media", "Paid adverts", "Email", "Hull Trades or Cleaners Hull", "Other campaign", "Other website", "Direct or unknown", "Phone call", "WhatsApp", "Email to inbox", "Recommendation", "Repeat customer"];

// Signs of junk. The enquiry is still saved and sent on, just marked.
export function looksLikeSpam({ message = "", name = "" }) {
  const links = (message.match(/https?:\/\/|www\./gi) || []).length;
  return links >= 2 || /https?:|www\./i.test(name) || /\b(seo services|backlinks?|guest post|crypto|casino|web ?design services)\b/i.test(message);
}

export function buildLead(input, now = new Date()) {
  const service = isService(input.service) ? input.service : "other";
  const source = input.source || {};
  return {
    id: newId(now),
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    test: isTest(input),
    form: input.form,
    service,
    name: input.name,
    phone: input.phone || "",
    email: input.email || "",
    contactMethod: input.contactMethod || "",
    postcode: cleanPostcode(input.postcode),
    area: input.area || "",
    message: input.message || "",
    details: input.details || {},
    source: { ...source, channel: input.channel || channelOf(source) },
    value: startingValue(service, input.budget),
    qualification: "awaiting",
    qualifiedAt: null,
    suspect: looksLikeSpam(input),
    appointment: { status: input.appointmentRequested ? "requested" : "none", at: null, kind: "" },
    quote: { amount: null, issuedAt: null },
    outcome: "open",
    outcomeAt: null,
    lostReason: "",
    contractValue: null,
    payments: [],
    followUpOn: null,
    repeats: [],
    relatedTo: null,
    photos: [],
    notify: {},
    history: [{ at: now.toISOString(), type: "enquiry", text: `Enquiry received (${input.form})` }],
  };
}

// --- Reading and writing ----------------------------------------------------
const cache = new Map(); // pathname -> { etag, data }, so only changed records are re-read
export async function allLeads() {
  const files = (await listFiles("leads/")).filter((f) => f.pathname.endsWith(".json"));
  const out = [];
  const queue = [...files];
  await Promise.all(Array.from({ length: 16 }, async () => {
    for (let f; (f = queue.shift()); ) {
      const hit = cache.get(f.pathname);
      if (hit && f.etag && hit.etag === f.etag) { out.push(hit.data); continue; }
      const got = await readJson(f.pathname);
      if (!got) continue;
      cache.set(f.pathname, got);
      out.push(got.data);
    }
  }));
  return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
export const getLead = async (id) => (LEAD_ID.test(id) ? (await readJson(pathOf(id)))?.data ?? null : null);
export const changeLead = async (id, fn) =>
  LEAD_ID.test(id)
    ? updateJson(pathOf(id), async (l) => { const next = (await fn(l)) || l; next.updatedAt = new Date().toISOString(); return next; })
    : null;
export async function removeLead(id) {
  const lead = await getLead(id);
  if (!lead) return false;
  await deleteFiles([...(await listFiles(`photos/${id}/`)).map((f) => f.pathname), pathOf(id)]);
  cache.delete(pathOf(id));
  return true;
}

// The same person asking about the same kind of job within 60 days, while that
// job is still open, is one enquiry and not two.
export function findMatch(lead, leads, now = Date.now()) {
  const phone = cleanPhone(lead.phone);
  const email = lead.email.toLowerCase();
  const same = leads.filter((l) =>
    l.test === lead.test && !l.anonymised && l.qualification !== "spam" &&
    ((phone && cleanPhone(l.phone) === phone) || (email && l.email.toLowerCase() === email)));
  const group = (l) => SERVICES[l.service]?.group;
  const samePlace = (l) => !l.postcode || !lead.postcode || l.postcode === lead.postcode;
  const duplicate = same.find((l) => l.outcome === "open" && group(l) === group(lead) && samePlace(l) && now - Date.parse(l.createdAt) < 60 * 86400000);
  return { duplicate, related: duplicate ? null : same[0] || null };
}

// Saves a new enquiry, or adds it to the one it repeats.
export async function saveLead(lead) {
  if (!storeReady()) return { saved: false };
  let match = {};
  try {
    match = findMatch(lead, await allLeads());
  } catch (e) {
    console.error("duplicate check failed", e.message);
  }
  if (match.duplicate) {
    const updated = await changeLead(match.duplicate.id, (l) => {
      l.repeats.push({ at: lead.createdAt, form: lead.form, service: lead.service, message: lead.message, details: lead.details, source: lead.source });
      l.history.push({ at: lead.createdAt, type: "enquiry", text: `Got in touch again (${lead.form})` });
      if (!l.value.amount && lead.value.amount) l.value = lead.value;
      if (l.appointment.status === "none") l.appointment = lead.appointment;
      l.followUpOn = londonDay();
      return l;
    }).catch((e) => { console.error("repeat not added, saving as new", e.message); return null; });
    if (updated) return { saved: true, repeat: true, lead: updated };
  }
  // A repeat that couldn't be added is saved on its own, so it's never lost.
  const linked = match.related || match.duplicate;
  if (linked) lead.relatedTo = linked.id;
  for (let i = 0; i < 3; i++) {
    try {
      await writeJson(pathOf(lead.id), lead, { create: true });
      return { saved: true, repeat: false, lead };
    } catch (e) {
      if (!(e instanceof ConflictError)) throw e;
      lead.id = newId();
    }
  }
  throw new Error("could not save enquiry");
}

// --- Owner changes ----------------------------------------------------------
const oneOf = (v, list, what) => { if (!list.includes(v)) throw new InputError(`Unknown ${what}`); return v; };
export class InputError extends Error {}
const money = (v, what) => {
  if (v === null || v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0 || n > 1e6) throw new InputError(`${what} must be a number of pounds`);
  return Math.round(n * 100) / 100;
};
const day = (v, what) => {
  if (!v) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) throw new InputError(`${what} must be a date`);
  return v;
};

export const QUALIFICATION = ["awaiting", "qualified", "unqualified", "spam"];
export const APPOINTMENT = ["none", "requested", "booked", "completed", "cancelled"];
export const OUTCOME = ["open", "won", "lost"];

// Applies a set of edits from the dashboard and records what changed.
export function applyEdits(lead, edits, now = new Date()) {
  const at = now.toISOString();
  const today = londonDay(now);
  const log = (type, t) => lead.history.push({ at, type, text: t });
  const has = (k) => Object.hasOwn(edits, k);

  if (has("service") && edits.service !== lead.service) {
    if (!isService(edits.service)) throw new InputError("Unknown service");
    log("change", `Service changed to ${SERVICES[edits.service].label}`);
    lead.service = edits.service;
    if (["none", "low"].includes(lead.value.confidence)) lead.value = startingValue(lead.service);
  }
  if (has("area")) lead.area = line(edits.area, 80);
  if (has("name") && line(edits.name, 100)) lead.name = line(edits.name, 100);
  if (has("phone")) lead.phone = line(edits.phone, 30);
  if (has("email")) {
    const e = line(edits.email, 254);
    if (e && !validEmail(e)) throw new InputError("That email address doesn't look right");
    lead.email = e;
  }
  if (has("value")) {
    const amount = money(edits.value, "Enquiry value");
    if (amount !== lead.value.amount) {
      lead.value = amount === null ? { amount: null, source: "none", confidence: "none" } : { amount, source: "owner", confidence: "high" };
      log("value", amount === null ? "Value cleared" : `Value set to £${amount}`);
    }
  }
  if (has("qualification") && edits.qualification !== lead.qualification) {
    lead.qualification = oneOf(edits.qualification, QUALIFICATION, "qualification");
    lead.qualifiedAt = lead.qualification === "qualified" ? at : null;
    log("qualification", `Marked ${lead.qualification === "awaiting" ? "as awaiting a decision" : lead.qualification}`);
  }
  if (has("appointment")) {
    const a = edits.appointment || {};
    const status = oneOf(a.status, APPOINTMENT, "appointment status");
    const when = a.at ? line(a.at, 16) : null;
    if (when && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(when)) throw new InputError("Appointment needs a date and time");
    if (status === "booked" && !when) throw new InputError("Add the date and time of the appointment");
    if (status !== lead.appointment.status || when !== lead.appointment.at) {
      if (status === "booked" && lead.appointment.status !== "booked") lead.appointment.bookedOn = today;
      lead.appointment = { ...lead.appointment, status, at: when, kind: line(a.kind, 40) || lead.appointment.kind };
      log("appointment", `Appointment ${status}${when ? ` for ${when.replace("T", " ")}` : ""}`);
    }
  }
  if (has("quote")) {
    const amount = money(edits.quote?.amount, "Quote");
    const issuedAt = amount === null ? null : day(edits.quote.issuedAt, "Quote date") || lead.quote.issuedAt || today;
    if (amount !== lead.quote.amount || issuedAt !== lead.quote.issuedAt) {
      lead.quote = { amount, issuedAt };
      log("quote", amount === null ? "Quote removed" : `Quoted £${amount} on ${issuedAt}`);
      if (amount !== null && !has("followUpOn")) lead.followUpOn = addDays(issuedAt, 2);
    }
  }
  if (has("outcome") && (edits.outcome !== lead.outcome || has("contractValue"))) {
    const outcome = oneOf(edits.outcome, OUTCOME, "outcome");
    const value = outcome === "won" ? money(edits.contractValue ?? lead.contractValue ?? lead.quote.amount, "Contract value") : null;
    if (outcome === "won" && value === null) throw new InputError("Add the agreed contract value");
    if (outcome !== lead.outcome || value !== lead.contractValue) {
      lead.outcomeAt = outcome === "open" ? null : outcome === lead.outcome ? lead.outcomeAt : at;
      lead.outcome = outcome;
      lead.contractValue = value;
      lead.lostReason = outcome === "lost" ? line(edits.lostReason, 200) : "";
      if (outcome !== "open") lead.followUpOn = null;
      if (outcome === "won" && lead.qualification === "awaiting") { lead.qualification = "qualified"; lead.qualifiedAt = at; }
      log("outcome", outcome === "won" ? `Won: £${value} agreed` : outcome === "lost" ? `Lost${lead.lostReason ? `: ${lead.lostReason}` : ""}` : "Reopened");
    }
  }
  if (has("payment")) {
    const amount = money(edits.payment?.amount, "Payment");
    if (!amount) throw new InputError("Add the amount received");
    const on = day(edits.payment.on, "Payment date") || today;
    lead.payments.push({ amount, on, kind: line(edits.payment.kind, 40) || "Job payment" });
    log("payment", `Received £${amount} on ${on}`);
  }
  if (has("removePayment")) {
    const [gone] = lead.payments.splice(oneOf(edits.removePayment, lead.payments.map((_, i) => i), "payment"), 1);
    log("payment", `Removed payment of £${gone.amount}`);
  }
  if (has("followUpOn")) lead.followUpOn = day(edits.followUpOn, "Follow-up");
  if (has("note")) {
    const note = text(edits.note, 2000);
    if (note) log(edits.noteType === "contact" ? "contact" : "note", note);
  }
  return lead;
}

export const lastActivity = (l) => l.history.reduce((m, h) => (h.at > m ? h.at : m), l.createdAt);

// Privacy policy: enquiries that go nowhere are cleared 12 months after the
// last contact, customers 6 years after. Only figures are kept.
export function dueForClearing(l, now = Date.now()) {
  if (l.anonymised) return false;
  const months = l.outcome === "won" ? 72 : 12;
  return now - Date.parse(lastActivity(l)) > months * 30.44 * 86400000;
}
export const anonymise = (l) => ({
  ...l, anonymised: true, name: "Details removed", phone: "", email: "", postcode: outward(l.postcode), message: "", details: {}, lostReason: "",
  repeats: l.repeats.map((r) => ({ at: r.at, form: r.form })), photos: [],
  history: l.history.map((h) => ({ at: h.at, type: h.type, text: "" })),
});
