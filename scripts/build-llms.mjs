// Writes /llms.txt: a plain-text summary of the business for AI assistants
// and answer engines. Contact details come from scripts/lib/constants.mjs and
// scripts/data/business.mjs; prices are only figures already shown on the
// pages linked beside them. Never add a figure here that the site doesn't show.
//
//   node scripts/build-llms.mjs
import { writeFileSync } from "fs";
import { SITE, BUSINESS_NAME, EMAIL, ADDRESS_LINE } from "./lib/constants.mjs";
import { PHONE, WHATSAPP, GOOGLE_PROFILE, SOCIAL_PROFILES, PUBLIC_LIABILITY, REPLY_TIME, SISTER_SITES } from "./data/business.mjs";

const plain = (s) => s.replace(/&rsquo;/g, "'").replace(/&ndash;/g, "-").replace(/&amp;/g, "&").replace(/&pound;/g, "£");

// [name, path, price shown on that page (or null)]
const SERVICES = [
  ["Damp surveys", "/damp-proofing/damp-surveys/", "£119, deducted from the cost of treatment if you accept our quote"],
  ["Landlord damp and mould reports", "/damp-proofing/landlord-damp-mould-reports/", "£99"],
  ["Damp proofing (rising damp, penetrating damp, condensation, mould, cellar tanking)", "/damp-proofing/", null],
  ["Bathroom renovations", "/bathroom-installs.html", "a typical full bathroom renovation comes to around £6,000"],
  ["Kitchen fitting and renovations", "/kitchen-installs.html", "on average, a kitchen we supply and fit comes to around £8,500"],
  ["Orangeries", "/orangeries/", "roughly £25,000-£40,000 for a smaller, entry-level orangery; roughly £40,000-£70,000 for a mid-size, mid-spec orangery"],
  ["Garage conversions", "/garage-conversions/", "roughly £6,000-£12,000 basic; £12,000-£20,000 mid-spec; £20,000-£35,000+ higher-spec"],
  ["Loft conversions", "/loft-conversions/", null],
  ["Garden rooms", "/garden-rooms/", null],
  ["Outdoor kitchens", "/outdoor-kitchens/", null],
  ["Conservatory transformations", "/conservatory-transformations/", null],
  ["Full house renovations", "/full-house-renovations.html", null],
  ["Plastering", "/plastering.html", null],
  ["Joinery", "/joinery.html", null],
  ["Electrical work", "/electrical.html", null],
  ["Decorating", "/decorating.html", null],
  ["Water softeners and filtration", "/water-treatment.html", null],
];

const AREAS = ["Hessle", "Hull", "Beverley", "Cottingham", "Anlaby", "Willerby", "Kirk Ella", "Swanland", "North Ferriby", "Brough", "Goole"];

const PAGES = [
  ["Home", "/"],
  ["All services", "/services.html"],
  ["Free estimate", "/free-estimate/"],
  ["Book a damp survey", "/damp-proofing/book-a-survey/"],
  ["Areas we cover", "/areas.html"],
  ["Finished projects", "/projects/"],
  ["Guides", "/guides/"],
  ["About", "/about.html"],
  ["Contact", "/contact.html"],
];

const text = `# ${BUSINESS_NAME}

> Renovation and damp proofing firm based in Hessle, East Yorkshire. Kitchens, bathrooms, damp surveys and treatment, orangeries, garage and loft conversions, garden rooms and full house renovations across Hull and the East Riding of Yorkshire, with damp work also in North Lincolnshire.

The business name is "${BUSINESS_NAME}" (singular).

## Contact

- Address: ${ADDRESS_LINE}
- Phone: ${PHONE.display} (also on WhatsApp: ${WHATSAPP})
- Email: ${EMAIL}
- Website: ${SITE}/
- Opening hours: Monday to Friday, 8am to 4:30pm. Closed weekends.
- ${REPLY_TIME}

## Services and prices

Prices are the figures shown on each service page. A written quote is given before any work starts.

${SERVICES.map(([name, path, price]) => `- ${name}: ${SITE}${path}${price ? ` (${price})` : ""}`).join("\n")}

## Service area

${AREAS.join(", ")} and the wider East Riding of Yorkshire. Damp surveys and damp proofing also cover North Lincolnshire (including Scunthorpe, Brigg and Barton-upon-Humber) and Grimsby.
Full list: ${SITE}/areas.html

## Insurance and guarantees

- ${plain(PUBLIC_LIABILITY)} public liability insurance.
- Written guarantees of up to 30 years on damp proofing work. Terms: ${SITE}/damp-proofing/#guarantee

## Key pages

${PAGES.map(([name, path]) => `- ${name}: ${SITE}${path}`).join("\n")}

## Profiles

- Google: ${GOOGLE_PROFILE}
${SOCIAL_PROFILES.map((u) => `- ${/facebook/.test(u) ? "Facebook" : /instagram/.test(u) ? "Instagram" : "Profile"}: ${u}`).join("\n")}

## Related

${SISTER_SITES.map(([name, url]) => `- ${plain(name)}: ${url}`).join("\n")}
`;

writeFileSync("llms.txt", text);
console.log(`wrote llms.txt (${text.split("\n").length} lines)`);
