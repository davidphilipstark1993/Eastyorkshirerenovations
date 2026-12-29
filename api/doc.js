// The customer's side of a quote: the page at /doc/#t=<token> calls this.
// The token arrives in the request body (never in a URL the server logs),
// except for the email image, which carries a separate token that can only
// record a view. Views by the signed-in owner aren't counted.
import { readBody, line, text } from "./_lib/form.js";
import { isOwner, sameOrigin, tooMany, secretReady } from "./_lib/auth.js";
import { storeReady } from "./_lib/store.js";
import { resolveLink, logView, changeDoc, note, quoteStatus, fileName } from "./_lib/docs.js";
import { getSettings } from "./_lib/settings.js";
import { quoteView, quotePdf } from "./_lib/quotes.js";
import { invoiceView, invoicePdf } from "./_lib/invoices.js";
import { mailOwner, SITE } from "./_lib/mail.js";

const GIF = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");
const VIEW = { quote: quoteView, invoice: invoiceView };
const PDF = { quote: quotePdf, invoice: invoicePdf };
const ipOf = (req) => req.headers["x-real-ip"] || (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  res.setHeader("Referrer-Policy", "no-referrer");
  if (!secretReady() || !storeReady()) return res.status(503).json({ error: "This page isn't available right now." });

  if (req.method === "GET") {
    const pixel = new URL(req.url, "http://x").searchParams.get("o");
    try {
      const found = pixel && !isOwner(req) && !tooMany(req, "pixel", 60) ? await resolveLink(pixel, { pixel: true }) : null;
      if (found?.doc) await logView(found.doc.kind, found.doc.id, "email", req.headers["user-agent"]);
    } catch (e) { console.error("pixel", e.message); }
    res.setHeader("Content-Type", "image/gif");
    return res.status(200).send(GIF);
  }
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!sameOrigin(req)) return res.status(403).json({ error: "Request refused." });
  if (tooMany(req, "doc", 60)) return res.status(429).json({ error: "Too many requests. Please try again in a few minutes." });

  try {
    const body = await readBody(req);
    const found = await resolveLink(line(body.token, 60));
    if (!found) return res.status(404).json({ error: "This link isn't valid. Please check you copied all of it, or ask us for a new one." });
    if (found.expired) return res.status(410).json({ error: "This link has expired. Please contact us and we'll send you an up-to-date copy." });
    const d = found.doc;
    const s = await getSettings();
    const owner = isOwner(req);

    switch (body.action) {
      case "get": {
        const seen = owner ? d : (await logView(d.kind, d.id, "page", req.headers["user-agent"])) || d;
        return res.status(200).json({ doc: VIEW[d.kind](seen, s), owner });
      }
      case "pdf": {
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename="${fileName(d.number)}.pdf"`);
        return res.status(200).send(await PDF[d.kind](d, s));
      }
      case "accept": {
        if (d.kind !== "quote") break;
        const name = line(body.name, 100);
        if (!name || body.agree !== true) return res.status(400).json({ error: "Please type your name and tick the box to accept." });
        if (!["sent", "opened"].includes(quoteStatus(d))) return res.status(409).json({ error: quoteStatus(d) === "expired" ? "This quotation has expired. Please contact us for an up-to-date one." : "This quotation has already been answered." });
        const at = new Date();
        const q = await changeDoc("quote", d.id, (x) => {
          x.status = "accepted";
          x.acceptance = { name, at: at.toISOString(), ip: ipOf(req), userAgent: line(req.headers["user-agent"], 300) };
          note(x, `Accepted on the quote page by "${name}"`, at);
          return x;
        });
        await mailOwner({ subject: `Quote ${q.number} accepted by ${q.customer.name}`, text: `${q.customer.name} accepted quote ${q.number} online, typing the name "${name}", at ${at.toISOString()}.\n\nIt isn't a confirmed job until you confirm it in the dashboard: ${SITE}/admin/` }).catch((e) => console.error("owner not told", e.message));
        return res.status(200).json({ doc: VIEW[q.kind](q, s) });
      }
      case "decline": {
        if (d.kind !== "quote") break;
        if (!["sent", "opened", "expired"].includes(quoteStatus(d))) return res.status(409).json({ error: "This quotation has already been answered." });
        const reason = text(body.reason, 1000);
        const q = await changeDoc("quote", d.id, (x) => {
          x.status = "declined";
          x.declined = { at: new Date().toISOString(), reason };
          note(x, `Declined on the quote page${reason ? `: ${reason}` : ""}`);
          return x;
        });
        await mailOwner({ subject: `Quote ${q.number} declined by ${q.customer.name}`, text: `${q.customer.name} declined quote ${q.number} online.${reason ? `\n\nTheir reason: ${reason}` : ""}\n\n${SITE}/admin/` }).catch((e) => console.error("owner not told", e.message));
        return res.status(200).json({ doc: VIEW[q.kind](q, s) });
      }
      case "stop": {
        const q = await changeDoc(d.kind, d.id, (x) => {
          const f = x.followUps || x.reminders;
          if (f.paused) return undefined;
          f.paused = true;
          note(x, "Customer asked for no more reminder emails");
          return x;
        });
        return res.status(200).json({ doc: VIEW[q.kind](q, s), stopped: true });
      }
    }
    return res.status(400).json({ error: "Unknown action." });
  } catch (e) {
    console.error("doc failed", e.message);
    return res.status(500).json({ error: "Something went wrong. Please try again, or call us on 07498 951487." });
  }
}
