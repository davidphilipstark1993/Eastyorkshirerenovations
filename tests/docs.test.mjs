import test, { before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, existsSync } from "fs";
import { tmpdir } from "os";
import path from "path";

const dir = mkdtempSync(path.join(tmpdir(), "eyr-docs-"));
Object.assign(process.env, { EYR_STORE_DIR: dir, CRM_SECRET: "y".repeat(40), CRON_SECRET: "cron-secret", SENDGRID_API_KEY: "SG.x", TO_EMAIL: "owner@site.test", FROM_EMAIL: "david@site.test" });
delete process.env.BLOB_READ_WRITE_TOKEN;

const { startServer } = await import("./server.mjs");
const mail = await import("../api/_lib/mail.js");
const { buildLead, saveLead, getLead, addDays, londonDay } = await import("../api/_lib/leads.js");
const { getDoc, totals, quoteStatus } = await import("../api/_lib/docs.js");
const { quoteFollowUpsDue } = await import("../api/_lib/quotes.js");
const { runAutomation } = await import("../api/_lib/automation.js");
const { getSettings } = await import("../api/_lib/settings.js");
const { safe } = await import("../api/_lib/pdf.js");

let url, server, sent = [], ip = 100;
before(async () => { ({ server, url } = await startServer()); });
after(() => { server.close(); rmSync(dir, { recursive: true, force: true }); });
beforeEach(() => { sent = []; ip++; mail.setSenderForTests(async (m) => { sent.push(m); }); });

const admin = (data, cookie) => fetch(url + "/api/admin", { method: "POST", headers: { "Content-Type": "application/json", origin: url, cookie, "x-real-ip": `10.1.0.${ip}` }, body: JSON.stringify(data) });
const doc = (data, headers = {}) => fetch(url + "/api/doc", { method: "POST", headers: { "Content-Type": "application/json", origin: url, "x-real-ip": `10.2.0.${ip}`, "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)", ...headers }, body: JSON.stringify(data) });
let cookie;
async function login() {
  if (cookie) return cookie;
  rmSync(path.join(dir, "auth/login.json"), { force: true });
  await admin({ action: "link" });
  const token = sent.at(-1).text.match(/signin=(\S+)/)[1];
  const r = await admin({ action: "signin", token });
  cookie = r.headers.get("set-cookie").split(";")[0];
  return cookie;
}
const call = async (data) => { const r = await admin(data, await login()); const j = await r.json(); return { status: r.status, ...j }; };
const tokenOf = (q) => q.linkUrl.match(/#t=([\w-]+)/)[1];
const items = [{ description: "Strip out and refit bathroom", qty: 1, unit: "job", unitPrice: 5000 }, { description: "Tiling “porcelain” – walls", qty: 12.5, unit: "m²", unitPrice: 40 }];

async function lead() {
  const { lead: l } = await saveLead(buildLead({ form: "x", name: "Jo Bloggs", phone: "07700 900500", email: `jo${ip}@customer.test`, postcode: "hu13 0bg", service: "bathroom", message: "New bathroom" }));
  return l;
}

test("settings: defaults, VAT number and template checks", async () => {
  const s = await getSettings();
  assert.equal(s.quotes.validityDays, 30);
  assert.equal(s.automation.mode, "dry-run");
  assert.match(s.templates.quoteSend.body, /\{link\}/);
  assert.equal((await call({ action: "settings", edits: { business: { vatNumber: "123" } } })).status, 400);
  assert.equal((await call({ action: "settings", edits: { template: { key: "quoteFollow1", subject: "Hi", body: "no link here" } } })).status, 400);
  assert.equal((await call({ action: "settings", edits: { bank: { sortCode: "12-34-5", accountNumber: "12345678" } } })).status, 400);
  // Live sending can't be switched on through ordinary settings.
  await call({ action: "settings", edits: { automation: { mode: "live" } } });
  assert.equal((await getSettings()).automation.mode, "dry-run");
});

test("quote from an enquiry: totals, VAT rule, send, lead updated", async () => {
  const l = await lead();
  let r = await call({ action: "quote-create", leadId: l.id, input: { title: "Family bathroom", items, stages: [{ label: "Deposit", percent: 25 }, { label: "On completion", percent: 75 }] } });
  assert.equal(r.status, 200);
  const q = r.quote;
  assert.match(q.number, /^\d{8}(\/\d+)?$/);
  assert.equal(q.customer.email, l.email);
  assert.equal(q.net, 5500);
  assert.equal(q.vat, 1100);
  assert.equal(q.total, 6600);
  assert.equal((await call({ action: "quote-edit", id: q.id, edits: { stages: [{ label: "A", percent: 50 }] } })).status, 400);
  // VAT can't be charged without a VAT number.
  r = await call({ action: "quote-send", id: q.id });
  assert.equal(r.status, 400);
  assert.match(r.error, /VAT/);
  await call({ action: "settings", edits: { business: { vatNumber: "GB123456789" } } });
  r = await call({ action: "quote-send", id: q.id });
  assert.equal(r.status, 200);
  assert.equal(r.quote.status, "sent");
  const m = sent.find((x) => x.to === l.email);
  assert.equal(m.from.name, "East Yorkshire Renovation");
  assert.equal(m.replyTo, "david@site.test");
  assert.match(m.text, /\/doc\/#t=[\w-]{43}/);
  assert.match(m.html, /\/api\/doc\?o=/);
  assert.ok(!m.text.includes("@customer.test"));
  assert.equal(Buffer.from(m.attachments[0].content, "base64").subarray(0, 4).toString(), "%PDF");
  const updated = await getLead(l.id);
  assert.equal(updated.quote.amount, 6600);
  assert.equal(updated.quote.issuedAt, londonDay());
});

test("customer page: view logging, pixel, accept, confirm", async () => {
  const l = await lead();
  const { quote } = await call({ action: "quote-create", leadId: l.id, input: { items, vatRate: 0 } });
  const sentQ = (await call({ action: "quote-send", id: quote.id })).quote;
  const t = tokenOf(sentQ);
  assert.equal((await doc({ action: "get", token: "x".repeat(43) })).status, 404);
  let r = await doc({ action: "get", token: t });
  let j = await r.json();
  assert.equal(r.status, 200);
  assert.equal(j.doc.number, quote.number);
  assert.equal(j.doc.total, "£5,500.00");
  assert.equal(j.doc.status, "opened");
  assert.equal(j.doc.customer.email, undefined); // no contact details on the page
  let q = await getDoc("quote", quote.id);
  assert.deepEqual(q.views.map((v) => [v.via, v.device]), [["page", "iPhone"]]);
  // The owner looking doesn't count.
  await doc({ action: "get", token: t }, { cookie: await login(), "user-agent": "Mozilla/5.0 (Windows NT 10.0)" });
  // The email image counts as "email", once per hour.
  const pix = q.link.pixel;
  for (let i = 0; i < 2; i++) assert.equal((await fetch(`${url}/api/doc?o=${pix}`)).headers.get("content-type"), "image/gif");
  q = await getDoc("quote", quote.id);
  assert.deepEqual(q.views.map((v) => v.via), ["page", "email"]);
  // The pixel token can't open the document.
  assert.equal((await doc({ action: "get", token: pix })).status, 404);
  // PDF download
  r = await doc({ action: "pdf", token: t });
  assert.equal(r.headers.get("content-type"), "application/pdf");
  // Accepting needs a name and the tick.
  assert.equal((await doc({ action: "accept", token: t, name: "Jo Bloggs" })).status, 400);
  r = await doc({ action: "accept", token: t, name: "Jo Bloggs", agree: true });
  j = await r.json();
  assert.equal(j.doc.status, "accepted");
  q = await getDoc("quote", quote.id);
  assert.equal(q.acceptance.name, "Jo Bloggs");
  assert.match(q.acceptance.ip, /^10\.2\.0\./);
  assert.ok(sent.some((m) => m.to === "owner@site.test" && /accepted/.test(m.subject)));
  assert.equal((await doc({ action: "accept", token: t, name: "Jo", agree: true })).status, 409);
  // Not won until David confirms.
  assert.equal((await getLead(l.id)).outcome, "open");
  await call({ action: "quote-confirm", id: quote.id });
  const won = await getLead(l.id);
  assert.equal(won.outcome, "won");
  assert.equal(won.contractValue, 5500);
});

test("decline, stop reminders, revoked and expired links", async () => {
  const { quote } = await call({ action: "quote-create", input: { customer: { name: "Kim Lee", email: `kim${ip}@customer.test` }, items, vatRate: 0 } });
  const q1 = (await call({ action: "quote-send", id: quote.id })).quote;
  const t = tokenOf(q1);
  let j = await (await doc({ action: "stop", token: t })).json();
  assert.equal(j.stopped, true);
  assert.equal((await getDoc("quote", quote.id)).followUps.paused, true);
  j = await (await doc({ action: "decline", token: t, reason: "Too dear" })).json();
  assert.equal(j.doc.declined, true);
  // A new link replaces the old one.
  const renewed = (await call({ action: "quote-link", id: quote.id, renew: true })).quote;
  assert.equal((await doc({ action: "get", token: t })).status, 404);
  assert.equal((await doc({ action: "get", token: tokenOf(renewed) })).status, 200);
  await call({ action: "quote-link", id: quote.id, expiresOn: "2020-01-01" });
  assert.equal((await doc({ action: "get", token: tokenOf(renewed) })).status, 410);
  await call({ action: "quote-link", id: quote.id, revoke: true });
  assert.equal((await doc({ action: "get", token: tokenOf(renewed) })).status, 404);
  // A declined quote can be deleted.
  assert.equal((await call({ action: "quote-delete", id: quote.id })).status, 200);
  assert.equal(await getDoc("quote", quote.id), null);
});

test("follow-ups: dry run first, live only after a dry run, once per step", async () => {
  const { quote } = await call({ action: "quote-create", input: { customer: { name: "Ali Khan", email: `ali${ip}@customer.test` }, items, vatRate: 0 } });
  await call({ action: "quote-send", id: quote.id });
  const s = await getSettings();
  const today = londonDay();
  assert.equal(quoteFollowUpsDue([await getDoc("quote", quote.id)], s, today).length, 0);
  // Day 8: only the second follow-up is due (the first is skipped, not sent late).
  const day8 = new Date(Date.parse(`${addDays(today, 8)}T09:00:00Z`));
  const due = quoteFollowUpsDue([await getDoc("quote", quote.id)], s, londonDay(day8));
  assert.deepEqual(due.map((d) => [d.step, d.skipped]), [[2, [1]]]);

  assert.equal((await call({ action: "automation-live", on: true })).status, 400);
  sent = [];
  let run = await runAutomation({ now: day8 });
  assert.equal(run.mode, "dry-run");
  const mine = run.items.filter((i) => i.id === quote.id);
  assert.equal(mine.length, 1);
  assert.match(mine[0].text, /Stop reminders/);
  assert.ok(!sent.some((m) => m.to.endsWith("@customer.test")));
  assert.ok(sent.some((m) => m.to === "owner@site.test" && /dry run/.test(m.subject)));
  assert.equal((await getDoc("quote", quote.id)).followUps.sent.length, 0);

  assert.equal((await call({ action: "automation-live", on: true })).status, 200);
  sent = [];
  run = await runAutomation({ now: day8 });
  assert.equal(run.mode, "live");
  assert.ok(sent.some((m) => m.to === `ali${ip}@customer.test` && m.headers["List-Unsubscribe"]));
  const q = await getDoc("quote", quote.id);
  assert.deepEqual(q.followUps.sent.map((f) => [f.step, Boolean(f.skipped)]), [[2, false], [1, true]]);
  sent = [];
  await runAutomation({ now: day8 });
  assert.ok(!sent.some((m) => m.to === `ali${ip}@customer.test`));
  // Replied: no more.
  await call({ action: "quote-edit", id: quote.id, edits: { replied: true } });
  assert.equal(quoteFollowUpsDue([await getDoc("quote", quote.id)], s, addDays(today, 20)).length, 0);
  // Expired quotes are never chased.
  const exp = await getDoc("quote", quote.id);
  assert.equal(quoteStatus(exp, addDays(today, 31)), "expired");
  await call({ action: "automation-live", on: false });
});

test("daily run includes the follow-ups; backup leaves out sign-in and links", async () => {
  const r = await fetch(url + "/api/daily", { headers: { authorization: "Bearer cron-secret" } });
  const j = await r.json();
  assert.equal(r.status, 200);
  assert.equal(j.automation.mode, "dry-run");
  const b = await fetch(url + "/api/admin?action=backup", { headers: { cookie: await login() } });
  const data = await b.json();
  const names = Object.keys(data.files);
  assert.ok(names.some((n) => n.startsWith("quotes/")));
  assert.ok(names.some((n) => n.startsWith("leads/")));
  assert.ok(!names.some((n) => n.startsWith("auth/") || n.startsWith("links/")));
  assert.ok(existsSync(path.join(dir, "sendlog")));
});

test("dashboard data: pipeline and funnel", async () => {
  const r = await fetch(url + "/api/admin", { headers: { cookie: await login() } });
  const j = await r.json();
  const d = j.docs.docsReport;
  assert.ok(d.pipeline.accepted.count >= 1);
  assert.ok(d.funnel.quoted >= 1);
  assert.ok(d.openedOnPage >= 1);
  assert.ok(j.docs.sends.length >= 1);
  assert.ok(j.docs.quotes.every((q) => typeof q.total === "number"));
});

test("PDF text is made safe for the built-in fonts", () => {
  assert.equal(safe("“Tiles” – 12 m² 😀"), '"Tiles" - 12 m² ');
  const q = { items: [{ qty: 2.5, unitPrice: 10.01 }], vatRate: 20 };
  assert.deepEqual(totals(q), { net: 2503, vat: 501, total: 3004 });
});
