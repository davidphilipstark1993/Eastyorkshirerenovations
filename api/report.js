// Weekly figures for Grok: totals only, no customer details. Needs the
// reporting key the owner creates in the dashboard (Authorization: Bearer).
import { sha, safeEqual, tooMany } from "./_lib/auth.js";
import { storeReady, readJson } from "./_lib/store.js";
import { allLeads } from "./_lib/leads.js";
import { buildReport, publicReport } from "./_lib/metrics.js";
import { REPORT_KEY } from "./admin.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  if (!storeReady()) return res.status(503).json({ error: "Not set up" });
  if (tooMany(req, "report", 30)) return res.status(429).json({ error: "Too many requests" });
  try {
    const key = (req.headers.authorization || "").replace(/^Bearer /, "");
    const saved = key && (await readJson(REPORT_KEY))?.data;
    if (!saved || !safeEqual(sha(key), saved.hash)) return res.status(401).json({ error: "A valid reporting key is needed" });
    return res.status(200).json(publicReport(buildReport(await allLeads())));
  } catch (e) {
    console.error("report failed", e.message);
    return res.status(500).json({ error: "Report unavailable" });
  }
}
