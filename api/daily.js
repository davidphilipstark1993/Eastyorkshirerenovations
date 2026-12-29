// Runs every morning (see "crons" in vercel.json): emails the owner what needs
// doing, and clears personal details that have passed their retention period.
import { safeEqual } from "./_lib/auth.js";
import { storeReady, writeJson, listFiles, deleteFiles } from "./_lib/store.js";
import { allLeads, changeLead, dueForClearing, anonymise } from "./_lib/leads.js";
import { buildReport } from "./_lib/metrics.js";
import { mailOwner, digestText, digestSubject } from "./_lib/mail.js";
import { runAutomation } from "./_lib/quotes.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const secret = process.env.CRON_SECRET;
  if (!secret || !safeEqual(req.headers.authorization || "", `Bearer ${secret}`)) return res.status(401).json({ error: "Not allowed" });
  if (!storeReady()) return res.status(503).json({ error: "Not set up" });
  try {
    let cleared = 0;
    for (const l of (await allLeads()).filter((x) => dueForClearing(x))) {
      await deleteFiles((await listFiles(`photos/${l.id}/`)).map((f) => f.pathname));
      await changeLead(l.id, anonymise);
      cleared++;
    }
    const leads = await allLeads();
    const text = digestText(buildReport(leads), leads);
    if (text) await mailOwner({ subject: digestSubject(), text });
    // Quote follow-ups (and later invoice reminders). Dry run until David
    // turns live sending on in the dashboard.
    let automation = null;
    try { const run = await runAutomation(); automation = { mode: run.mode, emails: run.items.length }; }
    catch (e) { console.error("automation failed", e.message); automation = { error: true }; }
    await writeJson("auth/daily.json", { at: new Date().toISOString(), cleared, emailed: Boolean(text), automation });
    return res.status(200).json({ ok: true, cleared, emailed: Boolean(text), automation });
  } catch (e) {
    console.error("daily run failed", e.message);
    return res.status(500).json({ error: "Daily run failed" });
  }
}
