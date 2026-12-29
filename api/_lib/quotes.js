// Quote workflow: what the customer sees, the PDF, sending, follow-ups.
import { fill } from "./settings.js";
import { renderPdf } from "./pdf.js";
import { totals, gbp, pence, validUntil, quoteStatus, makeLink, changeDoc, note, logSend, DocError, numberForDay, fileName } from "./docs.js";
import { sendEmail, SITE, brandHtml } from "./mail.js";
import { changeLead } from "./leads.js";
import { londonDay, addDays } from "./leads.js";
import { validEmail } from "./form.js";

export const nice = (d) => (d ? new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "");
const qtyText = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0+$/, ""));
export const firstName = (name) => (String(name || "").trim().split(/\s+/)[0] || "").replace(/[^\p{L}'-]/gu, "").slice(0, 30) || "there";
export const docLink = (d) => `${SITE}/doc/#t=${d.link.token}`;

// The customer's view of a quote: no internal notes, no history.
export function quoteView(q, s) {
  const t = totals(q);
  return {
    kind: "quote",
    number: q.number,
    title: q.title,
    issuedOn: q.issuedOn,
    validUntil: validUntil(q),
    status: quoteStatus(q),
    business: { ...s.business, vatNumber: q.vatRate > 0 ? s.business.vatNumber : "" },
    customer: { name: q.customer.name, address: q.customer.address, postcode: q.customer.postcode },
    items: q.items.map((i) => ({ description: i.description, qty: qtyText(i.qty), unit: i.unit, unitPrice: gbp(pence(i.unitPrice)), amount: gbp(Math.round(i.qty * pence(i.unitPrice))) })),
    net: gbp(t.net), vatRate: q.vatRate, vat: gbp(t.vat), total: gbp(t.total),
    stages: q.stages.map((st) => ({ label: st.label, percent: st.percent, amount: gbp(Math.round((t.total * st.percent) / 100)) })),
    notes: q.notes,
    exclusions: q.exclusions,
    paymentTerms: q.paymentTerms || "",
    acceptance: q.acceptance ? { name: q.acceptance.name, at: q.acceptance.at } : null,
    declined: Boolean(q.declined),
  };
}

export function quotePdf(q, s) {
  const v = quoteView(q, s);
  return renderPdf({
    heading: "Quotation",
    number: v.number,
    meta: [["Quotation", v.number], ["Date", nice(v.issuedOn || londonDay())], ["Valid until", nice(v.validUntil || addDays(londonDay(), q.validityDays))]],
    business: { ...v.business, website: "www.eastyorkshirerenovation.com" },
    vatNumber: v.business.vatNumber,
    customer: v.customer,
    title: v.title,
    items: v.items.map((i) => ({ description: i.description, qtyText: i.qty, unit: i.unit, priceText: i.unitPrice, amountText: i.amount })),
    totals: q.vatRate > 0 ? [["Subtotal", v.net], [`VAT at ${q.vatRate}%`, v.vat], ["Total including VAT", v.total, true]] : [["Total", v.total, true]],
    sections: [
      { heading: "Payment stages", text: v.stages.map((st) => `${st.label}: ${st.percent}% (${st.amount})`).join("\n") },
      { heading: "Payment terms", text: v.paymentTerms },
      { heading: "Notes", text: v.notes },
      { heading: "Not included", text: v.exclusions },
      { heading: "Accepting this quotation", text: `This quotation is valid until ${nice(v.validUntil || addDays(londonDay(), q.validityDays))}. To accept it, use the link in our email or reply to it. We will then confirm the start date and the terms in writing before any work is booked.${q.vatRate > 0 ? "" : " VAT is not charged."}` },
    ],
    footerNote: `Quotation ${v.number}`,
  });
}

// Email text and HTML from a template. The HTML carries a 1x1 image so we
// can see when an email app loads it; many apps (Apple Mail in particular)
// load images automatically, so this is only a hint. The page view is the
// reliable signal.
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function composeEmail(d, templateKey, s, values = {}, { automated = false } = {}) {
  const tpl = s.templates[templateKey];
  const link = docLink(d);
  const all = { firstName: firstName(d.customer.name), number: d.number, link, business: s.business.name, signOff: s.business.signOff, phone: s.business.phone, ...values };
  const subject = fill(tpl.subject, all);
  const body = fill(tpl.body, all);
  const stopLine = automated ? `\n\nDon't want reminders about this? Open ${link}&stop=1 and choose "Stop reminders", or reply STOP.` : "";
  const textOut = `${body}${stopLine}`;
  const html = `${brandHtml(esc(textOut).split("\n").map((l) => (l ? l : "&nbsp;")).join("<br>").replace(esc(link) + "&amp;stop=1", `<a href="${esc(link)}&amp;stop=1">this page</a>`).replace(esc(link), `<a href="${esc(link)}">${esc(link)}</a>`))}<img src="${SITE}/api/doc?o=${d.link.pixel}" width="1" height="1" alt="" style="display:block;border:0">`;
  return { subject, text: textOut, html };
}

const replyTo = (s) => s.business.replyTo || process.env.FROM_EMAIL;

export async function sendQuote(q, s, now = new Date()) {
  if (!["draft", "sent"].includes(q.status)) throw new DocError("Only a draft (or a quote not yet answered) can be sent.");
  if (!validEmail(q.customer.email)) throw new DocError("Add the customer's email address first.");
  const t = totals(q);
  if (t.total <= 0) throw new DocError("The quote total is £0. Add prices first.");
  if (q.vatRate > 0 && !s.business.vatNumber) throw new DocError("VAT can only be charged by a VAT-registered business. Add the VAT number in Settings, or set VAT to 0% on this quote.");
  const issuedOn = londonDay(now);
  if (q.status === "draft") await renumber("quote", q, issuedOn);
  q.issuedOn = issuedOn;
  if (!q.link) await makeLink("quote", q, addDays(issuedOn, q.validityDays + s.quotes.linkDaysAfterExpiry));
  const pdf = await quotePdf(q, s);
  const mail = composeEmail(q, "quoteSend", s, { total: gbp(t.total), validUntil: nice(validUntil(q)) });
  const to = q.customer.email;
  try {
    await sendEmail({ to, replyTo: replyTo(s), ...mail, attachments: [{ content: pdf.toString("base64"), filename: `${fileName(q.number)}.pdf`, type: "application/pdf", disposition: "attachment" }] });
  } catch (e) {
    await logSend({ kind: "quote", id: q.id, number: q.number, type: "quote", to, subject: mail.subject, mode: "live", ok: false, error: String(e.message).slice(0, 200) });
    throw new DocError("The email didn't send. Nothing has been marked as sent; try again shortly.");
  }
  await logSend({ kind: "quote", id: q.id, number: q.number, type: "quote", to, subject: mail.subject, mode: "live", ok: true });
  const saved = await changeDoc("quote", q.id, (d) => {
    Object.assign(d, { issuedOn, link: q.link, status: "sent", sentAt: now.toISOString() });
    note(d, `Quote emailed to ${to} (${gbp(t.total)})`, now);
    return d;
  });
  if (q.leadId) {
    await changeLead(q.leadId, (l) => {
      l.quote = { amount: t.total / 100, issuedAt: issuedOn };
      l.history.push({ at: now.toISOString(), type: "quote", text: `Quote ${q.number} sent: ${gbp(t.total)}` });
      return l;
    }).catch((e) => console.error("lead not updated", e.message));
  }
  return saved;
}

// Gives a draft the number for the day it's issued, and saves it before
// anything is sent, so a failed email can't use up a second number.
export async function renumber(kind, d, day) {
  const number = await numberForDay(kind, d, day);
  if (number === d.number) return;
  const old = d.number;
  d.number = number;
  await changeDoc(kind, d.id, (x) => { x.number = number; note(x, `Numbered ${number} for its date of issue (was ${old})`); return x; });
}

// For a quote already sent to the customer some other way (by hand, from
// another system): records it as sent on that date, gives it that date's
// number and a customer link, and starts follow-ups from that date. Nothing
// is emailed.
export async function markQuoteSent(q, sentOn, s, by = "David", now = new Date()) {
  if (q.status !== "draft") throw new DocError("Only a draft can be marked as sent.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(sentOn || "") || Number.isNaN(Date.parse(sentOn))) throw new DocError("Give the date it was sent, as YYYY-MM-DD.");
  if (sentOn > londonDay(now)) throw new DocError("The date it was sent can't be in the future.");
  if (sentOn < addDays(londonDay(now), -365)) throw new DocError("That date is more than a year ago.");
  const t = totals(q);
  if (t.total <= 0) throw new DocError("The quote total is £0. Add prices first.");
  q.issuedOn = sentOn;
  await renumber("quote", q, sentOn);
  if (!q.link) await makeLink("quote", q, addDays(sentOn, q.validityDays + s.quotes.linkDaysAfterExpiry));
  const saved = await changeDoc("quote", q.id, (d) => {
    Object.assign(d, { issuedOn: sentOn, link: q.link, status: "sent", sentAt: `${sentOn}T12:00:00.000Z`, markedSent: { by, at: now.toISOString() } });
    note(d, `Marked as sent on ${sentOn} by ${by} (sent outside this system; no email sent)`, now);
    return d;
  });
  if (q.leadId) {
    await changeLead(q.leadId, (l) => {
      l.quote = { amount: t.total / 100, issuedAt: sentOn };
      l.history.push({ at: now.toISOString(), type: "quote", text: `Quote ${saved.number} sent on ${sentOn}: ${gbp(t.total)}`, ...(by !== "David" ? { by } : {}) });
      return l;
    }).catch((e) => console.error("lead not updated", e.message));
  }
  return saved;
}

// Acceptance on the page is the customer's acceptance of the quotation; the
// job only counts as won once David confirms it here.
// David records the customer's answer himself (they said yes or no by phone,
// email or in person), or undoes one recorded by mistake.
const HOW = { phone: "by phone", email: "by email", person: "in person", other: "another way" };
export async function setQuoteStatus(id, to, { on, how, reason, name } = {}, by = "David", now = new Date()) {
  const today = londonDay();
  const day = on || today;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || day > today) throw new DocError("Please give a date that isn't in the future.");
  return changeDoc("quote", id, (d) => {
    const st = quoteStatus(d, today);
    if (to === "accepted" || to === "declined") {
      if (st === "draft") throw new DocError("Send this quote, or mark it as sent, before recording the customer's answer.");
      if (!["sent", "opened", "expired"].includes(st)) throw new DocError(`This quote is already ${st}. Undo that first.`);
      if (d.issuedOn && day < d.issuedOn) throw new DocError("That date is before the quote was sent.");
      const at = day === today ? now.toISOString() : `${day}T12:00:00.000Z`;
      const via = HOW[how] || HOW.other;
      if (to === "accepted") {
        d.status = "accepted";
        d.acceptance = { name: name || d.customer.name, at, how: via, recordedBy: by };
        note(d, `Marked as accepted ${via} by ${by}`, now);
      } else {
        d.status = "declined";
        d.declined = { at, reason: reason || "", how: via, recordedBy: by };
        note(d, `Marked as declined ${via} by ${by}${reason ? `: ${reason}` : ""}`, now);
      }
      return d;
    }
    if (to === "open") {
      if (!["accepted", "declined"].includes(d.status)) throw new DocError("Only an accepted or declined quote can be undone.");
      if (d.confirmedAt) throw new DocError("This job has been confirmed, so the acceptance can't be undone.");
      const was = d.status;
      d.status = "sent";
      d.acceptance = null;
      d.declined = null;
      note(d, `${was === "accepted" ? "Acceptance" : "Decline"} undone by ${by}; the quote is open again`, now);
      return d;
    }
    throw new DocError("Unknown status.");
  });
}

export async function confirmQuote(id, now = new Date()) {
  const q = await changeDoc("quote", id, (d) => {
    if (d.status !== "accepted") throw new DocError("Only an accepted quote can be confirmed.");
    d.confirmedAt = now.toISOString();
    note(d, "Confirmed by David: job won", now);
    return d;
  });
  if (q?.leadId) {
    await changeLead(q.leadId, (l) => {
      l.outcome = "won"; l.outcomeAt = now.toISOString(); l.contractValue = totals(q).total / 100;
      l.history.push({ at: now.toISOString(), type: "outcome", text: `Won: quote ${q.number} accepted and confirmed` });
      return l;
    }).catch((e) => console.error("lead not updated", e.message));
  }
  return q;
}

// --- Follow-ups --------------------------------------------------------------
const FOLLOW = ["quoteFollow1", "quoteFollow2", "quoteFollow3"];
// The follow-up each quote is due today, if any. Only the latest due step is
// sent, so a quote that was paused for a while doesn't get three at once.
export function quoteFollowUpsDue(quotes, s, today = londonDay()) {
  const out = [];
  for (const q of quotes) {
    const st = quoteStatus(q, today);
    if (q.test || !["sent", "opened"].includes(st) || q.followUps.paused || q.followUps.replied || !validEmail(q.customer.email) || !q.issuedOn) continue;
    const done = new Set(q.followUps.sent.map((f) => f.step));
    let step = 0;
    s.quotes.followUpDays.forEach((days, i) => { if (today >= addDays(q.issuedOn, days)) step = i + 1; });
    if (!step || done.has(step) || [...done].some((n) => n > step)) continue;
    out.push({ kind: "quote", id: q.id, number: q.number, step, templateKey: FOLLOW[step - 1], to: q.customer.email, customer: q.customer.name, skipped: [...Array(step - 1).keys()].map((i) => i + 1).filter((n) => !done.has(n)) });
  }
  return out;
}
