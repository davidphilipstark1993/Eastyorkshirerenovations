// Dashboard actions for quotes, settings and automated emails. Called from
// api/admin.js after the owner check, so every action here is owner-only.
import { line } from "./form.js";
import { getLead, allLeads, londonDay, addDays, isTest } from "./leads.js";
import { getSettings, saveSettings, SettingsError, TEMPLATE_KEYS } from "./settings.js";
import { allDocs, getDoc, changeDoc, createQuote, editQuote, totals, quoteStatus, openedHow, validUntil, makeLink, revokeLink, recentSends, DocError, pathOf, note } from "./docs.js";
import { sendQuote, confirmQuote, quotePdf, runAutomation, lastRun, quoteFollowUpsDue, docLink } from "./quotes.js";
import { listFiles, readJson, deleteFiles } from "./store.js";

export { DocError, SettingsError };

const summary = (q, today) => {
  const t = totals(q);
  return { ...q, statusNow: quoteStatus(q, today), opened: openedHow(q), validUntil: validUntil(q), net: t.net / 100, vat: t.vat / 100, total: t.total / 100, linkUrl: q.link ? docLink(q) : null };
};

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
  const [quotes, s, run, sends, leads] = await Promise.all([allDocs("quote"), getSettings(), lastRun(), recentSends(), allLeads()]);
  const today = londonDay();
  return {
    quotes: quotes.map((q) => summary(q, today)),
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
  for (const prefix of ["leads/", "quotes/", "invoices/", "contracts/", "settings/", "sendlog/", "automation/"])
    for (const f of (await listFiles(prefix)).filter((x) => x.pathname.endsWith(".json"))) out[f.pathname] = (await readJson(f.pathname))?.data ?? null;
  out["counters.json"] = (await readJson("counters.json"))?.data ?? null;
  return { madeAt: new Date().toISOString(), files: out };
}

export async function quotePdfFor(id) {
  const q = await getDoc("quote", id);
  return q ? { pdf: await quotePdf(q, await getSettings()), number: q.number } : null;
}

export async function docAction(body) {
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
    case "quote-send": {
      const q = await getDoc("quote", id);
      if (!q) throw new DocError("Quote not found.");
      return { quote: summary(await sendQuote(q, await getSettings()), londonDay()) };
    }
    case "quote-confirm":
      return { quote: summary(await confirmQuote(id), londonDay()) };
    case "quote-link": {
      const q = await changeDoc("quote", id, async (d) => {
        if (body.revoke) { await revokeLink(d); note(d, "Customer link turned off"); return d; }
        const exp = body.expiresOn && /^\d{4}-\d{2}-\d{2}$/.test(body.expiresOn) ? body.expiresOn : null;
        if (body.renew || !d.link) { await makeLink("quote", d, exp || (d.link?.expiresOn ?? null)); note(d, "New customer link made; the old one no longer works"); }
        else if (exp) { d.link.expiresOn = exp; note(d, `Customer link now expires on ${exp}`); }
        return d;
      });
      if (!q) throw new DocError("Quote not found.");
      return { quote: summary(q, londonDay()) };
    }
    case "quote-delete": {
      const q = await getDoc("quote", id);
      if (!q) throw new DocError("Quote not found.");
      if (q.status !== "draft") throw new DocError("Only drafts can be deleted. Sent quotes stay on record.");
      await deleteFiles([pathOf("quote", id)]);
      return { ok: true };
    }
    case "settings": {
      // Live sending is only switched on through "automation-live", after a dry run.
      const { automation, ...edits } = body.edits && typeof body.edits === "object" ? body.edits : {};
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
