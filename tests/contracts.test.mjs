import test, { before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "fs";
import { tmpdir } from "os";
import path from "path";

const dir = mkdtempSync(path.join(tmpdir(), "eyr-con-"));
Object.assign(process.env, { EYR_STORE_DIR: dir, CRM_SECRET: "v".repeat(40), CRON_SECRET: "c", SENDGRID_API_KEY: "SG.x", TO_EMAIL: "owner@site.test", FROM_EMAIL: "david@site.test" });
delete process.env.BLOB_READ_WRITE_TOKEN;

const { startServer } = await import("./server.mjs");
const mail = await import("../api/_lib/mail.js");
const { PDFDocument } = await import("pdf-lib");

let url, server, sent = [], cookie;
before(async () => { ({ server, url } = await startServer()); });
after(() => { server.close(); rmSync(dir, { recursive: true, force: true }); });
beforeEach(() => { sent = []; mail.setSenderForTests(async (m) => { sent.push(m); }); });

const admin = (data, c = cookie) => fetch(url + "/api/admin", { method: "POST", headers: { "Content-Type": "application/json", origin: url, cookie: c || "" }, body: JSON.stringify(data) });
async function login() {
  if (cookie) return cookie;
  await admin({ action: "link" });
  const token = sent.at(-1).text.match(/signin=(\S+)/)[1];
  cookie = (await admin({ action: "signin", token })).headers.get("set-cookie").split(";")[0];
  return cookie;
}
const call = async (data) => { await login(); const r = await admin(data); return { status: r.status, ...(await r.json()) }; };
const upload = (buf, headers, c) => fetch(url + "/api/admin", { method: "POST", headers: { "Content-Type": "application/pdf", origin: url, cookie: c ?? cookie, ...headers }, body: buf });
const pdf = async (text) => { const d = await PDFDocument.create(); d.addPage().drawText(text); return Buffer.from(await d.save()); };
const get = (q) => fetch(`${url}/api/admin?${q}`, { headers: { cookie } });

async function acceptedQuote() {
  await call({ action: "settings", edits: { business: { legalName: "David Stark trading as East Yorkshire Renovation" } } });
  const { quote } = await call({ action: "quote-create", input: { title: "Loft conversion", customer: { name: "Chris Hall", email: "chris@customer.test", address: "1 Main Street\nWillerby", postcode: "HU10 6AA" }, items: [{ description: "Rear dormer loft conversion", qty: 1, unit: "job", unitPrice: 42000 }], vatRate: 0, stages: [{ label: "Deposit", percent: 10 }, { label: "Roof watertight", percent: 50 }, { label: "Completion", percent: 40 }] } });
  const sentQ = (await call({ action: "quote-send", id: quote.id })).quote;
  const t = sentQ.linkUrl.match(/#t=([\w-]+)/)[1];
  await fetch(url + "/api/doc", { method: "POST", headers: { "Content-Type": "application/json", origin: url }, body: JSON.stringify({ action: "accept", token: t, name: "Chris Hall", agree: true }) });
  return quote;
}

test("library: owner-only PDF uploads, checks, download", async () => {
  await login();
  assert.equal((await upload(await pdf("x"), { "x-upload": "library", "x-title": "JCT" }, "")).status, 401);
  assert.equal((await upload(Buffer.from("not a pdf at all"), { "x-upload": "library", "x-title": "JCT" })).status, 400);
  assert.equal((await upload(await pdf("x"), { "x-upload": "library", "x-title": "" })).status, 400);
  assert.equal((await upload(Buffer.concat([Buffer.from("%PDF-"), Buffer.alloc(4.2 * 1024 * 1024)]), { "x-upload": "library", "x-title": "Big" })).status, 413);
  const r = await upload(await pdf("Owner's licensed copy"), { "x-upload": "library", "x-title": encodeURIComponent("JCT Minor Works 2024"), "x-form": "minor-works" });
  const { item } = await r.json();
  assert.equal(r.status, 200);
  assert.equal(item.title, "JCT Minor Works 2024");
  const file = await get(`action=contract-file&id=${item.fileId}`);
  assert.equal(file.headers.get("content-type"), "application/pdf");
  assert.equal((await fetch(`${url}/api/admin?action=contract-file&id=${item.fileId}`)).status, 401);
});

test("contract record from an accepted quote: details, status rules, signed copy, summary", async () => {
  const quote = await acceptedQuote();
  const lib = (await (await get("")).json()).docs.library[0];
  let { contract: c } = await call({ action: "contract-create", quoteId: quote.id });
  assert.match(c.number, /^C-\d{4}$/);
  assert.equal(c.employer.name, "Chris Hall");
  assert.match(c.employer.address, /Willerby\nHU10 6AA/);
  assert.equal(c.contractor.name, "David Stark trading as East Yorkshire Renovation");
  assert.equal(c.contractSum, 42000);
  assert.match(c.works, /Rear dormer/);
  assert.equal((await call({ action: "contract-edit", id: c.id, edits: { status: "signed" } })).status, 400);
  assert.equal((await call({ action: "contract-edit", id: c.id, edits: { startDate: "2027-03-01", completionDate: "2027-02-01" } })).status, 400);
  c = (await call({ action: "contract-edit", id: c.id, edits: { libraryId: lib.id, startDate: "2027-03-01", completionDate: "2027-04-30", signedDate: "2027-02-10", status: "signed" } })).contract;
  assert.equal(c.status, "signed");
  // The library form in use can't be removed.
  assert.equal((await call({ action: "library-remove", libraryId: lib.id })).status, 400);
  const up = await upload(await pdf("signed"), { "x-upload": "signed", "x-contract": c.id });
  c = (await up.json()).contract;
  assert.match(c.signedFileId, /^f_/);
  assert.equal((await call({ action: "contract-delete", id: c.id })).status, 400);
  // Particulars summary: a PDF made from our data, naming the form.
  const s = await get(`action=contract-summary&id=${c.id}`);
  assert.equal(s.headers.get("content-type"), "application/pdf");
  const buf = Buffer.from(await s.arrayBuffer());
  assert.equal(buf.subarray(0, 5).toString(), "%PDF-");
  const doc = await PDFDocument.load(buf);
  assert.equal(doc.getTitle(), "Contract particulars " + c.number);
});

test("blank record can be deleted while being prepared; backup includes contracts", async () => {
  const { contract } = await call({ action: "contract-create", input: { employerName: "Someone" } });
  assert.equal((await call({ action: "contract-delete", id: contract.id })).status, 200);
  const b = await (await get("action=backup")).json();
  assert.ok(Object.keys(b.files).some((k) => k.startsWith("contracts/")));
  assert.ok(Object.keys(b.files).some((k) => k.startsWith("contract-library/")));
});
