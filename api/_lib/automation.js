// The daily automated emails: quote follow-ups and invoice reminders.
// In dry-run mode nothing goes to customers: what would have been sent is
// saved for David to read in the dashboard, and summarised to him by email.
// Live sending is switched on in the dashboard, only after a dry run.
import { getSettings } from "./settings.js";
import { allDocs, totals, gbp, validUntil, changeDoc, note, logSend } from "./docs.js";
import { composeEmail, quoteFollowUpsDue, nice } from "./quotes.js";
import { invoiceRemindersDue, invoiceValues } from "./invoices.js";
import { sendEmail, mailOwner, SITE } from "./mail.js";
import { londonDay } from "./leads.js";
import { readJson, writeJson } from "./store.js";

export const RUN = "automation/last-run.json";
export const lastRun = async () => (await readJson(RUN))?.data || null;

export async function plan(now = new Date()) {
  const s = await getSettings();
  const today = londonDay(now);
  const [quotes, invoices] = await Promise.all([allDocs("quote"), allDocs("invoice")]);
  const byId = new Map([...quotes, ...invoices].map((d) => [d.id, d]));
  const jobs = [
    ...quoteFollowUpsDue(quotes, s, today).map((p) => ({ ...p, type: `follow-up ${p.step}`, values: (d) => ({ total: gbp(totals(d).total), validUntil: nice(validUntil(d)) }), record: (d, at) => { d.followUps.sent.push({ step: p.step, at }); for (const n of p.skipped) d.followUps.sent.push({ step: n, at, skipped: true }); } })),
    ...invoiceRemindersDue(invoices, s, today).map((p) => ({ ...p, templateKey: p.key, type: `reminder: ${p.label}`, values: (d) => invoiceValues(d, s, today), record: (d, at) => { d.reminders.sent.push({ key: p.key, at }); for (const k of p.skipped) d.reminders.sent.push({ key: k, at, skipped: true }); } })),
  ];
  return { s, byId, jobs };
}

export async function runAutomation({ now = new Date(), mode } = {}) {
  const { s, byId, jobs } = await plan(now);
  mode = (mode || s.automation.mode) === "live" ? "live" : "dry-run";
  const items = [];
  for (const j of jobs) {
    const d = byId.get(j.id);
    const mail = composeEmail(d, j.templateKey, s, j.values(d), { automated: true });
    const item = { kind: j.kind, id: j.id, number: j.number, type: j.type, to: j.to, customer: j.customer, subject: mail.subject, text: mail.text };
    if (mode !== "live") {
      await logSend({ kind: j.kind, id: j.id, number: j.number, type: j.type, to: j.to, subject: mail.subject, mode: "dry-run", ok: true });
      items.push({ ...item, sent: false });
      continue;
    }
    try {
      await sendEmail({ to: j.to, replyTo: s.business.replyTo || process.env.FROM_EMAIL, ...mail, headers: { "List-Unsubscribe": `<mailto:${s.business.email}?subject=STOP%20${d.number}>` } });
      const at = now.toISOString();
      await changeDoc(j.kind, j.id, (x) => { j.record(x, at); note(x, `Automatic ${j.type} emailed to ${j.to}`, now); return x; });
      await logSend({ kind: j.kind, id: j.id, number: j.number, type: j.type, to: j.to, subject: mail.subject, mode: "live", ok: true });
      items.push({ ...item, sent: true });
    } catch (e) {
      await logSend({ kind: j.kind, id: j.id, number: j.number, type: j.type, to: j.to, subject: mail.subject, mode: "live", ok: false, error: String(e.message).slice(0, 200) });
      items.push({ ...item, sent: false, error: "Email failed" });
    }
  }
  const run = { at: now.toISOString(), mode, items };
  await writeJson(RUN, run);
  if (items.length && mode !== "live") {
    await mailOwner({
      subject: `EYR: ${items.length} automatic email${items.length === 1 ? "" : "s"} ready (dry run, nothing sent)`,
      text: ["Dry run: these would have been sent today. Nothing has gone to customers.", "", ...items.map((i) => `- ${i.number} (${i.type}) to ${i.customer} <${i.to}>: "${i.subject}"`), "", `Read them in full under Quotes > Automated emails: ${SITE}/admin/`, "When you're happy, turn on live sending there."].join("\n"),
    }).catch((e) => console.error("dry-run summary not emailed", e.message));
  }
  return run;
}
