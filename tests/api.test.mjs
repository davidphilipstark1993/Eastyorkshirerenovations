import test, { before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readFileSync, chmodSync } from "fs";
import { tmpdir } from "os";
import path from "path";

const dir = mkdtempSync(path.join(tmpdir(), "eyr-"));
Object.assign(process.env, { EYR_STORE_DIR: dir, CRM_SECRET: "x".repeat(40), CRON_SECRET: "cron-secret", SENDGRID_API_KEY: "SG.x", TO_EMAIL: "owner@site.test", FROM_EMAIL: "from@site.test" });
delete process.env.BLOB_READ_WRITE_TOKEN;

const { startServer } = await import("./server.mjs");
const mail = await import("../api/_lib/mail.js");
const { buildLead, applyEdits, findMatch, channelOf, cleanPhone, cleanPostcode, dueForClearing, anonymise, allLeads, changeLead, addDays, londonDay } = await import("../api/_lib/leads.js");
const { buildReport, publicReport } = await import("../api/_lib/metrics.js");
const { cleanJpeg } = await import("../api/_lib/jpeg.js");
const { sign, verify } = await import("../api/_lib/auth.js");
const { plainEtag } = await import("../api/_lib/store.js");
const { guessService } = await import("../api/_lib/services.js");

let url, server, sent = [], failMail = false, ip = 0;
before(async () => { ({ server, url } = await startServer()); });
after(() => { server.close(); rmSync(dir, { recursive: true, force: true }); });
beforeEach(() => { sent = []; failMail = false; ip++; mail.setSenderForTests(async (m) => { if (failMail) throw new Error("down"); sent.push(m); }); });

const post = (p, data, headers = {}) => fetch(url + p, { method: "POST", redirect: "manual", headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded", "x-real-ip": `10.0.0.${ip}`, ...headers }, body: new URLSearchParams(data) });
const admin = (data, cookie = "", origin = url) => fetch(url + "/api/admin", { method: "POST", headers: { "Content-Type": "application/json", origin, cookie, "x-real-ip": `10.0.0.${ip}` }, body: JSON.stringify(data) });
const person = (o = {}) => ({ name: "Sam Field", phone: "07700 900123", email: "sam@customer.test", postcode: "hu13 0bg", message: "Convert the garage", ...o });
async function login() {
  rmSync(path.join(dir, "auth/login.json"), { force: true });
  await admin({ action: "link" });
  const token = sent.at(-1).text.match(/signin=(\S+)/)[1];
  const r = await admin({ action: "signin", token });
  return { r, token, cookie: (r.headers.get("set-cookie") || "").split(";")[0], raw: r.headers.get("set-cookie") };
}

test("general enquiry: saved, owner told, customer acknowledged", async () => {
  const r = await post("/api/contact", person({ pageService: "bathroom fitting", pageArea: "Goole", referrer: "google.com", landingPage: "/areas/goole/" }));
  const j = await r.json();
  assert.equal(r.status, 200);
  assert.match(j.reference, /^EYR-\d{6}-[2-9A-Z]{6}$/);
  const l = (await allLeads()).find((x) => x.id === j.reference);
  assert.equal(l.service, "bathroom");
  assert.equal(l.postcode, "HU13 0BG");
  assert.equal(l.source.channel, "Organic search");
  assert.deepEqual(l.value, { amount: 6000, source: "typical price", confidence: "low" });
  assert.equal(l.qualification, "awaiting");
  assert.deepEqual(l.notify, { owner: "sent", ack: "sent" });
  assert.equal(sent.length, 2);
  assert.equal(sent.find((m) => m.to === "owner@site.test").replyTo, "sam@customer.test");
  assert.ok(!sent.find((m) => m.to === "sam@customer.test").text.includes("Convert the garage"));
});

test("works without JavaScript: redirects with 303", async () => {
  const r = await post("/api/contact", person({ phone: "07700 900001", email: "a1@customer.test" }), { Accept: "text/html" });
  assert.equal(r.status, 303);
  assert.equal(r.headers.get("location"), "/contact.html?submitted=1#quote-form");
  const bad = await post("/api/contact", { name: "x" }, { Accept: "text/html" });
  assert.equal(bad.headers.get("location"), "/contact.html?problem=1#quote-form");
});

test("damp and water forms", async () => {
  let j = await (await post("/api/damp-enquiry", person({ phone: "07700 900002", email: "d@customer.test", service: "landlord-damp-mould-reports", preferredDate: "2027-01-11", preferredTime: "Morning" }))).json();
  let l = (await allLeads()).find((x) => x.id === j.reference);
  assert.equal(l.value.amount, 99);
  assert.equal(l.appointment.status, "requested");
  assert.equal(l.details["Preferred day"], "2027-01-11");
  assert.equal((await post("/api/damp-enquiry", person({ service: "constructor" }))).status, 400);
  j = await (await post("/api/water-assessment", person({ phone: "07700 900003", email: "w@customer.test", propertyType: "Bungalow", householdSize: "1-2", reason: "Water softener", preferredContact: "Email" }))).json();
  l = (await allLeads()).find((x) => x.id === j.reference);
  assert.equal(l.service, "water-treatment");
});

test("estimate: phone or email is enough, budget sets the value, unknown values refused", async () => {
  const base = { name: "Jo", postcode: "HU17 8AA", message: "Garage", service: "garage-conversion", budget: "10000-15000", timescale: "asap" };
  assert.equal((await post("/api/estimate", base)).status, 400);
  assert.equal((await post("/api/estimate", { ...base, email: "jo@customer.test", contactMethod: "phone" })).status, 400);
  assert.equal((await post("/api/estimate", { ...base, phone: "07700 900004", service: "__proto__" })).status, 400);
  const j = await (await post("/api/estimate", { ...base, phone: "07700 900004", contactMethod: "whatsapp" })).json();
  const l = (await allLeads()).find((x) => x.id === j.reference);
  assert.deepEqual(l.value, { amount: 10000, source: "customer budget", confidence: "medium" });
  assert.equal(j.upload, undefined);
  assert.equal(l.notify.ack, "skipped");
});

test("bots, spam and tests", async () => {
  const before = (await allLeads()).length;
  assert.equal((await post("/api/contact", person({ website: "x" }))).status, 200);
  assert.equal((await allLeads()).length, before);
  assert.equal(sent.length, 0);
  await post("/api/contact", person({ phone: "07700 900005", email: "s@customer.test", message: "see http://a.b and http://c.d" }));
  assert.equal(sent.length, 1);
  assert.match(sent[0].subject, /Possible spam/);
  sent = [];
  await post("/api/contact", person({ name: "TEST Person", phone: "07700 900006", email: "t@example.com" }));
  assert.equal(sent.length, 1);
  assert.match(sent[0].subject, /^\[TEST\]/);
});

test("form limit per visitor", async () => {
  let last;
  for (let i = 0; i < 9; i++) last = await post("/api/contact", { name: "" });
  assert.equal(last.status, 429);
});

test("an enquiry survives either the store or email failing, and errors only if both do", async () => {
  failMail = true;
  const r = await post("/api/contact", person({ phone: "07700 900007", email: "f@customer.test" }));
  assert.equal(r.status, 200);
  const l = (await allLeads()).find((x) => x.phone === "07700 900007");
  assert.equal(l.notify.owner, "failed");
  process.env.EYR_STORE_DIR = "/dev/null/nope";
  assert.equal((await post("/api/contact", person({ phone: "07700 900008" }))).status, 503);
  failMail = false;
  assert.equal((await post("/api/contact", person({ phone: "07700 900008" }))).status, 200);
  assert.match(sent[0].text, /NOT SAVED/);
  process.env.EYR_STORE_DIR = dir;
});

test("repeat enquiries join the open one; a different job is separate but linked", async () => {
  const one = await (await post("/api/contact", person({ phone: "07700 900010", email: "r@customer.test", pageService: "kitchen" }))).json();
  const two = await (await post("/api/estimate", person({ phone: "+44 7700 900010", email: "", service: "kitchen", contactMethod: "phone" }))).json();
  assert.equal(two.reference, one.reference);
  const three = await (await post("/api/estimate", person({ phone: "07700 900010", service: "orangery", contactMethod: "phone" }))).json();
  assert.notEqual(three.reference, one.reference);
  const all = await allLeads();
  assert.equal(all.find((l) => l.id === one.reference).repeats.length, 1);
  assert.ok(all.find((l) => l.id === three.reference).relatedTo);
  const base = buildLead({ form: "x", name: "A", phone: "07700900010", email: "", service: "kitchen" });
  assert.equal(findMatch(base, all, Date.now() + 61 * 86400000).duplicate, undefined);
});

// Making the file read-only simulates a failed write, which root ignores.
test("a repeat that can't be added to the first enquiry is still saved", { skip: process.getuid?.() === 0 ? "running as root: read-only files can still be written" : false }, async () => {
  const one = await (await post("/api/contact", person({ phone: "07700 900011", email: "s@customer.test", pageService: "kitchen" }))).json();
  const file = path.join(dir, "leads", `${one.reference}.json`);
  chmodSync(file, 0o444);
  const two = await (await post("/api/contact", person({ phone: "07700 900011", email: "s@customer.test", pageService: "kitchen" }))).json();
  chmodSync(file, 0o644);
  assert.notEqual(two.reference, one.reference);
  assert.equal((await allLeads()).find((l) => l.id === two.reference).relatedTo, one.reference);
});

test("compressed replies' weak etags are made usable for writing", () => {
  assert.equal(plainEtag('W/"abc"'), '"abc"');
  assert.equal(plainEtag('"abc"'), '"abc"');
});

const seg = (m, body) => Buffer.concat([Buffer.from([0xff, m, (body.length + 2) >> 8, (body.length + 2) & 255]), body]);
const jpeg = (w = 800, h = 600) => Buffer.concat([Buffer.from([0xff, 0xd8]), seg(0xe0, Buffer.from("JFIF\0aaaaaaaaa")), seg(0xe1, Buffer.from("Exif\0\0GPS-SECRET")), seg(0xc0, Buffer.from([8, h >> 8, h & 255, w >> 8, w & 255, 1, 1, 0x11, 0])), seg(0xda, Buffer.from([1, 1, 0, 0, 63, 0])), Buffer.alloc(120, 7), Buffer.from([0xff, 0xd9]), Buffer.from("<script>TAIL")]);

test("photos: metadata removed, real JPEGs only", () => {
  const out = cleanJpeg(jpeg());
  assert.equal(out.width, 800);
  assert.ok(!out.data.includes("GPS-SECRET"));
  assert.ok(!out.data.includes("TAIL"));
  assert.equal(cleanJpeg(Buffer.from("<html>".repeat(50))), null);
  assert.equal(cleanJpeg(jpeg(9000, 10)), null);
  assert.equal(cleanJpeg(readFileSync("assets/img/project/kitchen-finished-800.jpg")).width, 800);
});

test("photos: token, slot, type and size checks; only the owner can view", async () => {
  const j = await (await post("/api/estimate", person({ phone: "07700 900011", email: "p@customer.test", service: "garage-conversion", photoCount: "3" }))).json();
  assert.ok(j.upload);
  const up = (slot, body = jpeg(), h = {}) => fetch(url + "/api/photo", { method: "POST", headers: { "x-upload-token": j.upload, "x-photo": String(slot), "Content-Type": "application/octet-stream", "x-real-ip": "10.9.9.9", ...h }, body });
  assert.equal((await up(1)).status, 200);
  assert.equal((await up(1)).status, 200); // retry
  assert.equal((await up(6)).status, 400);
  assert.equal((await up(2, Buffer.from("no"))).status, 400);
  assert.equal((await up(2, Buffer.concat([jpeg(), Buffer.alloc(5e6)]))).status, 400);
  assert.equal((await up(2, jpeg(), { "x-upload-token": "a.b" })).status, 403);
  const l = (await allLeads()).find((x) => x.id === j.reference);
  assert.equal(l.photos.length, 1);
  const at = `${url}/api/admin?action=photo&id=${l.id}&file=${l.photos[0].file}`;
  assert.equal((await fetch(at)).status, 401);
  assert.equal((await fetch(at, { headers: { cookie: `eyr_owner=${j.upload}` } })).status, 401);
  const { cookie } = await login();
  const img = await fetch(at, { headers: { cookie } });
  assert.equal(img.status, 200);
  assert.equal(img.headers.get("content-type"), "image/jpeg");
  assert.equal((await fetch(`${url}/api/admin?action=photo&id=${l.id}&file=../../auth/login.json`, { headers: { cookie } })).status, 404);
  assert.equal((await admin({ action: "delete", id: l.id }, cookie)).status, 200);
  assert.equal((await fetch(at, { headers: { cookie } })).status, 404);
});

test("sign-in: one use, right origin, secure cookie, nothing without it", async () => {
  assert.equal((await fetch(url + "/api/admin")).status, 401);
  assert.equal((await admin({ action: "edit", id: "x", edits: {} })).status, 401);
  assert.equal((await admin({ action: "link" }, "", "https://evil.test")).status, 403);
  const { r, token, cookie, raw } = await login();
  assert.equal(r.status, 200);
  assert.match(raw, /HttpOnly; Secure; SameSite=Strict/);
  assert.equal((await admin({ action: "signin", token })).status, 401);
  assert.equal((await fetch(url + "/api/admin", { headers: { cookie } })).status, 200);
  sent = [];
  await admin({ action: "link" }); // too soon after the last one
  assert.equal(sent.length, 0);
  assert.equal(verify("session", sign("photo", {}, 60)), null);
  assert.equal(verify("session", sign("session", {}, -1)), null);
});

test("dashboard edits, manual enquiry and CSV", async () => {
  const { cookie } = await login();
  const add = await (await admin({ action: "add", name: "=Phone Caller", phone: "07700 900020", service: "orangery", channel: "Phone call", postcode: "HU17 1AA" }, cookie)).json();
  assert.equal(add.lead.source.channel, "Phone call");
  const edit = async (edits) => admin({ action: "edit", id: add.lead.id, edits }, cookie);
  assert.equal((await edit({ appointment: { status: "booked" } })).status, 400);
  assert.equal((await edit({ value: -5 })).status, 400);
  assert.equal((await edit({ outcome: "won" })).status, 400);
  assert.equal((await edit({ removePayment: 0 })).status, 400);
  const { lead } = await (await edit({ qualification: "qualified", value: 30000, note: "Spoke to them", noteType: "contact" })).json();
  assert.equal(lead.value.confidence, "high");
  assert.ok(lead.qualifiedAt);
  const text = await (await fetch(url + "/api/admin?action=csv", { headers: { cookie } })).text();
  assert.ok(text.includes(`"'=Phone Caller"`));
});

test("figures: target, windows, no double counting, tests and spam left out", () => {
  const now = new Date("2026-12-26T12:00:00Z");
  const at = (n) => new Date(now - n * 86400000);
  const mk = (days, service, edits = [], over = {}) => {
    const l = { ...buildLead({ form: "x", name: "A", phone: "", email: "", service, postcode: "HU1 1AA", source: {} }, at(days)), ...over };
    edits.forEach((e) => applyEdits(l, e, at(days)));
    return l;
  };
  const leads = [
    mk(0, "bathroom", [{ qualification: "qualified" }]),
    mk(6, "kitchen", [{ qualification: "qualified", value: 9000 }, { quote: { amount: 10000 } }, { outcome: "won", contractValue: 9881 }, { payment: { amount: 119, kind: "Survey fee" } }, { payment: { amount: 5000 } }]),
    mk(7, "orangery", [{ qualification: "qualified" }]),
    mk(1, "other", [{ qualification: "qualified" }]),
    mk(1, "kitchen"),
    mk(1, "kitchen", [{ qualification: "spam" }]),
    mk(1, "kitchen", [{ qualification: "qualified" }], { test: true }),
    mk(20, "kitchen", [{ qualification: "qualified", quote: { amount: 4000 } }, { outcome: "lost", lostReason: "price" }]),
    mk(20, "kitchen", [{ qualification: "qualified", quote: { amount: 7000 } }]),
  ];
  const r = buildReport(leads, now);
  assert.equal(r.periods.last7.enquiries, 4);
  assert.equal(r.periods.last7.qualifiedValue, 15000);
  assert.equal(r.periods.last7.qualifiedWithoutValue, 1);
  assert.equal(r.periods.previous7.qualifiedValue, 25000);
  assert.equal(r.target.percent, 214.3);
  assert.equal(r.periods.last28.quoteWinRate, 50);
  assert.equal(r.revenue.openQuoteValue, 7000);
  assert.equal(r.revenue.expectedFromOpenQuotes, null);
  assert.equal(r.revenue.contracted, 9881);
  assert.equal(r.revenue.received, 5119);
  assert.equal(r.revenue.stillToCollect, 4762);
  assert.equal(r.attention.awaitingQualification.length, 1);
  assert.equal(r.attention.overdueFollowUps.length, 1);
  assert.equal(r.weeks.at(-1).qualifiedValue, 15000);
  assert.deepEqual(r.excluded, { tests: 1, spam: 1 });
  const pub = JSON.stringify(publicReport(r));
  assert.ok(!pub.includes("EYR-"));
  assert.equal(buildReport([], now).periods.today.quoteWinRate, null);
});

test("month comparison copes with short months", () => {
  const r = buildReport([], new Date("2027-03-31T12:00:00Z"));
  assert.equal(r.periods.lastMonthSameDays.from, "2027-02-01");
  assert.equal(r.periods.lastMonthSameDays.to, "2027-02-28");
  assert.equal(londonDay("2026-07-01T23:30:00Z"), "2026-07-02");
});

test("report for Grok needs its key", async () => {
  const { cookie } = await login();
  const { key } = await (await admin({ action: "report-key" }, cookie)).json();
  const get = (k) => fetch(url + "/api/report", { headers: k ? { authorization: `Bearer ${k}` } : {} });
  assert.equal((await get()).status, 401);
  assert.equal((await get("eyr_wrong")).status, 401);
  const r = await get(key);
  assert.equal(r.status, 200);
  const body = await r.text();
  for (const secret of ["customer.test", "07700", "Sam Field", "EYR-"]) assert.ok(!body.includes(secret), secret);
  await admin({ action: "report-key", off: true }, cookie);
  assert.equal((await get(key)).status, 401);
});

test("daily run: needs its secret, emails, clears old details", async () => {
  assert.equal((await fetch(url + "/api/daily")).status, 401);
  const old = (await allLeads()).find((l) => l.outcome === "open" && l.name === "Sam Field");
  await changeLead(old.id, (l) => { l.createdAt = "2025-01-01T00:00:00Z"; l.history = [{ at: l.createdAt, type: "enquiry", text: "x" }]; return l; });
  const r = await (await fetch(url + "/api/daily", { headers: { authorization: "Bearer cron-secret" } })).json();
  assert.equal(r.cleared, 1);
  assert.match(sent[0].text, /Waiting for you to qualify/);
  const l = (await allLeads()).find((x) => x.id === old.id);
  assert.equal(l.name, "Details removed");
  assert.equal(l.postcode, "HU13");
  assert.equal(dueForClearing(l), false);
  const won = { ...old, outcome: "won", history: [{ at: new Date(Date.now() - 3 * 365 * 86400000).toISOString() }] };
  assert.equal(dueForClearing(won), false);
  assert.ok(!JSON.stringify(anonymise(old)).includes("sam@"));
});

test("two changes at once are both kept", async () => {
  const l = (await allLeads()).find((x) => !x.anonymised);
  await Promise.all([1, 2].map((n) => changeLead(l.id, (x) => { x.history.push({ at: new Date().toISOString(), type: "note", text: `n${n}` }); return x; })));
  const notes = (await allLeads()).find((x) => x.id === l.id).history.map((h) => h.text);
  assert.ok(notes.includes("n1") && notes.includes("n2"));
});

test("small helpers", () => {
  assert.equal(cleanPhone("+44 (0)7700 900123"), "07700900123");
  assert.equal(cleanPhone("447700900123"), "07700900123");
  assert.equal(cleanPostcode("hu130bg"), "HU13 0BG");
  assert.equal(channelOf({ referrer: "google.com" }), "Organic search");
  assert.equal(channelOf({ utmSource: "google", utmMedium: "organic", utmCampaign: "gbp" }), "Google Business Profile");
  assert.equal(channelOf({ referrer: "chatgpt.com" }), "AI assistants");
  assert.equal(channelOf({ referrer: "bing.com" }), "Organic search");
  assert.equal(channelOf({}), "Direct or unknown");
  assert.equal(guessService("outdoor-kitchens"), "outdoor-kitchen");
  assert.equal(guessService("", "/areas/goole/loft-conversions/"), "loft-conversion");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
});
