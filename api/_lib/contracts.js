// Contracts: a private library of David's own JCT contract PDFs, a record
// for each job's contract (parties, sum, dates, status, signed copy), and a
// "contract particulars" summary made from the quote, for David to copy into
// the JCT form. JCT wording is copyright: nothing here reproduces it. Only
// David's own uploaded copies are stored, and signing is recorded, not done
// here (e-signing services such as DocuSign are paid and not connected).
import { randomBytes } from "crypto";
import { readJson, writeJson, listFiles, putFile, getFile, deleteFiles } from "./store.js";
import { totals, gbp, changeDoc, note, DocError, getDoc, nextNumber, pathOf, allDocs } from "./docs.js";
import { renderPdf } from "./pdf.js";
import { line, text } from "./form.js";
import { londonDay } from "./leads.js";

export const MAX_PDF = 4 * 1024 * 1024; // Vercel accepts request bodies up to 4.5MB
const rid = (p) => `${p}_${randomBytes(12).toString("base64url").replace(/[-_]/g, "").padEnd(16, "0").slice(0, 16)}`;
export const FILE_ID = /^f_[A-Za-z0-9]{16}$/;
export const FORMS = {
  "minor-works": "JCT Minor Works Building Contract",
  intermediate: "JCT Intermediate Building Contract",
  "home-owner": "JCT Building Contract for a Home Owner/Occupier",
  "repair-maintenance": "JCT Repair and Maintenance Contract",
  other: "Other",
};
export const STATUSES = { draft: "Being prepared", issued: "Sent for signing", signed: "Signed", "in-progress": "Work in progress", complete: "Complete", cancelled: "Cancelled" };

// --- Files ---------------------------------------------------------------------
export async function savePdf(buf) {
  if (!buf || buf.length < 8 || buf.subarray(0, 5).toString("latin1") !== "%PDF-") throw new DocError("That isn't a PDF file.");
  if (buf.length > MAX_PDF) throw new DocError("PDFs must be under 4MB.");
  const id = rid("f");
  await putFile(`contract-files/${id}.pdf`, buf, { create: true, contentType: "application/pdf" });
  return { id, bytes: buf.length };
}
export const readPdf = async (id) => (FILE_ID.test(id || "") ? getFile(`contract-files/${id}.pdf`) : null);

// --- Library ---------------------------------------------------------------------
export async function addToLibrary(buf, { title, form }) {
  const t = line(title, 160);
  if (!t) throw new DocError("Give the contract form a name, e.g. “JCT Minor Works 2024”.");
  const file = await savePdf(buf);
  const item = { id: rid("l"), title: t, form: FORMS[form] ? form : "other", fileId: file.id, bytes: file.bytes, uploadedAt: new Date().toISOString() };
  await writeJson(`contract-library/${item.id}.json`, item, { create: true });
  return item;
}
export async function library() {
  const out = [];
  for (const f of (await listFiles("contract-library/")).filter((x) => x.pathname.endsWith(".json"))) { const d = (await readJson(f.pathname))?.data; if (d) out.push(d); }
  return out.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
}
export async function removeFromLibrary(id) {
  if (!/^l_[A-Za-z0-9]{16}$/.test(id || "")) throw new DocError("Not found.");
  const item = (await readJson(`contract-library/${id}.json`))?.data;
  if (!item) throw new DocError("Not found.");
  const used = (await allDocs("contract")).some((c) => c.libraryId === id);
  if (used) throw new DocError("A contract record uses this form, so it stays in the library.");
  await deleteFiles([`contract-library/${id}.json`, `contract-files/${item.fileId}.pdf`]);
}

// --- Contract records ------------------------------------------------------------
const day = (v, what) => {
  if (!v) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) throw new DocError(`${what} must be a date.`);
  return v;
};
const money = (v) => {
  if (v === "" || v === null || v === undefined) return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0 || n > 1e7) throw new DocError("The contract sum must be a number of pounds.");
  return Math.round(n * 100) / 100;
};

export async function createContract({ quote = null, input = {} }, s, now = new Date()) {
  const c = {
    id: rid("c"),
    kind: "contract",
    number: await nextNumber("contract"),
    quoteId: quote ? quote.id : null,
    leadId: quote ? quote.leadId : null,
    test: Boolean(quote?.test),
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    form: "minor-works",
    libraryId: null,
    employer: quote ? { name: quote.customer.name, address: [quote.customer.address, quote.customer.postcode].filter(Boolean).join("\n") } : { name: line(input.employerName, 120), address: "" },
    contractor: { name: s.business.legalName || s.business.name, address: s.business.address },
    worksSite: quote ? [quote.customer.address, quote.customer.postcode].filter(Boolean).join("\n") : "",
    works: quote ? [quote.title, ...quote.items.map((i) => `- ${i.description}`)].filter(Boolean).join("\n") : "",
    contractSum: quote ? totals(quote).total / 100 : null,
    vatIncluded: quote ? quote.vatRate > 0 : false,
    startDate: null,
    completionDate: null,
    signedDate: null,
    status: "draft",
    signedFileId: null,
    notes: "",
    history: [{ at: now.toISOString(), text: quote ? `Contract record created from quote ${quote.number}` : "Contract record created" }],
  };
  if (!c.employer.name) throw new DocError("Add the customer (employer) name.");
  await writeJson(pathOf("contract", c.id), c, { create: true });
  if (quote) await changeDoc("quote", quote.id, (q) => { note(q, `Contract record ${c.number} created`); return q; });
  return c;
}

export function editContract(c, e) {
  if (e.form !== undefined) c.form = FORMS[e.form] ? e.form : "other";
  if (e.libraryId !== undefined) c.libraryId = e.libraryId && /^l_[A-Za-z0-9]{16}$/.test(e.libraryId) ? e.libraryId : null;
  if (e.employerName !== undefined) c.employer.name = line(e.employerName, 120);
  if (e.employerAddress !== undefined) c.employer.address = text(e.employerAddress, 300);
  if (e.contractorName !== undefined) c.contractor.name = line(e.contractorName, 120);
  if (e.contractorAddress !== undefined) c.contractor.address = text(e.contractorAddress, 300);
  if (e.worksSite !== undefined) c.worksSite = text(e.worksSite, 300);
  if (e.works !== undefined) c.works = text(e.works, 4000);
  if (e.contractSum !== undefined) c.contractSum = money(e.contractSum);
  if (e.vatIncluded !== undefined) c.vatIncluded = Boolean(e.vatIncluded);
  if (e.startDate !== undefined) c.startDate = day(e.startDate, "Start date");
  if (e.completionDate !== undefined) c.completionDate = day(e.completionDate, "Completion date");
  if (e.signedDate !== undefined) c.signedDate = day(e.signedDate, "Signed date");
  if (c.startDate && c.completionDate && c.completionDate < c.startDate) throw new DocError("Completion can't be before the start.");
  if (e.notes !== undefined) c.notes = text(e.notes, 3000);
  if (e.status !== undefined) {
    if (!STATUSES[e.status]) throw new DocError("Unknown status.");
    if (e.status === "signed" && !c.signedDate) throw new DocError("Add the date it was signed first.");
    if (e.status !== c.status) note(c, `Status: ${STATUSES[e.status]}`);
    c.status = e.status;
  }
  if (!c.employer.name) throw new DocError("The customer (employer) name can't be empty.");
  return c;
}

export async function attachSigned(id, buf) {
  const file = await savePdf(buf);
  return changeDoc("contract", id, (c) => {
    c.signedFileId = file.id;
    note(c, "Signed copy uploaded");
    return c;
  });
}

const longDate = (d) => (d ? new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "");

// The particulars summary: facts from EYR's own records, laid out for
// transcribing into the JCT form. No JCT wording.
export async function particularsPdf(c, s) {
  const lib = c.libraryId ? (await readJson(`contract-library/${c.libraryId}.json`))?.data : null;
  const quote = c.quoteId ? await getDoc("quote", c.quoteId) : null;
  const stages = quote?.stages?.length ? quote.stages.map((st) => `${st.label}: ${st.percent}%${c.contractSum ? ` (${gbp(Math.round(c.contractSum * st.percent))})` : ""}`).join("\n") : "";
  return renderPdf({
    heading: "Contract particulars",
    number: c.number,
    meta: [["Record", c.number], ["Prepared", new Date(`${londonDay()}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })], ["From quote", quote?.number || "–"]],
    business: { ...s.business, website: "www.eastyorkshirerenovation.com" },
    customerLabel: "Employer (customer)",
    customer: { name: c.employer.name, address: c.employer.address, postcode: "" },
    title: `Form of contract: ${lib ? lib.title : FORMS[c.form]}`,
    sections: [
      { heading: "Contractor", text: `${c.contractor.name}\n${c.contractor.address}` },
      { heading: "Site of the works", text: c.worksSite || "(add)" },
      { heading: "The works", text: c.works || "(add)" },
      { heading: "Contract sum", text: c.contractSum !== null ? `${gbp(Math.round(c.contractSum * 100))}${c.vatIncluded ? " including VAT" : " (VAT not charged)"}` : "(add)" },
      { heading: "Dates", text: `Start: ${longDate(c.startDate) || "(add)"}\nCompletion: ${longDate(c.completionDate) || "(add)"}${c.signedDate ? `\nSigned: ${longDate(c.signedDate)}` : ""}` },
      { heading: "Payment stages agreed in the quote", text: stages },
      { heading: "Notes", text: c.notes },
      { heading: "About this summary", text: "This is a summary of the agreed details from East Yorkshire Renovation's records, prepared to help fill in the contract particulars of the JCT form named above. It is not a contract and does not contain or replace any JCT terms. The signed JCT contract is the agreement." },
    ],
    footerNote: `Contract particulars ${c.number}`,
  });
}
