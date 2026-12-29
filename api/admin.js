// The owner's dashboard API. Sign-in is a one-time link emailed to the
// business inbox (TO_EMAIL); there is no password to leak. Every other action
// needs the signed, HttpOnly cookie that link sets, or an admin API key
// ("Authorization: Bearer eyr_admin_..." or "x-eyr-admin-key") made in
// Settings, for an assistant that can't open emails.
import { readBody, line, text } from "./_lib/form.js";
import { isOwner, sameOrigin, tooMany, sign, sha, safeEqual, randomToken, sessionCookie, secretReady, SESSION_SECONDS } from "./_lib/auth.js";
import { storeReady, readJson, writeJson, updateJson, getFile, deleteFiles } from "./_lib/store.js";
import { allLeads, getLead, changeLead, removeLead, applyEdits, buildLead, saveLead, InputError, LEAD_ID, CHANNELS, isTest } from "./_lib/leads.js";
import { SERVICES } from "./_lib/services.js";
import { buildReport } from "./_lib/metrics.js";
import { mailOwner, mailReady, SITE } from "./_lib/mail.js";
import { docsData, docAction, pdfFor, backup, DocError, SettingsError, contractSummaryFor, readPdf, uploadPdf } from "./_lib/admin-docs.js";
import { readRaw } from "./_lib/form.js";
import { MAX_PDF } from "./_lib/contracts.js";
import { checkKey, makeKey, removeKey, listKeys, logApi, recentApi, KeyError } from "./_lib/apikeys.js";
import { seedChristina } from "./_lib/seed.js";
import { fileName } from "./_lib/docs.js";
import { summary as quoteSummary } from "./_lib/admin-docs.js";
import { londonDay } from "./_lib/leads.js";

const LOGIN = "auth/login.json";
export const REPORT_KEY = "auth/report-key.json";

async function requestLink() {
  const now = Date.now();
  const token = randomToken();
  let blocked = false;
  await updateJson(LOGIN, (s) => {
    s.sent = (s.sent || []).filter((t) => now - t < 3600000);
    if (s.sent.length >= 6 || now - (s.sent.at(-1) || 0) < 45000) { blocked = true; return undefined; }
    return { hash: sha(token), exp: now + 15 * 60000, sent: [...s.sent, now] };
  }, {});
  if (blocked) return;
  await mailOwner({
    subject: "Your sign-in link for the EYR dashboard",
    text: `Open this link to sign in. It works once and lasts 15 minutes.\n\n${SITE}/admin/#signin=${token}\n\nIf you didn't ask for this, ignore it. Nobody can sign in without this email.`,
  });
}

async function signIn(token) {
  let good = false;
  await updateJson(LOGIN, (s) => {
    good = Boolean(s.hash && s.exp > Date.now() && safeEqual(sha(token), s.hash));
    return good ? { sent: s.sent } : undefined; // used once
  }, {});
  return good;
}

// Stops a value being run as a formula when the file is opened in Excel.
const csvCell = (v) => { const s = String(v ?? ""); return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };
function csv(leads) {
  const cols = [
    ["Reference", (l) => l.id], ["Received", (l) => l.createdAt], ["Service", (l) => SERVICES[l.service]?.label], ["Name", (l) => l.name], ["Phone", (l) => l.phone], ["Email", (l) => l.email],
    ["Postcode", (l) => l.postcode], ["Area", (l) => l.area], ["Channel", (l) => l.source.channel], ["Landing page", (l) => l.source.landingPage], ["Campaign", (l) => l.source.utmCampaign],
    ["Value", (l) => l.value.amount], ["Value source", (l) => l.value.source], ["Confidence", (l) => l.value.confidence], ["Qualification", (l) => l.qualification], ["Appointment", (l) => l.appointment.status],
    ["Quote", (l) => l.quote.amount], ["Quoted on", (l) => l.quote.issuedAt], ["Outcome", (l) => l.outcome], ["Contract value", (l) => l.contractValue], ["Received to date", (l) => l.payments.reduce((t, p) => t + p.amount, 0)], ["Test", (l) => (l.test ? "yes" : "")],
  ];
  return [cols.map((c) => csvCell(c[0])).join(","), ...leads.map((l) => cols.map((c) => csvCell(c[1](l))).join(","))].join("\r\n");
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  if (!secretReady() || !storeReady()) return res.status(503).json({ error: "The dashboard isn't set up on this deployment." });
  const query = new URL(req.url, "http://x").searchParams;
  // An API key, if one was sent, must be valid: there's no falling back to the cookie.
  const keyed = await checkKey(req);
  if (keyed && !keyed.ok) return res.status(keyed.status).json({ error: keyed.error });
  const apiKey = keyed?.key || null;
  const owner = Boolean(apiKey) || isOwner(req);

  try {
    if (req.method === "GET") {
      if (!owner) return res.status(401).json({ error: "Please sign in." });
      const action = query.get("action");
      if (apiKey) await logApi(req, apiKey, action || "", query.get("id") || "");
      if (action === "photo") {
        const [id, file] = [query.get("id"), query.get("file")];
        if (!LEAD_ID.test(id || "") || !/^[2-9A-Z]{6}-[1-5]\.jpg$/.test(file || "")) return res.status(404).end();
        const photo = await getFile(`photos/${id}/${file}`);
        if (!photo) return res.status(404).end();
        res.setHeader("Content-Type", "image/jpeg");
        res.setHeader("X-Content-Type-Options", "nosniff");
        return res.status(200).send(photo.body);
      }
      if (action === "quote-pdf" || action === "invoice-pdf") {
        const got = await pdfFor(action === "invoice-pdf" ? "invoice" : "quote", query.get("id") || "");
        if (!got) return res.status(404).end();
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `inline; filename="${fileName(got.number)}.pdf"`);
        return res.status(200).send(got.pdf);
      }
      if (action === "contract-summary") {
        const got = await contractSummaryFor(query.get("id") || "");
        if (!got) return res.status(404).end();
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `inline; filename="${fileName(got.number)}-particulars.pdf"`);
        return res.status(200).send(got.pdf);
      }
      if (action === "contract-file") {
        const f = await readPdf(query.get("id") || "");
        if (!f) return res.status(404).end();
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Content-Disposition", `attachment; filename="${query.get("id")}.pdf"`);
        return res.status(200).send(f.body);
      }
      if (action === "backup") {
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Content-Disposition", `attachment; filename="eyr-backup-${new Date().toISOString().slice(0, 10)}.json"`);
        return res.status(200).send(JSON.stringify(await backup(), null, 1));
      }
      const leads = await allLeads();
      if (action === "csv") {
        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.setHeader("Content-Disposition", 'attachment; filename="eyr-enquiries.csv"');
        return res.status(200).send(`\ufeff${csv(leads)}`);
      }
      const daily = (await readJson("auth/daily.json"))?.data;
      return res.status(200).json({
        report: buildReport(leads),
        leads,
        services: Object.fromEntries(Object.entries(SERVICES).map(([k, s]) => [k, s.label])),
        channels: CHANNELS,
        health: { store: true, email: mailReady(), dailyEmailAt: daily?.at || null, dailyEmailOn: Boolean(process.env.CRON_SECRET), reportKey: (await readJson(REPORT_KEY))?.data.createdAt || null },
        apiKeys: await listKeys(),
        apiLog: await recentApi(50),
        via: apiKey ? { apiKey: apiKey.label } : { signedIn: true },
        docs: await docsData(),
      });
    }

    if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
    // Browsers send Origin, and only this site's pages may post. A valid API
    // key isn't sent by browsers on their own, so it doesn't need the check.
    if (!apiKey && !sameOrigin(req)) return res.status(403).json({ error: "Request refused." });
    if ((req.headers["content-type"] || "").startsWith("application/pdf")) {
      if (!owner) return res.status(401).json({ error: "Please sign in." });
      if (apiKey) await logApi(req, apiKey, `upload ${req.headers["x-upload"] || ""}`, req.headers["x-contract"] || "");
      const buf = await readRaw(req, MAX_PDF);
      if (!buf) return res.status(413).json({ error: "PDFs must be under 4MB." });
      return res.status(200).json(await uploadPdf(buf, req.headers));
    }
    const body = await readBody(req);

    if (apiKey && ["link", "signin", "signout", "report-key", "admin-key", "admin-key-off"].includes(body.action)) {
      return res.status(403).json({ error: "Keys and sign-in can only be managed by signing in to the dashboard." });
    }
    if (body.action === "link") {
      if (tooMany(req, "link", 5)) return res.status(429).json({ error: "Too many requests. Try again in 10 minutes." });
      await requestLink();
      return res.status(200).json({ ok: true });
    }
    if (body.action === "signin") {
      if (tooMany(req, "signin", 10)) return res.status(429).json({ error: "Too many attempts. Try again in 10 minutes." });
      if (!(await signIn(line(body.token, 100)))) return res.status(401).json({ error: "That link has been used or has expired. Ask for a new one." });
      res.setHeader("Set-Cookie", sessionCookie(sign("session", { owner: true }, SESSION_SECONDS)));
      return res.status(200).json({ ok: true });
    }
    if (!owner) return res.status(401).json({ error: "Please sign in." });
    if (apiKey) await logApi(req, apiKey, body.action, body.id || body.leadId || body.quoteId || "");
    const by = apiKey ? `${apiKey.label} (API key)` : "David";

    switch (body.action) {
      case "signout":
        res.setHeader("Set-Cookie", sessionCookie("", 0));
        return res.status(200).json({ ok: true });
      case "edit": {
        const lead = await changeLead(line(body.id, 30), (l) => {
          const before = l.history.length;
          applyEdits(l, body.edits && typeof body.edits === "object" ? body.edits : {});
          if (apiKey) for (const h of l.history.slice(before)) h.by = by;
          return l;
        });
        return lead ? res.status(200).json({ lead }) : res.status(404).json({ error: "Enquiry not found." });
      }
      case "add": {
        const input = { form: "added by hand", name: line(body.name, 100), phone: line(body.phone, 30), email: line(body.email, 254), postcode: line(body.postcode, 12), area: line(body.area, 80), message: text(body.message), service: body.service, channel: CHANNELS.includes(body.channel) ? body.channel : "Direct or unknown" };
        if (!input.name) return res.status(400).json({ error: "Add a name." });
        const built = buildLead(input);
        if (apiKey) built.history.push({ at: built.createdAt, type: "note", text: `Added by ${by}`, by });
        const { lead, repeat } = await saveLead(built);
        return res.status(200).json({ lead, repeat });
      }
      case "delete":
        return res.status((await removeLead(line(body.id, 30))) ? 200 : 404).json({ ok: true });
      case "report-key": {
        if (body.off) { await deleteFiles([REPORT_KEY]); return res.status(200).json({ ok: true }); }
        const key = `eyr_${randomToken()}`;
        await writeJson(REPORT_KEY, { hash: sha(key), createdAt: new Date().toISOString() });
        return res.status(200).json({ key });
      }
      case "admin-key": {
        const { key, entry } = await makeKey(body.label);
        return res.status(200).json({ key, entry });
      }
      case "admin-key-off":
        return res.status((await removeKey(line(body.keyId, 20))) ? 200 : 404).json({ ok: true });
      case "seed-christina": {
        const r = await seedChristina(by);
        return res.status(200).json({ ...r, quote: quoteSummary(r.quote, londonDay()) });
      }
      default: {
        const out = await docAction(body, { by });
        return out ? res.status(200).json(out) : res.status(400).json({ error: "Unknown action." });
      }
    }
  } catch (e) {
    if (e instanceof InputError || e instanceof DocError || e instanceof SettingsError || e instanceof KeyError) return res.status(400).json({ error: e.message });
    console.error("admin failed", e.message);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
