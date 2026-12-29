// The enquiry dashboard. All customer text is put on the page with
// textContent (never as HTML), and nothing is kept in the browser.
import { setup, quotesTab, settingsTab, openQuote, createFromLead, quotesForLead, quoteTag, invoicesTab, openInvoice, invoicesForLead, invoiceTag, contractsTab } from "./docs.js";
const $ = (id) => document.getElementById(id);
const app = $("app"), panel = $("panel");
let state = null;
let filters = { show: "open", service: "", text: "" };
let tab = "enquiries";

// h("p.small", "text", child, { onclick })
function h(spec, ...kids) {
  const [tag, ...classes] = spec.split(".");
  const el = document.createElement(tag || "div");
  if (classes.length) el.className = classes.join(" ");
  for (const k of kids.flat()) {
    if (k === null || k === undefined || k === false) continue;
    if (k instanceof Node || typeof k !== "object") el.append(k);
    else for (const [a, v] of Object.entries(k)) {
      if (a.startsWith("on")) el.addEventListener(a.slice(2), v);
      else if (a in el && a !== "list") el[a] = v;
      else el.setAttribute(a, v);
    }
  }
  return el;
}
const svg = (tag, attrs, ...kids) => {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  el.append(...kids);
  return el;
};
const gbp = (n) => (n === null || n === undefined ? "–" : `£${Number(n).toLocaleString("en-GB", { maximumFractionDigits: 2 })}`);
const pct = (n) => (n === null ? "–" : `${n}%`);
const when = (iso) => new Date(iso).toLocaleString("en-GB", { timeZone: "Europe/London", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const date = (d) => (d ? new Date(`${d.slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "–");

function tell(text, bad = false) {
  const m = $("message");
  m.textContent = text;
  m.className = bad ? "bad" : "";
  m.hidden = !text;
}

async function api(action, data = {}) {
  const res = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...data }) });
  const reply = await res.json().catch(() => ({}));
  if (res.status === 401 && action !== "signin") signInPage();
  if (!res.ok) throw new Error(reply.error || "That didn't work. Please try again.");
  return reply;
}

function signInPage() {
  state = null;
  $("tools").hidden = true;
  if (panel.open) panel.close();
  const button = h("button", "Email me a sign-in link", { type: "button", onclick: async () => {
    button.disabled = true;
    try { await api("link"); tell("If this site is set up, a link is on its way to the business inbox. It lasts 15 minutes."); }
    catch (e) { tell(e.message, true); }
    setTimeout(() => { button.disabled = false; }, 45000);
  } });
  app.replaceChildren(h("section.signin", h("h2", "Sign in"), h("p", "We'll email a one-time link to the business inbox. There's no password."), button));
}

async function load() {
  const res = await fetch("/api/admin");
  if (res.status === 401) return signInPage();
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { tell(data.error || "The dashboard couldn't load.", true); return; }
  state = data;
  $("tools").hidden = false;
  render();
}

const table = (heads, rows) => h("div.scroll", h("table",
  h("thead", h("tr", heads.map((t, i) => h(i ? "th.n" : "th", t, { scope: "col" })))),
  h("tbody", rows.map((r) => h("tr", r.map((c, i) => (i ? h("td.n", c) : h("th", c, { scope: "row" }))))))));

function targetSection({ target, periods }) {
  const share = Math.min(100, target.percent || 0);
  return h("section", h("h2", "Qualified enquiries, last 7 days"),
    h("div.big", gbp(target.qualifiedValue)),
    h("div.meter", { role: "img", ariaLabel: `${target.percent}% of target` }, svg("svg", { viewBox: "0 0 100 12", preserveAspectRatio: "none" }, svg("rect", { width: share, height: 12 }))),
    h("p", `${target.percent}% of the ${gbp(target.amount)} target. The 7 days before: ${gbp(periods.previous7.qualifiedValue)}.`),
    periods.last7.qualifiedWithoutValue ? h("p.small", `${periods.last7.qualifiedWithoutValue} qualified without a value, so not counted here.`) : null,
    h("p.small", "This is the value of work people asked about. It isn't income."));
}

function weeksSection({ weeks, target }) {
  const W = 640, H = 220, L = 52, B = 26, top = 14;
  const max = Math.max(target.amount * 1.25, ...weeks.map((w) => w.qualifiedValue));
  const y = (v) => top + (H - top - B) * (1 - v / max);
  const step = (W - L) / weeks.length;
  const readout = h("p.small", "Point at or tab to a bar for its figures.", { ariaLive: "polite" });
  const chart = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "chart", role: "group", "aria-label": "Qualified enquiry value for each of the last 12 weeks" });
  chart.append(svg("line", { x1: L, x2: W, y1: y(0), y2: y(0), class: "grid" }), svg("text", { x: L - 6, y: y(0) + 4, "text-anchor": "end" }, "£0"));
  weeks.forEach((w, i) => {
    const x = L + i * step + step * 0.2, bw = step * 0.6, height = y(0) - y(w.qualifiedValue);
    const text = `${date(w.from)} to ${date(w.to)}: ${gbp(w.qualifiedValue)} qualified, ${w.enquiries} enquiries`;
    const show = () => { readout.textContent = text; };
    const g = svg("g", { tabindex: 0, role: "img", "aria-label": text }, svg("rect", { x: L + i * step, y: top, width: step, height: H - top - B, class: "hit" }));
    if (height > 0) g.append(svg("rect", { x, y: y(w.qualifiedValue), width: bw, height, rx: Math.min(4, height / 2), class: "bar-mark" }));
    g.addEventListener("pointerenter", show);
    g.addEventListener("focus", show);
    chart.append(g);
    if (i % 3 === 2) chart.append(svg("text", { x: x + bw / 2, y: H - 8, "text-anchor": "middle" }, date(w.to).replace(/ \d{4}$/, "")));
  });
  chart.append(svg("line", { x1: L, x2: W, y1: y(target.amount), y2: y(target.amount), class: "goal" }), svg("text", { x: L - 6, y: y(target.amount) + 4, "text-anchor": "end" }, gbp(target.amount)));
  return h("section", h("h2", "Qualified value by week"), chart, readout,
    h("details", h("summary", "See as a table"), table(["Week ending", "Enquiries", "Qualified value"], weeks.map((w) => [date(w.to), w.enquiries, gbp(w.qualifiedValue)]))));
}

function periodsSection({ periods: p }) {
  const cols = [p.today, p.last7, p.previous7, p.last28, p.previous28, p.monthToDate, p.lastMonthSameDays];
  const row = (label, f) => [label, ...cols.map(f)];
  return h("section", h("h2", "How it's going"), table(
    ["", "Today", "Last 7 days", "7 days before", "Last 28 days", "28 days before", "Month so far", "Same days last month"], [
      row("Enquiries received", (x) => x.enquiries), row("Qualified", (x) => x.qualified), row("Qualified value", (x) => gbp(x.qualifiedValue)),
      row("Surveys and visits booked", (x) => x.booked), row("Quotes sent", (x) => x.quotes), row("Value quoted", (x) => gbp(x.quotedValue)),
      row("Quotes won, of those decided", (x) => pct(x.quoteWinRate)), row("Jobs won", (x) => x.won), row("Contracted", (x) => gbp(x.contracted)), row("Money received", (x) => gbp(x.received)),
    ]));
}

function moneySection({ revenue: r }) {
  return h("section", h("h2", "Quotes and money, all time"), table(["", ""], [
    [`Open quotes (${r.openQuotes})`, gbp(r.openQuoteValue)],
    ["Expected from open quotes", r.expectedFromOpenQuotes === null ? "Needs 5 decided quotes" : gbp(r.expectedFromOpenQuotes)],
    [`Quote win rate (${r.decidedQuotes} decided)`, pct(r.quoteWinRate)],
    ["Contracted (confirmed jobs)", gbp(r.contracted)], ["Received", gbp(r.received)], ["Still to collect", gbp(r.stillToCollect)],
  ]));
}

function attentionSection({ attention }) {
  const by = new Map(state.leads.map((l) => [l.id, l]));
  const block = (title, ids, extra = () => "") => [h("h3", `${title} (${ids.length})`), ids.length
    ? h("ul.plain", ids.slice(0, 8).map((id) => { const l = by.get(id); return h("li", h("button.link", `${l.name}, ${state.services[l.service]}`, { type: "button", onclick: () => openLead(l) }), ` ${extra(l)}`); }), ids.length > 8 ? h("li.small", `and ${ids.length - 8} more below`) : null)
    : h("p.small", "Nothing waiting.")];
  return h("section", h("h2", "Needs you"),
    block("Waiting to be qualified", attention.awaitingQualification, (l) => when(l.createdAt)),
    block("Follow-ups due", attention.overdueFollowUps, (l) => `due ${date(l.followUpOn)}`),
    block("Surveys requested, not booked", attention.surveysRequested),
    block("Coming up", attention.upcomingAppointments, (l) => l.appointment.at.replace("T", " ")));
}

const status = (l) => [
  l.test && h("span.tag", "Test"), l.suspect && l.qualification === "awaiting" && h("span.tag.bad", "Possible spam"),
  h(l.qualification === "qualified" ? "span.tag.good" : "span.tag", { awaiting: "Not qualified yet", qualified: "Qualified", unqualified: "Not suitable", spam: "Spam" }[l.qualification]),
  l.appointment.status !== "none" && h("span.tag", `Visit ${l.appointment.status}`), l.quote.amount !== null && h("span.tag", `Quoted ${gbp(l.quote.amount)}`),
  l.outcome === "won" && h("span.tag.good", `Won ${gbp(l.contractValue)}`), l.outcome === "lost" && h("span.tag.bad", "Lost"),
  l.repeats.length > 0 && h("span.tag", `Contacted ${l.repeats.length + 1} times`), l.photos.length > 0 && h("span.tag", `${l.photos.length} photos`),
];
const SHOW = {
  open: ["Open", (l) => l.outcome === "open" && !["spam", "unqualified"].includes(l.qualification) && !l.test],
  awaiting: ["Waiting to be qualified", (l) => l.qualification === "awaiting" && l.outcome === "open" && !l.test],
  quoted: ["Quoted, not decided", (l) => l.outcome === "open" && l.quote.amount !== null && !l.test],
  won: ["Won", (l) => l.outcome === "won" && !l.test], lost: ["Lost or not suitable", (l) => (l.outcome === "lost" || l.qualification === "unqualified") && !l.test],
  spam: ["Spam and tests", (l) => l.qualification === "spam" || l.test], all: ["Everything", () => true],
};
function listSection() {
  const body = h("tbody"), count = h("p.small");
  const draw = () => {
    const q = filters.text.toLowerCase();
    const rows = state.leads.filter((l) => SHOW[filters.show][1](l) && (!filters.service || l.service === filters.service) && (!q || [l.id, l.name, l.phone, l.email, l.postcode, l.area, l.message].join(" ").toLowerCase().includes(q)));
    count.textContent = `${rows.length} shown${rows.length > 200 ? ", first 200 listed" : ""}`;
    body.replaceChildren(...rows.slice(0, 200).map((l) => h("tr", h("td", h("button.link", l.name, { type: "button", onclick: () => openLead(l) }), h("div.small", `${when(l.createdAt)} · ${l.id}`)), h("td", state.services[l.service], h("div.small", l.area || l.postcode)), h("td", l.source.channel), h("td.n", gbp(l.value.amount), h("div.small", l.value.confidence === "none" ? "" : l.value.source)), h("td", status(l)))));
  };
  const pick = (key, opts) => h("select", { onchange: (e) => { filters[key] = e.target.value; draw(); } }, opts.map(([v, t]) => h("option", t, { value: v, selected: filters[key] === v })));
  const section = h("section", h("h2", "Enquiries"), h("div.filters",
    h("label", "Show", pick("show", Object.entries(SHOW).map(([k, v]) => [k, v[0]]))),
    h("label", "Service", pick("service", [["", "All services"], ...Object.entries(state.services)])),
    h("label", "Search", h("input", { type: "search", value: filters.text, oninput: (e) => { filters.text = e.target.value; draw(); } }))),
    count, h("div.scroll", h("table", h("thead", h("tr", ["Customer", "Service", "Came from", "Value", "Status"].map((t, i) => h(i === 3 ? "th.n" : "th", t, { scope: "col" })))), body)));
  draw();
  return section;
}

function breakdowns({ last28, completeness: c }) {
  const t = (title, rows) => h("section", h("h2", `${title}, last 28 days`), rows.length
    ? table(["", "Enquiries", "Qualified", "Qualified value", "Won"], rows.slice(0, 10).map((r) => [r.name, r.enquiries, r.qualified, gbp(r.qualifiedValue), r.won])) : h("p.small", "No enquiries in this period."));
  const { health: s } = state;
  return [h("div.two", t("Where they came from", last28.byChannel), t("Services", last28.byService)), h("div.two", t("Areas", last28.byArea), t("First page visited", last28.byLandingPage)),
    h("div.two",
      h("section", h("h2", "How solid the qualified value is, last 28 days"), table(["Confidence", "Enquiries", "Value"], last28.valueByConfidence.map((v) => [{ high: "High: a fixed price, or your own figure", medium: "Medium: the customer's budget", low: "Low: a published guide price", none: "No value yet" }[v.confidence], v.enquiries, gbp(v.value)]))),
      h("section", h("h2", "Is the data complete?"), table(["", ""], [
        ["Known source", pct(c.withKnownSource)], ["Has a value", pct(c.withValue)], ["Has a postcode or area", pct(c.withPostcodeOrArea)], ["Qualified or ruled out", pct(c.qualifiedOrRuledOut)],
        ["Last enquiry", c.lastEnquiryAt ? when(c.lastEnquiryAt) : "None yet"], ["Enquiry store", "Working"], ["Email sending", s.email ? "Set up" : "Not set up"], ["Failed alert emails, 28 days", c.emailFailures],
        ["Morning email", s.dailyEmailAt ? `Last ran ${when(s.dailyEmailAt)}` : s.dailyEmailOn ? "Set up, not run yet" : "Not set up"], ["Inbox, phone and WhatsApp", "Added by hand"], ["Google Analytics, Search Console", "Not connected here"],
      ]), keyTools(s)))];
}
function keyTools(s) {
  const out = h("p");
  return h("div", h("h3", "Reporting key for Grok"), h("p.small", s.reportKey ? `A key was made on ${date(s.reportKey)}. Making another stops the old one.` : "Lets Grok read the totals on this page. It can't see names, contact details or messages."),
    h("button.quiet", s.reportKey ? "Replace the key" : "Make a key", { type: "button", onclick: async () => { try { const { key } = await api("report-key"); out.textContent = `Copy this now, it won't be shown again: ${key}`; } catch (e) { tell(e.message, true); } } }),
    s.reportKey ? h("button.danger", "Turn it off", { type: "button", onclick: async () => { try { await api("report-key", { off: true }); tell("Reporting key turned off."); load(); } catch (e) { tell(e.message, true); } } }) : null, out);
}

function render() {
  const r = state.report;
  document.querySelectorAll("#tabs button").forEach((b) => b.setAttribute("aria-current", b.dataset.tab === tab ? "page" : "false"));
  if (tab === "quotes") return app.replaceChildren(...quotesTab().filter(Boolean));
  if (tab === "settings") return app.replaceChildren(...settingsTab());
  if (tab === "invoices") return app.replaceChildren(...invoicesTab().filter(Boolean));
  if (tab === "contracts") return app.replaceChildren(...contractsTab());
  app.replaceChildren(h("div.two", targetSection(r), weeksSection(r)), h("div.two", attentionSection(r), moneySection(r)), periodsSection(r), listSection(), ...breakdowns(r));
}

// --- One enquiry ------------------------------------------------------------
const field = (label, name, value, attrs = {}) => h("label", label, h(attrs.rows ? "textarea" : "input", { name, value: value ?? "", ...attrs }));
const choose = (label, name, value, opts) => h("label", label, h("select", { name }, opts.map(([v, t]) => h("option", t, { value: v, selected: v === value }))));

function editForm(lead, title, fields, toEdits, button) {
  return h("form", h("h3", title), h("div.row", fields), h("button.quiet", button, { type: "submit" }), { onsubmit: async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const b = e.target.querySelector("button");
    b.disabled = true;
    try {
      const { lead: next } = await api("edit", { id: lead.id, edits: toEdits(f) });
      tell("Saved.");
      await load();
      if (state) openLead(next);
    } catch (err) { b.disabled = false; panelError(err.message); }
  } });
}
const panelError = (text) => { const p = panel.querySelector(".error"); p.textContent = text; p.hidden = false; p.scrollIntoView({ block: "center" }); };
const closer = () => h("button.quiet", "Close", { type: "button", onclick: () => panel.close() });

function openLead(l) {
  const digits = l.phone.replace(/[^\d+]/g, "");
  const facts = [["Service", state.services[l.service]], ["Phone", l.phone && h("a", l.phone, { href: `tel:${digits}` })], ["Email", l.email && h("a", l.email, { href: `mailto:${l.email}` })], ["Postcode", l.postcode], ["Area page", l.area], ["Reply by", l.contactMethod], ...Object.entries(l.details),
    ["Came from", l.source.channel], ["First page", l.source.landingPage], ["Referred by", l.source.referrer], ["Campaign", [l.source.utmSource, l.source.utmMedium, l.source.utmCampaign].filter(Boolean).join(" / ")], ["Received", when(l.createdAt)], ["Alert to you", l.notify.owner], ["Email to customer", l.notify.ack]].filter(([, v]) => v);
  const related = l.relatedTo && state.leads.find((x) => x.id === l.relatedTo);
  const remove = h("button.danger", "Delete this enquiry", { type: "button", onclick: async () => {
    if (remove.dataset.sure !== "yes") { remove.dataset.sure = "yes"; remove.textContent = "Delete for good, with its photos?"; return; }
    try { await api("delete", { id: l.id }); panel.close(); tell("Enquiry deleted."); load(); } catch (e) { panelError(e.message); }
  } });
  panel.replaceChildren(...[
    h("div.head", h("h2", `${l.name} · ${l.id}`, { id: "panel-title" }), closer()), h("p.error.tag.bad", { hidden: true, role: "alert" }), h("p", status(l)),
    h("dl", facts.flatMap(([k, v]) => [h("dt", k), h("dd", v)])), l.message && h("p.said", l.message),
    l.repeats.map((r) => h("p.said", `Again on ${when(r.at)}: ${r.message || "(no message)"}`)),
    related && h("p", "Same customer: ", h("button.link", `${related.id}, ${state.services[related.service]}`, { type: "button", onclick: () => openLead(related) })),
    l.photos.length > 0 && h("div.photos", l.photos.map((p, i) => { const src = `/api/admin?action=photo&id=${l.id}&file=${p.file}`; return h("a", { href: src, target: "_blank", rel: "noopener" }, h("img", { src, alt: `Customer photo ${i + 1}`, loading: "lazy" })); })),
    l.anonymised ? h("p.small", "Personal details were cleared under the privacy policy.") : [
      editForm(l, "Is it a real job we want?", [choose("Decision", "qualification", l.qualification, [["awaiting", "Not decided"], ["qualified", "Qualified"], ["unqualified", "Not suitable"], ["spam", "Spam"]]), field("Likely value (£)", "value", l.value.amount, { type: "number", min: 0, step: "any" }), choose("Service", "service", l.service, Object.entries(state.services))],
        (f) => ({ qualification: f.qualification, service: f.service, ...(f.value !== String(l.value.amount ?? "") ? { value: f.value } : {}) }), "Save decision"),
      editForm(l, "Notes and follow-up", [field("Note", "note", "", { rows: 2 }), choose("Type", "noteType", "contact", [["contact", "I spoke to or messaged them"], ["note", "Just a note"]]), field("Follow up on", "followUpOn", l.followUpOn, { type: "date" })], (f) => f, "Save note"),
      editForm(l, "Survey or visit", [choose("Status", "status", l.appointment.status, [["none", "None"], ["requested", "Requested"], ["booked", "Booked"], ["completed", "Done"], ["cancelled", "Cancelled"]]), field("Date and time", "at", l.appointment.at, { type: "datetime-local" })], (f) => ({ appointment: f }), "Save visit"),
      editForm(l, "Quote", [field("Amount after any survey fee deduction (£)", "amount", l.quote.amount, { type: "number", min: 0, step: "any" }), field("Sent on", "issuedAt", l.quote.issuedAt, { type: "date" })], (f) => ({ quote: f }), "Save quote"),
      editForm(l, "Result", [choose("Result", "outcome", l.outcome, [["open", "Still open"], ["won", "Won"], ["lost", "Lost"]]), field("Agreed contract value (£)", "contractValue", l.contractValue ?? l.quote.amount, { type: "number", min: 0, step: "any" }), field("Why lost", "lostReason", l.lostReason)], (f) => f, "Save result"),
      editForm(l, "Money received", [field("Amount (£)", "amount", "", { type: "number", min: 0, step: "any", required: true }), field("Date", "on", "", { type: "date" }), choose("For", "kind", "Job payment", ["Job payment", "Deposit", "Survey fee"].map((x) => [x, x]))], (f) => ({ payment: f }), "Add payment"),
      l.payments.length > 0 && h("ul.plain", l.payments.map((p, i) => h("li", `${gbp(p.amount)} on ${date(p.on)}, ${p.kind} `, h("button.link", "Remove", { type: "button", onclick: async () => { try { const { lead } = await api("edit", { id: l.id, edits: { removePayment: i } }); await load(); openLead(lead); } catch (e) { panelError(e.message); } } })))),
    ],
    h("h3", "Quotes"), quotesForLead(l).map((q) => h("p", h("button.link", `${q.number}, ${gbp(q.total)}`, { type: "button", onclick: () => openQuote(q) }), " ", quoteTag(q))),
    l.anonymised ? null : h("button.quiet", "Create a quote", { type: "button", onclick: () => createFromLead(l) }),
    invoicesForLead(l).length ? [h("h3", "Invoices"), invoicesForLead(l).map((i) => h("p", h("button.link", `${i.number}, ${gbp(i.total)}`, { type: "button", onclick: () => openInvoice(i) }), " ", invoiceTag(i)))] : null,
    h("h3", "History"), h("ul.plain.log", [...l.history].reverse().map((x) => h("li", `${when(x.at)}: ${x.text}`))), remove,
  ].flat().filter(Boolean));
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}

function addForm() {
  panel.replaceChildren(h("div.head", h("h2", "Add an enquiry", { id: "panel-title" }), closer()), h("p", "For calls, WhatsApp messages and emails about a real job."), h("p.error.tag.bad", { hidden: true, role: "alert" }),
    h("form", h("div.row", field("Name", "name", "", { required: true }), field("Phone", "phone", "", { type: "tel" }), field("Email", "email", "", { type: "email" }), field("Postcode", "postcode", "")),
      h("div.row", choose("Service", "service", "other", Object.entries(state.services)), choose("How they got in touch or found us", "channel", "Phone call", state.channels.map((c) => [c, c]))), field("What they want", "message", "", { rows: 3 }), h("p"), h("button", "Add enquiry", { type: "submit" }),
      { onsubmit: async (e) => { e.preventDefault(); try { const { lead, repeat } = await api("add", Object.fromEntries(new FormData(e.target))); tell(repeat ? "This customer already has an open enquiry, so it was added to that one." : "Enquiry added."); await load(); openLead(lead); } catch (err) { panelError(err.message); } } }));
  panel.showModal();
}

setup({ h, api, tell, panel, load, openLead, get state() { return state; } });
document.querySelectorAll("#tabs button").forEach((b) => b.addEventListener("click", () => { tab = b.dataset.tab; tell(""); if (state) render(); }));
$("add").addEventListener("click", addForm);
$("refresh").addEventListener("click", () => { tell(""); load(); });
$("signout").addEventListener("click", async () => { try { await api("signout"); } finally { signInPage(); } });

// The emailed link puts its token after the "#", which isn't sent to servers
// or opened by email scanners. It's only used when the button is pressed.
const token = (location.hash.match(/^#signin=([\w-]{20,60})$/) || [])[1];
if (token) {
  history.replaceState(null, "", "/admin/");
  app.replaceChildren(h("section.signin", h("h2", "Sign in"), h("p", "This signs in this browser for 14 days."), h("button", "Sign in", { type: "button", onclick: async () => { try { await api("signin", { token }); tell(""); load(); } catch (e) { tell(e.message, true); signInPage(); } } })));
} else load();
