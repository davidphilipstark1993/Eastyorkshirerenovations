// Emails: one to the owner for every enquiry, and an acknowledgement to the
// customer. Plain text, no tracking.
import sgMail from "@sendgrid/mail";
import { SERVICES, CONTACT_METHODS } from "./services.js";
import { londonDay } from "./leads.js";

export const SITE = "https://www.eastyorkshirerenovation.com";
const REPLY_TO = "info@eastyorkshirerenovation.com";
const PHONE = "07498 951487";

export const mailReady = () => Boolean(process.env.SENDGRID_API_KEY && process.env.TO_EMAIL && process.env.FROM_EMAIL);

let send = (msg) => { sgMail.setApiKey(process.env.SENDGRID_API_KEY); return sgMail.send(msg); };
export const setSenderForTests = (fn) => { send = fn; };

const base = () => ({
  from: { email: process.env.FROM_EMAIL, name: "East Yorkshire Renovation" },
  trackingSettings: { clickTracking: { enable: false, enableText: false }, openTracking: { enable: false } },
});

// The logo at the top of every email to customers. It's loaded from the
// website, so email apps that block images just show the business name.
export const LOGO_URL = `${SITE}/assets/img/logo-eyr-296.jpg`;
export const brandHtml = (inner) =>
  `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#1f2328;max-width:620px"><img src="${LOGO_URL}" width="148" height="102" alt="East Yorkshire Renovation" style="display:block;border:0;margin:0 0 18px"><div>${inner}</div></div>`;
const escHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const textToHtml = (t) => escHtml(t).split("\n").map((l) => (l ? l : "&nbsp;")).join("<br>");

// Quotes, invoices and their reminders. SendGrid's own tracking stays off;
// the quote email carries our own image link instead (see quotes.js).
export async function sendEmail({ to, replyTo, subject, text, html, attachments, headers }) {
  if (!mailReady()) throw new Error("email not configured");
  await send({ ...base(), to, subject, text, ...(html ? { html } : {}), ...(replyTo ? { replyTo } : {}), ...(attachments ? { attachments } : {}), ...(headers ? { headers } : {}) });
}

export async function mailOwner({ subject, text, replyTo }) {
  if (!mailReady()) throw new Error("email not configured");
  await send({ ...base(), to: process.env.TO_EMAIL, subject, text, ...(replyTo ? { replyTo } : {}) });
}

export function ownerEnquiryText(lead, { repeat, saved, original, photosExpected }, extraLines = []) {
  const v = original.value;
  return [
    repeat ? `REPEAT ENQUIRY: this customer already has an open enquiry (${lead.id}).` : "NEW ENQUIRY",
    "",
    `Service: ${SERVICES[original.service].label}`,
    `Name: ${original.name}`,
    `Phone: ${original.phone || "Not given"}`,
    `Email: ${original.email || "Not given"}`,
    `Prefers: ${CONTACT_METHODS[original.contactMethod] || original.details["Preferred contact"] || "Not given"}`,
    `Postcode: ${original.postcode}${original.area ? ` (${original.area})` : ""}`,
    ...Object.entries(original.details).filter(([, x]) => x).map(([k, x]) => `${k}: ${x}`),
    "",
    "Message:",
    original.message || "(none)",
    "",
    ...(photosExpected ? [`Photos: the customer chose ${photosExpected}. They will be in the dashboard.`, ""] : []),
    `Starting value: ${v.amount ? `£${v.amount.toLocaleString("en-GB")} (${v.source}, ${v.confidence} confidence)` : "none yet, please add one"}`,
    `Came from: ${original.source.channel}`,
    ...extraLines,
    "",
    `Reference: ${lead.id}`,
    saved ? `Open the dashboard to qualify it: ${SITE}/admin/` : "NOT SAVED: the enquiry store was unavailable. Please add this one to the dashboard by hand.",
  ].join("\n");
}

const NEXT = {
  damp: "We'll be in touch to agree a time to visit. You don't pay anything until the visit is agreed.",
  water: "We'll be in touch to arrange your free home water assessment.",
  estimate: "A person will look at what you've sent and reply with an initial view. Any price we give at this stage is an estimate. It isn't a quotation or structural advice, and we confirm the price in writing after a site visit.",
  quote: "We'll read it and get back to you to arrange a visit or ask anything we need to know.",
};

// Only the first name is repeated back, letters only, so the form can't be
// used to send someone else's words to a stranger.
export async function mailCustomer(lead, form) {
  let body;
  if (!mailReady() || !lead.email || lead.suspect || /@example\.(com|org|net)$/i.test(lead.email)) return "skipped";
  const first = (lead.name.split(/\s+/)[0] || "").replace(/[^\p{L}'-]/gu, "").slice(0, 30);
  await send({
    ...base(),
    to: lead.email,
    replyTo: REPLY_TO,
    subject: `We've got your enquiry (${lead.id})`,
    text: (body = [
      `Hello${first ? ` ${first}` : ""},`, "",
      `Thank you for contacting East Yorkshire Renovation about: ${SERVICES[lead.service].label}.`, "",
      NEXT[form] || NEXT.quote, "",
      "We reply within 3 hours during opening hours (Monday to Friday, 8am to 4:30pm).", "",
      `If it's urgent, or you want to add something, reply to this email or call or WhatsApp ${PHONE}. Your reference is ${lead.id}.`, "",
      "David", "East Yorkshire Renovation", "Station Road, Hessle, HU13 0BG", "",
      `You're getting this because this address was entered on our website. If that wasn't you, ignore it or tell us and we'll delete the details. ${SITE}/privacy.html`,
    ].join("\n")),
    html: brandHtml(textToHtml(body)),
  });
  return "sent";
}

export function digestText(report, leads) {
  const by = new Map(leads.map((l) => [l.id, l]));
  const row = (id) => { const l = by.get(id); return `- ${l.id} ${l.name}, ${SERVICES[l.service].label}${l.area || l.postcode ? `, ${l.area || l.postcode}` : ""}`; };
  const a = report.attention;
  const p = report.periods.last7;
  const gbp = (n) => `£${n.toLocaleString("en-GB")}`;
  const block = (title, ids) => (ids.length ? [title, ...ids.slice(0, 15).map(row), ids.length > 15 ? `...and ${ids.length - 15} more` : "", ""] : []);
  const today = a.upcomingAppointments.filter((id) => by.get(id).appointment.at.startsWith(report.today));
  const monday = new Date(`${report.today}T12:00:00Z`).getUTCDay() === 1;
  const body = [
    ...block("Appointments today", today),
    ...block("Follow-ups due", a.overdueFollowUps),
    ...block("Waiting for you to qualify", a.awaitingQualification),
    ...block("Surveys requested, not booked yet", a.surveysRequested),
  ];
  if (!body.length && !monday) return null;
  return [
    ...body,
    `Last 7 days: ${gbp(p.qualifiedValue)} of qualified enquiries against a target of ${gbp(report.target.amount)}, from ${p.qualified} qualified out of ${p.enquiries} received.`,
    `Quotes sent: ${p.quotes} (${gbp(p.quotedValue)}). Jobs won: ${p.won} (${gbp(p.contracted)}). Money received: ${gbp(p.received)}.`,
    "", `${SITE}/admin/`,
  ].filter((x, i, l) => x !== "" || l[i - 1] !== "").join("\n");
}
export const digestSubject = () => `EYR enquiries: what needs doing, ${londonDay()}`;
