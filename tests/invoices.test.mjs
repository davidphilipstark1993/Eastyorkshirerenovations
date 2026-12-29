import test, { before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "fs";
import { tmpdir } from "os";
import path from "path";

const dir = mkdtempSync(path.join(tmpdir(), "eyr-inv-"));
Object.assign(process.env, { EYR_STORE_DIR: dir, CRM_SECRET: "w".repeat(40), CRON_SECRET: "cron-secret", SENDGRID_API_KEY: "SG.x", TO_EMAIL: "owner@site.test", FROM_EMAIL: "david@site.test" });
delete process.env.BLOB_READ_WRITE_TOKEN;

const { startServer } = await import("./server.mjs");
const mail = await import("../api/_lib/mail.js");
const { buildLead, saveLead, getLead, addDays, londonDay } = await import("../api/_lib/leads.js");
const { getDoc } = await import("../api/_lib/docs.js");
const { invoiceRemindersDue, invoiceStatus, invoiceValues } = await import("../api/_lib/invoices.js");
const { runAutomation } = await import("../api/_lib/automation.js");
const { getSettings } = await import("../api/_lib/settings.js");

let url, server, sent = [], ip = 50;
before(async () => { ({ server, url } = await startServer()); });
after(() => { server.close(); rmSync(dir, { recursive: true, force: true }); });
beforeEach(() => { sent = []; ip++; mail.setSenderForTests(async (m) => { sent.push(m); }); });

const admin = (data, cookie) => fetch(url + "/api/admin", { method: "POST", headers: { "Content-Type": "application/json", origin: url, cookie, "x-real-ip": `10.3.0.${ip}` }, body: JSON.stringify(data) });
const doc = (data) => fetch(url + "/api/doc", { method: "POST", headers: { "Content-Type": "application/json", origin: url, "x-real-ip": `10.4.0.${ip}`, "user-agent": "Mozilla/5.0 (Android 14; Mobile)" }, body: JSON.stringify(data) });
let cookie;
async function login() {
  if (cookie) return cookie;
  await admin({ action: "link" });
  const token = sent.at(-1).text.match(/signin=(\S+)/)[1];
  cookie = (await admin({ action: "signin", token })).headers.get("set-cookie").split(";")[0];
  return cookie;
}
const call = async (data) => { const r = await admin(data, await login()); return { status: r.status, ...(await r.json()) }; };
const tokenOf = (d) => d.linkUrl.match(/#t=([\w-]+)/)[1];

// An accepted quote: £8,000 + 20% VAT, deposit 25% / completion 75%.
async function acceptedQuote(business = false) {
  const { lead } = await saveLead(buildLead({ form: "x", name: "Pat Lee", phone: `07700 9${String(ip).padStart(5, "0")}`, email: `pat${ip}@customer.test`, postcode: "HU10 6AA", service: "kitchen", message: "Kitchen" }));
  const { quote } = await call({ action: "quote-create", leadId: lead.id, input: { items: [{ description: "Kitchen fit", qty: 1, unit: "job", unitPrice: 8000 }], customer: { name: "Pat Lee", email: `pat${ip}@customer.test`, business }, stages: [{ label: "Deposit", percent: 25 }, { label: "Completion", percent: 75 }] } });
  const sentQ = (await call({ action: "quote-send", id: quote.id })).quote;
  await doc({ action: "accept", token: tokenOf(sentQ), name: "Pat Lee", agree: true });
  return { lead, quote: await getDoc("quote", quote.id) };
}

test("setup: VAT number and next invoice number", async () => {
  assert.equal((await call({ action: "settings", edits: { business: { vatNumber: "GB 123 4567 89" } } })).status, 200);
  assert.equal((await call({ action: "settings", edits: { nextInvoiceNumber: 120 } })).status, 200);
  const r = await call({ action: "settings", edits: { nextInvoiceNumber: 5 } });
  assert.equal(r.status, 400);
});

test("invoice from an accepted quote: stage, bank details required, send, page", async () => {
  const { lead, quote } = await acceptedQuote();
  assert.equal((await call({ action: "invoice-create", quoteId: quote.id, stage: 5 })).status, 400);
  let r = await call({ action: "invoice-create", quoteId: quote.id, stage: 0 });
  const inv = r.invoice;
  assert.equal(inv.number, "INV-0120");
  assert.equal(inv.total, 2400); // 25% of £8,000 + VAT
  assert.match(inv.items[0].description, /Deposit: 25% of quotation Q-/);
  // No bank details yet: can't send.
  r = await call({ action: "invoice-send", id: inv.id });
  assert.equal(r.status, 400);
  assert.match(r.error, /bank details/);
  await call({ action: "settings", edits: { bank: { accountName: "East Yorkshire Renovation", sortCode: "12 34 56", accountNumber: "12345678" } } });
  r = await call({ action: "invoice-send", id: inv.id });
  assert.equal(r.status, 200);
  assert.equal(r.invoice.dueDate, addDays(londonDay(), 14));
  const m = sent.findLast((x) => x.to === `pat${ip}@customer.test`);
  assert.match(m.subject, /Invoice INV-0120/);
  assert.match(m.text, /Sort code: 12-34-56/);
  assert.match(m.text, /Please use INV-0120 as the payment reference/);
  assert.equal(m.attachments[0].filename, "INV-0120.pdf");
  // Amounts are locked once sent.
  assert.equal((await call({ action: "invoice-edit", id: inv.id, edits: { items: [{ description: "x", qty: 1, unitPrice: 1 }] } })).status, 400);
  // Customer page shows bank details and balance.
  const page = await (await doc({ action: "get", token: tokenOf(r.invoice) })).json();
  assert.equal(page.doc.kind, "invoice");
  assert.equal(page.doc.balance, "£2,400.00");
  assert.equal(page.doc.bank.accountNumber, "12345678");
  assert.equal(page.doc.status, "opened");
  // Accept isn't possible on an invoice.
  assert.equal((await doc({ action: "accept", token: tokenOf(r.invoice), name: "x", agree: true })).status, 400);
  void lead;
});

test("payments: part paid, paid, lead figures, removal", async () => {
  const { lead, quote } = await acceptedQuote();
  const { invoice } = await call({ action: "invoice-create", quoteId: quote.id });
  assert.equal(invoice.total, 9600);
  assert.equal((await call({ action: "invoice-payment", id: invoice.id, amount: 100 })).status, 400); // not sent yet
  await call({ action: "invoice-send", id: invoice.id });
  assert.equal((await call({ action: "invoice-payment", id: invoice.id, amount: 20000 })).status, 400); // too much
  let r = await call({ action: "invoice-payment", id: invoice.id, amount: 2400, on: londonDay() });
  assert.equal(r.invoice.statusNow, "part-paid");
  assert.equal(r.invoice.balance, 7200);
  let l = await getLead(lead.id);
  assert.equal(l.payments.at(-1).amount, 2400);
  assert.equal(l.payments.at(-1).kind, `Invoice ${invoice.number}`);
  r = await call({ action: "invoice-payment", id: invoice.id, amount: 7200 });
  assert.equal(r.invoice.statusNow, "paid");
  const page = await (await doc({ action: "get", token: tokenOf(r.invoice) })).json();
  assert.equal(page.doc.bank, null); // no bank details once paid
  // Can't cancel with payments recorded.
  assert.equal((await call({ action: "invoice-edit", id: invoice.id, edits: { void: true } })).status, 400);
  const pid = r.invoice.payments[1].id;
  r = await call({ action: "invoice-payment-remove", id: invoice.id, paymentId: pid });
  assert.equal(r.invoice.balance, 7200);
  l = await getLead(lead.id);
  assert.equal(l.payments.filter((p) => p.kind === `Invoice ${invoice.number}`).length, 1);
});

test("reminders: schedule, firmer wording, interest only for businesses, stop on paid", async () => {
  const s = await getSettings();
  const home = await acceptedQuote(false);
  const firm = await acceptedQuote(true);
  const make = async (q) => { const { invoice } = await call({ action: "invoice-create", quoteId: q.id }); return (await call({ action: "invoice-send", id: invoice.id })).invoice; };
  const a = await make(home.quote), b = await make(firm.quote);
  const due = a.dueDate;
  const on = (offset) => addDays(due, offset);
  const docs = async () => [await getDoc("invoice", a.id), await getDoc("invoice", b.id)];
  assert.deepEqual(invoiceRemindersDue(await docs(), s, on(-4)).map((x) => x.key), []);
  assert.deepEqual(invoiceRemindersDue(await docs(), s, on(-3)).map((x) => x.key), ["invoiceBefore", "invoiceBefore"]);
  assert.deepEqual(invoiceRemindersDue(await docs(), s, on(0)).map((x) => x.key), ["invoiceDue", "invoiceDue"]);
  // Jumping to day 15 sends only the 14-day reminder, not three at once.
  const d15 = invoiceRemindersDue(await docs(), s, on(15));
  assert.deepEqual(d15.map((x) => [x.key, x.skipped.length]), [["invoiceOverdue14", 3], ["invoiceOverdue14", 3]]);
  assert.equal(invoiceStatus(await getDoc("invoice", a.id), on(1)), "overdue");
  // Interest wording: business customers only, from 14 days.
  assert.equal(invoiceValues(await getDoc("invoice", a.id), s, on(15)).interestLine, "");
  assert.equal(invoiceValues(await getDoc("invoice", b.id), s, on(10)).interestLine, "");
  assert.match(invoiceValues(await getDoc("invoice", b.id), s, on(15)).interestLine, /Late Payment of Commercial Debts \(Interest\) Act 1998.*8% a year above the Bank of England base rate/);

  // Dry run first; then live.
  const day15 = new Date(Date.parse(`${on(15)}T09:00:00Z`));
  let run = await runAutomation({ now: day15 });
  assert.equal(run.mode, "dry-run");
  assert.ok(run.items.some((i) => i.id === b.id && /14 days overdue/.test(i.type) && /Interest\) Act 1998/.test(i.text)));
  assert.ok(run.items.some((i) => i.id === a.id && !/Act 1998/.test(i.text)));
  assert.ok(!sent.some((m) => m.to.endsWith("@customer.test") && /overdue/.test(m.subject)));
  assert.equal((await call({ action: "automation-live", on: true })).status, 200);
  sent = [];
  run = await runAutomation({ now: day15 });
  assert.ok(sent.some((m) => m.to === `pat${ip}@customer.test` || /overdue/.test(m.subject)));
  const after = await getDoc("invoice", b.id);
  assert.deepEqual(after.reminders.sent.filter((r) => !r.skipped).map((r) => r.key), ["invoiceOverdue14"]);
  // Paid: no more reminders.
  await call({ action: "invoice-payment", id: b.id, amount: 9600 });
  assert.equal(invoiceRemindersDue([await getDoc("invoice", b.id)], s, on(31)).length, 0);
  // Paused: none either.
  await call({ action: "invoice-edit", id: a.id, edits: { paused: true } });
  assert.equal(invoiceRemindersDue([await getDoc("invoice", a.id)], s, on(31)).length, 0);
  await call({ action: "automation-live", on: false });
});

test("blank invoice, cancel, delete draft, dashboard figures", async () => {
  let { invoice } = await call({ action: "invoice-create", input: { customer: { name: "Sam Ray", email: `sam${ip}@customer.test` }, items: [{ description: "Plastering", qty: 2, unit: "day", unitPrice: 250 }] } });
  assert.equal(invoice.total, 500);
  assert.equal(invoice.vatRate, 0);
  const draft2 = (await call({ action: "invoice-create", input: { customer: { name: "Draft" } } })).invoice;
  assert.equal((await call({ action: "invoice-delete", id: draft2.id })).status, 200);
  invoice = (await call({ action: "invoice-send", id: invoice.id })).invoice;
  assert.equal((await call({ action: "invoice-delete", id: invoice.id })).status, 400);
  invoice = (await call({ action: "invoice-edit", id: invoice.id, edits: { void: true } })).invoice;
  assert.equal(invoice.statusNow, "void");
  const data = await (await fetch(url + "/api/admin", { headers: { cookie: await login() } })).json();
  const r = data.docs.invoiceReport;
  assert.ok(r.outstanding > 0);
  assert.ok(r.paid30 > 0);
  assert.equal(typeof r.overdueBuckets["30 days or more"].count, "number");
  const pdf = await fetch(`${url}/api/admin?action=invoice-pdf&id=${invoice.id}`, { headers: { cookie: await login() } });
  assert.equal(pdf.headers.get("content-type"), "application/pdf");
});
