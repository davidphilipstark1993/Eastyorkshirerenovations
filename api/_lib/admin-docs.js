// Dashboard actions for quotes, settings and automated emails. Called from
// api/admin.js after the owner check, so every action here is owner-only.
import { line } from "./form.js";
import { getLead, allLeads, changeLead, londonDay, addDays, isTest } from "./leads.js";
import { getSettings, saveSettings, SettingsError, TEMPLATE_KEYS } from "./settings.js";
import { allDocs, getDoc, changeDoc, createQuote, editQuote, totals, quoteStatus, openedHow, validUntil, makeLink, revokeLink, recentSends, DocError, pathOf, note } from "./docs.js";
import { sendQuote, markQuoteSent, setQuoteStatus, confirmQuote, quotePdf, quoteFollowUpsDue, docLink } from "./quotes.js";
import { runAutomation, lastRun } from "./automation.js";
import { library, addToLibrary, removeFromLibrary, createContract, editContract, attachSigned, particularsPdf, readPdf, FORMS, STATUSES } from "./contracts.js";
import { createInvoice, editInvoice, sendInvoice, invoicePdf, invoiceStatus, addPayment, removePayment, paidPence, balancePence, daysOverdue, invoiceRemindersDue, REMINDERS } from "./invoices.js";
import { listFiles, readJson, deleteFiles } from "./store.js";

export { DocError, SettingsError };

export const summary = (q, today) => {
  const t = totals(q);
  return { ...q, statusNow: quoteStatus(q, today), opened: openedHow(q), validUntil: validUntil(q), net: t.net / 100, vat: t.vat / 100, total: t.total / 100, linkUrl: q.link ? docLink(q) : null };
};

const invSummary = (inv, today) => {
  const t = totals(inv);
  return { ...inv, statusNow: invoiceStatus(inv, today), opened: openedHow(inv), total: t.total / 100, paid: paidPence(inv) / 100, balance: Math.max(0, balancePence(inv)) / 100, daysOverdue: daysOverdue(inv, today), linkUrl: inv.link ? docLink(inv) : null };
};

// Figures for the Invoices tab.
export function invoiceReport(invoices, sends, s, today = londonDay()) {
  const real = invoices.filter((i) => !i.test && !["draft", "void"].includes(i.status));
  const unpaid = real.filter((i) => balancePence(i) > 0);
  const overdue = unpaid.filter((i) => daysOverdue(i, today) > 0);
  const bucket = (lo, hi) => { const l = overdue.filter((i) => daysOverdue(i, today) >= lo && daysOverdue(i, today) <= hi); return { count: l.length, value: l.reduce((t, i) => t + balancePence(i), 0) / 100 }; };
  const since = addDays(today, -29);
  const week = addDays(today, -6);
  return {
    outstanding: unpaid.reduce((t, i) => t + balancePence(i), 0) / 100,
    outstandingCount: unpaid.length,
    overdue: overdue.reduce((t, i) => t + balancePence(i), 0) / 100,
    overdueBuckets: { "1 to 13 days": bucket(1, 13), "14 to 29 days": bucket(14, 29), "30 days or more": bucket(30, 1e6) },
    paid30: real.flatMap((i) => i.payments).filter((p) => p.on >= since).reduce((t, p) => t + p.amount, 0) / 100,
    remindersDueToday: invoiceRemindersDue(real, s, today).length,
    remindersSent7: sends.filter((x) => x.mode === "live" && x.ok && x.kind === "invoice" && /reminder/.test(x.type) && x.at.slice(0, 10) >= week).length,
    drafts: invoices.filter((i) => i.status === "draft").length,
  };
}

// Figures for the Quotes tab, and for the enquiry → quote → won funnel.
export function docsReport(quotes, leads, sends, s, today = londonDay()) {
  const real = quotes.filter((q) => !q.test);
  const byStatus = {};
  for (const q of real) {
    const st = quoteStatus(q, today);
    byStatus[st] ||= { count: 0, value: 0 };
    byStatus[st].count++;
    byStatus[st].value += totals(q).total / 100;
  }
  const since = addDays(today, -89);
  const recent = leads.filter((l) => !isTest(l) && !l.test && l.qualification !== "spam" && l.createdAt.slice(0, 10) >= since);
  const quotedIds = new Set(real.filter((q) => q.status !== "draft").map((q) => q.leadId).filter(Boolean));
  const quoted = recent.filter((l) => l.quote.issuedAt || quotedIds.has(l.id));
  const won = recent.filter((l) => l.outcome === "won");
  const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : null);
  const week = addDays(today, -6);
  return {
    pipeline: byStatus,
    openValue: Math.round(((byStatus.sent?.value || 0) + (byStatus.opened?.value || 0)) * 100) / 100,
    awaitingConfirmation: real.filter((q) => q.status === "accepted" && !q.confirmedAt).map((q) => q.id),
    openedOnPage: real.filter((q) => q.views.some((v) => v.via === "page")).length,
    openedEmailOnly: real.filter((q) => !q.views.some((v) => v.via === "page") && q.views.some((v) => v.via === "email")).length,
    followUpsDueToday: quoteFollowUpsDue(real, s, today).length,
    followUpsSent7: sends.filter((x) => x.mode === "live" && x.ok && /follow-up/.test(x.type) && x.at.slice(0, 10) >= week).length,
    funnel: { from: since, enquiries: recent.length, quoted: quoted.length, won: won.length, quoteRate: pct(quoted.length, recent.length), winRate: pct(won.length, quoted.length) },
  };
}

export async function docsData() {
  const [quotes, invoices, contracts, lib, s, run, sends, leads] = await Promise.all([allDocs("quote"), allDocs("invoice"), allDocs("contract"), library(), getSettings(), lastRun(), recentSends(), allLeads()]);
  const today = londonDay();
  return {
    quotes: quotes.map((q) => summary(q, today)),
    invoices: invoices.map((i) => invSummary(i, today)),
    contracts,
    library: lib,
    contractForms: FORMS,
    contractStatuses: STATUSES,
    invoiceReport: invoiceReport(invoices, sends, s, today),
    reminderSchedule: REMINDERS.map((r) => r.label),
    settings: { ...s, templateNames: TEMPLATE_KEYS },
    automation: { mode: s.automation.mode, liveSince: s.automation.liveSince, lastRun: run },
    sends: sends.slice(0, 150),
    docsReport: docsReport(quotes, leads, sends, s, today),
  };
}

// Every JSON record in the store, for a download before any change.
export async function backup() {
  // Sign-in records and link tokens are left out: they can be remade.
  const out = {};
  // Uploaded PDFs (contract-files/) aren't included: download them from the Contracts tab.
  for (const prefix of ["leads/", "quotes/", "invoices/", "contracts/", "contract-library/", "settings/", "sendlog/", "automation/"])
    for (const f of (await listFiles(prefix)).filter((x) => x.pathname.endsWith(".json"))) out[f.pathname] = (await readJson(f.pathname))?.data ?? null;
  out["counters.json"] = (await readJson("counters.json"))?.data ?? null;
  return { madeAt: new Date().toISOString(), files: out };
}

export async function pdfFor(kind, id) {
  const d = await getDoc(kind, id);
  if (!d) return null;
  const s = await getSettings();
  return { pdf: await (kind === "invoice" ? invoicePdf : quotePdf)(d, s), number: d.number };
}
export const quotePdfFor = (id) => pdfFor("quote", id);
export async function contractSummaryFor(id) {
  const c = await getDoc("contract", id);
  return c ? { pdf: await particularsPdf(c, await getSettings()), number: c.number } : null;
}
export { readPdf };

// PDF uploads: a contract form for the library, or a signed copy.
export async function uploadPdf(buf, headers) {
  if (headers["x-upload"] === "library") return { item: await addToLibrary(buf, { title: decodeURIComponent(headers["x-title"] || ""), form: headers["x-form"] }) };
  if (headers["x-upload"] === "signed") {
    const c = await attachSigned(line(headers["x-contract"], 40), buf);
    if (!c) throw new DocError("Contract record not found.");
    return { contract: c };
  }
  throw new DocError("Unknown upload.");
}

export async function docAction(body, ctx = {}) {
  const id = line(body.id, 40);
  switch (body.action) {
    case "quote-create": {
      const lead = body.leadId ? await getLead(line(body.leadId, 30)) : null;
      if (body.leadId && !lead) throw new DocError("That enquiry wasn't found.");
      return { quote: summary(await createQuote(body.input || {}, await getSettings(), lead), londonDay()) };
    }
    case "quote-edit": {
      const q = await changeDoc("quote", id, (d) => editQuote(d, body.edits && typeof body.edits === "object" ? body.edits : {}));
      if (!q) throw new DocError("Quote not found.");
      return { quote: summary(q, londonDay()) };
    }
    case "quote-mark-sent": {
      const q = await getDoc("quote", id);
      if (!q) throw new DocError("Quote not found.");
      return { quote: summary(await markQuoteSent(q, line(body.sentOn, 10), await getSettings(), ctx?.by || "David"), londonDay()) };
    }
    case "quote-send": {
      const q = await getDoc("quote", id);
      if (!q) throw new DocError("Quote not found.");
      return { quote: summary(await sendQuote(q, await getSettings()), londonDay()) };
    }
    case "quote-status": {
      // One status picker: sent, accepted or declined, from wherever the quote
      // is now. A draft is marked as sent first (no email); a quote already
      // accepted or declined is put back to sent first.
      let to = line(body.to, 10);
      if (to === "open") to = "sent";
      if (!["sent", "accepted", "declined"].includes(to)) throw new DocError("Choose sent, accepted or declined.");
      const by = ctx?.by || "David";
      const on = line(body.on, 10) || londonDay();
      let q = await getDoc("quote", id);
      if (!q) throw new DocError("Quote not found.");
      if (q.status === to) throw new DocError(`This quote is already ${to}.`);
      if (["accepted", "declined"].includes(q.status)) {
        if (q.status === "accepted") {
          const [invs, cons] = await Promise.all([allDocs("invoice"), allDocs("contract")]);
          if (invs.some((i) => i.quoteId === id) || cons.some((c) => c.quoteId === id)) throw new DocError("This quote has invoices or a contract record made from it, so its acceptance can't be undone.");
        }
        q = await setQuoteStatus(id, "open", {}, by);
      } else if (q.status === "draft") {
        q = await markQuoteSent(q, on, await getSettings(), by);
      } else if (to === "sent") throw new DocError("This quote is already sent.");
      if (to !== "sent") q = await setQuoteStatus(id, to, { on, how: line(body.how, 10), reason: line(body.reason, 1000), name: line(body.name, 100) }, by);
      return { quote: summary(q, londonDay()) };
    }
    case "quote-confirm":
      return { quote: summary(await confirmQuote(id), londonDay()) };
    case "quote-link":
    case "invoice-link": {
      const kind = body.action === "invoice-link" ? "invoice" : "quote";
      const q = await changeDoc(kind, id, async (d) => {
        if (body.revoke) { await revokeLink(d); note(d, "Customer link turned off"); return d; }
        const exp = body.expiresOn && /^\d{4}-\d{2}-\d{2}$/.test(body.expiresOn) ? body.expiresOn : null;
        if (body.renew || !d.link) { await makeLink(kind, d, exp || (d.link?.expiresOn ?? null)); note(d, "New customer link made; the old one no longer works"); }
        else if (exp) { d.link.expiresOn = exp; note(d, `Customer link now expires on ${exp}`); }
        return d;
      });
      if (!q) throw new DocError("Not found.");
      return kind === "invoice" ? { invoice: invSummary(q, londonDay()) } : { quote: summary(q, londonDay()) };
    }
    case "contract-create": {
      const q = body.quoteId ? await getDoc("quote", line(body.quoteId, 40)) : null;
      if (body.quoteId && !q) throw new DocError("Quote not found.");
      return { contract: await createContract({ quote: q, input: body.input || {} }, await getSettings()) };
    }
    case "contract-edit": {
      const c = await changeDoc("contract", id, (d) => editContract(d, body.edits && typeof body.edits === "object" ? body.edits : {}));
      if (!c) throw new DocError("Contract record not found.");
      return { contract: c };
    }
    case "contract-delete": {
      const c = await getDoc("contract", id);
      if (!c) throw new DocError("Contract record not found.");
      if (c.status !== "draft" || c.signedFileId) throw new DocError("Only a record still being prepared, with no signed copy, can be deleted. Set it to Cancelled instead.");
      await deleteFiles([pathOf("contract", id)]);
      return { ok: true };
    }
    case "library-remove":
      await removeFromLibrary(line(body.libraryId, 40));
      return { ok: true };
    case "invoice-create": {
      const s = await getSettings();
      if (body.quoteId) {
        const q = await getDoc("quote", line(body.quoteId, 40));
        if (!q) throw new DocError("Quote not found.");
        return { invoice: invSummary(await createInvoice({ quote: q, stage: body.stage ?? null }, s), londonDay()) };
      }
      const lead = body.leadId ? await getLead(line(body.leadId, 30)) : null;
      const input = body.input || {};
      if (lead && !input.customer) input.customer = { name: lead.name, email: lead.email, phone: lead.phone, postcode: lead.postcode };
      if (lead) input.leadId = lead.id;
      return { invoice: invSummary(await createInvoice({ input }, s), londonDay()) };
    }
    case "invoice-edit": {
      const inv = await changeDoc("invoice", id, (d) => editInvoice(d, body.edits && typeof body.edits === "object" ? body.edits : {}));
      if (!inv) throw new DocError("Invoice not found.");
      return { invoice: invSummary(inv, londonDay()) };
    }
    case "invoice-send": {
      const inv = await getDoc("invoice", id);
      if (!inv) throw new DocError("Invoice not found.");
      return { invoice: invSummary(await sendInvoice(inv, await getSettings()), londonDay()) };
    }
    case "invoice-payment":
      return { invoice: invSummary(await addPayment(id, { amount: body.amount, on: body.on, method: body.method }), londonDay()) };
    case "invoice-payment-remove":
      return { invoice: invSummary(await removePayment(id, line(body.paymentId, 20)), londonDay()) };
    case "invoice-delete": {
      const inv = await getDoc("invoice", id);
      if (!inv) throw new DocError("Invoice not found.");
      if (inv.status !== "draft") throw new DocError("Only drafts can be deleted. Cancel a sent invoice instead, so the number stays accounted for.");
      await deleteFiles([pathOf("invoice", id)]);
      return { ok: true };
    }
    case "quote-delete": {
      const q = await getDoc("quote", id);
      if (!q) throw new DocError("Quote not found.");
      // Drafts, and sent quotes that weren't accepted (sent, opened, expired,
      // declined). Accepted quotes stay: invoices and contracts hang off them.
      if (q.status === "accepted") throw new DocError("An accepted quote can't be deleted: it's the record the job, invoices and contracts are based on.");
      const [invs, cons] = await Promise.all([allDocs("invoice"), allDocs("contract")]);
      if (invs.some((i) => i.quoteId === id) || cons.some((c) => c.quoteId === id)) throw new DocError("This quote has invoices or a contract record made from it, so it can't be deleted.");
      if (q.link) await revokeLink(q); // the customer's link stops working
      await deleteFiles([pathOf("quote", id)]);
      if (q.leadId && q.status !== "draft") {
        await changeLead(q.leadId, (l) => {
          if (l.quote.amount === totals(q).total / 100 && l.quote.issuedAt === q.issuedOn) l.quote = { amount: null, issuedAt: null };
          l.history.push({ at: new Date().toISOString(), type: "quote", text: `Quote ${q.number} deleted by ${ctx.by || "David"}`, ...(ctx.by && ctx.by !== "David" ? { by: ctx.by } : {}) });
          return l;
        }).catch((e) => console.error("lead not updated", e.message));
      }
      return { ok: true, deleted: q.number };
    }
    case "settings": {
      // Live sending is only switched on through "automation-live", after a dry run.
      const { automation, nextInvoiceNumber, ...edits } = body.edits && typeof body.edits === "object" ? body.edits : {};
      await saveSettings(edits);
      return { settings: await getSettings() };
    }
    case "automation-preview":
      return { run: await runAutomation({ mode: "dry-run" }) };
    case "automation-live": {
      if (body.on) {
        const run = await lastRun();
        if (!run || run.mode !== "dry-run" || !run.items.length) throw new DocError("First run a dry run that has at least one email in it, and read the emails. Then turn on live sending.");
        await saveSettings({ automation: { mode: "live", liveSince: new Date().toISOString() } });
      } else await saveSettings({ automation: { mode: "dry-run" } });
      return { settings: await getSettings() };
    }
    default:
      return null;
  }
}
