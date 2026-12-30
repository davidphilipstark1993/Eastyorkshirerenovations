// Single source for everything that is shared by every page: the <head>
// tags (favicons and the consent/tracking script), the header, the footer
// (with the mobile call bar) and the business JSON-LD.
//
// Generated pages get these through scripts/lib/layout.mjs. Hand-edited
// pages get them from scripts/sync-layout.mjs, which rewrites the block
// between each pair of <!-- site:NAME --> ... <!-- /site:NAME --> markers.
// To change any of these site-wide: edit this file, then
// run `node scripts/sync-layout.mjs`.
import { SITE, BUSINESS_NAME, BUSINESS_ID, EMAIL, ADDRESS_LINE, LOGO_PATH, LOGO_DISPLAY_PATH, AREA_SERVED } from "./constants.mjs";
import { readFileSync } from "fs";
import { guessService, SERVICES as ENQUIRY_SERVICES } from "../../api/_lib/services.js";
import { OFFERS } from "../data/service-offers.mjs";
import { projects as PROJECTS } from "../data/projects.mjs";
import { PHONE, WHATSAPP, REPLY_TIME, GOOGLE_PROFILE, GOOGLE_REVIEW_LINK, SOCIAL_PROFILES, SISTER_SITES, PUBLIC_LIABILITY, CREDENTIALS, COMPANY, REVIEWS, sameAs } from "../data/business.mjs";

export const BLOCKS = ["head", "header", "footer", "business"];
// Blocks that only some pages carry: replaced where their markers exist.
export const OPTIONAL_BLOCKS = ["reply-time", "form-privacy", "reviews", "area-links", "area-list", "town-services", "trust", "offer"];
export const wrap = (name, html) => `<!-- site:${name} -->\n${html}\n<!-- /site:${name} -->`;

// What kind of page this is, from its path relative to the site root
// (e.g. "contact.html", "damp-proofing/book-a-survey/index.html").
const PLACE_NAMES = new Map(JSON.parse(readFileSync(new URL("../data/locations.json", import.meta.url), "utf8")).locations.map((l) => [l.slug, l.name]));
PLACE_NAMES.set("hull", "Hull");

export function pageContext(path) {
  const p = path.replace(/^\.?\//, "");
  const segs = p.replace(/(index)?\.html$/, "").split("/").filter(Boolean);
  const area = PLACE_NAMES.get(segs[0] === "areas" ? segs[1] : segs.at(-1)) || "";
  // The service a page is about, as the enquiry forms know it. Town pages,
  // guides on several subjects and general pages have none.
  const about = segs[0] === "areas" ? segs.slice(2).join("-") : segs[0] === "projects" || segs[0] === "guides" ? "" : segs[0] || "";
  const guessed = guessService(about);
  return {
    path: p,
    area,
    service: about && guessed !== "other" ? guessed : "",
    damp: p.startsWith("damp-proofing/") || /^areas\/[^/]+\/damp-/.test(p),
    dampBooking: p === "damp-proofing/book-a-survey/index.html",
    contact: p === "contact.html",
    water: p === "water-treatment.html" || /^areas\/[^/]+\/water-/.test(p),
    estimate: p === "free-estimate/index.html",
  };
}

// Links to the enquiry forms carry the service and place after the "#", where
// main.js reads them to fill in the form. Kept out of the query string so each
// combination isn't a separate address for search engines to crawl.
export function formLink(form, { service, area } = {}) {
  const [page, id] = { estimate: ["/free-estimate/", "estimate-form"], damp: ["/damp-proofing/book-a-survey/", "damp-enquiry-form"], water: ["/water-treatment.html", "water-assessment-form"] }[form];
  const q = [service && `service=${encodeURIComponent(service)}`, area && `area=${encodeURIComponent(area)}`].filter(Boolean).join("&amp;");
  return `${page}#${id}${q ? `?${q}` : ""}`;
}
const estimateLink = (ctx) => (ctx.estimate ? "#estimate-form" : formLink("estimate", ctx));

// The main call to action for a page: damp pages lead to the damp form, water
// pages to the free assessment, everything else to the quick estimate form.
function primaryCta(ctx) {
  if (ctx.dampBooking) return { href: "#damp-enquiry-form", label: "Book a damp survey", short: "Book survey" };
  if (ctx.damp) return { href: formLink("damp", { area: ctx.area }), label: "Book a damp survey", short: "Book survey" };
  if (ctx.path === "water-treatment.html") return { href: "#water-assessment-form", label: "Free water assessment", short: "Book" };
  if (ctx.water) return { href: formLink("water", { area: ctx.area }), label: "Free water assessment", short: "Book" };
  return { href: estimateLink(ctx), label: "Get a free estimate", short: "Free estimate" };
}

// Older links to the general form, rewritten when a page is stamped:
//  - anything carrying ?service= or &area= in the address moves it after the #;
//  - "get a quote" buttons go to the estimate form, already set to the service.
// The contact page stays as the simpler option, linked from the menu.
export function enquiryLinks(html, ctx) {
  if (ctx.contact || ctx.estimate) return html;
  return html.replace(/href="\/(contact\.html|damp-proofing\/book-a-survey\/|water-treatment\.html)(?:\?([^"#]*))?(#[a-z-]+)?"/g, (all, page, query, hash) => {
    if (!query && !(page === "contact.html" && hash === "#quote-form")) return all;
    const q = new URLSearchParams((query || "").replace(/&amp;/g, "&"));
    const area = q.get("area") || ctx.area;
    if (page.startsWith("damp")) return `href="${formLink("damp", { service: q.get("service"), area })}"`;
    if (page.startsWith("water")) return `href="${formLink("water", { area })}"`;
    const asked = guessService(q.get("service"));
    return `href="${formLink("estimate", { service: asked !== "other" ? asked : ctx.service, area })}"`;
  });
}

export const phoneLink = (cls = "", label = PHONE.display) =>
  `<a${cls ? ` class="${cls}"` : ""} href="tel:${PHONE.tel}" data-contact="phone">${label}</a>`;

// ---------------------------------------------------------------------------
// <head>
// ---------------------------------------------------------------------------
// Shared <head> tags: favicons, and the consent script. GA4 and the Meta
// Pixel are only ever loaded by consent.js, after the visitor accepts.
export function head() {
  return `  <link rel="icon" href="/favicon.ico" sizes="32x32">
  <link rel="icon" href="/assets/img/icons/icon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/img/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <meta name="theme-color" content="#ffffff">
  <script src="/assets/js/attribution.js" defer></script>
  <script src="/assets/js/consent.js" defer></script>`;
}

// ---------------------------------------------------------------------------
// Header. On desktop (1180px+) the five top-level items sit across the top
// with hover/focus dropdowns; below that they live in the Menu panel.
// ---------------------------------------------------------------------------
const NAV = [
  { label: "Services", href: "/services.html", items: [
    ["Kitchens", "/kitchen-installs.html"],
    ["Bathrooms", "/bathroom-installs.html"],
    ["Full house renovations", "/full-house-renovations.html"],
    ["Garage conversions", "/garage-conversions/"],
    ["Loft conversions", "/loft-conversions/"],
    ["Conservatory transformations", "/conservatory-transformations/"],
    ["Garden rooms", "/garden-rooms/"],
    ["Orangeries", "/orangeries/"],
    ["Outdoor kitchens", "/outdoor-kitchens/"],
    ["Plastering", "/plastering.html"],
    ["Water treatment", "/water-treatment.html"],
    ["All services", "/services.html"],
  ] },
  { label: "Damp Proofing", href: "/damp-proofing/", items: [
    ["Book a damp survey", "/damp-proofing/book-a-survey/"],
    ["Damp surveys", "/damp-proofing/damp-surveys/"],
    ["Pre-purchase damp surveys", "/damp-proofing/pre-purchase-damp-survey/"],
    ["Landlord damp &amp; mould reports", "/damp-proofing/landlord-damp-mould-reports/"],
    ["Rising damp treatment", "/damp-proofing/rising-damp-treatment/"],
    ["Penetrating damp", "/damp-proofing/penetrating-damp/"],
    ["Condensation control", "/damp-proofing/condensation-control/"],
    ["Mould treatment", "/damp-proofing/mould-treatment/"],
    ["Cellar tanking", "/damp-proofing/cellar-tanking/"],
    ["All damp proofing", "/damp-proofing/"],
  ] },
  { label: "Our Work", href: "/work.html", items: [
    ["Recent work", "/work.html"],
    ["Project case studies", "/projects/"],
  ] },
  { label: "About", href: "/about.html", items: [
    ["About us", "/about.html"],
    ["Areas we cover", "/areas.html"],
    ["Guides and advice", "/guides/"],
  ] },
  { label: "Contact", href: "/contact.html", items: [
    ["Contact us", "/contact.html"],
    ["Free estimate from photos", "/free-estimate/"],
    ["Book a damp survey", "/damp-proofing/book-a-survey/"],
  ] },
];

const navItem = (n) =>
  n.items
    ? `        <div class="nav-dropdown">
          <a href="${n.href}" class="nav-dropdown-toggle">${n.label}</a>
          <div class="nav-dropdown-menu">
${n.items.map(([label, href]) => `            <a href="${href}">${label}</a>`).join("\n")}
          </div>
        </div>`
    : `        <a href="${n.href}">${n.label}</a>`;

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------
export function header(ctx) {
  const { href, label } = primaryCta(ctx);
  const cta = { href, label };
  return `  <header>
    <div class="container navbar">
      <a class="brand" href="/"><picture class="pic"><source type="image/webp" srcset="${LOGO_DISPLAY_PATH.replace(/\.jpg$/, ".webp")}"><img src="${LOGO_DISPLAY_PATH}" width="148" height="102" alt="East Yorkshire Renovation logo"></picture><span>East Yorkshire Renovation</span></a>
      <nav id="primary-navigation" class="nav-links" aria-label="Primary">
${NAV.map(navItem).join("\n")}
      </nav>
      <div class="navbar-actions">
        ${phoneLink("nav-phone", `<span class="nav-phone-label">Call</span>${PHONE.display}`)}
        <a href="${cta.href}" class="nav-cta">${cta.label}</a>
        <button class="nav-toggle" aria-expanded="false" aria-controls="primary-navigation"><span class="nav-toggle-icon"></span>Menu</button>
      </div>
    </div>
  </header>`;
}

// ---------------------------------------------------------------------------
// Footer, preceded by the mobile call bar
// ---------------------------------------------------------------------------
function mobileBar(ctx) {
  const cta = primaryCta(ctx);
  const items = [
    phoneLink("mobile-bar-call", "Call"),
    WHATSAPP
      ? `<a class="mobile-bar-whatsapp" href="${WHATSAPP}" data-contact="whatsapp">WhatsApp</a>`
      : `<!-- TODO(owner): WhatsApp button appears here once WHATSAPP is set in scripts/data/business.mjs -->`,
    `<a class="mobile-bar-cta" href="${cta.href}">${WHATSAPP ? cta.short || cta.label : cta.label}</a>`,
  ];
  return `  <nav class="mobile-bar" aria-label="Quick contact">
    ${items.join("\n    ")}
  </nav>`;
}

// Only facts the owner has supplied (scripts/data/business.mjs). Until there
// are some, the column shows the damp guarantee, which is a published term.
export function credentialLines() {
  const lines = [];
  if (PUBLIC_LIABILITY) lines.push(`Public liability insurance: ${PUBLIC_LIABILITY} cover.`);
  for (const c of CREDENTIALS) lines.push(c.detail ? `${c.name} (${c.detail})` : c.name);
  if (COMPANY.companyNumber) lines.push(`${COMPANY.legalName}, company no. ${COMPANY.companyNumber}`);
  if (COMPANY.established) lines.push(`Trading since ${COMPANY.established}.`);
  return lines;
}

function credentialsColumn() {
  const lines = credentialLines();
  if (lines.length) {
    return `      <div>
        <h4>Credentials</h4>
${lines.map((l) => `        <p>${l}</p>`).join("\n")}
      </div>`;
  }
  return `      <div>
        <h4>Guarantees</h4>
        <p>Damp proofing work backed by written guarantees of up to 30 years. <a href="/damp-proofing/#guarantee">Guarantee terms</a></p>
        <!-- TODO(owner): insurance cover, qualifications, memberships and company details appear here once set in scripts/data/business.mjs. -->
      </div>`;
}

// Facebook, Instagram and Google profile links for the footer.
function followLinks() {
  const links = [
    ...SOCIAL_PROFILES.map((u) => [u.includes("facebook") ? "Facebook" : u.includes("instagram") ? "Instagram" : "Social", u]),
    GOOGLE_PROFILE ? ["Google reviews", GOOGLE_PROFILE] : null,
  ].filter(Boolean);
  if (!links.length) return "";
  return `        <p class="follow-links">${links.map(([label, href]) => `<a href="${href}" rel="noopener">${label}</a>`).join(" &middot; ")}</p>${GOOGLE_REVIEW_LINK ? `
        <p><a href="${GOOGLE_REVIEW_LINK}" rel="noopener">Leave us a Google review</a></p>` : ""}`;
}

export function footer(ctx) {
  return `${mobileBar(ctx)}

  <footer>
    <div class="container footer-grid">
      <div>
        <picture class="pic"><source type="image/webp" srcset="${LOGO_DISPLAY_PATH.replace(/\.jpg$/, ".webp")}"><img class="footer-logo" src="${LOGO_DISPLAY_PATH}" width="148" height="102" alt="East Yorkshire Renovation logo"></picture>
        <h3>${BUSINESS_NAME}</h3>
        <p>${ADDRESS_LINE}</p>
        <p>Phone: ${phoneLink()}</p>
        <p>Email: <a href="mailto:${EMAIL}">${EMAIL}</a></p>
${followLinks()}
      </div>
      <div>
        <h4>Opening hours</h4>
        <p>Mon&ndash;Fri: 08:00&ndash;16:30</p>
        <p>Closed weekends</p>
      </div>
${credentialsColumn()}
      <div>
        <h4>Explore</h4>
        <p><a href="/services.html">Renovation services</a></p>
        <p><a href="/damp-proofing/">Damp proofing</a></p>
        <p><a href="/areas.html">Areas we cover</a></p>
        <p><a href="/hull.html">Renovations in Hull</a></p>
        <p><a href="/east-riding.html">East Yorkshire</a></p>
        <p><a href="/areas/north-lincolnshire/">North Lincolnshire</a></p>
        <p><a href="/work.html">Recent work</a></p>
        <p><a href="/free-estimate/">Free estimate</a></p>
        <p><a href="/contact.html">Contact us</a></p>
        <p><a href="/privacy.html">Privacy policy</a></p>
        <p><a href="/privacy.html#cookies" data-cookie-settings>Cookie settings</a></p>
      </div>
      <div>
        <h4>Also run by David</h4>
${SISTER_SITES.map(([name, url]) => `        <p><a href="${url}" rel="noopener">${name}</a></p>`).join("\n")}
      </div>
    </div>
  </footer>`;
}

// ---------------------------------------------------------------------------
// Business JSON-LD (one per page, url = that page)
// ---------------------------------------------------------------------------
export function business(canonical) {
  const data = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    "@id": BUSINESS_ID,
    name: BUSINESS_NAME,
    legalName: COMPANY.legalName,
    // Old trading name, kept so Google connects past mentions to this entity.
    alternateName: ["East Yorkshire Renovations", "EYR"],
    description: "Hessle-based renovation and damp proofing firm. Kitchens, bathrooms, full house renovations, plastering, joinery, electrical work, garage conversions, garden rooms and damp surveys across Hull, the East Riding of Yorkshire and North Lincolnshire, within about 30 miles of Hessle.",
    image: `${SITE}${LOGO_PATH}`,
    logo: `${SITE}${LOGO_PATH}`,
    email: EMAIL,
    telephone: PHONE.schema,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Station Road",
      addressLocality: "Hessle",
      postalCode: "HU13 0BG",
      addressCountry: "GB",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "08:00",
        closes: "16:30",
      },
    ],
    areaServed: AREA_SERVED,
    ...(COMPANY.established ? { foundingDate: COMPANY.established } : {}),
    // Always the homepage: this node has the same @id on every page, so its
    // url must not change from page to page.
    url: `${SITE}/`,
  };
  const links = sameAs();
  if (links.length) data.sameAs = links;
  return `  <script type="application/ld+json">
  ${JSON.stringify(data, null, 2).split("\n").join("\n  ")}
  </script>
  <!-- No geo coordinates or house number: the owner prefers not to publish the exact address. -->${links.length ? "" : `
  <!-- TODO(owner): sameAs links appear here once GOOGLE_PROFILE / SOCIAL_PROFILES are set in scripts/data/business.mjs. -->`}`;
}

// ---------------------------------------------------------------------------
// Reply-time promise, shown beside the forms and on the contact page
// ---------------------------------------------------------------------------
export function replyTime() {
  return REPLY_TIME
    ? `<p class="reply-time">${REPLY_TIME}</p>`
    : `<!-- TODO(owner): reply-time promise appears here once REPLY_TIME is set in scripts/data/business.mjs -->`;
}

// ---------------------------------------------------------------------------
// Reviews: real ones only, from scripts/data/business.mjs. Renders nothing
// (just a TODO comment) while the list is empty.
// ---------------------------------------------------------------------------
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

export function reviews({ heading = "What customers say.", service } = {}) {
  const list = service ? REVIEWS.filter((r) => r.service === service).concat(REVIEWS.filter((r) => r.service !== service)) : REVIEWS;
  if (!list.length) {
    return `<!-- TODO(owner): a reviews block appears here once real reviews are added to REVIEWS in scripts/data/business.mjs. -->`;
  }
  const cards = list.slice(0, 3).map((r) => `          <figure class="review card">
            <blockquote>${esc(r.text)}</blockquote>
            <figcaption>${[esc(r.name), r.town && esc(r.town), r.service && esc(r.service), r.from && esc(r.from)].filter(Boolean).join(" &middot; ")}</figcaption>
          </figure>`).join("\n");
  return `    <section class="section reviews">
      <div class="container">
        <p class="kicker">Reviews</p>
        <h2 class="section-title">${heading}</h2>
        <div class="cards">
${cards}
        </div>${GOOGLE_PROFILE ? `
        <p><a href="${GOOGLE_PROFILE}" rel="noopener">Read our reviews on Google</a></p>` : ""}
      </div>
    </section>`;
}

// One line under each form, pointing to the privacy policy.
export function formPrivacy() {
  return `<p class="form-note">We only use these details to reply to your enquiry. See our <a href="/privacy.html">privacy policy</a>.</p>`;
}

// ---------------------------------------------------------------------------
// Internal links between service pages and town pages. One list drives both
// directions, so every service page links every town page and every town
// page links every core service (using the town's own local page where one
// exists, e.g. /orangeries/hull/).
// ---------------------------------------------------------------------------
export const TOWNS = [
  ["hull", "Hull"],
  ["beverley", "Beverley"],
  ["cottingham", "Cottingham"],
  ["hessle", "Hessle"],
  ["willerby", "Willerby"],
  ["kirk-ella", "Kirk Ella"],
  ["swanland", "Swanland"],
  ["north-ferriby", "North Ferriby"],
  ["brough", "Brough"],
  ["anlaby", "Anlaby"],
  ["south-cave", "South Cave"],
  ["howden", "Howden"],
  ["east-riding", "East Riding of Yorkshire"],
];

// Heading for the "areas" block, per page. Pages not listed get the generic one.
const AREA_HEADINGS = {
  "index.html": "Renovations across Hull and the East Riding.",
  "services.html": "Renovation services across Hull and the East Riding.",
  "kitchen-installs.html": "Kitchen fitters across Hull and the East Riding.",
  "bathroom-installs.html": "Bathroom renovations across Hull and the East Riding.",
  "plastering.html": "Plasterers covering Hull and the East Riding.",
  "joinery.html": "Joinery across Hull and the East Riding.",
  "electrical.html": "Electrical work and rewiring across Hull and the East Riding.",
  "decorating.html": "Decorating across Hull and the East Riding.",
  "full-house-renovations.html": "House renovations and refurbishments across Hull and the East Riding.",
  "orangeries/index.html": "Orangeries across Hull, Beverley and the East Riding.",
  "conservatory-transformations/index.html": "Conservatory transformations across Hull and the East Riding.",
  "garage-conversions/index.html": "Garage conversions across Hull and the East Riding.",
  "garden-rooms/index.html": "Garden rooms across Hull and the East Riding.",
  "outdoor-kitchens/index.html": "Outdoor kitchens across Hull and the East Riding.",
};

// Regional pages across the Humber, listed after the East Riding towns.
export const REGIONS = [
  ["/areas/north-lincolnshire/", "North Lincolnshire"],
  ["/areas/lincolnshire/", "Grimsby &amp; northern Lincolnshire"],
];

export function areaLinks(ctx) {
  const heading = AREA_HEADINGS[ctx.path] || "Covering Hull and the wider East Riding.";
  return `    <section class="section">
      <div class="container">
        <p class="kicker">Areas we cover</p>
        <h2 class="section-title">${heading}</h2>
        <ul class="area-list">
${TOWNS.map(([slug, name]) => `          <li><a href="/${slug}.html">${name}</a></li>`).join("\n")}
${REGIONS.map(([href, name]) => `          <li><a href="${href}">${name}</a></li>`).join("\n")}
        </ul>
        <p><a href="/areas.html">See all areas we cover</a></p>
      </div>
    </section>`;
}

// The same town links as a bare list, for pages that already have their own
// "Areas covered" section (homepage, service hubs).
export function areaList() {
  return `<ul class="area-list">
${TOWNS.map(([slug, name]) => `<li><a href="/${slug}.html">${name}</a></li>`).join("\n")}
${REGIONS.map(([href, name]) => `<li><a href="${href}">${name}</a></li>`).join("\n")}
</ul>`;
}

// Town-specific local pages that exist. Anything not listed falls back to
// the East Yorkshire page for that service (or the service hub).
const LOCAL_PAGES = {
  hull: { orangeries: "/orangeries/hull/", conservatory: "/conservatory-transformations/hull/", gardenRooms: "/garden-rooms/hull/", garage: "/garage-conversions/hull/", outdoorKitchens: "/outdoor-kitchens/hull/", damp: "/damp-proofing/hull/" },
  beverley: { orangeries: "/orangeries/beverley/", damp: "/damp-proofing/beverley/", garage: "/areas/beverley/garage-conversions/" },
};

export function townServices(ctx) {
  const slug = ctx.path.replace(/\.html$/, "");
  const local = LOCAL_PAGES[slug] || {};
  const town = (TOWNS.find(([s]) => s === slug) || [, "the area"])[1];
  const items = [
    ["Kitchen installs", "/kitchen-installs.html"],
    ["Bathroom renovations", "/bathroom-installs.html"],
    ["Full house renovations", "/full-house-renovations.html"],
    ["Plastering", "/plastering.html"],
    ["Joinery", "/joinery.html"],
    ["Electrical work", "/electrical.html"],
    ["Decorating", "/decorating.html"],
    [local.damp ? `Damp proofing in ${town}` : "Damp proofing and damp surveys", local.damp || "/damp-proofing/"],
    [local.orangeries ? `Orangeries in ${town}` : "Orangeries", local.orangeries || "/orangeries/east-yorkshire/"],
    ["Conservatory transformations", local.conservatory || "/conservatory-transformations/east-yorkshire/"],
    ["Garden rooms", local.gardenRooms || "/garden-rooms/east-yorkshire/"],
    ["Garage conversions", local.garage || "/garage-conversions/east-yorkshire/"],
    ["Outdoor kitchens", local.outdoorKitchens || "/outdoor-kitchens/east-yorkshire/"],
    ["Water treatment &amp; water softeners", "/water-treatment.html"],
  ];
  return `<ul>
${items.map(([label, href]) => `<li><a href="${href}">${label}</a></li>`).join("\n")}
</ul>`;
}

// ---------------------------------------------------------------------------
// Trust line under the opening section: insurance, guarantee, reviews, reply
// time. Only facts from business.mjs and the published guarantee terms.
// ---------------------------------------------------------------------------
export function trust(ctx) {
  const items = [
    `<strong>${PUBLIC_LIABILITY.replace("£", "&pound;")}</strong> public liability insurance`,
    ctx.damp ? `Written guarantees <strong>up to 30 years</strong> on damp work. <a href="/damp-proofing/#guarantee">Terms</a>` : `<strong>Written quote</strong> before any work starts`,
    `<a href="${GOOGLE_PROFILE}" rel="noopener">Read our reviews on Google</a>`,
    // Homepage only (added in PR #65); kept here so a rebuild doesn't drop it.
    ctx.path === "index.html" ? `As seen on <a href="https://www.hulltrades.co.uk/business/east-yorkshire-renovations-ltd-1287" rel="noopener">HullTrades.co.uk</a>` : null,
    `Replies <strong>within 3 hours</strong>, Mon&ndash;Fri 8am to 4:30pm`,
  ].filter(Boolean);
  return `    <aside class="trust-strip" aria-label="Insurance, reviews and reply times">
      <ul class="container">
${items.map((i) => `        <li>${i}</li>`).join("\n")}
      </ul>
    </aside>`;
}
// Pages that carry the trust line, placed straight after their first section.
export const hasTrust = (ctx) => ctx.path === "index.html" || Boolean(ctx.service) || ctx.damp || ctx.contact || ctx.estimate;

// ---------------------------------------------------------------------------
// Price, scope, real jobs and local pages, on each main service page
// ---------------------------------------------------------------------------
export const hasOffer = (ctx) => Object.hasOwn(OFFERS, ctx.path);
export function offer(ctx) {
  const o = OFFERS[ctx.path];
  if (!o) return "";
  const label = ENQUIRY_SERVICES[o.service].label.toLowerCase();
  const jobs = PROJECTS.filter((p) => !p.draft && (o.jobs ? o.jobs.includes(p.slug) : p.category === o.projects)).slice(0, 4);
  const photos = ENQUIRY_SERVICES[o.service].photos;
  const cta = primaryCta(ctx);
  return `    <section class="section" id="price-and-scope">
      <div class="container">
        <p class="kicker">Price and scope</p>
        <h2 class="section-title">What it costs, and what to check in a quote.</h2>
        <div class="split">
          <div>
            <p class="offer-price">${o.price}</p>
            <p>${o.priceNote}</p>
            ${o.own ? "" : `<p class="form-note">Guide figures are for the wider UK market. They aren&rsquo;t a quotation from us.</p>`}
            <p>${photos ? "Send three to five photos and a person here will look at them and reply with an initial view and price range. We confirm the price in writing after a site visit." : "We confirm the price in writing after a site visit."}</p>
            <div class="button-group">
              <a class="btn primary" href="${cta.href}">${photos ? "Send photos for a free estimate" : cta.label}</a>
              <a class="btn secondary" href="${WHATSAPP}" data-contact="whatsapp">WhatsApp us</a>
            </div>
          </div>
          <div>
            <h3>Look for these in your written quote</h3>
            <p>They vary from job to job, so ours will say whether each one is included.</p>
            <ul class="tick-list">
${o.check.map((c) => `              <li>${c}</li>`).join("\n")}
            </ul>
          </div>
        </div>${jobs.length || o.local.length ? `
        <div class="split offer-links">${jobs.length ? `
          <div>
            <h3>Jobs we&rsquo;ve done</h3>
            <ul>
${jobs.map((p) => `              <li><a href="/projects/${p.category}/${p.slug}/">${p.title}</a></li>`).join("\n")}
            </ul>
          </div>` : ""}${o.local.length ? `
          <div>
            <h3>${label[0].toUpperCase()}${label.slice(1)} by area</h3>
            <ul>
${o.local.map(([l, h]) => `              <li><a href="${h}">${l}</a></li>`).join("\n")}
            </ul>
          </div>` : ""}
        </div>` : ""}
      </div>
    </section>`;
}

// All blocks for a page, already wrapped in their markers.
export function blocksFor(path, canonical) {
  const ctx = pageContext(path);
  return {
    head: wrap("head", head()),
    header: wrap("header", header(ctx)),
    footer: wrap("footer", footer(ctx)),
    business: wrap("business", business(canonical)),
    "reply-time": wrap("reply-time", replyTime()),
    "form-privacy": wrap("form-privacy", formPrivacy()),
    reviews: wrap("reviews", reviews()),
    "area-links": wrap("area-links", areaLinks(ctx)),
    "area-list": wrap("area-list", areaList()),
    "town-services": wrap("town-services", townServices(ctx)),
    trust: wrap("trust", trust(ctx)),
    offer: wrap("offer", offer(ctx)),
  };
}
