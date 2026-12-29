// Business settings for quotes, invoices and automated emails, kept in the
// private store (settings/business.json) and edited in the dashboard. Bank
// details live only here, never in the repo. Anything not saved falls back to
// the defaults below, so new template wording reaches David unless he has
// edited that template himself.
import { readJson, updateJson } from "./store.js";
import { line, text } from "./form.js";

const PATH = "settings/business.json";

export const TEMPLATE_KEYS = {
  quoteSend: "Quote: first email",
  quoteFollow1: "Quote: first follow-up",
  quoteFollow2: "Quote: second follow-up",
  quoteFollow3: "Quote: last follow-up",
  invoiceSend: "Invoice: first email",
  invoiceBefore: "Invoice: 3 days before due",
  invoiceDue: "Invoice: on the due date",
  invoiceOverdue7: "Invoice: 7 days overdue",
  invoiceOverdue14: "Invoice: 14 days overdue",
  invoiceOverdue30: "Invoice: 30 days overdue",
};

// Quotes: {firstName} {number} {total} {validUntil} {link} {business} {signOff} {phone}
// Invoices also: {balance} {dueDate} {daysOverdue} {bankDetails} {interestLine}
// {interestLine} is empty unless the customer is a business and the invoice is
// at least 14 days overdue (the Late Payment of Commercial Debts (Interest)
// Act 1998 only covers business-to-business debts, not homeowners).
export const DEFAULT_TEMPLATES = {
  quoteSend: {
    subject: "Your quotation from East Yorkshire Renovation ({number})",
    body: "Dear {firstName},\n\nThank you for asking us to quote. Your quotation {number} is attached and you can also view it online here:\n\n{link}\n\nThe total is {total}, and the quotation is valid until {validUntil}. If you'd like to go ahead, you can accept it on that page, or just reply to this email. If anything isn't clear, or you'd like something changed, let me know.\n\nKind regards,\n\n{signOff}\n{business}\n{phone}",
  },
  quoteFollow1: {
    subject: "Your quotation {number}",
    body: "Dear {firstName},\n\nI hope you're well. I just wanted to check that our quotation {number} reached you safely. You can view it here:\n\n{link}\n\nIf you have any questions about it, I'm happy to talk them through.\n\nKind regards,\n\n{signOff}\n{business}\n{phone}",
  },
  quoteFollow2: {
    subject: "Any questions about quotation {number}?",
    body: "Dear {firstName},\n\nI'm following up on our quotation {number} for {total}. If it would help to go through anything, or if you'd like us to look at a different option, just reply or give me a call.\n\n{link}\n\nKind regards,\n\n{signOff}\n{business}\n{phone}",
  },
  quoteFollow3: {
    subject: "Quotation {number}: valid until {validUntil}",
    body: "Dear {firstName},\n\nThis is a last note about our quotation {number}, which is valid until {validUntil}. If you've decided not to go ahead, that's no problem at all, and a quick reply would help us plan. If you'd like to proceed, you can accept it here:\n\n{link}\n\nThis is the last reminder we'll send about this quotation.\n\nKind regards,\n\n{signOff}\n{business}\n{phone}",
  },
  invoiceSend: {
    subject: "Invoice {number} from East Yorkshire Renovation",
    body: "Dear {firstName},\n\nPlease find attached invoice {number} for {total}, due by {dueDate}. You can also view it online here:\n\n{link}\n\nPayment by bank transfer to:\n{bankDetails}\nPlease use {number} as the payment reference.\n\nThank you for choosing us.\n\nKind regards,\n\n{signOff}\n{business}\n{phone}",
  },
  invoiceBefore: {
    subject: "Invoice {number} is due on {dueDate}",
    body: "Dear {firstName},\n\nJust a friendly reminder that invoice {number} for {balance} is due on {dueDate}. You can view it here:\n\n{link}\n\nPayment by bank transfer to:\n{bankDetails}\nReference: {number}\n\nIf you've already paid, thank you, and please ignore this email.\n\nKind regards,\n\n{signOff}\n{business}\n{phone}",
  },
  invoiceDue: {
    subject: "Invoice {number} is due today",
    body: "Dear {firstName},\n\nInvoice {number} for {balance} is due for payment today. You can view it here:\n\n{link}\n\nPayment by bank transfer to:\n{bankDetails}\nReference: {number}\n\nIf you've already paid, thank you, and please ignore this email.\n\nKind regards,\n\n{signOff}\n{business}\n{phone}",
  },
  invoiceOverdue7: {
    subject: "Invoice {number}: payment overdue",
    body: "Dear {firstName},\n\nOur records show that invoice {number} was due on {dueDate} and {balance} is still outstanding. If you've paid in the last few days, thank you, and please ignore this. If there's a problem with the invoice or the work, please let me know so we can sort it out.\n\n{link}\n\nPayment by bank transfer to:\n{bankDetails}\nReference: {number}\n\nKind regards,\n\n{signOff}\n{business}\n{phone}",
  },
  invoiceOverdue14: {
    subject: "Invoice {number}: now {daysOverdue} days overdue",
    body: "Dear {firstName},\n\nInvoice {number} is now {daysOverdue} days overdue, with {balance} outstanding. Please arrange payment as soon as possible, or contact me if you'd like to agree a payment plan.\n\n{interestLine}{link}\n\nPayment by bank transfer to:\n{bankDetails}\nReference: {number}\n\nKind regards,\n\n{signOff}\n{business}\n{phone}",
  },
  invoiceOverdue30: {
    subject: "Invoice {number}: final reminder",
    body: "Dear {firstName},\n\nInvoice {number} is now {daysOverdue} days overdue, and {balance} remains unpaid despite our earlier reminders. Please pay within 7 days, or contact me before then to agree a payment plan. If we don't hear from you, we may need to take further steps to recover the amount owed.\n\n{interestLine}{link}\n\nPayment by bank transfer to:\n{bankDetails}\nReference: {number}\n\nKind regards,\n\n{signOff}\n{business}\n{phone}",
  },
};

export const DEFAULTS = {
  business: {
    name: "East Yorkshire Renovation",
    // A sole trader using a business name must show their own name on
    // invoices, e.g. "David Stark trading as East Yorkshire Renovation".
    legalName: "",
    phone: "07498 951487",
    email: "info@eastyorkshirerenovation.com",
    address: "Station Road, Hessle, HU13 0BG",
    vatNumber: "",
    signOff: "David Stark",
    replyTo: "",
  },
  bank: { accountName: "", sortCode: "", accountNumber: "" },
  // paymentTerms and defaultStages fill in each new quote, which can then be changed.
  quotes: { validityDays: 30, followUpDays: [3, 7, 14], linkDaysAfterExpiry: 60, paymentTerms: "", defaultStages: [] },
  invoices: { dueDays: 14, linkDaysAfterDue: 180 },
  automation: { mode: "dry-run", liveSince: null },
  templates: {},
};

const merge = (base, over) => {
  if (!over || typeof over !== "object" || Array.isArray(base)) return over ?? base;
  const out = { ...base };
  for (const [k, v] of Object.entries(over)) out[k] = base && typeof base[k] === "object" && !Array.isArray(base[k]) && base[k] !== null ? merge(base[k], v) : v;
  return out;
};

export async function getSettings() {
  const saved = (await readJson(PATH))?.data || {};
  const s = merge(DEFAULTS, saved);
  s.templates = Object.fromEntries(Object.keys(DEFAULT_TEMPLATES).map((k) => [k, { ...DEFAULT_TEMPLATES[k], ...(saved.templates?.[k] || {}), edited: Boolean(saved.templates?.[k]) }]));
  return s;
}

export class SettingsError extends Error {}

// Standard payment stages, written one per line as "Deposit 10%" or
// "Deposit: 10%". Empty means no standard stages.
export function parseStages(v) {
  const lines = (Array.isArray(v) ? v.map((s) => `${s.label} ${s.percent}%`) : String(v || "").split(/\r?\n/)).map((l) => l.trim()).filter(Boolean);
  if (lines.length > 20) throw new SettingsError("That's too many stages (20 at most).");
  const out = lines.map((l, i) => {
    const m = /^(.*?)[\s:–-]*(\d+(?:\.\d+)?)\s*%$/.exec(l);
    if (!m || !m[1].trim()) throw new SettingsError(`Stage ${i + 1} should look like "Deposit 10%".`);
    const percent = Number(m[2]);
    if (percent <= 0 || percent > 100) throw new SettingsError(`Stage ${i + 1} needs a percentage between 0 and 100.`);
    return { label: line(m[1], 120), percent };
  });
  const sum = Math.round(out.reduce((t, s) => t + s.percent, 0) * 100) / 100;
  if (out.length && sum !== 100) throw new SettingsError(`The stages add up to ${sum}%; they need to make 100%.`);
  return out;
}

// Applies edits from the dashboard. Only known fields are kept.
export async function saveSettings(edits) {
  return updateJson(PATH, (s) => {
    if (edits.business) {
      s.business = { ...(s.business || {}) };
      for (const k of Object.keys(DEFAULTS.business)) if (k in edits.business) s.business[k] = line(edits.business[k], 160);
      if (s.business.vatNumber && !/^(GB)?\s?\d{3}\s?\d{4}\s?\d{2}(\s?\d{3})?$/i.test(s.business.vatNumber)) throw new SettingsError("That doesn't look like a UK VAT number (GB followed by 9 digits).");
    }
    if (edits.bank) {
      const sort = line(edits.bank.sortCode, 12).replace(/[^\d]/g, "");
      const acc = line(edits.bank.accountNumber, 12).replace(/[^\d]/g, "");
      if (sort && sort.length !== 6) throw new SettingsError("A sort code has 6 digits.");
      if (acc && acc.length !== 8) throw new SettingsError("An account number has 8 digits.");
      s.bank = { accountName: line(edits.bank.accountName, 100), sortCode: sort ? `${sort.slice(0, 2)}-${sort.slice(2, 4)}-${sort.slice(4)}` : "", accountNumber: acc };
    }
    if (edits.quotes) {
      const q = edits.quotes;
      s.quotes = { ...(s.quotes || {}) };
      if (q.validityDays !== undefined) {
        const v = Number(q.validityDays);
        if (!Number.isInteger(v) || v < 1 || v > 365) throw new SettingsError("Validity must be between 1 and 365 days.");
        s.quotes.validityDays = v;
      }
      if (q.paymentTerms !== undefined) s.quotes.paymentTerms = text(q.paymentTerms, 2000);
      if (q.defaultStages !== undefined) s.quotes.defaultStages = parseStages(q.defaultStages);
    }
    if (edits.invoices) {
      const v = Number(edits.invoices.dueDays);
      if (!Number.isInteger(v) || v < 0 || v > 120) throw new SettingsError("Payment terms must be between 0 and 120 days.");
      s.invoices = { ...(s.invoices || {}), dueDays: v };
    }
    if (edits.template) {
      const { key, subject, body, reset } = edits.template;
      if (!TEMPLATE_KEYS[key]) throw new SettingsError("Unknown template.");
      s.templates = { ...(s.templates || {}) };
      if (reset) delete s.templates[key];
      else {
        if (!line(subject, 200) || !text(body, 5000)) throw new SettingsError("A template needs a subject and a message.");
        if (!/\{link\}/.test(body)) throw new SettingsError("Keep {link} in the message, so the customer can open the document.");
        s.templates[key] = { subject: line(subject, 200), body: text(body, 5000) };
      }
    }
    if (edits.automation) s.automation = { ...(s.automation || {}), ...edits.automation };
    return s;
  }, {});
}

// Fills {placeholders}. Unknown ones are left as they are, so a typo shows.
export const fill = (template, values) => template.replace(/\{(\w+)\}/g, (m, k) => (values[k] !== undefined && values[k] !== null ? String(values[k]) : m));
