import { parse as parseQS } from "querystring";

// Shared by the enquiry handlers (contact, damp-enquiry, water-assessment, estimate).
// Files starting with an underscore are not exposed as routes by Vercel.

const MAX_BODY = 100 * 1024;

// Vercel may hand over the body already read (as a Buffer, string or parsed
// object on req.body) or leave it on the stream, depending on its type.
export async function readRaw(req, max) {
  const given = req.body;
  if (Buffer.isBuffer(given) || typeof given === "string") {
    const buf = Buffer.from(given);
    return buf.length <= max ? buf : null;
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size <= max) chunks.push(chunk); // read on past the limit so a proper answer can be sent (Vercel stops at 4.5MB)
  }
  return size <= max ? Buffer.concat(chunks) : null;
}

export async function readBody(req) {
  const given = req.body;
  if (given && typeof given === "object" && !Buffer.isBuffer(given)) return given;
  const raw = (await readRaw(req, MAX_BODY))?.toString("utf8") || "";
  if (!(req.headers["content-type"] || "").includes("application/json")) return parseQS(raw);
  const body = JSON.parse(raw || "{}");
  return body && typeof body === "object" ? body : {};
}

// Single-line values: strings only, control characters and line breaks removed
// (so they can't be used to inject extra lines into the subject), length capped.
export function line(value, max = 200) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max);
}

// Free text: strings only, line breaks kept, length capped.
export function text(value, max = 3000) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max);
}

export function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

// The forms carry a hidden "website" field that people never see or fill in.
// Bots that auto-complete every field give themselves away.
export function isBot(body) {
  return typeof body.website === "string" && body.website.trim() !== "";
}

// Where the enquiry came from. Filled in by /assets/js/attribution.js from the
// visitor's own URL (utm_* parameters), landing page and referring site.
export function attributionLines(body) {
  return [
    `Source: ${line(body.utmSource, 100) || "Direct / organic (no campaign parameters)"}`,
    `Medium: ${line(body.utmMedium, 100) || "-"}`,
    `Campaign: ${line(body.utmCampaign, 150) || "-"}`,
    `Landing page: ${line(body.landingPage, 200) || "-"}`,
    `Referrer: ${line(body.referrer, 100) || "-"}`,
    `Page service: ${line(body.pageService, 80) || "-"}`,
    `Page area: ${line(body.pageArea, 80) || "-"}`,
  ];
}

export const sourceOf = (body) => ({
  utmSource: line(body.utmSource, 100),
  utmMedium: line(body.utmMedium, 100),
  utmCampaign: line(body.utmCampaign, 150),
  landingPage: line(body.landingPage, 200),
  referrer: line(body.referrer, 100),
  pageService: line(body.pageService, 80),
  pageArea: line(body.pageArea, 80),
});
