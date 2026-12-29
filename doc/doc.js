// Shows a quote (or invoice) to the customer. The link's token is after the
// "#", so it isn't sent to servers in the page address. Everything from the
// server is put on the page as text, never as HTML.
const $ = (id) => document.getElementById(id);
const app = $("app");
const params = new URLSearchParams(location.hash.slice(1));
const token = params.get("t") || "";
const wantsStop = params.get("stop") === "1";

function h(spec, ...kids) {
  const [tag, ...classes] = spec.split(".");
  const el = document.createElement(tag || "div");
  if (classes.length) el.className = classes.join(" ");
  for (const k of kids.flat()) {
    if (k === null || k === undefined || k === false) continue;
    if (k instanceof Node || typeof k !== "object") el.append(k);
    else for (const [a, v] of Object.entries(k)) { if (a.startsWith("on")) el.addEventListener(a.slice(2), v); else if (a in el) el[a] = v; else el.setAttribute(a, v); }
  }
  return el;
}
const date = (d) => (d ? new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "");
function tell(msg, bad = false) { const m = $("message"); m.textContent = msg; m.className = bad ? "bad" : ""; m.hidden = !msg; }

async function call(action, data = {}) {
  const res = await fetch("/api/doc", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, token, ...data }) });
  if (action === "pdf" && res.ok) return res.blob();
  const reply = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(reply.error || "Something went wrong. Please try again, or call us on 07498 951487.");
  return reply;
}

function itemsTable(d) {
  return h("div.scroll", h("table",
    h("thead", h("tr", h("th", "Description", { scope: "col" }), h("th.n", "Qty", { scope: "col" }), h("th", "Unit", { scope: "col" }), h("th.n", "Price", { scope: "col" }), h("th.n", "Amount", { scope: "col" }))),
    h("tbody", d.items.map((i) => h("tr", h("td.pre", i.description), h("td.n", i.qty), h("td", i.unit), h("td.n", i.unitPrice), h("td.n", i.amount))))));
}
function totalsTable(d) {
  const rows = d.vatRate > 0 ? [["Subtotal", d.net], [`VAT at ${d.vatRate}%`, d.vat], ["Total including VAT", d.total, true]] : [["Total", d.total, true]];
  return h("table.totals", h("tbody", rows.map(([k, v, t]) => h(t ? "tr.total" : "tr", h("td", k), h("td.n", v)))));
}
const textCard = (title, body) => (body ? h("section.card", h("h2", title), h("p.pre", body)) : null);

function quoteActions(d) {
  if (d.acceptance) return h("section.card.banner.good", h("h2", "Thank you, you've accepted this quotation"), h("p", `Accepted by ${d.acceptance.name} on ${new Date(d.acceptance.at).toLocaleString("en-GB")}.`), h("p", "We'll be in touch to confirm the start date and the terms in writing before any work is booked."));
  if (d.declined) return h("section.card.banner", h("h2", "You've declined this quotation"), h("p", "Thank you for letting us know. If anything changes, just get in touch."));
  if (d.status === "expired") return h("section.card.banner.bad", h("h2", "This quotation has expired"), h("p", "Prices can change, so please contact us and we'll send you an up-to-date quotation."));
  const name = h("input", { type: "text", name: "name", autocomplete: "name", required: true });
  const agree = h("input", { type: "checkbox", required: true });
  const go = h("button", "Accept this quotation", { type: "submit" });
  const accept = h("form.card", h("h2", "Accept this quotation"),
    h("label", "Your full name", name),
    h("label.tick", agree, h("span", `I accept quotation ${d.number} for ${d.total}. I understand East Yorkshire Renovation will confirm the start date and the terms in writing before any work is booked.`)),
    go,
    { onsubmit: async (e) => {
      e.preventDefault();
      if (!name.value.trim() || !agree.checked) return tell("Please type your name and tick the box.", true);
      go.disabled = true;
      try { const { doc } = await call("accept", { name: name.value.trim(), agree: true }); tell("Thank you. Your acceptance has been recorded."); show(doc); }
      catch (err) { go.disabled = false; tell(err.message, true); }
    } });
  const reason = h("textarea", { rows: 3, name: "reason" });
  const decline = h("details.card", h("summary", "Not going ahead?"), h("p", "You don't have to give a reason, but it helps us."), h("label", "Reason (optional)", reason),
    h("button.quiet", "Decline this quotation", { type: "button", onclick: async (e) => {
      e.target.disabled = true;
      try { const { doc } = await call("decline", { reason: reason.value }); tell("Thank you for letting us know."); show(doc); }
      catch (err) { e.target.disabled = false; tell(err.message, true); }
    } }));
  return [accept, decline];
}

function invoiceCards(d) {
  const banner = d.status === "paid" ? h("section.card.banner.good", h("h2", "Paid in full. Thank you.")) :
    d.status === "void" ? h("section.card.banner.bad", h("h2", "This invoice has been cancelled"), h("p", "There's nothing to pay on it.")) :
    d.status === "overdue" ? h("section.card.banner.bad", h("h2", `Overdue: ${d.balance} was due by ${date(d.dueDate)}`), h("p", "If you've paid in the last few days, thank you. If there's a problem, please call us.")) : null;
  const pay = d.bank && d.bank.accountNumber ? h("section.card", h("h2", "How to pay"),
    h("p", `Amount due: `, h("strong", d.balance), d.dueDate ? ` by ${date(d.dueDate)}` : ""),
    h("p", "By bank transfer to:"), h("ul", h("li", `Account name: ${d.bank.accountName}`), h("li", `Sort code: ${d.bank.sortCode}`), h("li", `Account number: ${d.bank.accountNumber}`), h("li", `Reference: ${d.bank.reference}`)),
    h("p.small", "Please use the reference so we can match your payment.")) : null;
  return [banner, d.paid !== "£0.00" && d.status !== "void" ? h("section.card", h("p", `Paid so far: ${d.paid}. Balance: `, h("strong", d.balance))) : null, pay];
}

function stopCard() {
  return h("section.card.noprint", h("h2", "Reminder emails"), h("p", "We send a few reminders about this document. If you'd rather we didn't, you can stop them here."),
    h("button.quiet", "Stop reminders", { type: "button", onclick: async (e) => {
      e.target.disabled = true;
      try { await call("stop"); tell("Done. We won't send any more reminder emails about this."); e.target.closest("section").remove(); }
      catch (err) { e.target.disabled = false; tell(err.message, true); }
    } }));
}

function show(d) {
  document.title = `${d.kind === "quote" ? "Quotation" : "Invoice"} ${d.number} | East Yorkshire Renovation`;
  const head = h("section.card",
    h("h1", `${d.kind === "quote" ? "Quotation" : "Invoice"} ${d.number}`),
    d.title ? h("p", h("strong", d.title)) : null,
    h("p.meta", `For ${d.customer.name}${d.customer.postcode ? `, ${d.customer.postcode}` : ""}`),
    h("p.meta", [d.issuedOn ? `Dated ${date(d.issuedOn)}` : "", d.validUntil ? `Valid until ${date(d.validUntil)}` : "", d.dueDate ? `Due by ${date(d.dueDate)}` : ""].filter(Boolean).join(" · ")),
    d.business.legalName ? h("p.small", d.business.legalName) : null,
    d.business.vatNumber ? h("p.small", `VAT registration no. ${d.business.vatNumber}`) : null,
    h("div.actions.noprint", h("button.quiet", "Download PDF", { type: "button", onclick: async (e) => {
      e.target.disabled = true;
      try { const blob = await call("pdf"); const a = h("a", { href: URL.createObjectURL(blob), download: `${d.number}.pdf` }); document.body.append(a); a.click(); a.remove(); }
      catch (err) { tell(err.message, true); } finally { e.target.disabled = false; }
    } }), h("button.quiet", "Print", { type: "button", onclick: () => print() })));
  app.replaceChildren(...[
    head,
    h("section.card", h("h2", "What's included"), itemsTable(d), totalsTable(d)),
    d.stages?.length ? h("section.card", h("h2", "Payment stages"), h("ul", d.stages.map((s) => h("li", `${s.label}: ${s.percent}% (${s.amount})`)))) : null,
    textCard("Payment terms", d.paymentTerms), textCard("Notes", d.notes), textCard("Not included", d.exclusions),
    d.kind === "quote" ? quoteActions(d) : invoiceCards(d),
    wantsStop ? stopCard() : null,
    h("p.small", "Questions? Call or WhatsApp 07498 951487, or reply to our email."),
  ].flat().filter(Boolean));
}

history.replaceState(null, "", "/doc/" + (token ? `#t=${token}${wantsStop ? "&stop=1" : ""}` : ""));
if (!token) app.replaceChildren(h("section.card", h("h1", "This link is incomplete"), h("p", "Please open the link from our email again, or call us on 07498 951487.")));
else call("get").then(({ doc }) => show(doc)).catch((e) => app.replaceChildren(h("section.card.banner.bad", h("h1", "We couldn't open this document"), h("p", e.message))));
// Opening another of our links in the same tab only changes the part after
// the "#", which doesn't reload the page by itself.
addEventListener("hashchange", () => location.reload());
