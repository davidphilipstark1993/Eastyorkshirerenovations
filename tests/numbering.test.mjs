import test, { before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "fs";
import { tmpdir } from "os";
import path from "path";

const dir = mkdtempSync(path.join(tmpdir(), "eyr-num-"));
Object.assign(process.env, { EYR_STORE_DIR: dir, CRM_SECRET: "n".repeat(40), CRON_SECRET: "c", SENDGRID_API_KEY: "SG.x", TO_EMAIL: "owner@site.test", FROM_EMAIL: "david@site.test" });
delete process.env.BLOB_READ_WRITE_TOKEN;

const { startServer } = await import("./server.mjs");
const mail = await import("../api/_lib/mail.js");
const { buildLead, saveLead, getLead, londonDay, addDays } = await import("../api/_lib/leads.js");
const { getDoc, nextNumber } = await import("../api/_lib/docs.js");
const { quoteFollowUpsDue } = await import("../api/_lib/quotes.js");
const { getSettings } = await import("../api/_lib/settings.js");

let url, server, sent = [], cookie, key, ip = 1;
before(async () => { ({ server, url } = await startServer()); });
after(() => { server.close(); rmSync(dir, { recursive: true, force: true }); });
beforeEach(() => { sent = []; ip++; mail.setSenderForTests(async (m) => { sent.push(m); }); });

const post = (data, headers = {}) => fetch(url + "/api/admin", { method: "POST", headers: { "Content-Type": "application/json", "x-real-ip": `10.7.0.${ip}`, ...headers }, body: JSON.stringify(data) });
async function login() {
  if (cookie) return;
  await post({ action: "link" }, { origin: url });
  const token = sent.at(-1).text.match(/signin=(\S+)/)[1];
  cookie = (await post({ action: "signin", token }, { origin: url })).headers.get("set-cookie").split(";")[0];
  key = (await (await post({ action: "admin-key", label: "Cocka" }, { origin: url, cookie })).json()).key;
}
const call = async (data) => { await login(); const r = await post(data, { Authorization: `Bearer ${key}` }); return { status: r.status, ...(await r.json()) }; };
const today = londonDay();
const T = today.replace(/-/g, "");

test("numbers: YYYYMMDD, then /2, /3; quotes and invoices count separately", async () => {
  assert.equal(await nextNumber("quote", "2026-11-30"), "20261130");
  assert.equal(await nextNumber("quote", "2026-11-30"), "20261130/2");
  assert.equal(await nextNumber("invoice", "2026-11-30"), "20261130");
  assert.equal(await nextNumber("quote", "2026-11-30"), "20261130/3");
  assert.match(await nextNumber("contract"), /^C-\d{4}$/);
});

const quote = async (name, extra = {}) => {
  const { lead } = await saveLead(buildLead({ form: "x", name, phone: `07700 9${String(ip).padStart(5, "0")}`, email: `${name.split(" ")[0].toLowerCase()}@customer.test`, postcode: "HU17 8SP", service: "kitchen", message: "Job" }));
  const { quote: q } = await call({ action: "quote-create", leadId: lead.id, input: { title: name, vatRate: 0, items: [{ description: "Works", qty: 1, unitPrice: 1000 }], ...extra } });
  return { lead, q };
};

test("mark as sent: dated number, status, sentAt, link, lead, follow-ups from that date, no email", async () => {
  const { lead, q } = await quote("Kirk Test");
  assert.equal(numberDayOf(q.number), T); // drafts start with the day they're made
  sent = [];
  assert.equal((await call({ action: "quote-mark-sent", id: q.id, sentOn: addDays(today, 1) })).status, 400);
  assert.equal((await call({ action: "quote-mark-sent", id: q.id, sentOn: "30/11/2026" })).status, 400);
  const r = await call({ action: "quote-mark-sent", id: q.id, sentOn: "2026-11-30" });
  assert.equal(r.status, 200);
  const m = r.quote;
  assert.ok(["20261130", "20261130/2", "20261130/3", "20261130/4"].includes(m.number));
  assert.equal(m.status, "sent");
  assert.equal(m.issuedOn, "2026-11-30");
  assert.equal(m.sentAt, "2026-11-30T12:00:00.000Z");
  assert.ok(m.linkUrl);
  assert.equal(m.markedSent.by, "Cocka (API key)");
  assert.ok(m.history.some((h) => /Marked as sent on 2026-11-30.*no email sent/.test(h.text)));
  assert.equal(sent.length, 0);
  const l = await getLead(lead.id);
  assert.deepEqual(l.quote, { amount: 1000, issuedAt: "2026-11-30" });
  // Can't mark twice.
  assert.equal((await call({ action: "quote-mark-sent", id: q.id, sentOn: "2026-11-30" })).status, 400);
  // Follow-ups run from 30 Nov: on 7 Dec it's the day-7 one; on 14 Dec the day-14 one.
  const s = await getSettings();
  const doc = await getDoc("quote", q.id);
  assert.deepEqual(quoteFollowUpsDue([doc], s, "2026-12-07").map((x) => x.step), [2]);
  assert.deepEqual(quoteFollowUpsDue([doc], s, "2026-12-14").map((x) => x.step), [3]);
  // Customer page and PDF show the new number.
  const t = m.linkUrl.match(/#t=([\w-]+)/)[1];
  const page = await (await fetch(url + "/api/doc", { method: "POST", headers: { "Content-Type": "application/json", origin: url }, body: JSON.stringify({ action: "get", token: t }) })).json();
  assert.equal(page.doc.number, m.number);
  const pdf = await fetch(`${url}/api/admin?action=quote-pdf&id=${q.id}`, { headers: { Authorization: `Bearer ${key}` } });
  assert.equal(pdf.headers.get("content-disposition"), `inline; filename="${m.number.replace("/", "-")}.pdf"`);
  const { PDFDocument } = await import("pdf-lib");
  const text = Buffer.from(await pdf.arrayBuffer()).toString("latin1");
  assert.ok(text.includes("%PDF"));
  void PDFDocument;
});

test("same-day collisions get /2 and /3; renumbering uses that day's sequence", async () => {
  const a = await quote("Ann One"), b = await quote("Bob Two");
  const r1 = (await call({ action: "quote-mark-sent", id: a.q.id, sentOn: "2026-12-13" })).quote;
  const r2 = (await call({ action: "quote-mark-sent", id: b.q.id, sentOn: "2026-12-13" })).quote;
  assert.equal(r1.number, "20261213");
  assert.equal(r2.number, "20261213/2");
});

test("emailing a draft on another day renumbers it to the day it's sent; resending keeps the number", async () => {
  const { q } = await quote("Cat Three");
  // Pretend the draft was made two days ago.
  const { changeDoc } = await import("../api/_lib/docs.js");
  await changeDoc("quote", q.id, (d) => { d.number = "20200101"; return d; });
  const r = await call({ action: "quote-send", id: q.id });
  assert.equal(r.status, 200);
  assert.equal(numberDayOf(r.quote.number), T);
  assert.ok(sent.at(-1).subject.includes(r.quote.number));
  assert.equal(sent.at(-1).attachments[0].filename, `${r.quote.number.replace("/", "-")}.pdf`);
  const again = await call({ action: "quote-send", id: q.id });
  assert.equal(again.quote.number, r.quote.number);
});

function numberDayOf(n) { return n.split("/")[0]; }

test("deleting quotes: sent ones too (link stops, enquiry updated), never accepted ones", async () => {
  const { lead, q } = await quote("Del Sent");
  const m = (await call({ action: "quote-mark-sent", id: q.id, sentOn: "2026-12-20" })).quote;
  const t = m.linkUrl.match(/#t=([\w-]+)/)[1];
  const page = () => fetch(url + "/api/doc", { method: "POST", headers: { "Content-Type": "application/json", origin: url }, body: JSON.stringify({ action: "get", token: t }) });
  assert.equal((await page()).status, 200);
  sent = [];
  const r = await call({ action: "quote-delete", id: q.id });
  assert.equal(r.status, 200);
  assert.equal(r.deleted, m.number);
  assert.equal(await getDoc("quote", q.id), null);
  assert.equal((await page()).status, 404);
  const l = await getLead(lead.id);
  assert.equal(l.quote.amount, null);
  assert.match(l.history.at(-1).text, new RegExp(`Quote ${m.number.replace("/", "\\/")} deleted by Cocka \\(API key\\)`));
  assert.equal(sent.length, 0);
  // Accepted: refused.
  const b = await quote("Acc Epted");
  const s2 = (await call({ action: "quote-mark-sent", id: b.q.id, sentOn: "2026-12-21" })).quote;
  const t2 = s2.linkUrl.match(/#t=([\w-]+)/)[1];
  await fetch(url + "/api/doc", { method: "POST", headers: { "Content-Type": "application/json", origin: url }, body: JSON.stringify({ action: "accept", token: t2, name: "Acc Epted", agree: true }) });
  const no = await call({ action: "quote-delete", id: b.q.id });
  assert.equal(no.status, 400);
  assert.match(no.error, /accepted quote can't be deleted/);
});

test("standard payment terms and stages fill new quotes, editable per quote; logo on PDF and emails", async () => {
  await login();
  const own = (data) => post(data, { origin: url, cookie });
  let r = await own({ action: "settings", edits: { quotes: { paymentTerms: "Bank transfer within 7 days of each stage invoice.", defaultStages: "Deposit 10%\nOn starting: 40%\nOn completion 50%" } } });
  assert.equal(r.status, 200);
  assert.equal((await own({ action: "settings", edits: { quotes: { defaultStages: "Deposit 10%\nRest 80%" } } })).status, 400);
  assert.equal((await own({ action: "settings", edits: { quotes: { defaultStages: "Deposit ten" } } })).status, 400);
  const { q } = await quote("Terms Test", {});
  // quote() passes explicit items only, so stages/terms come from Settings.
  assert.equal(q.paymentTerms, "Bank transfer within 7 days of each stage invoice.");
  assert.deepEqual(q.stages, [{ label: "Deposit", percent: 10 }, { label: "On starting", percent: 40 }, { label: "On completion", percent: 50 }]);
  const e = (await call({ action: "quote-edit", id: q.id, edits: { paymentTerms: "50% up front for this one." } })).quote;
  assert.equal(e.paymentTerms, "50% up front for this one.");
  // Settings unchanged by the per-quote edit.
  const data = await (await fetch(url + "/api/admin", { headers: { Authorization: `Bearer ${key}` } })).json();
  assert.equal(data.docs.settings.quotes.paymentTerms, "Bank transfer within 7 days of each stage invoice.");
  // Clearing the standard stages.
  assert.equal((await own({ action: "settings", edits: { quotes: { defaultStages: "" } } })).status, 200);
  // Sent email: logo at the top of the HTML; PDF has the logo image and the terms.
  sent = [];
  const s = await call({ action: "quote-send", id: q.id });
  assert.equal(s.status, 200);
  const m = sent.at(-1);
  assert.match(m.html, /<img src="https:\/\/www\.eastyorkshirerenovation\.com\/assets\/img\/logo-eyr-296\.jpg"[^>]*alt="East Yorkshire Renovation"/);
  const pdf = Buffer.from(m.attachments[0].content, "base64");
  assert.ok(pdf.includes(Buffer.from("/DCTDecode")), "logo JPEG embedded");
  const { PDFDocument } = await import("pdf-lib");
  await PDFDocument.load(pdf);
});

test("status picker: sent, accepted, declined from anywhere; convert to invoice", async () => {
  // Draft straight to accepted: marked sent on that date first, no email.
  const a = await quote("Phone Yes");
  sent = [];
  let r = await call({ action: "quote-status", id: a.q.id, to: "accepted", on: "2026-12-22", how: "phone" });
  assert.equal(r.status, 200);
  assert.equal(r.quote.status, "accepted");
  assert.equal(r.quote.number, "20261222");
  let d = await getDoc("quote", a.q.id);
  assert.equal(d.issuedOn, "2026-12-22");
  assert.equal(d.acceptance.how, "by phone");
  assert.match(d.history.at(-1).text, /Marked as accepted by phone by Cocka/);
  assert.equal(sent.length, 0);
  assert.equal((await call({ action: "quote-status", id: a.q.id, to: "accepted" })).status, 400);
  assert.equal((await call({ action: "quote-status", id: a.q.id, to: "bogus" })).status, 400);
  // Accepted -> declined (goes via sent), with a reason.
  r = await call({ action: "quote-status", id: a.q.id, to: "declined", how: "email", reason: "Went elsewhere" });
  assert.equal(r.quote.status, "declined");
  d = await getDoc("quote", a.q.id);
  assert.equal(d.declined.reason, "Went elsewhere");
  assert.equal(d.acceptance, null);
  // Declined -> sent.
  r = await call({ action: "quote-status", id: a.q.id, to: "sent" });
  assert.equal(r.quote.status, "sent");
  assert.equal((await call({ action: "quote-status", id: a.q.id, to: "sent" })).status, 400);
  // Draft -> sent; future date refused.
  const b = await quote("Sent Only");
  assert.equal((await call({ action: "quote-status", id: b.q.id, to: "sent", on: "2099-01-01" })).status, 400);
  r = await call({ action: "quote-status", id: b.q.id, to: "sent", on: "2026-12-20" });
  assert.equal(r.quote.status, "sent");
  // Accepted -> convert to invoice; then the status is locked.
  await call({ action: "quote-status", id: a.q.id, to: "accepted", how: "person" });
  const inv = await call({ action: "invoice-create", quoteId: a.q.id });
  assert.equal(inv.status, 200);
  assert.equal(inv.invoice.quoteId, a.q.id);
  r = await call({ action: "quote-status", id: a.q.id, to: "sent" });
  assert.equal(r.status, 400);
  assert.match(r.error, /invoices/);
  assert.equal(sent.length, 0);
});
