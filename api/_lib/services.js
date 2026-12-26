// The services an enquiry can be about, and the value given to a new enquiry
// before anyone has spoken to the customer.
//
// `value` uses prices already published on the site and nothing else:
//   basis "fixed price"      the published price of that survey (high confidence)
//   basis "typical price"    the published EYR average (low confidence)
//   basis "bottom of guide"  the lowest figure in the published guide range (low)
// Services without a published price have no value until the owner adds one.
export const SERVICES = {
  "damp-survey": { label: "Damp survey", group: "damp", value: { amount: 119, basis: "fixed price" } },
  "pre-purchase-damp-survey": { label: "Pre-purchase damp survey", group: "damp", value: { amount: 119, basis: "fixed price" } },
  "landlord-damp-report": { label: "Landlord damp & mould report", group: "damp", value: { amount: 99, basis: "fixed price" } },
  "damp-proofing": { label: "Damp treatment or repairs", group: "damp" },
  "garage-conversion": { label: "Garage conversion", group: "garage", photos: true, value: { amount: 6000, basis: "bottom of guide" } },
  "conservatory-transformation": { label: "Conservatory transformation", group: "conservatory", photos: true, value: { amount: 5000, basis: "bottom of guide" } },
  bathroom: { label: "Bathroom", group: "bathroom", value: { amount: 6000, basis: "typical price" } },
  kitchen: { label: "Kitchen", group: "kitchen", value: { amount: 8500, basis: "typical price" } },
  orangery: { label: "Orangery", group: "orangery", value: { amount: 25000, basis: "bottom of guide" } },
  "water-treatment": { label: "Water treatment", group: "water", value: { amount: 1795, basis: "bottom of guide" } },
  "house-renovation": { label: "Full house renovation", group: "renovation" },
  "loft-conversion": { label: "Loft conversion", group: "loft" },
  "garden-room": { label: "Garden room", group: "garden-room" },
  "outdoor-kitchen": { label: "Outdoor kitchen", group: "outdoor-kitchen" },
  plastering: { label: "Plastering", group: "plastering" },
  decorating: { label: "Decorating", group: "decorating" },
  electrical: { label: "Electrical work", group: "electrical" },
  joinery: { label: "Joinery", group: "joinery" },
  other: { label: "Something else", group: "other" },
};

// Budget bands offered on the estimate form. The value is the bottom of the
// band the customer chose, so the pipeline is never flattered.
export const BUDGETS = {
  unsure: { label: "Not sure yet" },
  "under-5000": { label: "Under £5,000", amount: 2500 },
  "5000-10000": { label: "£5,000 to £10,000", amount: 5000 },
  "10000-15000": { label: "£10,000 to £15,000", amount: 10000 },
  "15000-25000": { label: "£15,000 to £25,000", amount: 15000 },
  "25000-50000": { label: "£25,000 to £50,000", amount: 25000 },
  "over-50000": { label: "Over £50,000", amount: 50000 },
};

export const TIMESCALES = {
  asap: "As soon as possible",
  "1-3-months": "In the next 1 to 3 months",
  "3-6-months": "In 3 to 6 months",
  later: "Later than 6 months",
  unsure: "Not sure yet",
};

export const CONTACT_METHODS = { phone: "Phone call", whatsapp: "WhatsApp or text", email: "Email" };

const has = (o, k) => typeof k === "string" && Object.hasOwn(o, k);
export const isService = (k) => has(SERVICES, k);
export const isBudget = (k) => has(BUDGETS, k);
export const isTimescale = (k) => has(TIMESCALES, k);
export const isContactMethod = (k) => has(CONTACT_METHODS, k);

// Page slugs and labels used in links across the site -> service key.
const HINTS = [
  [/landlord/, "landlord-damp-report"],
  [/pre-?purchase/, "pre-purchase-damp-survey"],
  [/damp[- ]survey/, "damp-survey"],
  [/damp|mould|condensation|cellar/, "damp-proofing"],
  [/garage/, "garage-conversion"],
  [/conservator/, "conservatory-transformation"],
  [/orang/, "orangery"],
  [/outdoor/, "outdoor-kitchen"],
  [/garden/, "garden-room"],
  [/loft/, "loft-conversion"],
  [/kitchen/, "kitchen"],
  [/bath|shower|wet[- ]?room|ensuite/, "bathroom"],
  [/water|softener/, "water-treatment"],
  [/plaster/, "plastering"],
  [/decorat/, "decorating"],
  [/electric/, "electrical"],
  [/joiner/, "joinery"],
  [/renovation|refurb/, "house-renovation"],
];
export function guessService(...hints) {
  for (const h of hints) {
    const text = String(h || "").toLowerCase();
    const hit = text && HINTS.find(([re]) => re.test(text));
    if (hit) return hit[1];
  }
  return "other";
}

export function startingValue(service, budget) {
  const chosen = isBudget(budget) ? BUDGETS[budget].amount : null;
  if (chosen) return { amount: chosen, source: "customer budget", confidence: "medium" };
  const v = SERVICES[service]?.value;
  if (!v) return { amount: null, source: "none", confidence: "none" };
  return { amount: v.amount, source: v.basis, confidence: v.basis === "fixed price" ? "high" : "low" };
}
