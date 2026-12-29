// One-off: Christina Beech's loft conversion enquiry and draft quote.
// Safe to run more than once: it finds her existing enquiry (the website one
// from 16 Dec 2026) by phone or email and updates it, and only makes the quote
// if there isn't already one with this title. Nothing is emailed.
import { allLeads, changeLead, applyEdits, buildLead, saveLead, cleanPhone } from "./leads.js";
import { allDocs, createQuote } from "./docs.js";
import { getSettings } from "./settings.js";

export const CHRISTINA = {
  name: "Christina Beech",
  phone: "07469 978464",
  email: "crusmussen@gmail.com",
  postcode: "HU17 8SP",
  area: "Walkington",
  address: "Chestnut Lodge\nLittle Weighton Road\nWalkington",
  service: "loft-conversion",
  value: 98000,
};
export const CHRISTINA_QUOTE = {
  title: "Loft conversion — Chestnut Lodge",
  items: [
    { description: "First fix (QTE-PRIV-CHESTNUTLODGE-1)", qty: 1, unit: "lot", unitPrice: 68750 },
    { description: "Second fix (QTE-PRIV-CHESTNUTLODGE-2)", qty: 1, unit: "lot", unitPrice: 12916.67 },
  ],
  vatRate: 20,
  validityDays: 30,
  notes: "Programme: 14 to 16 weeks.\nWindows: 2no 1.6x0.9, 1no 1.4x0.9, 1no 1.2x0.9 and 1no 0.9x0.9, side openers with MOE (means of escape) hinges.",
  exclusions: "Decorating.\nFloor finishes.\nBoiler move (allowance £1,000).\nBuilding regulations drawings.\nStructural calculations.\nBuilding control and planning fees.",
  stages: [
    { label: "Deposit", percent: 10 },
    { label: "Strip-out, scaffold and materials", percent: 15 },
    { label: "Watertight", percent: 20 },
    { label: "First fix", percent: 20 },
    { label: "Plastered and bathrooms", percent: 20 },
    { label: "Second-fix joinery", percent: 10 },
    { label: "Completion and snagging", percent: 5 },
  ],
};

export async function seedChristina(by = "dashboard") {
  const c = CHRISTINA;
  const phone = cleanPhone(c.phone);
  const matches = (await allLeads())
    .filter((l) => !l.anonymised && (cleanPhone(l.phone) === phone || (l.email || "").toLowerCase() === c.email))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  let lead = matches[0];
  let createdLead = false;
  if (!lead) {
    ({ lead } = await saveLead(buildLead({ form: "added by hand", name: c.name, phone: c.phone, email: c.email, postcode: c.postcode, area: c.area, service: c.service, message: `Loft conversion at ${c.address.replace(/\n/g, ", ")}, ${c.postcode}`, channel: "Direct or unknown" })));
    createdLead = true;
  }
  lead = await changeLead(lead.id, (l) => {
    const edits = { name: c.name, phone: c.phone, email: c.email, area: l.area || c.area };
    if (l.service !== c.service) edits.service = c.service;
    if (l.value.amount !== c.value) edits.value = c.value;
    if (l.qualification !== "qualified") edits.qualification = "qualified";
    if (!l.history.some((h) => h.text?.startsWith("Address: Chestnut Lodge"))) { edits.note = `Address: ${c.address.replace(/\n/g, ", ")}, ${c.postcode}`; }
    applyEdits(l, edits);
    if (!l.postcode) l.postcode = c.postcode;
    if (createdLead) l.history.push({ at: new Date().toISOString(), type: "note", text: `Added by ${by}` });
    return l;
  });
  const existing = (await allDocs("quote")).find((q) => q.leadId === lead.id && q.title === CHRISTINA_QUOTE.title);
  const quote = existing || (await createQuote({ ...CHRISTINA_QUOTE, customer: { name: c.name, email: c.email, phone: c.phone, address: c.address, postcode: c.postcode } }, await getSettings(), lead));
  return { lead, quote, createdLead, createdQuote: !existing, otherMatches: matches.slice(1).map((l) => l.id) };
}
