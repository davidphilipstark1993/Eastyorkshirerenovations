import test, { before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "fs";
import { tmpdir } from "os";
import path from "path";

const dir = mkdtempSync(path.join(tmpdir(), "eyr-key-"));
Object.assign(process.env, { EYR_STORE_DIR: dir, CRM_SECRET: "k".repeat(40), CRON_SECRET: "c", SENDGRID_API_KEY: "SG.x", TO_EMAIL: "owner@site.test", FROM_EMAIL: "david@site.test" });
delete process.env.BLOB_READ_WRITE_TOKEN;

const { startServer } = await import("./server.mjs");
const mail = await import("../api/_lib/mail.js");
const { buildLead, saveLead, getLead } = await import("../api/_lib/leads.js");
const { totals } = await import("../api/_lib/docs.js");

let url, server, sent = [], cookie, ip = 1;
before(async () => { ({ server, url } = await startServer()); });
after(() => { server.close(); rmSync(dir, { recursive: true, force: true }); });
beforeEach(() => { sent = []; ip++; mail.setSenderForTests(async (m) => { sent.push(m); }); });

const post = (data, headers = {}) => fetch(url + "/api/admin", { method: "POST", headers: { "Content-Type": "application/json", "x-real-ip": `10.9.0.${ip}`, ...headers }, body: JSON.stringify(data) });
async function login() {
  if (cookie) return cookie;
  await post({ action: "link" }, { origin: url });
  const token = sent.at(-1).text.match(/signin=(\S+)/)[1];
  cookie = (await post({ action: "signin", token }, { origin: url })).headers.get("set-cookie").split(";")[0];
  return cookie;
}
const asOwner = async (data) => { const r = await post(data, { origin: url, cookie: await login() }); return { status: r.status, ...(await r.json()) }; };
const bearer = (k) => ({ Authorization: `Bearer ${k}` });

let key;
test("keys are made only when signed in, shown once, stored hashed", async () => {
  assert.equal((await post({ action: "admin-key", label: "Cocka" })).status, 403); // no origin, no key
  assert.equal((await post({ action: "admin-key", label: "Cocka" }, { origin: url })).status, 401);
  const r = await asOwner({ action: "admin-key", label: "Cocka" });
  assert.equal(r.status, 200);
  key = r.key;
  assert.match(key, /^eyr_admin_[\w-]{32}$/);
  const { readFileSync } = await import("fs");
  const stored = readFileSync(path.join(dir, "auth/admin-keys.json"), "utf8");
  assert.ok(!stored.includes(key));
  const data = await (await fetch(url + "/api/admin", { headers: { cookie } })).json();
  assert.equal(data.apiKeys[0].label, "Cocka");
  assert.equal(data.apiKeys[0].hash, undefined);
});

test("a valid key works for GET and POST without Origin; bad or missing keys fail", async () => {
  const lead = (await saveLead(buildLead({ form: "x", name: "Sam Key", phone: "07700 900123", email: "sam@customer.test", postcode: "HU10 6AA", service: "kitchen", message: "Kitchen" }))).lead;
  // No key, no cookie.
  assert.equal((await fetch(url + "/api/admin")).status, 401);
  assert.equal((await post({ action: "edit", id: lead.id, edits: { value: 1 } })).status, 403);
  // Wrong keys: never fall back to anything else.
  assert.equal((await fetch(url + "/api/admin", { headers: bearer("eyr_admin_wrong") })).status, 401);
  assert.equal((await fetch(url + "/api/admin", { headers: { ...bearer("eyr_admin_wrong"), cookie } })).status, 401);
  // Right key, both header forms.
  let r = await fetch(url + "/api/admin", { headers: bearer(key) });
  assert.equal(r.status, 200);
  const data = await r.json();
  assert.ok(Array.isArray(data.leads) && data.docs.quotes);
  assert.equal(data.via.apiKey, "Cocka");
  assert.equal((await fetch(url + "/api/admin", { headers: { "x-eyr-admin-key": key } })).status, 200);
  // POST edit, add, quote-create with the key, no Origin header.
  r = await post({ action: "edit", id: lead.id, edits: { qualification: "qualified", value: 12000 } }, bearer(key));
  assert.equal(r.status, 200);
  const edited = (await r.json()).lead;
  assert.equal(edited.value.amount, 12000);
  assert.equal(edited.history.at(-1).by, "Cocka (API key)");
  r = await post({ action: "add", name: "Added By Key", phone: "07700 900999" }, bearer(key));
  assert.equal(r.status, 200);
  assert.match((await r.json()).lead.history.at(-1).text, /Added by Cocka \(API key\)/);
  r = await post({ action: "quote-create", leadId: lead.id, input: { items: [{ description: "Fit", qty: 1, unitPrice: 100 }] } }, bearer(key));
  assert.equal(r.status, 200);
  // Keys can't manage keys or sign-in.
  for (const action of ["admin-key", "admin-key-off", "report-key", "link", "signin"]) assert.equal((await post({ action, label: "x" }, bearer(key))).status, 403, action);
  // The log shows what the key did.
  const log = (await (await fetch(url + "/api/admin", { headers: { cookie } })).json()).apiLog;
  assert.ok(log.some((x) => x.action === "edit" && x.id === lead.id && x.key === "Cocka"));
  assert.ok(log.some((x) => x.action === "quote-create"));
});

test("repeated bad keys are rate limited", async () => {
  let last;
  for (let i = 0; i < 12; i++) last = await fetch(url + "/api/admin", { headers: { ...bearer("eyr_admin_nope"), "x-real-ip": "10.9.9.9" } });
  assert.equal(last.status, 429);
});

test("replacing and turning off keys", async () => {
  const r = await asOwner({ action: "admin-key", label: "cocka" }); // same name, any case: replaces
  assert.equal((await fetch(url + "/api/admin", { headers: bearer(key) })).status, 401);
  assert.equal((await fetch(url + "/api/admin", { headers: bearer(r.key) })).status, 200);
  const keys = (await (await fetch(url + "/api/admin", { headers: { cookie } })).json()).apiKeys;
  assert.equal(keys.length, 1);
  assert.equal((await asOwner({ action: "admin-key-off", keyId: keys[0].id })).status, 200);
  assert.equal((await fetch(url + "/api/admin", { headers: bearer(r.key) })).status, 401);
  // The reporting key is a different thing and never opens the dashboard.
  const rk = (await asOwner({ action: "report-key" })).key;
  assert.equal((await fetch(url + "/api/admin", { headers: bearer(rk) })).status, 401);
});

test("Christina seed: merges into the website enquiry, draft quote £98,000, idempotent, nothing emailed", async () => {
  const web = (await saveLead(buildLead({ form: "Contact form", name: "christina beech", phone: "+44 7469 978464", email: "crusmussen@gmail.com", postcode: "HU17 8SP", service: "loft-conversion", message: "Loft conversion please" }))).lead;
  const k = (await asOwner({ action: "admin-key", label: "Cocka" })).key;
  sent = [];
  let r = await (await post({ action: "seed-christina" }, bearer(k))).json();
  assert.equal(r.lead.id, web.id);
  assert.equal(r.createdLead, false);
  assert.equal(r.createdQuote, true);
  const lead = await getLead(web.id);
  assert.equal(lead.name, "Christina Beech");
  assert.equal(lead.qualification, "qualified");
  assert.equal(lead.value.amount, 98000);
  assert.ok(lead.history.some((h) => h.text === "Address: Chestnut Lodge, Little Weighton Road, Walkington, HU17 8SP"));
  const q = r.quote;
  assert.equal(q.status, "draft");
  assert.equal(q.title, "Loft conversion — Chestnut Lodge");
  assert.equal(q.total, 98000);
  assert.equal(q.validityDays, 30);
  assert.deepEqual(q.stages.map((s) => s.percent), [10, 15, 20, 20, 20, 10, 5]);
  assert.match(q.exclusions, /Boiler move \(allowance £1,000\)/);
  assert.match(q.items[0].description, /QTE-PRIV-CHESTNUTLODGE-1/);
  assert.equal(sent.length, 0);
  // Again: same records, nothing new.
  r = await (await post({ action: "seed-christina" }, bearer(k))).json();
  assert.equal(r.lead.id, web.id);
  assert.equal(r.createdQuote, false);
  const data = await (await fetch(url + "/api/admin", { headers: bearer(k) })).json();
  assert.equal(data.leads.filter((l) => /beech/i.test(l.name)).length, 1);
  assert.equal(data.docs.quotes.filter((x) => x.title === "Loft conversion — Chestnut Lodge").length, 1);
  assert.equal(sent.length, 0);
  void totals;
});
