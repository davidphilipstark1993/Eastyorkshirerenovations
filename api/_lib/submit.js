// What happens to every enquiry, whichever form it came from: check it, save
// it, tell the owner, acknowledge it. Saving and emailing are independent, so
// one failing never loses an enquiry; the visitor only sees an error if both do.
import { readBody, isBot, attributionLines, sourceOf, validEmail } from "./form.js";
import { buildLead, saveLead, changeLead, validPhone } from "./leads.js";
import { mailOwner, mailCustomer, ownerEnquiryText } from "./mail.js";
import { tooMany, sign, secretReady } from "./auth.js";
import { storeReady } from "./store.js";

export const MAX_PHOTOS = 5;

export async function handleForm(req, res, { form, page, hash = "", read }) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const wantsJson = (req.headers.accept || "").includes("application/json");
  const ok = (extra = {}) => {
    if (wantsJson) return res.status(200).json({ ok: true, next: `${page}?submitted=1${hash}`, ...extra });
    res.setHeader("Location", `${page}?submitted=1${hash}`);
    return res.status(303).end();
  };
  const fail = (status, error) => {
    if (wantsJson) return res.status(status).json({ ok: false, error });
    res.setHeader("Location", `${page}?problem=1${hash}`);
    return res.status(303).end();
  };

  try {
    const body = await readBody(req);
    if (isBot(body)) return ok(); // let the bot think it worked
    if (tooMany(req, "form", 8)) return fail(429, "You've sent several enquiries in a short time. Please call or WhatsApp us on 07498 951487.");

    const input = read(body);
    if (input.error) return fail(400, input.error);
    if (input.email && !validEmail(input.email)) return fail(400, "Please check your email address.");
    if (input.phone && !validPhone(input.phone)) return fail(400, "Please check your phone number.");

    const original = buildLead({ ...input, form, source: sourceOf(body) });
    let result = { saved: false };
    try {
      result = await saveLead(original);
    } catch (e) {
      console.error("enquiry not saved", e.message);
    }
    const lead = result.lead || original;
    const photosExpected = Math.min(MAX_PHOTOS, Math.max(0, parseInt(body.photoCount, 10) || 0));

    const tag = original.test ? "[TEST] " : original.suspect ? "[Possible spam] " : "";
    const [owner, ack] = await Promise.allSettled([
      mailOwner({
        subject: `${tag}${result.repeat ? "Repeat enquiry" : "New enquiry"}: ${input.subject} from ${input.name}`,
        text: ownerEnquiryText(lead, { ...result, original, photosExpected }, attributionLines(body)),
        replyTo: input.email || undefined,
      }),
      result.repeat ? "skipped" : mailCustomer({ ...original, id: lead.id }, form),
    ]);
    if (owner.status === "rejected") console.error("owner email failed", owner.reason?.code || owner.reason?.message);
    if (ack.status === "rejected") console.error("acknowledgement failed", ack.reason?.code || ack.reason?.message);
    if (!result.saved && owner.status === "rejected") return fail(503, "Sorry, we couldn't send that. Please call or WhatsApp us on 07498 951487.");

    if (result.saved) {
      await changeLead(lead.id, (l) => {
        l.notify = { owner: owner.status === "fulfilled" ? "sent" : "failed", ack: ack.status === "fulfilled" ? ack.value : "failed" };
        return l;
      }).catch((e) => console.error("notify status not saved", e.message));
    }
    const canUpload = result.saved && photosExpected && secretReady() && storeReady();
    return ok({ reference: lead.id, ...(canUpload ? { upload: sign("photo", { id: lead.id, b: original.id.slice(-6) }, 3600) } : {}) });
  } catch (e) {
    console.error("enquiry failed", e.message);
    return fail(500, "Sorry, something went wrong. Please call or WhatsApp us on 07498 951487.");
  }
}
