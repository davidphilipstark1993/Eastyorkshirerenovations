// Invoices: made from an accepted quote (in full or one payment stage) or
// from blank, sent with a PDF and private link, paid in part or full (marked
// by hand), and chased by reminders around the due date.
import { randomBytes } from "crypto";
import { getSettings } from "./settings.js";
import { renderPdf } from "./pdf.js";
import { totals, gbp, pence, makeLink, changeDoc, note, logSend, DocError, getDoc, nextNumber, pathOf, cleanCustomer, cleanItems, fileName } from "./docs.js";
import { composeEmail, firstName, renumber } from "./quotes.js";
import { sendEmail } from "./mail.js";
import { changeLead, londonDay, addDays } from "./leads.js";
import { line, text, validEmail } from "./form.js";
import { writeJson } from "./store.js";

const nice = (d) => (d ? new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "");
const qtyText = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0+$/, ""));
const daysBetween = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);

export const paidPence = (inv) => inv.payments.reduce((t, p) => t + p.amount, 0);
export const balancePence = (inv) => totals(inv).total - paidPence(inv);

// draft, sent, opened, part-paid, paid, overdue, void
export function invoiceStatus(inv, today = londonDay()) {
  if (inv.status === "draft" || inv.status === "void") return inv.status;
  if (balancePence(inv) <= 0) return "paid";
  if (inv.dueDate && today > inv.dueDate) return "overdue";
  if (paidPence(inv) > 0) return "part-paid";
  return inv.views.length ? "opened" : "sent";
}
export const daysOverdue = (inv, today = londonDay()) => (inv.dueDate && today > inv.dueDate ? daysBetween(inv.dueDate, today) : 0);

const newId = () => `i_${randomBytes(12).toString("base64url").replace(/[-_]/g, "").padEnd(16, "0").slice(0, 16)}`;

// stage: null for the whole quote, or the index of one payment stage.
export async function createInvoice({ quote = null, stage = null, input = {} }, s, now = new Date()) {
  let items, title, vatRate, customer, stageInfo = null;
  if (quote) {
    if (quote.status !== "accepted") throw new DocError("Only an accepted quote can be invoiced.");
    customer = { ...quote.customer };
    vatRate = quote.vatRate;
    if (stage === null || stage === undefined) {
      items = quote.items.map((i) => ({ ...i }));
      title = quote.title || `Works as quoted in ${quote.number}`;
    } else {
      const st = quote.stages[Number(stage)];
      if (!st) throw new DocError("That payment stage wasn't found.");
      const net = totals(quote).net;
      items = [{ description: `${st.label}: ${st.percent}% of quotation ${quote.number}${quote.title ? ` (${quote.title})` : ""}`, qty: 1, unit: "stage", unitPrice: Math.round((net * st.percent) / 100) / 100 }];
      title = `${st.label}, quotation ${quote.number}`;
      stageInfo = { index: Number(stage), label: st.label, percent: st.percent };
    }
  } else {
    customer = cleanCustomer(input.customer || {});
    items = input.items ? cleanItems(input.items) : [{ description: "Works completed", qty: 1, unit: "item", unitPrice: 0 }];
    title = line(input.title, 160);
    vatRate = input.vatRate === undefined ? 0 : Number(input.vatRate);
  }
  if (!customer.name) throw new DocError("Add the customer's name.");
  const inv = {
    id: newId(),
    kind: "invoice",
    number: await nextNumber("invoice"),
    quoteId: quote ? quote.id : null,
    leadId: quote ? quote.leadId : input.leadId || null,
    stage: stageInfo,
    test: Boolean(quote?.test),
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    customer,
    title,
    items,
    vatRate,
    dueDays: s.invoices.dueDays,
    issuedOn: null,
    dueDate: null,
    notes: text(input.notes, 3000),
    status: "draft",
    sentAt: null,
    link: null,
    views: [],
    payments: [],
    reminders: { paused: false, sent: [] },
    history: [{ at: now.toISOString(), text: quote ? `Invoice created from quote ${quote.number}${stageInfo ? ` (${stageInfo.label})` : ""}` : "Invoice created" }],
  };
  await writeJson(pathOf("invoice", inv.id), inv, { create: true });
  if (quote) await changeDoc("quote", quote.id, (q) => { note(q, `Invoice ${inv.number} created${stageInfo ? ` for ${stageInfo.label}` : ""}`); return q; });
  return inv;
}

export function editInvoice(inv, e) {
  const sentBefore = inv.status !== "draft";
  if (inv.status === "void") throw new DocError("This invoice has been cancelled.");
  if (sentBefore && (e.items || "vatRate" in e)) throw new DocError("A sent invoice can't have its amounts changed. Cancel it and make a new one, or issue a separate credit.");
  if (e.customer) inv.customer = cleanCustomer({ ...inv.customer, ...e.customer });
  if ("title" in e) inv.title = line(e.title, 160);
  if (e.items) inv.items = cleanItems(e.items);
  if ("vatRate" in e) { const v = Number(e.vatRate); if (![0, 5, 20].includes(v)) throw new DocError("VAT must be 0%, 5% or 20%."); inv.vatRate = v; }
  if ("notes" in e) inv.notes = text(e.notes, 3000);
  if ("dueDays" in e && !sentBefore) { const d = Number(e.dueDays); if (!Number.isInteger(d) || d < 0 || d > 120) throw new DocError("Payment terms must be 0 to 120 days."); inv.dueDays = d; }
  if ("dueDate" in e && sentBefore) { if (!/^\d{4}-\d{2}-\d{2}$/.test(e.dueDate)) throw new DocError("Due date must be a date."); inv.dueDate = e.dueDate; note(inv, `Due date changed to ${e.dueDate}`); }
  if ("paused" in e) { inv.reminders.paused = Boolean(e.paused); note(inv, e.paused ? "Reminders paused" : "Reminders restarted"); }
  if (e.void) {
    if (paidPence(inv) > 0) throw new DocError("Payments have been recorded against this invoice; remove them before cancelling it.");
    inv.status = inv.status === "draft" ? "draft" : "void";
    note(inv, "Invoice cancelled");
  }
  return inv;
}

// --- Payments (marked by hand; a bank feed can come later) -------------------
export async function addPayment(id, { amount, on, method }) {
  const p = pence(amount);
  if (!Number.isFinite(p) || p <= 0 || p > 1e8) throw new DocError("Enter the amount received in pounds.");
  const day = on && /^\d{4}-\d{2}-\d{2}$/.test(on) ? on : londonDay();
  const pid = randomBytes(6).toString("hex");
  const inv = await changeDoc("invoice", id, (d) => {
    if (d.status !== "sent") throw new DocError(d.status === "void" ? "This invoice has been cancelled." : "Send the invoice before recording payments against it.");
    if (p > balancePence(d)) throw new DocError(`That's more than the ${gbp(balancePence(d))} still owed.`);
    d.payments.push({ id: pid, amount: p, on: day, method: line(method, 40) || "Bank transfer", at: new Date().toISOString() });
    note(d, `Payment of ${gbp(p)} recorded (${day})${balancePence(d) <= 0 ? ": paid in full" : `: ${gbp(balancePence(d))} still owed`}`);
    return d;
  });
  if (!inv) throw new DocError("Invoice not found.");
  if (inv.leadId) await changeLead(inv.leadId, (l) => { l.payments.push({ amount: p / 100, on: day, kind: `Invoice ${inv.number}`, ref: pid }); l.history.push({ at: new Date().toISOString(), type: "payment", text: `Payment ${gbp(p)} against invoice ${inv.number}` }); return l; }).catch((e) => console.error("lead not updated", e.message));
  return inv;
}
export async function removePayment(id, pid) {
  let removed;
  const inv = await changeDoc("invoice", id, (d) => {
    const i = d.payments.findIndex((p) => p.id === pid);
    if (i < 0) throw new DocError("Payment not found.");
    [removed] = d.payments.splice(i, 1);
    note(d, `Payment of ${gbp(removed.amount)} on ${removed.on} removed`);
    return d;
  });
  if (inv?.leadId) await changeLead(inv.leadId, (l) => { l.payments = l.payments.filter((p) => p.ref !== pid); return l; }).catch((e) => console.error("lead not updated", e.message));
  return inv;
}

// --- What the customer sees ------------------------------------------------------
export const bankText = (s) => (s.bank.accountName && s.bank.sortCode && s.bank.accountNumber ? `Account name: ${s.bank.accountName}\nSort code: ${s.bank.sortCode}\nAccount number: ${s.bank.accountNumber}` : "");

export function invoiceView(inv, s) {
  const t = totals(inv);
  return {
    kind: "invoice",
    number: inv.number,
    title: inv.title,
    issuedOn: inv.issuedOn,
    dueDate: inv.dueDate,
    status: invoiceStatus(inv),
    business: { ...s.business, vatNumber: inv.vatRate > 0 ? s.business.vatNumber : "" },
    customer: { name: inv.customer.name, address: inv.customer.address, postcode: inv.customer.postcode },
    items: inv.items.map((i) => ({ description: i.description, qty: qtyText(i.qty), unit: i.unit, unitPrice: gbp(pence(i.unitPrice)), amount: gbp(Math.round(i.qty * pence(i.unitPrice))) })),
    net: gbp(t.net), vatRate: inv.vatRate, vat: gbp(t.vat), total: gbp(t.total),
    paid: gbp(paidPence(inv)), balance: gbp(Math.max(0, balancePence(inv))),
    bank: invoiceStatus(inv) === "paid" || inv.status === "void" ? null : { ...s.bank, reference: inv.number },
    notes: inv.notes,
    stages: [],
  };
}

export function invoicePdf(inv, s) {
  const v = invoiceView(inv, s);
  const paid = paidPence(inv);
  return renderPdf({
    heading: v.status === "void" ? "Cancelled invoice" : "Invoice",
    number: v.number,
    meta: [["Invoice", v.number], ["Date", nice(v.issuedOn || londonDay())], ["Due by", nice(v.dueDate || addDays(londonDay(), inv.dueDays))]],
    business: { ...v.business, website: "www.eastyorkshirerenovation.com" },
    vatNumber: v.business.vatNumber,
    customerLabel: "Bill to",
    customer: v.customer,
    title: v.title,
    items: v.items.map((i) => ({ description: i.description, qtyText: i.qty, unit: i.unit, priceText: i.unitPrice, amountText: i.amount })),
    totals: [
      ...(inv.vatRate > 0 ? [["Subtotal", v.net], [`VAT at ${inv.vatRate}%`, v.vat]] : []),
      [inv.vatRate > 0 ? "Total including VAT" : "Total", v.total, !paid],
      ...(paid ? [["Paid", `-${v.paid}`], ["Balance due", v.balance, true]] : []),
    ],
    sections: [
      { heading: "How to pay", text: v.bank && bankText(s) ? `By bank transfer to:\n${bankText(s)}\nPlease use ${v.number} as the payment reference.` : v.status === "paid" ? "Paid in full. Thank you." : "" },
      { heading: "Notes", text: v.notes },
      { heading: "Payment terms", text: `Payment is due by ${nice(v.dueDate || addDays(londonDay(), inv.dueDays))}.${inv.vatRate > 0 ? "" : " VAT is not charged."}` },
    ],
    footerNote: `Invoice ${v.number}`,
  });
}

const interestLine = (inv, days) => (inv.customer.business && days >= 14
  ? "As this is a business-to-business invoice, the Late Payment of Commercial Debts (Interest) Act 1998 allows us to claim statutory interest at 8% a year above the Bank of England base rate on the overdue amount, plus fixed compensation for recovery costs. We'd much rather not, so please pay or get in touch.\n\n"
  : "");
export function invoiceValues(inv, s, today = londonDay()) {
  const days = daysOverdue(inv, today);
  return { total: gbp(totals(inv).total), balance: gbp(Math.max(0, balancePence(inv))), dueDate: nice(inv.dueDate), daysOverdue: days, bankDetails: bankText(s), interestLine: interestLine(inv, days) };
}

const replyTo = (s) => s.business.replyTo || process.env.FROM_EMAIL;

export async function sendInvoice(inv, s, now = new Date()) {
  if (inv.status !== "draft") throw new DocError("This invoice has already been sent.");
  if (!validEmail(inv.customer.email)) throw new DocError("Add the customer's email address first.");
  if (totals(inv).total <= 0) throw new DocError("The invoice total is £0.");
  if (!bankText(s)) throw new DocError("Add your bank details in Settings first, so the customer knows how to pay.");
  if (inv.vatRate > 0 && !s.business.vatNumber) throw new DocError("VAT can only be charged by a VAT-registered business. Add the VAT number in Settings, or set VAT to 0% on this invoice.");
  inv.issuedOn = londonDay(now);
  inv.dueDate = addDays(inv.issuedOn, inv.dueDays);
  await renumber("invoice", inv, inv.issuedOn);
  if (!inv.link) await makeLink("invoice", inv, addDays(inv.dueDate, s.invoices.linkDaysAfterDue));
  const pdf = await invoicePdf(inv, s);
  const mail = composeEmail(inv, "invoiceSend", s, invoiceValues(inv, s, inv.issuedOn));
  const to = inv.customer.email;
  try {
    await sendEmail({ to, replyTo: replyTo(s), ...mail, attachments: [{ content: pdf.toString("base64"), filename: `${fileName(inv.number)}.pdf`, type: "application/pdf", disposition: "attachment" }] });
  } catch (e) {
    await logSend({ kind: "invoice", id: inv.id, number: inv.number, type: "invoice", to, subject: mail.subject, mode: "live", ok: false, error: String(e.message).slice(0, 200) });
    throw new DocError("The email didn't send. Nothing has been marked as sent; try again shortly.");
  }
  await logSend({ kind: "invoice", id: inv.id, number: inv.number, type: "invoice", to, subject: mail.subject, mode: "live", ok: true });
  return changeDoc("invoice", inv.id, (d) => {
    Object.assign(d, { number: inv.number, issuedOn: inv.issuedOn, dueDate: inv.dueDate, link: inv.link, status: "sent", sentAt: now.toISOString() });
    note(d, `Invoice emailed to ${to} (${gbp(totals(d).total)}, due ${inv.dueDate})`, now);
    return d;
  });
}

// --- Reminders ---------------------------------------------------------------------
export const REMINDERS = [
  { key: "invoiceBefore", offset: -3, label: "3 days before due" },
  { key: "invoiceDue", offset: 0, label: "due today" },
  { key: "invoiceOverdue7", offset: 7, label: "7 days overdue" },
  { key: "invoiceOverdue14", offset: 14, label: "14 days overdue" },
  { key: "invoiceOverdue30", offset: 30, label: "30 days overdue" },
];
// The latest reminder due today for each unpaid invoice, if not sent yet.
export function invoiceRemindersDue(invoices, s, today = londonDay()) {
  const out = [];
  for (const inv of invoices) {
    const st = invoiceStatus(inv, today);
    if (inv.test || !["sent", "opened", "part-paid", "overdue"].includes(st) || inv.reminders.paused || !validEmail(inv.customer.email) || !inv.dueDate) continue;
    const done = new Set(inv.reminders.sent.map((r) => r.key));
    let idx = -1;
    REMINDERS.forEach((r, i) => { if (today >= addDays(inv.dueDate, r.offset) && addDays(inv.dueDate, r.offset) > inv.issuedOn) idx = i; });
    if (idx < 0 || done.has(REMINDERS[idx].key) || REMINDERS.slice(idx + 1).some((r) => done.has(r.key))) continue;
    out.push({ kind: "invoice", id: inv.id, number: inv.number, key: REMINDERS[idx].key, label: REMINDERS[idx].label, to: inv.customer.email, customer: inv.customer.name, skipped: REMINDERS.slice(0, idx).map((r) => r.key).filter((k) => !done.has(k)) });
  }
  return out;
}
export { firstName };
