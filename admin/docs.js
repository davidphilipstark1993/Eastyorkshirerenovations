// Quotes, automated emails and settings in the dashboard. Uses the helpers
// from admin.js (passed in by setup), and the same rule: customer text goes
// on the page with textContent only.
let ctx;
export const setup = (c) => { ctx = c; };
const h = (...a) => ctx.h(...a);
const gbp = (n) => (n === null || n === undefined ? "–" : `£${Number(n).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
const day = (d) => (d ? new Date(`${d.slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "–");
const when = (iso) => (iso ? new Date(iso).toLocaleString("en-GB", { timeZone: "Europe/London", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "–");
const STATUS = { draft: "Draft", sent: "Sent", opened: "Opened", accepted: "Accepted", declined: "Declined", expired: "Expired" };
const table = (heads, rows) => h("div.scroll", h("table", h("thead", h("tr", heads.map((t) => h("th", t, { scope: "col" })))), h("tbody", rows.map((r) => h("tr", r.map((c) => h("td", c)))))));

export function quoteTag(q) {
  const st = q.statusNow;
  const label = st === "opened" ? (q.opened.startsWith("opened (page)") ? "Opened (page)" : "Opened (email)") : STATUS[st];
  const cls = { accepted: "span.tag.good", declined: "span.tag.bad", expired: "span.tag.bad" }[st] || "span.tag";
  return [h(cls, label), st === "accepted" && !q.confirmedAt ? h("span.tag.bad", "Needs your confirmation") : null, q.confirmedAt ? h("span.tag.good", "Job confirmed") : null, q.followUps.paused ? h("span.tag", "Reminders paused") : null, q.followUps.replied ? h("span.tag", "Replied") : null, q.test ? h("span.tag", "Test") : null];
}

// --- Quotes tab --------------------------------------------------------------
export function quotesTab() {
  const { docs, report } = ctx.state;
  const d = docs.docsReport;
  const p = d.pipeline;
  const f = d.funnel;
  const pct = (n) => (n === null ? "–" : `${n}%`);
  return [
    h("div.two",
      h("section", h("h2", "Quote pipeline"),
        table(["Status", "Quotes", "Value"], ["draft", "sent", "opened", "accepted", "declined", "expired"].map((k) => [STATUS[k], p[k]?.count || 0, gbp(p[k]?.value || 0)])),
        h("p", `Out with customers now: ${gbp(d.openValue)}.`),
        h("p.small", `Opened on the quote page: ${d.openedOnPage}. Email loaded but page not opened: ${d.openedEmailOnly}. Email loads are only a hint: Apple Mail and some others load images automatically.`)),
      h("section", h("h2", "Enquiry to quote to job, last 90 days"),
        table(["", ""], [["Enquiries (not spam or tests)", f.enquiries], ["Quoted", `${f.quoted} (${pct(f.quoteRate)})`], ["Won", `${f.won} (${pct(f.winRate)} of quoted)`]]),
        h("p.small", `Sending a quote fills in the enquiry's quote, and confirming an accepted quote marks it won, so the weekly figures and the ${gbp(report.target.amount)} target on the Enquiries tab stay up to date.`),
        h("p", `Follow-ups due today: ${d.followUpsDueToday}. Sent in the last 7 days: ${d.followUpsSent7}.`))),
    d.awaitingConfirmation.length ? h("section", h("h2", "Accepted, waiting for you to confirm"), h("ul.plain", d.awaitingConfirmation.map((id) => { const q = docs.quotes.find((x) => x.id === id); return h("li", h("button.link", `${q.number} ${q.customer.name}, ${gbp(q.total)}`, { type: "button", onclick: () => openQuote(q) }), ` accepted ${when(q.acceptance.at)}`); }))) : null,
    quoteList(),
    automationSection(),
    sendLog(),
  ];
}

function quoteList() {
  const { quotes } = ctx.state.docs;
  const rows = quotes.slice(0, 300).map((q) => h("tr",
    h("td", h("button.link", `${q.number} ${q.customer.name}`, { type: "button", onclick: () => openQuote(q) }), h("div.small", q.title || "")),
    h("td.n", gbp(q.total)), h("td", quoteTag(q)), h("td", q.issuedOn ? day(q.issuedOn) : "Not sent", h("div.small", q.validUntil ? `valid to ${day(q.validUntil)}` : "")),
    h("td", q.followUps.sent.filter((x) => !x.skipped).length ? `${q.followUps.sent.filter((x) => !x.skipped).length} sent` : "–")));
  return h("section", h("div.head", h("h2", "Quotes"), h("button", "New quote", { type: "button", onclick: () => newQuote() })),
    quotes.length ? h("div.scroll", h("table", h("thead", h("tr", ["Quote", "Total", "Status", "Sent", "Follow-ups"].map((t, i) => h(i === 1 ? "th.n" : "th", t, { scope: "col" })))), h("tbody", rows)))
      : h("p.small", "No quotes yet. Make one here, or from an enquiry with “Create a quote”."));
}

function automationSection() {
  const a = ctx.state.docs.automation;
  const run = a.lastRun;
  const live = a.mode === "live";
  const canGoLive = run && run.mode === "dry-run" && run.items.length > 0;
  return h("section", h("h2", "Automated emails"),
    h("p", live ? h("strong", `Live: follow-ups go to customers every morning (since ${when(a.liveSince)}).`) : h("strong", "Dry run: nothing goes to customers. Each morning you get a list of what would have been sent.")),
    h("p.small", "Quotes are followed up 3, 7 and 14 days after sending, unless accepted, declined, expired, paused, or marked as replied. Invoices get reminders around the due date until paid. Each email has a link that lets the customer stop reminders."),
    run ? [h("h3", `Last run: ${when(run.at)} (${run.mode === "live" ? "live" : "dry run"}), ${run.items.length} email${run.items.length === 1 ? "" : "s"}`),
      run.items.map((i) => h("details", h("summary", `${i.number} (${i.type || "follow-up"}) to ${i.customer} <${i.to}>: ${i.subject}${i.sent ? " (sent)" : run.mode === "live" ? " (not sent)" : ""}`), h("p.said", i.text)))] : h("p.small", "No run yet."),
    h("div.actions",
      h("button.quiet", "Run a dry run now", { type: "button", onclick: async () => { try { await ctx.api("automation-preview"); ctx.tell("Dry run done. Nothing was sent to customers."); ctx.load(); } catch (e) { ctx.tell(e.message, true); } } }),
      live ? h("button.danger", "Stop live sending", { type: "button", onclick: async () => { try { await ctx.api("automation-live", { on: false }); ctx.tell("Back to dry run."); ctx.load(); } catch (e) { ctx.tell(e.message, true); } } })
        : h("button", "Turn on live sending", { type: "button", disabled: !canGoLive, title: canGoLive ? "" : "Needs a dry run with at least one email in it first", onclick: async (e) => {
          if (e.target.dataset.sure !== "yes") { e.target.dataset.sure = "yes"; e.target.textContent = "I've read the emails above: send them for real from tomorrow"; return; }
          try { await ctx.api("automation-live", { on: true }); ctx.tell("Live sending is on from the next morning run."); ctx.load(); } catch (err) { ctx.tell(err.message, true); }
        } })));
}

function sendLog() {
  const sends = ctx.state.docs.sends;
  return h("section", h("h2", "Email log"), h("p.small", "Every quote email and reminder, including dry runs (not sent). ", h("a", "Download a full backup", { href: "/api/admin?action=backup" }), " before big changes."),
    sends.length ? table(["When", "Document", "Type", "To", "Mode", "Result"], sends.slice(0, 40).map((s) => [when(s.at), s.number, s.type, s.to, s.mode === "live" ? "Sent" : "Dry run", s.ok ? "OK" : `Failed: ${s.error || ""}`])) : h("p.small", "Nothing yet."));
}

// --- One quote -----------------------------------------------------------------
async function newQuote(leadId) {
  try { const { quote } = await ctx.api("quote-create", leadId ? { leadId } : { input: { customer: { name: "New customer" } } }); await ctx.load(); openQuote(quote); }
  catch (e) { ctx.tell(e.message, true); }
}
export const createFromLead = (lead) => newQuote(lead.id);
export const quotesForLead = (lead) => ctx.state.docs.quotes.filter((q) => q.leadId === lead.id);

const input = (label, name, value, attrs = {}) => h("label", label, h(attrs.rows ? "textarea" : "input", { name, value: value ?? "", ...attrs }));

export function openQuote(q) {
  const { panel } = ctx;
  const editable = !["accepted", "declined"].includes(q.status);
  const err = h("p.error.tag.bad", { hidden: true, role: "alert" });
  const fail = (m) => { err.textContent = m; err.hidden = false; err.scrollIntoView({ block: "center" }); };
  const itemsBox = h("div"), stagesBox = h("div"), totalOut = h("p.big");
  const vat = h("select", { name: "vatRate" }, [["20", "20% VAT"], ["0", "No VAT"]].map(([v, t]) => h("option", t, { value: v, selected: String(q.vatRate) === v })));
  const itemRow = (it = { description: "", qty: 1, unit: "item", unitPrice: 0 }) => {
    const row = h("div.row.item",
      h("label", "Description", h("textarea", { rows: 2, value: it.description, "data-k": "description" })),
      h("label", "Qty", h("input", { type: "number", step: "any", min: 0, value: it.qty, "data-k": "qty" })),
      h("label", "Unit", h("input", { value: it.unit, "data-k": "unit" })),
      h("label", "Price each (£)", h("input", { type: "number", step: "any", value: it.unitPrice, "data-k": "unitPrice" })),
      h("button.link", "Remove line", { type: "button", onclick: () => { row.remove(); sum(); } }));
    row.addEventListener("input", sum);
    return row;
  };
  const stageRow = (st = { label: "", percent: "" }) => {
    const row = h("div.row", h("label", "Stage", h("input", { value: st.label, "data-k": "label" })), h("label", "% of total", h("input", { type: "number", step: "any", min: 0, max: 100, value: st.percent, "data-k": "percent" })), h("button.link", "Remove", { type: "button", onclick: () => row.remove() }));
    return row;
  };
  const read = (box) => [...box.children].map((r) => Object.fromEntries([...r.querySelectorAll("[data-k]")].map((i) => [i.dataset.k, i.value])));
  function sum() {
    const net = read(itemsBox).reduce((t, i) => t + Math.round(Number(i.qty || 0) * Math.round(Number(i.unitPrice || 0) * 100)), 0);
    const v = Math.round((net * Number(vat.value)) / 100);
    totalOut.textContent = `${gbp((net + v) / 100)}${Number(vat.value) ? ` including ${gbp(v / 100)} VAT` : ""}`;
  }
  itemsBox.append(...q.items.map(itemRow));
  stagesBox.append(...q.stages.map(stageRow));
  vat.addEventListener("change", sum);
  sum();

  const sentOn = h("input", { type: "date", value: new Date().toISOString().slice(0, 10), max: new Date().toISOString().slice(0, 10) });
  const form = h("form",
    h("h3", "Customer"),
    h("div.row", input("Name", "name", q.customer.name, { required: true }), input("Email", "email", q.customer.email, { type: "email" }), input("Phone", "phone", q.customer.phone), input("Postcode", "postcode", q.customer.postcode)),
    input("Address", "address", q.customer.address, { rows: 2 }),
    h("label.tick", h("input", { type: "checkbox", name: "business", checked: q.customer.business }), " This customer is a business (affects late-payment wording on invoices)"),
    h("h3", "The work"), input("Heading", "title", q.title, { placeholder: "e.g. Family bathroom refit" }),
    itemsBox, h("button.quiet", "Add a line", { type: "button", onclick: () => { itemsBox.append(itemRow()); } }),
    h("div.row", h("label", "VAT", vat), input("Valid for (days)", "validityDays", q.validityDays, { type: "number", min: 1, max: 365 })),
    h("p.small", "VAT can only be charged if you're VAT registered and your VAT number is in Settings."), totalOut,
    input("Notes (shown to the customer)", "notes", q.notes, { rows: 3 }), input("Not included", "exclusions", q.exclusions, { rows: 3 }),
    h("h3", "Payment stages (optional, must add up to 100%)"), stagesBox, h("button.quiet", "Add a stage", { type: "button", onclick: () => stagesBox.append(stageRow()) }),
    input("Payment terms (shown to the customer; your standard terms from Settings are filled in, change them for this quote if needed)", "paymentTerms", q.paymentTerms || "", { rows: 4 }),
    h("p"),
    editable ? h("div.actions", h("button", "Save", { type: "submit" }), h("button.quiet", q.status === "draft" ? "Save and email to customer" : "Save and email again", { type: "button", onclick: () => save(true) })) : h("p.small", "This quote has been answered, so it can't be changed. Make a new one if needed."),
    q.status === "draft" ? h("details", h("summary", "Already sent it another way? Mark as sent without emailing"),
      h("p.small", "For a quote you've already given the customer (by hand or from another system). It's saved, numbered for that date, given a customer link, and follow-ups count from that date. Nothing is emailed now."),
      h("div.row", h("label", "Date it was sent", sentOn), h("button.quiet", "Save and mark as sent", { type: "button", onclick: () => save(false, true) }))) : null,
    { onsubmit: (e) => { e.preventDefault(); save(false); } });

  async function save(andSend, markSent) {
    const fd = Object.fromEntries(new FormData(form));
    const edits = {
      customer: { name: fd.name, email: fd.email, phone: fd.phone, postcode: fd.postcode, address: fd.address, business: Boolean(fd.business) },
      title: fd.title, items: read(itemsBox), vatRate: Number(vat.value), validityDays: Number(fd.validityDays), notes: fd.notes, exclusions: fd.exclusions, paymentTerms: fd.paymentTerms,
      stages: read(stagesBox).filter((s) => s.label || s.percent),
    };
    try {
      let { quote } = await ctx.api("quote-edit", { id: q.id, edits });
      if (andSend) ({ quote } = await ctx.api("quote-send", { id: q.id }));
      if (markSent) ({ quote } = await ctx.api("quote-mark-sent", { id: q.id, sentOn: sentOn.value }));
      ctx.tell(andSend ? `Quote ${quote.number} emailed to ${quote.customer.email}.` : markSent ? `Quote ${quote.number} marked as sent on ${day(quote.issuedOn)}. Nothing was emailed.` : "Saved.");
      await ctx.load();
      openQuote(quote);
    } catch (e) { fail(e.message); }
  }
  const act = (label, action, data, cls = "button.quiet", done = "Saved.") => h(cls, label, { type: "button", onclick: async () => { try { const { quote } = await ctx.api(action, { id: q.id, ...data }); ctx.tell(done); await ctx.load(); openQuote(quote); } catch (e) { fail(e.message); } } });
  const linkBits = q.link ? [
    h("p", "Customer link: ", h("input", { readOnly: true, value: q.linkUrl, onfocus: (e) => e.target.select(), "aria-label": "Customer link" })),
    h("p.small", `It works until ${day(q.link.expiresOn)}. It contains no customer details. Anyone with it can see this quote, so only send it to the customer.`),
    h("div.actions", act("Make a new link (old one stops)", "quote-link", { renew: true }), act("Turn the link off", "quote-link", { revoke: true }, "button.danger"),
      h("label", "Link expires on", h("input", { type: "date", value: q.link.expiresOn || "", onchange: async (e) => { try { await ctx.api("quote-link", { id: q.id, expiresOn: e.target.value }); ctx.tell("Link expiry changed."); ctx.load(); } catch (er) { fail(er.message); } } })))]
    : q.status !== "draft" ? [h("p.small", "The customer link is turned off."), act("Make a new link", "quote-link", { renew: true })] : [];
  const lead = q.leadId && ctx.state.leads.find((l) => l.id === q.leadId);
  panel.replaceChildren(...[
    h("div.head", h("h2", `Quote ${q.number}: ${q.customer.name}`, { id: "panel-title" }), h("button.quiet", "Close", { type: "button", onclick: () => panel.close() })),
    err, h("p", quoteTag(q)),
    lead ? h("p", "From enquiry ", h("button.link", lead.id, { type: "button", onclick: () => ctx.openLead(lead) })) : null,
    h("div.actions", h("a.quiet", "View PDF", { href: `/api/admin?action=quote-pdf&id=${q.id}`, target: "_blank", rel: "noopener" }), q.linkUrl ? h("a.quiet", "Open the customer page", { href: q.linkUrl, target: "_blank", rel: "noopener" }) : null),
    statusBox(q),
    q.acceptance ? h("p.said", q.acceptance.ip ? `Accepted by "${q.acceptance.name}" on ${when(q.acceptance.at)} from ${q.acceptance.ip}. This is the customer's acceptance of the quote; it becomes a confirmed job when you confirm it.` : `Accepted ${q.acceptance.how || ""} on ${day(q.acceptance.at.slice(0, 10))}, recorded by ${q.acceptance.recordedBy || "David"}. It becomes a confirmed job when you confirm it.`) : null,
    q.status === "accepted" && !q.confirmedAt ? act("Confirm the job (marks the enquiry won)", "quote-confirm", {}, "button", "Job confirmed.") : null,
    ["sent", "opened", "expired"].includes(q.status) ? h("p.small", "To turn this quote into an invoice, set its status to Accepted above.") : null,
    q.status === "accepted" ? h("div", h("h3", "Convert to an invoice"), h("p.small", "Makes an invoice with this quote's customer, work and prices filled in. You can check it before it's sent."), h("div.actions",
      h("button.quiet", "Invoice the full amount", { type: "button", onclick: () => makeInvoice({ quoteId: q.id }) }),
      q.stages.map((st, i) => h("button.quiet", `Invoice: ${st.label} (${st.percent}%)`, { type: "button", onclick: () => makeInvoice({ quoteId: q.id, stage: i }) }))),
      invoicesFor((x) => x.quoteId === q.id),
      h("h3", "Contract"), h("div.actions", h("button.quiet", "Create a contract record", { type: "button", onclick: () => makeContract({ quoteId: q.id }) })),
      contractsFor((x) => x.quoteId === q.id)) : null,
    q.declined ? h("p.said", `Declined on ${when(q.declined.at)}${q.declined.reason ? `: ${q.declined.reason}` : ""}`) : null,
    q.status !== "draft" ? h("div.actions",
      act(q.followUps.paused ? "Restart follow-ups" : "Pause follow-ups", "quote-edit", { edits: { paused: !q.followUps.paused } }),
      act(q.followUps.replied ? "Customer hasn't replied after all" : "Customer replied (stop follow-ups)", "quote-edit", { edits: { replied: !q.followUps.replied } })) : null,
    linkBits, form,
    h("h3", "Views"), q.views.length ? h("ul.plain", q.views.map((v) => h("li", `${when(v.at)}: ${v.via === "page" ? "opened the quote page" : "email loaded (may be automatic)"}, ${v.device}`))) : h("p.small", "Not opened yet."),
    h("h3", "History"), h("ul.plain.log", [...q.history].reverse().map((x) => h("li", `${when(x.at)}: ${x.text}`))),
    q.status !== "accepted" ? h("button.danger", q.status === "draft" ? "Delete this draft" : "Delete this quote", { type: "button", onclick: async (e) => { if (e.target.dataset.sure !== "yes") { e.target.dataset.sure = "yes"; e.target.textContent = q.status === "draft" ? "Delete for good?" : "Delete for good? The customer's link will stop working and follow-ups stop."; return; } try { const r = await ctx.api("quote-delete", { id: q.id }); panel.close(); ctx.tell(`Quote ${r.deleted} deleted.`); ctx.load(); } catch (er) { fail(er.message); } } }) : null,
  ].flat().filter(Boolean));
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}

// Status picker: set a quote to sent, accepted or declined by hand (the
// customer answered by phone, email or in person, or it was sent another way).
function statusBox(q) {
  if (q.confirmedAt) return null;
  const today = new Date().toISOString().slice(0, 10);
  const pick = h("select", { name: "to" }, [["sent", "Sent"], ["accepted", "Accepted"], ["declined", "Declined"]].map(([v, t]) => h("option", t, { value: v, selected: (q.status === v || (v === "sent" && ["opened", "expired"].includes(q.status))) || undefined })));
  const on = h("input", { type: "date", value: today, max: today });
  const how = h("select", ["phone", "email", "person", "other"].map((k) => h("option", { phone: "By phone", email: "By email", person: "In person", other: "Another way" }[k], { value: k })));
  const reason = h("input", { placeholder: "Optional" });
  const howBox = h("label", "How they told you", how), reasonBox = h("label", "Reason they gave", reason);
  const onBox = h("label", "Date", on);
  const sync = () => { howBox.hidden = pick.value === "sent"; reasonBox.hidden = pick.value !== "declined"; onBox.firstChild.textContent = pick.value === "sent" ? "Date it was sent" : `Date they ${pick.value}`; };
  pick.addEventListener("change", sync); sync();
  const change = async () => {
    try {
      const { quote } = await ctx.api("quote-status", { id: q.id, to: pick.value, on: on.value, how: how.value, reason: reason.value });
      ctx.tell(`Quote ${quote.number} is now ${STATUS[quote.status].toLowerCase()}. Nothing was emailed.${quote.status === "accepted" ? " You can now invoice it." : ""}`);
      await ctx.load(); openQuote(quote);
    } catch (e) { ctx.tell(e.message, true); }
  };
  return h("section.status-box",
    h("h3", "Status"),
    h("p.small", "Set this when the customer answers by phone, email or in person, or you sent the quote another way. Nothing is emailed. Opened and expired are worked out automatically."),
    h("div.row", h("label", "Status", pick), onBox, howBox, reasonBox),
    h("button", "Change status", { type: "button", onclick: change }));
}

// --- Settings tab ------------------------------------------------------------
export function settingsTab() {
  const s = ctx.state.docs.settings;
  const save = (edits, msg = "Saved.") => async (e) => { e.preventDefault(); try { await ctx.api("settings", { edits: edits(Object.fromEntries(new FormData(e.target)), e.target) }); ctx.tell(msg); ctx.load(); } catch (er) { ctx.tell(er.message, true); } };
  const tplPick = h("select", Object.entries(s.templateNames).map(([k, t]) => h("option", t, { value: k })));
  const subject = h("input", { name: "subject" }), body = h("textarea", { name: "body", rows: 12 }), edited = h("p.small");
  const fillTpl = () => { const t = s.templates[tplPick.value]; subject.value = t.subject; body.value = t.body; edited.textContent = t.edited ? "You've edited this one." : "Using the standard wording."; };
  tplPick.addEventListener("change", fillTpl);
  fillTpl();
  return [
    h("div.two",
      h("section", h("h2", "Business details on quotes"), h("form",
        input("Business name", "name", s.business.name), input("Legal name on invoices (sole trader: “Your Name trading as East Yorkshire Renovation”)", "legalName", s.business.legalName), input("Phone", "phone", s.business.phone), input("Email shown", "email", s.business.email), input("Address", "address", s.business.address),
        input("VAT number (leave empty if not VAT registered)", "vatNumber", s.business.vatNumber, { placeholder: "GB123456789" }), input("Signed off by", "signOff", s.business.signOff),
        input("Replies go to (empty = the sending address)", "replyTo", s.business.replyTo, { type: "email" }), h("p"), h("button", "Save", { type: "submit" }),
        { onsubmit: save((f) => ({ business: f })) })),
      h("section", h("h2", "Bank details for invoices"), h("p.small", "Kept in the private store, never in the website's code. Shown on invoices only."), h("form",
        input("Account name", "accountName", s.bank.accountName), input("Sort code", "sortCode", s.bank.sortCode, { inputmode: "numeric" }), input("Account number", "accountNumber", s.bank.accountNumber, { inputmode: "numeric" }), h("p"), h("button", "Save", { type: "submit" }),
        { onsubmit: save((f) => ({ bank: f })) }),
        h("h3", "Quotes"), h("form", input("Quotes are valid for (days)", "validityDays", s.quotes.validityDays, { type: "number", min: 1, max: 365 }),
          input("Standard payment terms (filled in on every new quote; you can change them on each quote)", "paymentTerms", s.quotes.paymentTerms, { rows: 5, placeholder: "e.g. Payment by bank transfer. Each stage payment is due within 7 days of our invoice. Materials ordered specially for your job are paid for in advance." }),
          input("Standard payment stages (one per line, adding up to 100%; leave empty for none)", "defaultStages", s.quotes.defaultStages.map((st) => `${st.label} ${st.percent}%`).join("\n"), { rows: 5, placeholder: "Deposit 10%\nOn starting 40%\nOn completion 50%" }),
          h("p.small", "These only fill in new quotes. Quotes you've already made keep their own terms."),
          h("button", "Save", { type: "submit" }), { onsubmit: save((f) => ({ quotes: f })) }),
        h("h3", "Invoices"), h("form", input("Payment terms (days)", "dueDays", s.invoices.dueDays, { type: "number", min: 0, max: 120 }),
          { onsubmit: save((f) => ({ invoices: { dueDays: f.dueDays }})) }))),
    h("section", h("h2", "Email wording"), h("p.small", "Placeholders: {firstName} {number} {total} {validUntil} {link} {business} {signOff} {phone}; for invoices also {balance} {dueDate} {daysOverdue} {bankDetails} {interestLine}. Keep {link} in every message. {interestLine} is only filled in for business customers from 14 days overdue."),
      h("label", "Email", tplPick), edited, h("form", h("label", "Subject", subject), h("label", "Message", body), h("div.actions", h("button", "Save wording", { type: "submit" }),
        h("button.quiet", "Back to the standard wording", { type: "button", onclick: async () => { try { await ctx.api("settings", { edits: { template: { key: tplPick.value, reset: true } } }); ctx.tell("Standard wording restored."); ctx.load(); } catch (e) { ctx.tell(e.message, true); } } })),
        { onsubmit: save(() => ({ template: { key: tplPick.value, subject: subject.value, body: body.value } }), "Wording saved.") })),
    apiSection(),
    ctx.state.docs.quotes.some((q) => q.title === "Loft conversion — Chestnut Lodge") ? null : h("section", h("h2", "One-off: Christina Beech"),
      h("p.small", "Adds Christina Beech's loft conversion (Chestnut Lodge, Walkington) to her existing enquiry, marks it qualified at £98,000, and makes the draft quote. Nothing is emailed. Safe to press twice."),
      h("button.quiet", "Add Christina's enquiry and draft quote", { type: "button", onclick: async () => { try { const r = await ctx.api("seed-christina"); ctx.tell(`Done: enquiry ${r.lead.id}${r.createdLead ? " (new)" : " (updated)"}, draft quote ${r.quote.number}.`); ctx.load(); } catch (e) { ctx.tell(e.message, true); } } })),
  ].filter(Boolean);
}

// --- API keys for assistants -------------------------------------------------------
function apiSection() {
  const st = ctx.state;
  const out = h("div");
  const label = h("input", { name: "label", value: "Cocka", maxLength: 40, required: true });
  const show = (key, entry) => out.replaceChildren(h("div.card.banner",
    h("p", h("strong", `New key for ${entry.label}. Copy it now: it won't be shown again.`)),
    h("p", h("input", { readOnly: true, value: key, onfocus: (e) => e.target.select(), "aria-label": "New API key", style: "width:100%;font-family:monospace" })),
    h("div.actions", h("button.quiet", "Copy", { type: "button", onclick: async (e) => { await navigator.clipboard.writeText(key); e.target.textContent = "Copied"; } })),
    h("p.small", "Pass it to the assistant through its secure settings or password store, not in a chat or email. It sends it with every request as:"),
    h("pre", `Authorization: Bearer ${key.slice(0, 14)}…`)));
  const keys = st.apiKeys || [];
  if (st.via?.apiKey) return h("section", h("h2", "API access"), h("p.small", `You're using the API key “${st.via.apiKey}”. Keys can only be managed by signing in to the dashboard.`));
  return h("section", h("h2", "API access for assistants"),
    h("p.small", "An API key lets an assistant such as Cocka use this dashboard without the emailed sign-in link: read enquiries, quotes and invoices, and make the same changes you can, including sending quotes and invoices. Keys can't make or turn off keys. Treat a key like a password; turn it off here if it might have been seen."),
    keys.length ? table(["Name", "Ends", "Made", "Last used", ""], keys.map((k) => [k.label, `…${k.hint}`, day(k.createdAt), k.lastUsedAt ? when(k.lastUsedAt) : "Not yet",
      h("button.danger", "Turn off", { type: "button", onclick: async (e) => { if (e.target.dataset.sure !== "yes") { e.target.dataset.sure = "yes"; e.target.textContent = "Turn off for good?"; return; } try { await ctx.api("admin-key-off", { keyId: k.id }); ctx.tell(`Key for ${k.label} turned off.`); ctx.load(); } catch (er) { ctx.tell(er.message, true); } } })])) : h("p.small", "No keys yet."),
    h("form", h("div.row", h("label", "Who it's for", label)), h("button", "Make a new key", { type: "submit" }),
      h("p.small", "Making a key with the same name as an existing one replaces it, and the old one stops working at once."),
      { onsubmit: async (e) => { e.preventDefault(); try { const { key, entry } = await ctx.api("admin-key", { label: label.value }); await ctx.load(); show(key, entry); document.getElementById("api-new")?.replaceWith(out); out.scrollIntoView({ block: "center" }); } catch (er) { ctx.tell(er.message, true); } } }),
    h("div", { id: "api-new" }, out),
    h("h3", "What keys have done"),
    (st.apiLog || []).length ? h("div.scroll", table(["When", "Key", "Action", "Record", "IP"], st.apiLog.map((x) => [when(x.at), x.key, x.action || x.method, x.id || "", x.ip || ""]))) : h("p.small", "Nothing yet."));
}

// --- Invoices ------------------------------------------------------------------
const INV = { draft: "Draft", sent: "Sent", opened: "Opened", "part-paid": "Part paid", paid: "Paid", overdue: "Overdue", void: "Cancelled" };
export function invoiceTag(i) {
  const st = i.statusNow;
  const label = st === "opened" ? (i.opened.startsWith("opened (page)") ? "Opened (page)" : "Opened (email)") : st === "overdue" ? `Overdue ${i.daysOverdue} day${i.daysOverdue === 1 ? "" : "s"}` : INV[st];
  const cls = { paid: "span.tag.good", overdue: "span.tag.bad", void: "span.tag.bad" }[st] || "span.tag";
  return [h(cls, label), st === "overdue" && i.paid > 0 ? h("span.tag", "Part paid") : null, i.reminders.paused ? h("span.tag", "Reminders paused") : null, i.test ? h("span.tag", "Test") : null];
}
const invoicesFor = (f) => { const list = ctx.state.docs.invoices.filter(f); return list.length ? h("ul.plain", list.map((i) => h("li", h("button.link", `${i.number}, ${gbp(i.total)}`, { type: "button", onclick: () => openInvoice(i) }), " ", invoiceTag(i)))) : null; };
async function makeInvoice(data) {
  try { const { invoice } = await ctx.api("invoice-create", data); await ctx.load(); openInvoice(invoice); }
  catch (e) { ctx.tell(e.message, true); }
}
export const invoicesForLead = (lead) => ctx.state.docs.invoices.filter((i) => i.leadId === lead.id);

export function invoicesTab() {
  const { docs } = ctx.state;
  const r = docs.invoiceReport;
  const rows = docs.invoices.slice(0, 300).map((i) => h("tr",
    h("td", h("button.link", `${i.number} ${i.customer.name}`, { type: "button", onclick: () => openInvoice(i) }), h("div.small", i.title || "")),
    h("td.n", gbp(i.total)), h("td.n", gbp(i.balance)), h("td", invoiceTag(i)), h("td", i.dueDate ? day(i.dueDate) : "Not sent"),
    h("td", i.reminders.sent.filter((x) => !x.skipped).length || "–")));
  return [
    h("div.two",
      h("section", h("h2", "Money owed"), h("div.big", gbp(r.outstanding)), h("p", `${r.outstandingCount} unpaid invoice${r.outstandingCount === 1 ? "" : "s"}, of which ${gbp(r.overdue)} is overdue.`),
        table(["Overdue by", "Invoices", "Amount"], Object.entries(r.overdueBuckets).map(([k, v]) => [k, v.count, gbp(v.value)])),
        h("p", `Received in the last 30 days: ${gbp(r.paid30)}. Drafts not sent: ${r.drafts}.`)),
      h("section", h("h2", "Reminders"),
        h("p", `Due today: ${r.remindersDueToday}. Sent in the last 7 days: ${r.remindersSent7}.`),
        h("p.small", `Unpaid invoices get reminders ${docs.reminderSchedule.join(", ")}, getting firmer as they go. They stop when the invoice is paid, cancelled or paused, or the customer uses the stop link. For business customers, the 14 and 30 day reminders mention statutory late-payment interest (8% above the Bank of England base rate); that law doesn't cover homeowners, so their reminders don't.`),
        h("p.small", "Payments are marked by hand: open the invoice and add each payment. It's added to the enquiry too, so “Money received” on the Enquiries tab includes it."))),
    h("section", h("div.head", h("h2", "Invoices"), h("button", "New invoice", { type: "button", onclick: () => makeInvoice({ input: { customer: { name: "New customer" } } }) })),
      docs.invoices.length ? h("div.scroll", h("table", h("thead", h("tr", ["Invoice", "Total", "Balance", "Status", "Due", "Reminders"].map((t, i) => h(i === 1 || i === 2 ? "th.n" : "th", t, { scope: "col" })))), h("tbody", rows)))
        : h("p.small", "No invoices yet. Make one from an accepted quote (open the quote), or press New invoice.")),
    automationSection(),
    sendLog(),
  ];
}

export function openInvoice(inv) {
  const { panel } = ctx;
  const draft = inv.status === "draft";
  const err = h("p.error.tag.bad", { hidden: true, role: "alert" });
  const fail = (m) => { err.textContent = m; err.hidden = false; err.scrollIntoView({ block: "center" }); };
  const itemsBox = h("div");
  const row = (it = { description: "", qty: 1, unit: "item", unitPrice: 0 }) => {
    const r = h("div.row.item",
      h("label", "Description", h("textarea", { rows: 2, value: it.description, "data-k": "description", disabled: !draft })),
      h("label", "Qty", h("input", { type: "number", step: "any", min: 0, value: it.qty, "data-k": "qty", disabled: !draft })),
      h("label", "Unit", h("input", { value: it.unit, "data-k": "unit", disabled: !draft })),
      h("label", "Price each (£)", h("input", { type: "number", step: "any", value: it.unitPrice, "data-k": "unitPrice", disabled: !draft })),
      draft ? h("button.link", "Remove line", { type: "button", onclick: () => r.remove() }) : h("span"));
    return r;
  };
  itemsBox.append(...inv.items.map(row));
  const read = () => [...itemsBox.children].map((r) => Object.fromEntries([...r.querySelectorAll("[data-k]")].map((i) => [i.dataset.k, i.value])));
  const vat = h("select", { name: "vatRate", disabled: !draft }, [["20", "20% VAT"], ["5", "5% VAT"], ["0", "No VAT"]].map(([v, t]) => h("option", t, { value: v, selected: String(inv.vatRate) === v })));
  const form = h("form",
    h("h3", "Customer"),
    h("div.row", input("Name", "name", inv.customer.name, { required: true }), input("Email", "email", inv.customer.email, { type: "email" }), input("Phone", "phone", inv.customer.phone), input("Postcode", "postcode", inv.customer.postcode)),
    input("Address", "address", inv.customer.address, { rows: 2 }),
    h("label.tick", h("input", { type: "checkbox", name: "business", checked: inv.customer.business }), " This customer is a business (statutory late-payment interest can be mentioned from 14 days overdue)"),
    h("h3", "Invoice"), input("Heading", "title", inv.title), itemsBox,
    draft ? h("button.quiet", "Add a line", { type: "button", onclick: () => itemsBox.append(row()) }) : h("p.small", "Amounts can't change once an invoice is sent. Cancel it and make a new one if they're wrong."),
    h("div.row", h("label", "VAT", vat), draft ? input("Payment terms (days)", "dueDays", inv.dueDays, { type: "number", min: 0, max: 120 }) : input("Due date", "dueDate", inv.dueDate, { type: "date" })),
    input("Notes (shown to the customer)", "notes", inv.notes, { rows: 3 }),
    inv.status === "void" ? h("p.small", "This invoice is cancelled.") : h("div.actions", h("button", "Save", { type: "submit" }), draft ? h("button.quiet", "Save and email to customer", { type: "button", onclick: () => save(true) }) : null),
    { onsubmit: (e) => { e.preventDefault(); save(false); } });
  async function save(andSend) {
    const f = Object.fromEntries(new FormData(form));
    const edits = { customer: { name: f.name, email: f.email, phone: f.phone, postcode: f.postcode, address: f.address, business: Boolean(f.business) }, title: f.title, notes: f.notes, ...(draft ? { items: read(), vatRate: Number(vat.value), dueDays: Number(f.dueDays) } : f.dueDate && f.dueDate !== inv.dueDate ? { dueDate: f.dueDate } : {}) };
    try {
      let { invoice } = await ctx.api("invoice-edit", { id: inv.id, edits });
      if (andSend) ({ invoice } = await ctx.api("invoice-send", { id: inv.id }));
      ctx.tell(andSend ? `Invoice ${invoice.number} emailed to ${invoice.customer.email}.` : "Saved.");
      await ctx.load(); openInvoice(invoice);
    } catch (e) { fail(e.message); }
  }
  const act = (label, action, data, cls = "button.quiet", done = "Saved.") => h(cls, label, { type: "button", onclick: async () => { try { const { invoice } = await ctx.api(action, { id: inv.id, ...data }); ctx.tell(done); await ctx.load(); openInvoice(invoice); } catch (e) { fail(e.message); } } });
  const payForm = h("form", h("div.row", input("Amount received (£)", "amount", "", { type: "number", step: "any", min: 0, required: true }), input("Date", "on", new Date().toISOString().slice(0, 10), { type: "date" }), input("How", "method", "Bank transfer")), h("button.quiet", "Record payment", { type: "submit" }),
    { onsubmit: async (e) => { e.preventDefault(); try { const { invoice } = await ctx.api("invoice-payment", { id: inv.id, ...Object.fromEntries(new FormData(e.target)) }); ctx.tell("Payment recorded."); await ctx.load(); openInvoice(invoice); } catch (er) { fail(er.message); } } });
  const quote = inv.quoteId && ctx.state.docs.quotes.find((q) => q.id === inv.quoteId);
  panel.replaceChildren(...[
    h("div.head", h("h2", `Invoice ${inv.number}: ${inv.customer.name}`, { id: "panel-title" }), h("button.quiet", "Close", { type: "button", onclick: () => panel.close() })),
    err, h("p", invoiceTag(inv)),
    h("p", `Total ${gbp(inv.total)}, paid ${gbp(inv.paid)}, balance `, h("strong", gbp(inv.balance)), inv.dueDate ? `, due ${day(inv.dueDate)}` : ""),
    quote ? h("p", "From quote ", h("button.link", quote.number, { type: "button", onclick: () => openQuote(quote) }), inv.stage ? ` (${inv.stage.label}, ${inv.stage.percent}%)` : "") : null,
    h("div.actions", h("a.quiet", "View PDF", { href: `/api/admin?action=invoice-pdf&id=${inv.id}`, target: "_blank", rel: "noopener" }), inv.linkUrl ? h("a.quiet", "Open the customer page", { href: inv.linkUrl, target: "_blank", rel: "noopener" }) : null),
    inv.status === "sent" ? [h("h3", "Payments"),
      inv.payments.length ? h("ul.plain", inv.payments.map((p) => h("li", `${gbp(p.amount / 100)} on ${day(p.on)} (${p.method}) `, h("button.link", "Remove", { type: "button", onclick: async () => { try { const { invoice } = await ctx.api("invoice-payment-remove", { id: inv.id, paymentId: p.id }); await ctx.load(); openInvoice(invoice); } catch (e) { fail(e.message); } } })))) : h("p.small", "No payments recorded yet."),
      inv.balance > 0 ? payForm : null,
      h("div.actions", act(inv.reminders.paused ? "Restart reminders" : "Pause reminders", "invoice-edit", { edits: { paused: !inv.reminders.paused } }),
        inv.paid === 0 ? h("button.danger", "Cancel this invoice", { type: "button", onclick: async (e) => { if (e.target.dataset.sure !== "yes") { e.target.dataset.sure = "yes"; e.target.textContent = "Cancel it for good? The number stays on record."; return; } try { const { invoice } = await ctx.api("invoice-edit", { id: inv.id, edits: { void: true } }); ctx.tell("Invoice cancelled."); await ctx.load(); openInvoice(invoice); } catch (er) { fail(er.message); } } }) : null),
      inv.link ? [h("p", "Customer link: ", h("input", { readOnly: true, value: inv.linkUrl, onfocus: (e) => e.target.select(), "aria-label": "Customer link" })), h("p.small", `Works until ${day(inv.link.expiresOn)}.`), h("div.actions", act("Make a new link (old one stops)", "invoice-link", { renew: true }), act("Turn the link off", "invoice-link", { revoke: true }, "button.danger"))] : act("Make a new link", "invoice-link", { renew: true })] : null,
    form,
    h("h3", "Views"), inv.views.length ? h("ul.plain", inv.views.map((v) => h("li", `${when(v.at)}: ${v.via === "page" ? "opened the invoice page" : "email loaded (may be automatic)"}, ${v.device}`))) : h("p.small", "Not opened yet."),
    h("h3", "History"), h("ul.plain.log", [...inv.history].reverse().map((x) => h("li", `${when(x.at)}: ${x.text}`))),
    draft ? h("button.danger", "Delete this draft", { type: "button", onclick: async (e) => { if (e.target.dataset.sure !== "yes") { e.target.dataset.sure = "yes"; e.target.textContent = "Delete for good?"; return; } try { await ctx.api("invoice-delete", { id: inv.id }); panel.close(); ctx.tell("Draft deleted."); ctx.load(); } catch (er) { fail(er.message); } } }) : null,
  ].flat(3).filter(Boolean));
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}

// --- Contracts ------------------------------------------------------------------
const contractsFor = (f) => { const list = ctx.state.docs.contracts.filter(f); return list.length ? h("ul.plain", list.map((c) => h("li", h("button.link", `${c.number}, ${ctx.state.docs.contractStatuses[c.status]}`, { type: "button", onclick: () => openContract(c) })))) : null; };
async function makeContract(data) {
  try { const { contract } = await ctx.api("contract-create", data); await ctx.load(); openContract(contract); }
  catch (e) { ctx.tell(e.message, true); }
}
async function uploadPdf(file, headers) {
  if (!file) throw new Error("Choose a PDF file first.");
  if (file.size > 4 * 1024 * 1024) throw new Error("PDFs must be under 4MB.");
  const res = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/pdf", ...headers }, body: file });
  const reply = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(reply.error || "The upload didn't work.");
  return reply;
}

export function contractsTab() {
  const { docs } = ctx.state;
  const file = h("input", { type: "file", accept: "application/pdf,.pdf", required: true });
  const title = h("input", { name: "title", required: true, placeholder: "e.g. JCT Minor Works Building Contract 2024" });
  const form = h("select", Object.entries(docs.contractForms).map(([k, v]) => h("option", v, { value: k })));
  const rows = docs.contracts.map((c) => h("tr",
    h("td", h("button.link", `${c.number} ${c.employer.name}`, { type: "button", onclick: () => openContract(c) })),
    h("td.n", c.contractSum === null ? "–" : gbp(c.contractSum)), h("td", h(c.status === "signed" || c.status === "complete" ? "span.tag.good" : c.status === "cancelled" ? "span.tag.bad" : "span.tag", docs.contractStatuses[c.status])),
    h("td", c.startDate ? day(c.startDate) : "–"), h("td", c.completionDate ? day(c.completionDate) : "–"), h("td", c.signedFileId ? "Uploaded" : "–")));
  return [
    h("section", h("h2", "Contract forms library"),
      h("p.small", "Upload your own purchased JCT contract PDFs (for example Minor Works, Intermediate, or Home Owner/Occupier). JCT wording is copyright, so the site never writes it: it keeps your copies and prepares a summary of each job's details for you to copy into the form."),
      docs.library.length ? table(["Form", "Type", "Uploaded", ""], docs.library.map((l) => [h("a", l.title, { href: `/api/admin?action=contract-file&id=${l.fileId}` }), docs.contractForms[l.form], day(l.uploadedAt), h("button.link", "Remove", { type: "button", onclick: async () => { try { await ctx.api("library-remove", { libraryId: l.id }); ctx.tell("Removed from the library."); ctx.load(); } catch (e) { ctx.tell(e.message, true); } } })])) : h("p.small", "No forms uploaded yet."),
      h("form", h("div.row", h("label", "Name", title), h("label", "Type", form), h("label", "PDF (under 4MB)", file)), h("button.quiet", "Upload to the library", { type: "submit" }),
        { onsubmit: async (e) => { e.preventDefault(); try { await uploadPdf(file.files[0], { "x-upload": "library", "x-title": encodeURIComponent(title.value), "x-form": form.value }); ctx.tell("Uploaded."); ctx.load(); } catch (er) { ctx.tell(er.message, true); } } })),
    h("section", h("div.head", h("h2", "Contracts"), h("button", "New contract record", { type: "button", onclick: () => makeContract({ input: { employerName: "New customer" } }) })),
      h("p.small", "Usually made from an accepted quote (open the quote, then “Create a contract record”), so the customer, works, sum and payment stages are filled in."),
      docs.contracts.length ? h("div.scroll", h("table", h("thead", h("tr", ["Contract", "Sum", "Status", "Start", "Completion", "Signed copy"].map((t, i) => h(i === 1 ? "th.n" : "th", t, { scope: "col" })))), h("tbody", rows))) : h("p.small", "No contract records yet."),
      h("p.small", "Signing is recorded here, not done online: get the JCT form signed in person or by your usual method, then upload the signed copy and the date. Online e-signing services such as DocuSign or Adobe Acrobat Sign are paid, and aren't connected.")),
  ];
}

export function openContract(c) {
  const { panel } = ctx;
  const { docs } = ctx.state;
  const err = h("p.error.tag.bad", { hidden: true, role: "alert" });
  const fail = (m) => { err.textContent = m; err.hidden = false; err.scrollIntoView({ block: "center" }); };
  const sel = (label, name, value, opts) => h("label", label, h("select", { name }, opts.map(([v, t]) => h("option", t, { value: v, selected: v === value }))));
  const signed = h("input", { type: "file", accept: "application/pdf,.pdf" });
  const form = h("form",
    h("div.row", sel("Status", "status", c.status, Object.entries(docs.contractStatuses)), sel("Form of contract", "form", c.form, Object.entries(docs.contractForms)),
      sel("Your copy from the library", "libraryId", c.libraryId || "", [["", "None chosen"], ...docs.library.map((l) => [l.id, l.title])])),
    h("div.row", input("Employer (customer)", "employerName", c.employer.name, { required: true }), input("Contractor", "contractorName", c.contractor.name)),
    h("div.row", input("Employer's address", "employerAddress", c.employer.address, { rows: 2 }), input("Contractor's address", "contractorAddress", c.contractor.address, { rows: 2 })),
    input("Site of the works", "worksSite", c.worksSite, { rows: 2 }), input("The works", "works", c.works, { rows: 5 }),
    h("div.row", input("Contract sum (£)", "contractSum", c.contractSum ?? "", { type: "number", step: "any", min: 0 }), h("label.tick", h("input", { type: "checkbox", name: "vatIncluded", checked: c.vatIncluded }), " Sum includes VAT")),
    h("div.row", input("Start date", "startDate", c.startDate, { type: "date" }), input("Completion date", "completionDate", c.completionDate, { type: "date" }), input("Date signed", "signedDate", c.signedDate, { type: "date" })),
    input("Notes", "notes", c.notes, { rows: 3 }),
    h("div.actions", h("button", "Save", { type: "submit" })),
    { onsubmit: async (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.target));
      try { const { contract } = await ctx.api("contract-edit", { id: c.id, edits: { ...f, vatIncluded: Boolean(f.vatIncluded) } }); ctx.tell("Saved."); await ctx.load(); openContract(contract); } catch (er) { fail(er.message); }
    } });
  const quote = c.quoteId && docs.quotes.find((q) => q.id === c.quoteId);
  panel.replaceChildren(...[
    h("div.head", h("h2", `Contract ${c.number}: ${c.employer.name}`, { id: "panel-title" }), h("button.quiet", "Close", { type: "button", onclick: () => panel.close() })),
    err, h("p", h("span.tag", docs.contractStatuses[c.status]), c.signedFileId ? h("span.tag.good", "Signed copy uploaded") : null),
    quote ? h("p", "From quote ", h("button.link", quote.number, { type: "button", onclick: () => openQuote(quote) })) : null,
    h("div.actions",
      h("a.quiet", "Contract particulars summary (PDF)", { href: `/api/admin?action=contract-summary&id=${c.id}`, target: "_blank", rel: "noopener" }),
      c.libraryId ? h("a.quiet", "Your blank form", { href: `/api/admin?action=contract-file&id=${(docs.library.find((l) => l.id === c.libraryId) || {}).fileId}` }) : null,
      c.signedFileId ? h("a.quiet", "Download the signed copy", { href: `/api/admin?action=contract-file&id=${c.signedFileId}` }) : null),
    h("p.small", "The summary lists the agreed details from your records for copying into the JCT form. It isn't a contract and contains no JCT wording."),
    form,
    h("h3", "Signed copy"), h("form", h("label", c.signedFileId ? "Replace the signed copy (PDF, under 4MB)" : "Upload the signed copy (PDF, under 4MB)", signed), h("button.quiet", "Upload", { type: "submit" }),
      { onsubmit: async (e) => { e.preventDefault(); try { const { contract } = await uploadPdf(signed.files[0], { "x-upload": "signed", "x-contract": c.id }); ctx.tell("Signed copy uploaded."); await ctx.load(); openContract(contract); } catch (er) { fail(er.message); } } }),
    h("h3", "History"), h("ul.plain.log", [...c.history].reverse().map((x) => h("li", `${when(x.at)}: ${x.text}`))),
    c.status === "draft" && !c.signedFileId ? h("button.danger", "Delete this record", { type: "button", onclick: async (e) => { if (e.target.dataset.sure !== "yes") { e.target.dataset.sure = "yes"; e.target.textContent = "Delete for good?"; return; } try { await ctx.api("contract-delete", { id: c.id }); panel.close(); ctx.tell("Deleted."); ctx.load(); } catch (er) { fail(er.message); } } }) : null,
  ].flat(3).filter(Boolean));
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
