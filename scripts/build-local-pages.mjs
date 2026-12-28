// Hyperlocal pages: location hubs, service-location pages and regional hubs,
// generated from the location registry (scripts/data/locations.json) and the
// service registry (scripts/data/local-services.mjs), then run through a
// quality gate before anything is written.
//
//   node scripts/build-local-pages.mjs
//
// Output:
//   areas/<place>/index.html            location hub (where no older town page exists)
//   areas/<place>/<service>/index.html  service-location page
//   areas/<region>/index.html           regional hub
//   scripts/data/local-pages-manifest.json   every candidate, published or withheld, and why
//   docs/seo/hyperlocal/*.csv           registry, keyword matrix and page inventory
//   <!-- local:NAME --> blocks in existing pages (areas.html, town pages,
//   service pages, regional pages) linking to the new pages
//
// Pages that fail the gate are not written and not in the sitemap; they stay
// in the manifest with the reason. Removing a page: delete its folder (or
// re-run; stale generated folders are cleaned up automatically).
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, readdirSync } from "fs";
import { SITE, EMAIL } from "./lib/constants.mjs";
import { PHONE, WHATSAPP, PUBLIC_LIABILITY } from "./data/business.mjs";
import { page } from "./lib/layout.mjs";
import { priceLabel } from "./lib/project-template.mjs";
import { TOWNS } from "./lib/site.mjs";
import { SERVICES, SERVICE_BY_KEY, HUB_ONLY_SERVICES, projectLink } from "./data/local-services.mjs";
import { projects as allProjects } from "./data/projects.mjs";
import { householdNotes, householdSummary, householdFlags, householdTables } from "./data/local-households.mjs";
import { pickGuide } from "./data/local-guides.mjs";
import { PRIORITY_CONTENT } from "./data/local-priority.mjs";

// What sets the length of each kind of job (no invented durations; case
// study timings are added where we have them).
const DURATION = {
  "kitchen-fitting": "how much the layout changes, whether a wall comes out, made-to-measure worktops (templated once the units are in), and what is found behind the old kitchen",
  "bathroom-fitting": "the size of the room, whether it becomes a wet room, how much is tiled, floor repairs found once the suite is out, and lead times on the suite",
  "house-renovations": "the number of rooms, whether you live in during the work, any structural work, and how early decisions on kitchens, bathrooms and finishes are made",
  "damp-proofing": "the cause and how much plaster has to be replaced, and then the drying period before decorating",
  "garage-conversions": "approvals, the state of the floor and walls, and what the room is for",
  "loft-conversions": "design and approvals before the start, the roof structure, a dormer or rooflights, and any party wall notice periods",
  orangeries: "approvals, groundworks and drains, and made-to-order glazing and lantern lead times",
  "conservatory-transformations": "the condition of the base and frames, approvals, and the lead time on the roof system",
  "garden-rooms": "the size, the base, the length of the power cable run, and any approvals",
  plastering: "the area, whether it is a skim or a full replaster, and drying time",
  "water-softeners": "where the main enters the house and the route to a drain; the free assessment and the installation are separate visits",
};

// A short facts panel for service pages: only facts that matter for the work.
function serviceFacts(ctx, kind) {
  const l = ctx.l;
  const rows = [
    ["Road time from our base", l.drive_min <= 3 ? "Under 5 minutes (we are based in Hessle)" : `About ${l.drive_min} minutes (${l.drive_km} km)`],
    ["Local council", `<a href="${ctx.council.url}" rel="noopener">${ctx.council.name}</a>`],
    ["Conservation areas", ctx.caNames.length ? esc(listText(ctx.caNames.slice(0, 3)) + (ctx.caNames.length > 3 ? ` and ${ctx.caNames.length - 3} more` : "")) : "None in the mapped settlement area"],
    ["Listed buildings", l.heritage.listed_total ? `${l.heritage.listed_total} in the mapped settlement area` : "None recorded"],
    (kind === "extension" || kind === "damp" || kind === "inside") && l.flood ? ["Flood zone sample", l.flood.fz3 || l.flood.fz2 ? `${l.flood.fz3 + l.flood.fz2} of ${l.flood.points} points in Flood Zone 2 or 3` : `0 of ${l.flood.points} points in Flood Zones 2 or 3`] : null,
  ].filter(Boolean);
  return `        <dl class="facts">\n${rows.map(([k, v]) => `          <div><dt>${k}</dt><dd>${v}</dd></div>`).join("\n")}\n        </dl>`;
}

const REG = JSON.parse(readFileSync("scripts/data/locations.json", "utf8"));
// The previous build's manifest, read before it is overwritten, so pages that
// were published last time and are not now can be redirected.
const PREV_MANIFEST = existsSync("scripts/data/local-pages-manifest.json") ? JSON.parse(readFileSync("scripts/data/local-pages-manifest.json", "utf8")) : { pages: [] };
// URLs live after the previous build. Publication is deliberately stable:
// Google takes weeks to settle a new URL, so pages shouldn't flip between
// published and withdrawn from one build to the next. So:
//  - a live page stays unless it is clearly over a limit (STABILITY margin);
//  - a page that isn't live is only opened when it has an entry in
//    scripts/data/local-priority.mjs, i.e. demand evidence and real local
//    content, and it must meet the strict limits.
const LIVE = new Set(PREV_MANIFEST.pages.filter((m) => m.published).map((m) => m.url));
const STABILITY = 0.04;
const GENERATED_MARK = "<!-- generated: build-local-pages -->";
const today = new Date().toISOString().slice(0, 10);

// ---------------------------------------------------------------------------
// Regions
// ---------------------------------------------------------------------------
const REGIONS = {
  "west-hull-villages": { short: "the West Hull Villages", name: "West Hull villages", url: "/areas/west-hull-villages/", county: "East Yorkshire",
    intro: "The villages on Hull's western edge, between the Humber and the southern slopes of the Wolds. This is the area closest to our base in Hessle, so it is where we work most often.",
    geo: "Most of these villages grew from old settlements into commuter villages through the twentieth century, so a single street can have a pre-war cottage, a 1960s bungalow and a 1990s detached house. Several have conservation areas at their historic cores." },
  "beverley-villages": { short: "Beverley's Villages", name: "Beverley and surrounding villages", url: "/areas/beverley-villages/", county: "East Yorkshire",
    intro: "Beverley, the East Riding's county town, and the villages around it on the eastern edge of the Wolds and the River Hull valley.",
    geo: "Beverley itself has one of the largest concentrations of listed buildings in the East Riding, and many of the villages around it have conservation areas around their churches and greens. Outside the historic cores, housing is mostly post-war and late twentieth century." },
  "humber-villages": { short: "the Humber Villages", name: "Brough and the Humber villages", url: "/areas/humber-villages/", county: "East Yorkshire",
    intro: "The villages along the north bank of the Humber west of North Ferriby, from Welton and Brough out towards Gilberdyke, Newport and the low land by the Ouse.",
    geo: "The eastern villages sit at the foot of the Wolds and have grown with new housing near the A63 and Brough station; further west the land is flat and agricultural, with smaller villages and scattered hamlets." },
  "yorkshire-wolds": { short: "the Wolds & Driffield", name: "Yorkshire Wolds and Driffield", url: "/areas/yorkshire-wolds/", county: "East Yorkshire",
    intro: "Driffield and the chalk Wolds villages north and west of Beverley, the furthest part of the East Riding we cover regularly.",
    geo: "Wolds villages are mostly small and rural, with older farm cottages and estate housing alongside post-war council housing and newer infill. Distances are longer here, so we group visits where we can." },
  "market-weighton-pocklington": { short: "Market Weighton & Pocklington", name: "Market Weighton and Pocklington", url: "/areas/market-weighton-pocklington/", county: "East Yorkshire",
    intro: "Market Weighton, Pocklington and the villages on the western edge of the Wolds and across the Vale of York towards Holme-on-Spalding-Moor and Bubwith.",
    geo: "Both market towns have historic centres within conservation areas and substantial newer housing on their edges. The vale villages to the west are low-lying and rural." },
  "holderness": { short: "Holderness & Hedon", name: "Holderness, Hedon and east of Hull", url: "/areas/holderness/", county: "East Yorkshire",
    intro: "The flat land east and north-east of Hull between the River Hull, the Humber and the North Sea coast: Hedon, Hornsea, Withernsea and the villages between.",
    geo: "Holderness is low-lying, with villages spread out across farmland. Closer to Hull, places such as Hedon, Preston, Bilton and Sproatley have grown with new estates; out towards the coast the villages are smaller and more exposed to the weather." },
  "howden-goole": { short: "Howden & Goole", name: "Howden, Goole and the lower Ouse", url: "/areas/howden-goole/", county: "East Yorkshire",
    intro: "Howden, Goole and the villages on the low-lying land around the lower Ouse, at the western end of our area.",
    geo: "This is flat, drained farmland. Howden and Goole have historic centres and conservation areas; the villages around them are small and mostly rural." },
  "north-lincolnshire": { name: "North Lincolnshire", url: "/areas/north-lincolnshire/", county: "North Lincolnshire", existing: true },
  "north-east-lincolnshire": { name: "Grimsby and northern Lincolnshire", url: "/areas/lincolnshire/", county: "North East Lincolnshire", existing: true },
  "hull": { name: "Hull", url: "/hull.html", county: "East Yorkshire", existing: true },
};

// Older hand-built town pages: these stay the hub for their place.
const EXISTING_HUB = Object.fromEntries(TOWNS.filter(([s]) => s !== "east-riding").map(([s]) => [s, `/${s}.html`]));
// Older service-location pages: these stay the canonical page for that
// combination, so no new page competes with them.
const EXISTING_SERVICE_PAGE = {};
for (const dir of ["damp-proofing", "orangeries", "garage-conversions", "conservatory-transformations", "garden-rooms", "outdoor-kitchens"]) {
  for (const e of readdirSync(dir, { withFileTypes: true })) if (e.isDirectory() && existsSync(`${dir}/${e.name}/index.html`)) {
    const key = { "damp-proofing": "damp-proofing", orangeries: "orangeries", "garage-conversions": "garage-conversions", "conservatory-transformations": "conservatory-transformations", "garden-rooms": "garden-rooms", "outdoor-kitchens": "outdoor-kitchens" }[dir];
    EXISTING_SERVICE_PAGE[`${e.name}|${key}`] = `/${dir}/${e.name}/`;
  }
}

// Hull suburbs from the brief that are OS populated places get a hub.
const HULL_SUBURB_HUBS = new Set(["gipsyville", "east-ella", "kingswood", "bransholme", "sutton-on-hull", "sutton-ings", "summergangs", "sculcoates", "stoneferry", "drypool", "marfleet", "greatfield", "wilmington", "newland", "anlaby-park", "anlaby-common"]);

// Publishing priority from the brief (lower = earlier, so it wins ties in
// the similarity gate and is checked first).
const PRIORITY_1 = ["hessle", "swanland", "north-ferriby", "welton", "kirk-ella", "west-ella", "willerby", "anlaby", "cottingham"];
const PRIORITY_3 = ["brough", "elloughton", "brantingham", "south-cave", "north-cave"];
const NL_TOWNS = new Set(["barton-upon-humber", "brigg", "scunthorpe", "grimsby", "immingham", "caistor", "epworth", "crowle", "winterton", "barrow-upon-humber", "bottesford", "messingham", "kirton-in-lindsey"]);

function priorityOf(l) {
  if (PRIORITY_1.includes(l.slug)) return 1;
  if (l.cluster === "beverley-villages") return 2;
  if (PRIORITY_3.includes(l.slug)) return 3;
  if (l.cluster === "west-hull-villages" || l.cluster === "humber-villages") return 3;
  if (l.county === "East Riding of Yorkshire" || l.county === "City of Kingston upon Hull") return 4;
  return 5;
}

// Which services get their own page in a place (before the quality gate).
function servicePlan(l) {
  const all = SERVICES.map((s) => s.key);
  const core = ["kitchen-fitting", "bathroom-fitting", "house-renovations", "damp-proofing"];
  const p = priorityOf(l);
  const town = ["Town", "City"].includes(l.settlement_type);
  if (l.cluster === "hull") return []; // Hull-first main service pages already target Hull
  if (p === 1) return all;
  if (p === 2 || p === 3) return town ? all : ["kitchen-fitting", "bathroom-fitting", "house-renovations", "damp-proofing", "garage-conversions", "loft-conversions", "orangeries", "conservatory-transformations", "garden-rooms", "water-softeners"];
  if (p === 4) return town ? ["kitchen-fitting", "bathroom-fitting", "house-renovations", "damp-proofing", "garage-conversions", "loft-conversions", "orangeries", "conservatory-transformations", "garden-rooms", "water-softeners", "plastering"] : core.concat(["loft-conversions"]);
  return NL_TOWNS.has(l.slug) || town ? ["kitchen-fitting", "bathroom-fitting", "house-renovations", "damp-proofing", "loft-conversions"] : ["bathroom-fitting", "damp-proofing"];
}

// ---------------------------------------------------------------------------
// Place context
// ---------------------------------------------------------------------------
const esc = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const poss = (n) => (/s$/i.test(n) ? `${n}'` : `${n}'s`);
const listText = (xs) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const km = (a, b) => Math.hypot(a.easting - b.easting, a.northing - b.northing) / 1000;

const projects = allProjects.filter((p) => !p.draft).map((p) => ({ ...p, url: `/projects/${p.category}/${p.slug}/` }));
const placeByName = new Map(REG.locations.map((l) => [l.name, l]));

const COUNCIL = {
  "East Riding of Yorkshire": { name: "East Riding of Yorkshire Council", url: "https://www.eastriding.gov.uk/", region: "East Yorkshire" },
  "City of Kingston upon Hull": { name: "Hull City Council", url: "https://www.hull.gov.uk/", region: "East Yorkshire" },
  "North Lincolnshire": { name: "North Lincolnshire Council", url: "https://www.northlincs.gov.uk/", region: "North Lincolnshire" },
  "North East Lincolnshire": { name: "North East Lincolnshire Council", url: "https://www.nelincs.gov.uk/", region: "North East Lincolnshire" },
  "Lincolnshire": { name: "West Lindsey District Council", url: "https://www.west-lindsey.gov.uk/", region: "Lincolnshire" },
};

// Council averages from Census 2021, over each council's distinct LSOAs in
// the registry, so a place can be compared with its surroundings.
const CENSUS = existsSync("scripts/data/geo/census-lsoa.json") ? JSON.parse(readFileSync("scripts/data/geo/census-lsoa.json", "utf8")) : {};
const COUNCIL_SHORT = { "East Riding of Yorkshire": "East Riding", "City of Kingston upon Hull": "Hull", "North Lincolnshire": "North Lincolnshire", "North East Lincolnshire": "North East Lincolnshire", Lincolnshire: "West Lindsey" };
const censusAvg = {};
{
  const codes = {};
  for (const l of REG.locations) if (l.housing) for (const c of l.housing.lsoas) (codes[l.council] ||= new Set()).add(c);
  for (const [council, set] of Object.entries(codes)) {
    let hh = 0, gas = 0, th = 0, priv = 0, ppl = 0, old = 0;
    for (const c of set) {
      const d = CENSUS[c]; if (!d) continue;
      hh += d.heating?.["Total: All households"] || 0; gas += d.heating?.["Mains gas only"] || 0;
      th += d.tenure?.["Total: All households"] || 0; priv += (d.tenure?.["Private rented"] || 0) + (d.tenure?.["Lives rent free"] || 0);
      ppl += d.age?.Total || 0;
      for (const [k, v] of Object.entries(d.age || {})) if (/^Aged (6[5-9]|[7-9]\d) /.test(k) || k.startsWith("Aged 85")) old += v;
    }
    censusAvg[council] = { mains_gas: hh ? Math.round((100 * gas) / hh) : null, private_rented: th ? Math.round((100 * priv) / th) : null, aged_65_plus: ppl ? Math.round((100 * old) / ppl) : null };
  }
}

const inScope = REG.locations.filter((l) => l.boundary_status === "within-boundary" && !l.exclusion);
// Cities, towns and villages; Hull suburbs from the brief; and other suburbs
// with their own civil parish and at least 400 households (e.g. Molescroft).
const isHubCandidate = (l) =>
  ["City", "Town", "Village"].includes(l.settlement_type) || HULL_SUBURB_HUBS.has(l.slug) ||
  (l.settlement_type === "Suburban Area" && l.parish && !/unparished/i.test(l.parish) && l.parish.startsWith(l.os_name) && (l.census?.households || 0) >= 400);
const hubCands = inScope.filter(isHubCandidate);
const hubSlugs = new Set(hubCands.map((l) => l.slug));
const bySlug = new Map(REG.locations.map((l) => [l.slug, l]));

// Smaller places (hamlets, other settlements, suburbs) are covered from the
// nearest hub in the same region.
const coveredBy = new Map();
for (const l of inScope) {
  if (hubSlugs.has(l.slug)) continue;
  const same = hubCands.filter((h) => h.cluster === l.cluster);
  const pool = same.length ? same : hubCands;
  const near = pool.reduce((best, h) => (km(h, l) < km(best, l) ? h : best), pool[0]);
  coveredBy.set(l.slug, near.slug);
}
const coverList = new Map();
for (const [s, h] of coveredBy) coverList.set(h, [...(coverList.get(h) || []), bySlug.get(s)]);

function hubUrl(l) {
  return EXISTING_HUB[l.slug] || `/areas/${l.slug}/`;
}
function regionLabel(l) {
  return (COUNCIL[l.council] || COUNCIL["East Riding of Yorkshire"]).region;
}

function context(l) {
  const h = l.housing;
  const pct = h ? h.build_period_pct : {};
  const typ = h ? h.type_pct : {};
  const cas = l.heritage.conservation_areas || [];
  const flags = {
    oldStock: (pct.pre_1919 || 0) >= 25,
    someOld: (pct.pre_1919 || 0) >= 10 && (pct.pre_1919 || 0) < 25,
    interwar: (pct["1919_1944"] || 0) >= 15,
    postwar: (pct["1945_1972"] || 0) >= 30,
    lateC20: (pct["1973_1999"] || 0) >= 30,
    newBuild: (pct["2000_on"] || 0) >= 25,
    bungalows: (typ.bungalow || 0) >= 20,
    terraces: (typ.terraced || 0) >= 30,
    semis: (typ.semi || 0) >= 30,
    detached: (typ.detached || 0) >= 40,
    flats: (typ.flat || 0) >= 25,
    conservation: cas.length > 0,
    listedMany: l.heritage.listed_total >= 10,
    listedAny: l.heritage.listed_total > 0,
    rural: /rural/i.test(l.rural_urban_2021 || ""),
    hard: l.council === "East Riding of Yorkshire" || l.council === "City of Kingston upon Hull",
    buying: true,
  };
  const single = h && h.lsoas.length === 1;
  const lsoaPhrase = !h ? l.name : single ? `the statistical area that includes ${l.name}` : `the ${h.lsoas.length} statistical areas covering ${l.name}`;
  const nearbyHubs = (l.nearby || []).map((n) => bySlug.get(n.slug)).filter((n) => n && hubSlugs.has(n.slug)).slice(0, 6);
  const caNames = [...new Set(cas.map((c) => c.name))];
  // One consistent form: "the Beverley conservation area".
  const caText = caNames.length === 1 ? `the ${caNames[0]} conservation area` : `${caNames.length} conservation areas (${listText(caNames.slice(0, 6).map((n) => `the ${n}`))}${caNames.length > 6 ? " and others" : ""})`;
  const g = l.heritage.listed_by_grade || {};
  const gi = (g["I"] || 0), gii = (g["II*"] || 0);
  const gradeText = gi || gii ? `, including ${[gi ? `${gi} at Grade I` : "", gii ? `${gii} at Grade II*` : ""].filter(Boolean).join(" and ")}` : "";
  const parent = l.parent_place && l.parent_place !== l.os_name && l.parent_place !== l.name ? l.parent_place : null;
  const council = COUNCIL[l.council] || COUNCIL["East Riding of Yorkshire"];
  const nearestProject = {};
  for (const p of projects) {
    const place = placeByName.get(p.location);
    if (!place) continue;
    const d = Math.round(km(place, l) * 10) / 10;
    if (d > 25) continue;
    if (!nearestProject[p.category] || d < nearestProject[p.category].km) nearestProject[p.category] = { p, km: d };
  }
  const loftProject = projects.find((p) => p.slug === "loft-room-renovation");
  const caYears = cas.map((c) => ({ name: c.name, year: (c.designated || "").split("/")[2] || null }));
  const caDetail = [...new Map(caYears.map((c) => [c.name, c])).values()].map((c) => (c.year ? `${c.name} (designated ${c.year})` : c.name));
  const notable = (l.heritage.listed_notable || []).filter((x) => x.grade === "I" || x.grade === "II*").slice(0, 3);
  const notableText = notable.length ? `${listText(notable.map((x) => `the Grade ${x.grade} ${x.name.replace(/^The /, "")}`))}` : "";
  const fl = l.flood;
  const floodText = !fl ? "" : fl.fz3 ? `The Environment Agency's Flood Map for Planning places ${fl.fz3} of the ${fl.points} points we sampled across ${l.name} in Flood Zone 3 (high probability of flooding from rivers or the sea)${fl.fz2 ? `, and ${fl.fz2} more in Flood Zone 2` : ""}.` : fl.fz2 ? `The Environment Agency's Flood Map for Planning places ${fl.fz2} of the ${fl.points} points we sampled across ${l.name} in Flood Zone 2 (medium probability of flooding), and none in Flood Zone 3.` : `None of the ${fl.points} points we sampled across ${l.name} fall in the Environment Agency's Flood Zones 2 or 3.`;
  flags.flood = !!(fl && (fl.fz3 || fl.fz2));
  Object.assign(flags, householdFlags(l.census));
  const driveText = l.drive_min <= 3 ? "a few minutes from our Hessle base" : `about ${l.drive_min} minutes from our Hessle base`;
  return {
    l, name: l.name, slug: l.slug, region: regionLabel(l), council, housing: h, pct, typ, flags, lsoaPhrase,
    caNames, caText, caSentence: caNames.length ? `${caText.charAt(0).toUpperCase() + caText.slice(1)} ${caNames.length === 1 ? "lies within or touches" : "lie within or touch"} ${poss(l.name)} mapped extent (designated by ${council.name}).` : "",
    caLead: caNames.length ? `${caText.charAt(0).toUpperCase() + caText.slice(1)} ${caNames.length === 1 ? "lies within or touches" : "lie within or touch"} ${poss(l.name)} mapped extent.` : "",
    heritage: l.heritage, gradeText,
    parentText: parent ? ` (part of the ${parent} area)` : "",
    baseShort: "Hessle-based",
    driveText,
    drivePara: l.drive_min <= 3 ? `${l.name} is on our doorstep: our base is at HU13 0BG in Hessle.` : `${l.name} is about ${l.drive_min} minutes by road (${l.drive_km} km) from our base in Hessle.`,
    nearbyHubs, nearestProject: Object.fromEntries(Object.entries(nearestProject).map(([k, v]) => [k, v])),
    loftProject: loftProject ? { p: loftProject, km: null } : null,
    covered: (coverList.get(l.slug) || []).sort((a, b) => a.name.localeCompare(b.name)),
    caDetail, notable, notableText, floodText,
    censusAvg: censusAvg[l.council] || {}, councilShort: COUNCIL_SHORT[l.council] || "council",
    waterSupplierLine: flags.hard ? "Across Hull and the East Riding the water supplier is Yorkshire Water." : "Your water bill shows who supplies your water; most of northern Lincolnshire is supplied by Anglian Water.",
  };
}

// ---------------------------------------------------------------------------
// HTML pieces
// ---------------------------------------------------------------------------
const section = (kicker, h2, inner, cls = "") => `    <section class="section${cls ? " " + cls : ""}">
      <div class="container">
${kicker ? `        <p class="kicker">${kicker}</p>\n` : ""}        <h2 class="section-title">${h2}</h2>
${inner}
      </div>
    </section>
`;
const paras = (ps) => ps.filter(Boolean).map((p) => `        <p>${p}</p>`).join("\n");
const ul = (items, cls = "") => `        <ul${cls ? ` class="${cls}"` : ""}>\n${items.map((i) => `          <li>${i}</li>`).join("\n")}\n        </ul>`;
const steps = (items) => `        <ol class="steps">\n${items.map(([t, b]) => `          <li><strong>${t}</strong><p>${b}</p></li>`).join("\n")}\n        </ol>`;
const faqHtml = (qas) => `        <div class="faq-list">\n${qas.map((qa) => `          <details>\n            <summary>${qa.q}</summary>\n            <p>${qa.a}</p>\n          </details>`).join("\n")}\n        </div>`;
const crumbsHtml = (items) => `    <nav class="breadcrumbs container" aria-label="Breadcrumb"><ol>${items.map((c, i) => i < items.length - 1 ? `<li><a href="${c.href}">${c.name}</a></li>` : `<li aria-current="page">${c.name}</li>`).join("")}</ol></nav>\n`;
const plain = (h) => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&rsquo;/g, "'").replace(/&pound;/g, "£");

function ctaHref(svc, ctx) {
  const q = `?service=${encodeURIComponent(svc ? svc.name : "Renovation")}&area=${encodeURIComponent(ctx.name)}`;
  if (svc?.cta.kind === "damp") return `/damp-proofing/book-a-survey/?service=damp-surveys&area=${encodeURIComponent(ctx.name)}#damp-enquiry-form`;
  if (svc?.cta.kind === "water") return `/water-treatment.html${q}#water-assessment-form`;
  return `/contact.html${q}#quote-form`;
}

function factsBox(ctx) {
  const l = ctx.l;
  const rows = [
    ["Road time from our base", l.drive_min <= 3 ? "Under 5 minutes (we are based in Hessle)" : `About ${l.drive_min} minutes (${l.drive_km} km)`],
    ["Postcode district", l.postcode_district || "Varies"],
    ["Local council", `<a href="${ctx.council.url}" rel="noopener">${ctx.council.name}</a>`],
    l.parish && !/unparished/i.test(l.parish) ? ["Civil parish", esc(l.parish)] : null,
    ["Conservation areas", ctx.caNames.length ? esc(listText(ctx.caNames.slice(0, 4)) + (ctx.caNames.length > 4 ? ` and ${ctx.caNames.length - 4} more` : "")) : "None within the mapped settlement area"],
    ["Listed buildings", l.heritage.listed_total ? `${l.heritage.listed_total} within the mapped settlement area` : "None recorded in the mapped settlement area"],
    l.flood ? ["Flood zone sample", l.flood.fz3 ? `${l.flood.fz3} of ${l.flood.points} points in Flood Zone 3` : l.flood.fz2 ? `${l.flood.fz2} of ${l.flood.points} points in Flood Zone 2` : `0 of ${l.flood.points} points in Flood Zones 2 or 3`] : null,
    l.census ? ["Heated by mains gas only", `${l.census.heating_pct.mains_gas}% of households (Census 2021)`] : null,
    l.census ? ["Aged 65 or over", `${l.census.aged_65_plus_pct}% of residents (Census 2021)`] : null,
    ctx.housing ? ["Homes built before 1919", `${ctx.pct.pre_1919}% (VOA, ${ctx.housing.lsoas.length === 1 ? "local statistical area" : ctx.housing.lsoas.length + " statistical areas"})`] : null,
    ctx.housing ? ["Most common home type", topType(ctx)] : null,
  ].filter(Boolean);
  return `        <dl class="facts">\n${rows.map(([k, v]) => `          <div><dt>${k}</dt><dd>${v}</dd></div>`).join("\n")}\n        </dl>
        <p class="facts-note">Sources: road time from OpenStreetMap routing (free-flow estimate); settlement data from OS Open Names; heritage from Historic England; flood zones from the Environment Agency (nine-point sample, not a property check); property age and type from the Valuation Office Agency (March 2025); households from the ONS Census 2021. <a href="/areas.html#about-our-local-data">About this data</a>.</p>`;
}
function housingTable(ctx) {
  if (!ctx.housing) return "";
  const p = ctx.pct, t = ctx.typ;
  const eras = [["Before 1919", p.pre_1919], ["1919 to 1944", p["1919_1944"]], ["1945 to 1972", p["1945_1972"]], ["1973 to 1999", p["1973_1999"]], ["2000 onwards", p["2000_on"]]];
  const types = [["Detached", t.detached], ["Semi-detached", t.semi], ["Terraced", t.terraced], ["Bungalows", t.bungalow], ["Flats and maisonettes", t.flat]];
  return `        <div class="split">
          <div class="table-wrap"><table class="area-table"><caption>When homes were built</caption><tbody>
${eras.map(([k, v]) => `            <tr><th scope="row">${k}</th><td>${v}%</td></tr>`).join("\n")}
          </tbody></table></div>
          <div class="table-wrap"><table class="area-table"><caption>Type of home</caption><tbody>
${types.map(([k, v]) => `            <tr><th scope="row">${k}</th><td>${v}%</td></tr>`).join("\n")}
          </tbody></table></div>
        </div>
        <p class="facts-note">Valuation Office Agency, Council Tax stock of properties at 31 March 2025, for ${ctx.lsoaPhrase} (${ctx.housing.properties.toLocaleString("en-GB")} homes${ctx.housing.lsoas.length === 1 ? "; the area can include countryside and neighbouring hamlets" : ""}). Percentages exclude homes with an unknown build date.</p>`;
}

// Place-specific planning notes (heritage names and dates, flood sample,
// council), worded for the kind of work.
function localPlanning(ctx, kind) {
  const l = ctx.l;
  const out = [];
  const caLabel = (d) => `the ${d.replace(/ \(designated (\d{4})\)$/, " conservation area (designated $1)")}${/\(designated/.test(d) ? "" : " conservation area"}`;
  if (ctx.caDetail.length) out.push(`${ctx.caDetail.length === 1 ? "One conservation area lies" : `${ctx.caDetail.length} conservation areas lie`} within or touch${ctx.caDetail.length === 1 ? "es" : ""} ${esc(poss(ctx.name))} mapped extent: ${esc(listText(ctx.caDetail.slice(0, 5).map(caLabel)))}${ctx.caDetail.length > 5 ? ` and ${ctx.caDetail.length - 5} more` : ""}. Boundaries are drawn street by street, so we check your address against ${ctx.council.name}'s map.`);
  if (ctx.notableText) out.push(`Listed buildings here include ${esc(ctx.notableText)}${l.heritage.listed_total > ctx.notable.length ? `, among ${l.heritage.listed_total} entries on Historic England's list within the village or town's mapped extent` : ""}.`);
  else if (l.heritage.listed_total) {
    const ex = (l.heritage.listed_notable || []).slice(0, 3).map((x) => x.name);
    out.push(`Historic England's list has ${l.heritage.listed_total} Grade II entr${l.heritage.listed_total === 1 ? "y" : "ies"} within ${esc(poss(ctx.name))} mapped extent${ex.length ? `, including ${esc(listText(ex))}` : ""}.`);
  }
  if (ctx.floodText) {
    const imp = {
      extension: "If an extension or outbuilding needs a planning application in Flood Zone 2 or 3, it must come with a flood risk assessment; for householder work the Environment Agency's standing advice covers most cases, with floor levels and flood-resilient construction as the main points.",
      inside: "In a flood zone it is worth choosing water-resistant floor finishes, raising sockets on ground floors and keeping the consumer unit above likely flood levels.",
      damp: "After any flood, walls and floors must dry out and be tested before replastering; flood-resilient plaster systems are an option on ground floors.",
    }[kind];
    out.push(`${esc(ctx.floodText)}${(l.flood.fz3 || l.flood.fz2) && imp ? ` ${imp}` : ""} You can check your own address on the <a href="https://flood-map-for-planning.service.gov.uk/" rel="noopener">government's flood map for planning</a>.`);
  }
  return out;
}

function topType(ctx) {
  const names = { bungalow: "Bungalows", flat: "Flats and maisonettes", terraced: "Terraced houses", semi: "Semi-detached houses", detached: "Detached houses" };
  const [k, v] = Object.entries(ctx.typ).sort((a, b) => b[1] - a[1])[0];
  return `${names[k]} (${v}%)`;
}

function caseStudyCard(np, ctx, heading) {
  const p = np.p;
  const bits = [p.priceBand ? `${priceLabel(p.priceBand)}: ${p.priceBand}` : "", p.duration ? `Time on site: ${p.duration}` : ""].filter(Boolean).join(" &middot; ");
  return `        <article class="card case-study">
          <h3><a href="${p.url}">${esc(p.heading || p.title)}</a></h3>
          <p>${esc(p.summary)}</p>
          ${bits ? `<p><strong>${bits}</strong></p>` : ""}
          <p>${p.location === ctx.name ? `This job was in ${esc(ctx.name)} itself.` : np.km === null ? `This job was elsewhere in our area, not in ${esc(ctx.name)}.` : `${esc(p.location)} is ${np.km} km from ${esc(ctx.name)}.`} <a href="${p.url}">Read the case study</a></p>
        </article>`;
}

function heroImage(svc, ctx) {
  const p = svc && svc.projectCategory ? ctx.nearestProject[svc.projectCategory]?.p : null;
  const img = p?.images?.after?.[0];
  if (!img || !existsSync(`.${img.src}.jpg`)) return "";
  return `
        <figure class="hero-photo">
          <picture><source type="image/webp" srcset="${img.src}.webp"><img src="${img.src}.jpg" width="1200" height="800" alt="${esc(img.alt)}" loading="eager" fetchpriority="high"></picture>
          <figcaption>Our work: ${esc(p.title)}</figcaption>
        </figure>`;
}

function hero({ kicker, h1, intro, primary, ctx, svc, extra = "" }) {
  return `    <section class="hero">
      <div class="container hero-grid">
        <div>
          <p class="kicker">${kicker}</p>
          <h1>${h1}</h1>
          <p>${intro}</p>
          <p class="contact-phone">Call <a href="tel:${PHONE.tel}" data-contact="phone">${PHONE.display}</a> or <a href="${WHATSAPP}" data-contact="whatsapp">message us on WhatsApp</a></p>
          <div class="button-group">
            <a class="btn primary" href="${primary.href}">${primary.label}</a>
            ${svc?.key === "loft-conversions" ? `<a class="btn secondary" href="/projects/full-house-renovations/loft-room-renovation/">See a loft we converted</a>` : `<a class="btn secondary" href="/projects/">See our case studies</a>`}
          </div>${extra}
        </div>${heroImage(svc, ctx)}
      </div>
    </section>
`;
}

function ctaSection(ctx, svc) {
  const href = ctaHref(svc, ctx);
  const label = svc ? svc.cta.label : "Request a free quote";
  const visit = svc?.cta.kind === "damp" ? "" : `<a class="btn secondary" href="/contact.html?service=${encodeURIComponent((svc ? svc.name : "Renovation") + " site visit")}&area=${encodeURIComponent(ctx.name)}#quote-form">Request a site visit</a>`;
  return `    <section class="section local-cta" data-boilerplate>
      <div class="container split">
        <div>
          <p class="kicker">Get in touch</p>
          <h2 class="section-title">${svc ? `${svc.name} in ${esc(ctx.name)}: talk to us` : `Planning work on a home in ${esc(ctx.name)}?`}</h2>
          <p>Send your postcode and a few details. We reply within 3 hours, Monday to Friday, 8am to 4:30pm. One team runs the whole job, quotes are free, written and itemised, and anything found once work starts is agreed with you before we do it.</p>
          <div class="button-group"><a class="btn primary" href="${href}">${label}</a> ${visit}</div>
        </div>
        <div class="callout">
          <h3>Contact East Yorkshire Renovation</h3>
          <p>Phone: <a href="tel:${PHONE.tel}" data-contact="phone">${PHONE.display}</a></p>
          <p>WhatsApp: <a href="${WHATSAPP}" data-contact="whatsapp">send photos</a></p>
          <p>Email: <a href="mailto:${EMAIL}">${EMAIL}</a></p>
        </div>
      </div>
    </section>
`;
}

// ---------------------------------------------------------------------------
// Service-location page
// ---------------------------------------------------------------------------
// Place-driven extras: each adds an item to "What's included" and a cost
// driver, only where that place's data makes it relevant. Ranked by how
// strongly the data applies.
const EXTRAS = [
  { when: (c) => c.flags.oldStock, score: (c) => c.pct.pre_1919, item: (c, s) => `Repairs found during the work in older fabric: soft plaster, uneven floors and old joinery (${c.pct.pre_1919}% of homes nearby are pre-1919)`, cost: (c) => `how much older fabric needs making good (${c.pct.pre_1919}% of homes in the area are pre-1919)` },
  { when: (c) => c.flags.conservation || c.flags.listedMany, score: (c) => 40 + c.heritage.listed_total / 5, item: (c, s) => `A check of conservation-area and listing status for your address${c.caNames.length ? ` (${esc(listText(c.caNames.slice(0, 2)))})` : ""}, and materials to match where it matters`, cost: (c) => `matching materials or consents if your house is in ${c.caNames.length ? `the ${esc(c.caNames[0])} conservation area` : "a conservation area"} or listed` },
  { when: (c) => c.flags.offGas, score: (c) => 100 - c.l.census.heating_pct.mains_gas, only: ["kitchen-fitting", "bathroom-fitting", "house-renovations", "loft-conversions", "orangeries", "conservatory-transformations", "garage-conversions", "water-softeners"], item: (c, s) => `${{ "kitchen-fitting": "Electrical capacity checks for an induction hob or electric cooker", "bathroom-fitting": "Checks of hot-water supply and electrical capacity for the shower", "water-softeners": "Positioning the softener to protect the oil or electric hot-water system" }[s.key] || "Planning how the new space is heated without mains gas"}, as only ${c.l.census.heating_pct.mains_gas}% of homes here are on mains gas`, cost: (c) => `heating and hot water off the gas grid (${c.l.census.heating_pct.oil}% of homes use oil)` },
  { when: (c) => c.flags.flood, only: ["kitchen-fitting", "bathroom-fitting", "house-renovations", "damp-proofing", "orangeries", "garage-conversions", "garden-rooms", "conservatory-transformations", "plastering"], score: (c) => 20 + 10 * (c.l.flood.fz3 + c.l.flood.fz2), item: (c, s) => `Flood-resilient choices on ground floors, with the Environment Agency flood zone for your address checked first`, cost: (c) => `flood-resilient materials, as ${c.l.flood.fz3 + c.l.flood.fz2} of our ${c.l.flood.points} sample points across ${esc(c.name)} are in Flood Zone 2 or 3` },
  { when: (c) => c.flags.rural, score: () => 25, item: (c, s) => `Planning deliveries, skips and parking for ${esc(c.name)}'s village streets`, cost: (c) => `access and deliveries on village streets` },
  { when: (c) => c.flags.older, only: ["kitchen-fitting", "bathroom-fitting", "house-renovations", "garage-conversions", "orangeries", "garden-rooms", "conservatory-transformations"], score: (c) => c.l.census.aged_65_plus_pct, item: (c, s) => `Accessibility details on request: level thresholds, grab-rail fixings and easy-reach controls (${c.l.census.aged_65_plus_pct}% of residents here are 65 or over)`, cost: (c) => `any accessibility features you want built in now rather than added later` },
  { when: (c) => c.flags.privateLets, score: (c) => c.l.census.tenure_pct.private_rented + 10, item: (c, s) => `Certificates and photos for landlords' records, and work timed between tenancies`, cost: (c) => `fitting the work into a void period if the house is let (${c.l.census.tenure_pct.private_rented}% of households here rent privately)` },
  { when: (c) => c.flags.flats, score: (c) => c.typ.flat, item: (c, s) => `Liaison with the freeholder or managing agent for flats`, cost: (c) => `freeholder consent and access arrangements in flats` },
  { when: (c) => c.flags.newBuild, score: (c) => c.pct["2000_on"], item: (c, s) => `A check of the planning history for estate conditions (${c.pct["2000_on"]}% of homes nearby were built since 2000)`, cost: (c) => `any conditions on newer estates that need a planning application` },
  { when: (c) => c.flags.terraces || c.flags.semis, only: ["house-renovations", "loft-conversions", "orangeries", "garage-conversions", "conservatory-transformations", "kitchen-fitting"], score: (c) => c.typ.terraced + c.typ.semi - 20, item: (c, s) => `Party wall notices where the work touches a shared wall`, cost: (c) => `party wall arrangements on semi-detached and terraced houses` },
  { when: (c) => c.flags.bungalows, only: ["bathroom-fitting", "loft-conversions", "garage-conversions", "house-renovations"], score: (c) => c.typ.bungalow, item: (c, s) => `Single-storey layouts planned around everything being on one floor (${c.typ.bungalow}% of homes here are bungalows)`, cost: (c) => `bungalow-specific layouts and roof space` },
];
function extrasFor(ctx, svc, n = 3) {
  return EXTRAS.filter((e) => e.when(ctx) && (!e.only || e.only.includes(svc.key))).sort((a, b) => b.score(ctx) - a.score(ctx)).slice(0, n);
}

const CONTRACTOR = [
  "Ask for a written, itemised quote, so you can see what is included and compare like with like.",
  "Check who will actually do the work, and who your single point of contact is.",
  "Ask whether building regulations apply and who is making the application.",
  "Ask for proof of public liability insurance.",
  "Ask how problems found once work starts (rot, damp, old wiring) are explained and priced before they are fixed.",
  "Look at finished examples of the same kind of job.",
  "Agree the programme, payment stages and what happens if the job runs over, in writing.",
];

function plannedServicePage(l, svc, ctx, published) {
  const url = `/areas/${l.slug}/${svc.key}/`;
  const canonical = SITE + url;
  const region = REGIONS[l.cluster];
  const h1 = `${svc.name} in ${esc(ctx.name)}, ${ctx.region}`;
  let title = `${svc.name} in ${ctx.name} | ${svc.titleTail} | EYR`;
  if (title.length > 65) title = `${svc.name} in ${ctx.name} | EYR`;
  if (title.length > 65) title = `${svc.name} in ${ctx.name}`;
  const desc = svc.desc(ctx);
  const tips = svc.tips.filter((t) => t.when.length && t.when(ctx) && t.when.toString().includes("flags"));
  const rot = hash(l.slug + svc.key);
  const tipPick = tips.slice(0, 3);
  const contractor = [0, 1, 2, 3].map((i) => CONTRACTOR[(rot + i * 2) % CONTRACTOR.length]).filter((v, i, a) => a.indexOf(v) === i);
  const otherServices = servicePlan(l).filter((k) => k !== svc.key);
  const nearbySame = ctx.nearbyHubs.map((n) => ({ n, href: published.has(`${n.slug}|${svc.key}`) ? `/areas/${n.slug}/${svc.key}/` : EXISTING_SERVICE_PAGE[`${n.slug}|${svc.key}`] || null })).filter((x) => x.href).slice(0, 5);
  const np = svc.projectFilter ? ctx.loftProject : svc.projectCategory ? ctx.nearestProject[svc.projectCategory] : null;

  const localFaqs = [
    { q: `Do you cover ${esc(ctx.name)}?`, a: `Yes. ${ctx.drivePara}${ctx.covered.length ? ` We also cover ${esc(listText(ctx.covered.slice(0, 6).map((c) => c.name)))} nearby.` : ""}` },
    ctx.flags.conservation ? { q: `Is there a conservation area in ${esc(ctx.name)}?`, a: `${esc(ctx.caSentence)} Whether your house is inside the boundary depends on the address; we check it before any design or quote that could be affected.` } : null,
    ctx.floodText && ["orangeries", "garden-rooms", "garage-conversions", "damp-proofing", "house-renovations"].includes(svc.key) ? { q: `Is ${esc(ctx.name)} at risk of flooding?`, a: `${esc(ctx.floodText)} That is a sample, not a property check: look up your address on the government's flood map for planning, and we take it into account in the design.` } : null,
    np && np.km === null ? { q: "Can I see a loft you have worked on?", a: `Yes: see our ${esc(np.p.title)} case study, with photos. That job was elsewhere in our area, not in ${esc(ctx.name)}.` } : np ? { q: `Have you done ${svc.lower} work near ${esc(ctx.name)}?`, a: `Yes: see our ${esc(np.p.title)} case study${np.p.location === ctx.name ? "" : `, ${np.km} km away`}.${np.p.duration ? ` It took ${np.p.duration}${np.p.priceBand ? ` and came to ${np.p.priceBand}` : ""}.` : ""}` } : null,
  ].filter(Boolean);
  const gen = svc.faqs(ctx);
  const extra = PRIORITY_CONTENT[`${l.slug}|${svc.key}`];
  const faqs = [gen[rot % gen.length]].concat(extra ? extra.faqs : [], localFaqs);

  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Areas we cover", href: "/areas.html" },
    region ? { name: region.name, href: region.url } : null,
    { name: ctx.name, href: hubUrl(l) },
    { name: svc.name },
  ].filter(Boolean);

  const kind = { orangeries: "extension", "garden-rooms": "extension", "garage-conversions": "extension", "conservatory-transformations": "extension", "house-renovations": "inside", "kitchen-fitting": "inside", "bathroom-fitting": "inside", "damp-proofing": "damp" }[svc.key];
  const stageList = svc.stages(ctx);
  const guide = pickGuide(svc.key, ctx, 7, 1, svc);
  const showRegs = ["kitchen-fitting", "bathroom-fitting", "house-renovations", "plastering"].includes(svc.key);
  const caseLine = np && np.p.duration ? `Our ${esc(np.p.title)} took ${np.p.duration}${np.p.priceBand ? ` and came to ${np.p.priceBand}` : ""}.` : "";
  const body = `${crumbsHtml(crumbs)}${hero({ kicker: `${esc(ctx.name)} &middot; ${esc(svc.name)}`, h1, intro: svc.intro(ctx), primary: { href: ctaHref(svc, ctx), label: svc.cta.label }, ctx, svc })}
${section("Local considerations", `What affects the work in ${esc(ctx.name)}.`, serviceFacts(ctx, kind) + (showRegs ? "\n" + paras(svc.regs(ctx)) : "") + `\n        <p>The full local picture (housing age, households, heritage and flood data) is on our <a href="${hubUrl(l)}">${esc(ctx.name)} page</a>.</p>`)}
${section("Practical guide", `${svc.name} in ${esc(ctx.name)}: what you need to know.`, guide.map((g) => `        <h3>${g.h}</h3>\n        <p>${g.p}</p>`).join("\n") + `\n        <p>More on design, materials and the process: our main <a href="${svc.mainPage}">${svc.mainLabel}</a> page.</p>`)}
${extra ? section(extra.kicker, extra.h2, extra.blocks.map((b) => `        <h3>${b.h}</h3>\n        <p>${b.p}</p>`).join("\n")) + "\n" : ""}${(() => { const notes = []; const plan = localPlanning(ctx, kind).filter((x) => !(guide.some((g) => g.id === "flood") && x.includes("Flood Map")) && !(guide.some((g) => g.id === "listed" || g.id === "conservation") && /conservation area|Listed buildings here|Historic England's list/.test(x))); return notes.length || plan.length ? section("In " + esc(ctx.name), `Local points for ${esc(ctx.name)}.`, paras(plan.concat(notes))) : ""; })()}
${section("What's included", `What the job covers.`, ul(svc.included(ctx).slice(0, 2).concat(extrasFor(ctx, svc).map((e) => e.item(ctx, svc))), "tick-list") + `\n        <p>The job runs in ${stageList.length} stages, from ${stageList[0][0].toLowerCase()} to ${stageList[stageList.length - 1][0].toLowerCase()}: ${stageList.map((x) => x[0].toLowerCase()).join(", ")}. The full process is on our <a href="${svc.mainPage}">${svc.mainLabel}</a> page.</p>`)}
${section("Cost, quotes and timescale", `What affects the price and timescale in ${esc(ctx.name)}.`, paras([["kitchen-fitting", "bathroom-fitting", "damp-proofing", "water-softeners"].includes(svc.key) ? svc.cost(ctx)[0] : `We don't publish a typical price for ${svc.lower === "house renovations" ? "a renovation" : `a ${svc.noun}`}, because the range is too wide to be useful; you get a fixed, itemised written quote after a free visit.`, extrasFor(ctx, svc).length ? `For a ${svc.noun} in ${esc(ctx.name)}, the local factors most likely to affect the price are: ${extrasFor(ctx, svc).map((e) => e.cost(ctx)).join("; ")}.` : "", `How long it takes depends on ${DURATION[svc.key]}. ${caseLine} We give you a written programme with the quote.`]) + (svc.guides.length ? `\n        <p>Read more: ${svc.guides.map(([h, t]) => `<a href="${h}">${t}</a>`).join(" &middot; ")}.</p>` : ""))}
${np ? section("Our work", np.km === null ? "A loft we have converted." : np.km <= 1 && np.p.location === ctx.name ? `A finished job in ${esc(ctx.name)}.` : `A finished job near ${esc(ctx.name)}.`, `        <div class="cards">\n${caseStudyCard(np, ctx)}\n        </div>`) : ""}
${section("Related", `Other services in ${esc(ctx.name)} and nearby.`, `        <div class="split">
          <div>
            <h3>More in ${esc(ctx.name)}</h3>
${ul([`<a href="${hubUrl(l)}">All our services in ${esc(ctx.name)}</a>`].concat(otherServices.filter((k) => published.has(`${l.slug}|${k}`) || EXISTING_SERVICE_PAGE[`${l.slug}|${k}`]).map((k) => `<a href="${published.has(`${l.slug}|${k}`) ? `/areas/${l.slug}/${k}/` : EXISTING_SERVICE_PAGE[`${l.slug}|${k}`]}">${SERVICE_BY_KEY[k].name} in ${esc(ctx.name)}</a>`)).concat([`<a href="${svc.mainPage}">${svc.name} across Hull and East Yorkshire</a>`]))}
          </div>
          <div>
            <h3>${esc(svc.name)} nearby</h3>
${nearbySame.length ? ul(nearbySame.map(({ n, href }) => `<a href="${href}">${svc.name} in ${esc(n.name)}</a> (${km(n, l).toFixed(1)} km)`)) : ul(ctx.nearbyHubs.slice(0, 5).map((n) => `<a href="${hubUrl(n)}">${esc(n.name)}</a> (${km(n, l).toFixed(1)} km)`))}
            ${region ? `<p>See all of <a href="${region.url}">${region.name}</a>.</p>` : ""}${ctx.covered.length ? `\n            <p>We also cover ${esc(listText(ctx.covered.map((c) => c.name)))} from ${esc(ctx.name)}.</p>` : ""}
          </div>
        </div>`)}
${section("Frequently asked questions", `Questions we are asked about ${{ damp: "damp", orangery: "orangeries", plastering: "plastering" }[svc.noun] || `${svc.noun}s`}.`, faqHtml(faqs))}
${ctaSection(ctx, svc)}`;

  const html = page({
    title: esc(title), description: esc(desc), canonical, body,
    breadcrumbs: crumbs.map((c) => ({ name: plain(c.name), item: c.href ? SITE + c.href : undefined })),
    faq: faqs.map((f) => ({ q: plain(f.q), a: plain(f.a) })),
    service: { name: svc.name, description: plain(desc), areaServed: [{ "@type": "Place", name: `${ctx.name}, ${ctx.region}` }] },
    extraLd: [{ "@context": "https://schema.org", "@type": "WebPage", name: plain(h1), url: canonical, about: { "@id": `${SITE}/#business` }, dateModified: today }],
  });
  return { kind: "service", url, title, desc, h1: plain(h1), html, location: l.slug, service: svc.key };
}

// ---------------------------------------------------------------------------
// Location hub
// ---------------------------------------------------------------------------
function hubHomes(ctx) {
  if (!ctx.housing) return [`We assess every property on the first visit.`];
  const p = ctx.pct, t = ctx.typ, out = [];
  const eras = [["pre_1919", "before 1919"], ["1919_1944", "between 1919 and 1944"], ["1945_1972", "between 1945 and 1972"], ["1973_1999", "between 1973 and 1999"], ["2000_on", "since 2000"]].sort((a, b) => p[b[0]] - p[a[0]]);
  out.push(`Valuation Office Agency figures for ${ctx.lsoaPhrase} (${ctx.housing.properties.toLocaleString("en-GB")} homes) show the largest share was built ${eras[0][1]} (${p[eras[0][0]]}%), followed by homes built ${eras[1][1]} (${p[eras[1][0]]}%). ${topType(ctx).replace(/ \(/, " are the most common type (")}.`);
  if (ctx.flags.oldStock) out.push(`With ${p.pre_1919}% of homes built before 1919, many have solid walls, suspended timber floors and lime plaster. These houses need breathable repairs, careful damp diagnosis and attention to old wiring and plumbing before new kitchens or bathrooms go in.`);
  else if (ctx.flags.someOld) out.push(`Around ${p.pre_1919}% of homes are pre-1919. Those older houses need different materials and damp diagnosis from the newer ones around them.`);
  if (ctx.flags.postwar || ctx.flags.interwar) out.push(`A large share of mid-century housing means many homes are due original-era upgrades: rewiring, replacing early extensions, opening up small kitchens, and dealing with textured ceilings (tested for asbestos first).`);
  if (ctx.flags.lateC20) out.push(`Houses from the 1970s to the 1990s are at the age where first-generation fitted kitchens, bathrooms and conservatories are being replaced, and integral garages are being converted.`);
  if (ctx.flags.newBuild) out.push(`${p["2000_on"]}% of homes have been built since 2000. Work on newer houses is mostly layout and finish, and some estates have planning conditions on garages and extensions that we check first.`);
  if (ctx.flags.bungalows) out.push(`Bungalows make up ${t.bungalow}% of homes, so level-access bathrooms, loft rooms and garage-to-bedroom conversions are regular requests.`);
  return out;
}

// The jobs the housing data points to, most relevant first, each with the
// share of homes behind it.
function typicalJobs(ctx, svcPages) {
  if (!ctx.housing) return "";
  const p = ctx.pct, t = ctx.typ, l = ctx.l;
  const link = (k, text) => (svcPages.has(`${l.slug}|${k}`) ? `<a href="/areas/${l.slug}/${k}/">${text}</a>` : EXISTING_SERVICE_PAGE[`${l.slug}|${k}`] ? `<a href="${EXISTING_SERVICE_PAGE[`${l.slug}|${k}`]}">${text}</a>` : text);
  const jobs = [
    [p.pre_1919, `${link("damp-proofing", "damp diagnosis")} and breathable ${link("plastering", "lime plaster repairs")} for the ${p.pre_1919}% of homes built before 1919`],
    [p["1945_1972"] + p["1919_1944"], `rewiring and ${link("house-renovations", "whole-house refurbishment")} in the ${p["1945_1972"] + p["1919_1944"]}% of homes built between 1919 and 1972`],
    [p["1973_1999"], `replacement ${link("kitchen-fitting", "kitchens")} and ${link("bathroom-fitting", "bathrooms")}, and ${link("conservatory-transformations", "conservatory roof replacements")}, in the ${p["1973_1999"]}% built between 1973 and 1999`],
    [t.detached + t.semi, `${link("orangeries", "orangeries")}, ${link("garden-rooms", "garden rooms")} and ${link("garage-conversions", "garage conversions")} on the ${t.detached + t.semi}% of homes that are detached or semi-detached`],
    [t.bungalow, `level-access bathrooms and ${link("loft-conversions", "loft rooms")} in the ${t.bungalow}% of homes that are bungalows`],
    [p["2000_on"], `layout changes and ${link("garage-conversions", "integral garage conversions")} in the ${p["2000_on"]}% of homes built since 2000 (after checking any estate planning conditions)`],
  ].filter(([v]) => v >= 10).sort((a, b) => b[0] - a[0]).slice(0, 4);
  if (!jobs.length) return "";
  return `\n        <h3>What the housing data points to in ${esc(ctx.name)}</h3>\n${ul(jobs.map(([, txt]) => txt.charAt(0).toUpperCase() + txt.slice(1)))}`;
}

// A short, factual section for a hamlet or smaller place covered from a hub:
// where it is, its own heritage, flood and household data, and enquiry links.
function bearing(from, to) {
  const ang = (Math.atan2(to.easting - from.easting, to.northing - from.northing) * 180) / Math.PI;
  return ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"][Math.round(((ang + 360) % 360) / 45) % 8];
}
function coveredPlace(c, hub, ctx) {
  const d = km(c, hub);
  const type = { Hamlet: "hamlet", "Other Settlement": "small settlement", "Suburban Area": "suburb", Village: "village" }[c.settlement_type] || "place";
  const notable = (c.heritage.listed_notable || []).slice(0, 3).map((x) => `${x.name} (Grade ${x.grade})`);
  const cas = [...new Set((c.heritage.conservation_areas || []).map((x) => x.name))];
  const bits = [
    `${esc(c.name)} is a ${type} ${d < 0.5 ? "next to" : `${d.toFixed(1)} km ${bearing(hub, c)} of`} ${esc(ctx.name)}, about ${c.drive_min} minutes by road from our base in Hessle${c.parish && !/unparished/i.test(c.parish) && c.parish !== c.os_name ? `, in the parish of ${esc(c.parish)}` : ""}${c.postcode_district ? ` (${c.postcode_district})` : ""}.`,
    c.heritage.listed_total ? `Historic England lists ${c.heritage.listed_total} building${c.heritage.listed_total === 1 ? "" : "s"} here${notable.length ? `, including ${esc(listText(notable))}` : ""}, so check whether yours is listed before planning alterations.` : "",
    cas.length ? `It falls within or touches ${cas.length === 1 ? `the ${esc(cas[0])} conservation area` : `${cas.length} conservation areas`}.` : "",
    c.flood ? (c.flood.fz3 || c.flood.fz2 ? `${c.flood.fz3 + c.flood.fz2} of the ${c.flood.points} points we sampled around it are in the Environment Agency's Flood Zone 2 or 3, which matters for extensions and ground-floor finishes.` : `None of the ${c.flood.points} points we sampled around it are in Flood Zones 2 or 3.`) : "",
    c.census && c.census.level === "output areas" && c.census.heating_pct.mains_gas < 50 ? `Most homes in its census output area are off the gas grid (${c.census.heating_pct.mains_gas}% use mains gas only), which shapes heating, hot water and kitchen choices.` : "",
  ].filter(Boolean);
  const q = (svc) => ctaHref(svc, { name: c.name });
  return `        <h3 id="place-${c.slug}">${esc(c.name)}</h3>
        <p>${bits.join(" ")}</p>
        <p>Enquire about work in ${esc(c.name)}: <a href="${q(SERVICE_BY_KEY["kitchen-fitting"])}">kitchens</a> &middot; <a href="${q(SERVICE_BY_KEY["bathroom-fitting"])}">bathrooms</a> &middot; <a href="${q(SERVICE_BY_KEY["house-renovations"])}">renovations</a> &middot; <a href="${q(SERVICE_BY_KEY["damp-proofing"])}">damp survey</a> &middot; <a href="${q(SERVICE_BY_KEY["loft-conversions"])}">conversions</a></p>`;
}

function hubPage(l, ctx, svcPages, region) {
  const isExisting = !!EXISTING_HUB[l.slug];
  if (isExisting) return null;
  const url = `/areas/${l.slug}/`;
  const canonical = SITE + url;
  const h1 = `Renovation and Building Services in ${esc(ctx.name)}, ${ctx.region}`;
  let title = `Renovations in ${ctx.name}, ${ctx.region} | EYR`;
  if (title.length > 65) title = `Renovations in ${ctx.name} | EYR`;
  const desc = `Kitchens, bathrooms, damp proofing, conversions and full renovations in ${ctx.name} by one Hessle-based team. £119 damp surveys, free written quotes.`;
  const svcCards = SERVICES.map((s) => {
    const href = svcPages.has(`${l.slug}|${s.key}`) ? `/areas/${l.slug}/${s.key}/` : EXISTING_SERVICE_PAGE[`${l.slug}|${s.key}`] || null;
    return { s, href };
  });
  const local = svcCards.filter((x) => x.href);
  const crumbs = [
    { name: "Home", href: "/" }, { name: "Areas we cover", href: "/areas.html" },
    region ? { name: region.name, href: region.url } : null, { name: ctx.name },
  ].filter(Boolean);
  const np = Object.values(ctx.nearestProject).sort((a, b) => a.km - b.km).slice(0, 2);
  const faqs = [
    { q: `Do you work in ${esc(ctx.name)}?`, a: `Yes. ${ctx.drivePara}` },
    local.length ? { q: `Which services have their own page for ${esc(ctx.name)}?`, a: `${esc(listText(local.map((x) => x.s.name)))}. Everything else we do is available here too.` } : null,
    ctx.floodText ? { q: `Is ${esc(ctx.name)} in a flood zone?`, a: `${esc(ctx.floodText)} Check your own address on the government's flood map for planning.` } : null,
    ctx.flags.conservation ? { q: `Is there a conservation area in ${esc(ctx.name)}?`, a: `${esc(ctx.caSentence)} Whether a particular house is inside the boundary depends on the address, so we check it before design work.` } : { q: `Are there planning restrictions in ${esc(ctx.name)}?`, a: `Historic England's data shows no conservation area within ${esc(poss(ctx.name))} mapped extent. Normal planning and permitted development rules apply, and some estates have their own conditions, which we check.` },
    { q: `How much is a damp survey in ${esc(ctx.name)}?`, a: "£119, with a written report of the cause and our recommendations. We aim to inspect within 5 days." },
  ].filter(Boolean);
  const coveredHtml = ctx.covered.length ? `\n        <p>From ${esc(ctx.name)} we also cover the smaller places nearby, listed below.</p>` : "";
  const body = `${crumbsHtml(crumbs)}${hero({ kicker: `${esc(ctx.name)} &middot; ${esc(region ? region.name : ctx.region)}`, h1, intro: `Kitchens, bathrooms, damp proofing, conversions and full renovations for homes in ${esc(ctx.name)}${ctx.parentText}, carried out by one team from our base in Hessle. ${ctx.drivePara}`, primary: { href: ctaHref(null, ctx), label: "Request a free quote" }, ctx, svc: null })}
${section(`${esc(ctx.name)} at a glance`, `Local facts for homeowners in ${esc(ctx.name)}.`, factsBox(ctx))}
${section("Local homes", `Homes in ${esc(ctx.name)} and what they usually need.`, paras(hubHomes(ctx)) + "\n" + housingTable(ctx) + typicalJobs(ctx, svcPages))}
${l.census ? section("Households", `Households in ${esc(ctx.name)}.`, paras([householdSummary(ctx)].concat(householdNotes(ctx, "hub", 4))) + "\n" + householdTables(ctx)) : ""}
${(l.heritage.listed_notable || []).length ? section("Listed buildings", `Listed buildings in ${esc(ctx.name)}.`, `        <p>Historic England's list includes these ${l.heritage.listed_total > l.heritage.listed_notable.length ? `${l.heritage.listed_notable.length} of the ${l.heritage.listed_total} entries` : "entries"} within ${esc(poss(ctx.name))} mapped extent. If you own one, listed building consent covers works that affect its character, inside or out.</p>\n${ul(l.heritage.listed_notable.map((x) => `<a href="https://historicengland.org.uk/listing/the-list/list-entry/${x.list_entry}" rel="noopener">${esc(x.name)}</a> (Grade ${x.grade})`))}`) : ""}
${section("Planning and heritage", `Planning and heritage in ${esc(ctx.name)}.`, paras(localPlanning(ctx, "extension").concat([
    ctx.flags.conservation ? `Inside a conservation area, side extensions, dormers, cladding and some outbuildings need planning permission.` : `With no conservation area in ${esc(poss(ctx.name))} mapped extent, normal permitted development rules usually apply.`,
  ])))}
${section("Services", `Our services in ${esc(ctx.name)}.`, `        <div class="table-wrap" id="services"><table class="area-table">
          <thead><tr><th scope="col">Service</th><th scope="col">Information</th><th scope="col">Enquire</th></tr></thead>
          <tbody>
${svcCards.map(({ s: sv, href }) => `            <tr><th scope="row">${sv.name}</th><td>${href ? `<a href="${href}">${sv.name} in ${esc(ctx.name)}</a>` : `<a href="${sv.mainPage}">${sv.mainLabel.charAt(0).toUpperCase() + sv.mainLabel.slice(1)}</a>`}</td><td><a href="${ctaHref(sv, ctx)}">${sv.cta.kind === "damp" ? "Book a survey" : sv.cta.kind === "water" ? "Book an assessment" : "Get a quote"}</a></td></tr>`).join("\n")}
          </tbody>
        </table></div>
        <p>We also do ${HUB_ONLY_SERVICES.map((x) => `<a href="${x.mainPage}">${x.name.toLowerCase()}</a>`).join(", ")}.</p>`)}
${section("Damp, mould and condensation", `Damp problems in ${esc(ctx.name)}.`, paras([
    ctx.flags.oldStock || ctx.flags.someOld ? `Older solid-walled houses in ${esc(ctx.name)} are often diagnosed with rising damp when the real cause is outside: high ground levels, failed pointing, leaking gutters or impermeable render and paint. Newer houses more often have condensation.` : `In ${esc(ctx.name)}'s mostly modern housing, black mould and wet windows are usually condensation, and the fix is ventilation, not chemicals.`,
    `Our £119 <a href="${svcPages.has(`${l.slug}|damp-proofing`) ? `/areas/${l.slug}/damp-proofing/` : EXISTING_SERVICE_PAGE[`${l.slug}|damp-proofing`] || "/damp-proofing/damp-surveys/"}">damp survey${svcPages.has(`${l.slug}|damp-proofing`) || EXISTING_SERVICE_PAGE[`${l.slug}|damp-proofing`] ? ` in ${esc(ctx.name)}` : ""}</a> finds the cause before anyone quotes for treatment.`,
  ]))}
${np.length ? section("Our work nearby", `Finished jobs near ${esc(ctx.name)}.`, `        <div class="cards">\n${np.map((x) => caseStudyCard(x, ctx)).join("\n")}\n        </div>`) : ""}
${section("Nearby", `Around ${esc(ctx.name)}.`, `        <p>Nearby places we cover: ${ctx.nearbyHubs.map((n) => `<a href="${hubUrl(n)}">${esc(n.name)}</a> (${km(n, l).toFixed(1)} km)`).join(", ")}.${region ? ` See all of <a href="${region.url}">${region.name}</a>.` : ""}</p>${coveredHtml}`)}
${ctx.covered.length ? section("Also covered from here", `Smaller places we cover from ${esc(ctx.name)}.`, ctx.covered.map((c) => coveredPlace(c, l, ctx)).join("\n")) : ""}
${section("Frequently asked questions", `Renovation FAQs for ${esc(ctx.name)}.`, faqHtml(faqs))}
${ctaSection(ctx, null)}`;
  const html = page({
    title: esc(title), description: esc(desc), canonical, body,
    breadcrumbs: crumbs.map((c) => ({ name: plain(c.name), item: c.href ? SITE + c.href : undefined })),
    faq: faqs.map((f) => ({ q: plain(f.q), a: plain(f.a) })),
    extraLd: [{ "@context": "https://schema.org", "@type": "WebPage", name: plain(h1), url: canonical, about: { "@id": `${SITE}/#business` }, dateModified: today,
      mentions: { "@type": "Place", name: `${ctx.name}, ${ctx.region}`, geo: { "@type": "GeoCoordinates", latitude: l.lat, longitude: l.lon } } }],
  });
  return { kind: "hub", url, title, desc, h1: plain(h1), html, location: l.slug };
}

// ---------------------------------------------------------------------------
// Regional hub
// ---------------------------------------------------------------------------
function regionPage(key, members, published, hubPublished) {
  const r = REGIONS[key];
  if (r.existing) return null;
  const url = r.url;
  const canonical = SITE + url;
  const rows = members.filter((l) => hubPublished.has(l.slug)).sort((a, b) => a.drive_min - b.drive_min);
  const caCount = new Set(members.flatMap((l) => l.heritage.conservation_areas.map((c) => c.name))).size;
  const h1 = `Renovations across ${r.name}`;
  let title = `Renovations in ${r.short} | Damp Proofing | EYR`;
  if (title.replace(/&/g, "&amp;").length > 65) title = `Renovations in ${r.short} | EYR`;
  const desc = `Kitchens, bathrooms, damp proofing and conversions across ${r.name}: ${rows.length} places we cover, with local facts and pages for each.`;
  const crumbs = [{ name: "Home", href: "/" }, { name: "Areas we cover", href: "/areas.html" }, { name: r.name }];
  const table = `        <div class="table-wrap"><table class="area-table">
          <thead><tr><th scope="col">Place</th><th scope="col">Road time</th><th scope="col">Local pages</th></tr></thead>
          <tbody>
${rows.map((l) => {
    const pages = SERVICES.filter((s) => published.has(`${l.slug}|${s.key}`)).map((s) => `<a href="/areas/${l.slug}/${s.key}/">${s.name.replace(" Installation", "")}</a>`);
    return `            <tr><th scope="row"><a href="${hubUrl(l)}">${esc(l.name)}</a></th><td>${l.drive_min <= 3 ? "Our base" : `${l.drive_min} min`}</td><td>${pages.join(", ") || "Hub page"}</td></tr>`;
  }).join("\n")}
          </tbody>
        </table></div>`;
  const small = members.filter((l) => !hubPublished.has(l.slug) && l.boundary_status === "within-boundary").map((l) => l.name).sort();
  const faqs = [
    { q: `Which parts of ${r.name} do you cover?`, a: `All the places listed on this page, ${rows.length} with their own page and ${small.length} smaller places covered from the nearest one. Road times run from ${rows[0]?.drive_min ?? 0} to ${Math.max(...rows.map((x) => x.drive_min))} minutes from our base in Hessle.` },
    { q: "Do you charge more for travel to villages further out?", a: "We price each job on its own scope, and tell you up front if travel affects the price." },
    { q: `How many conservation areas are there in ${r.name}?`, a: `Historic England's dataset includes ${caCount} conservation areas touching the places listed here. Inside them, some permitted development rights are reduced, so we check addresses before design work.` },
  ];
  const body = `${crumbsHtml(crumbs)}${hero({ kicker: "Areas we cover", h1, intro: r.intro, primary: { href: `/contact.html?service=Renovation&area=${encodeURIComponent(r.name)}#quote-form`, label: "Request a free quote" }, ctx: { nearestProject: {} }, svc: null })}
${section("About the area", `Homes in ${r.name}.`, paras([r.geo, `Across the ${rows.length} places listed below, Historic England records ${members.reduce((a, l) => a + l.heritage.listed_total, 0)} listed buildings within their mapped extents, and ${caCount} conservation areas.`]))}
${section("Places we cover", `${rows.length} places in ${r.name}.`, table + (small.length ? `\n        <p>We also cover smaller places including ${esc(listText(small))}.</p>` : ""))}
${section("Services", `Our services across ${r.name}.`, ul(SERVICES.map((s) => `<a href="${s.mainPage}">${s.name}</a>`).concat(HUB_ONLY_SERVICES.map((s) => `<a href="${s.mainPage}">${s.name}</a>`))))}
${section("Frequently asked questions", `${r.name}: FAQs.`, faqHtml(faqs))}
${ctaSection({ name: r.name, nearestProject: {} }, null)}`;
  const html = page({
    title: esc(title), description: esc(desc), canonical, body,
    breadcrumbs: crumbs.map((c) => ({ name: plain(c.name), item: c.href ? SITE + c.href : undefined })),
    faq: faqs.map((f) => ({ q: plain(f.q), a: plain(f.a) })),
  });
  return { kind: "region", url, title, desc, h1: plain(h1), html, region: key };
}

// ---------------------------------------------------------------------------
// Quality gate
// ---------------------------------------------------------------------------
const mainText = (html, dropBoiler) => {
  let m = (html.match(/<main[\s\S]*<\/main>/) || [html])[0];
  if (dropBoiler) m = m.replace(/<section[^>]*data-boilerplate[\s\S]*?<\/section>/g, " ").replace(/<nav class="breadcrumbs[\s\S]*?<\/nav>/g, " ").replace(/<p class="facts-note">[\s\S]*?<\/p>/g, " ");
  return m.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim().toLowerCase();
};
// Wording only: tables, the facts panel and boilerplate removed, and every
// number replaced by "#", so two pages that differ only in their figures
// still count as duplicates.
const proseText = (html) => mainText(html, true).replace(/[0-9][0-9,.%]*/g, "#");
const proseOf = (html) => {
  let m = (html.match(/<main[\s\S]*<\/main>/) || [html])[0];
  m = m.replace(/<table[\s\S]*?<\/table>/g, " ").replace(/<dl class="facts">[\s\S]*?<\/dl>/g, " ");
  return proseText(m);
};
const shingleIds = new Map();
function shingles(text) {
  const w = text.split(" ");
  const s = new Set();
  for (let i = 0; i + 5 <= w.length; i++) {
    const k = w.slice(i, i + 5).join(" ");
    let id = shingleIds.get(k);
    if (id === undefined) { id = shingleIds.size; shingleIds.set(k, id); }
    s.add(id);
  }
  return Int32Array.from(s).sort();
}
function jaccard(a, b) {
  let i = 0, j = 0, inter = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { inter++; i++; j++; } else if (a[i] < b[j]) i++; else j++; }
  return inter / (a.length + b.length - inter);
}
const LIMITS = { fullJaccard: 0.48, coreJaccard: 0.45, proseJaccard: 0.5, minWords: { service: 600, hub: 400, region: 300 }, maxPhraseRepeat: 6 };

function checkClaims(text) {
  const bad = [/our (office|showroom|branch) in/i, /\bwe (recently )?(completed|finished) (a|an|the) [a-z ]+ in (?!hessle|hull|cottingham|howden|cherry burton|beverley|swanland|north ferriby)/i, /\bnumber one\b|\b#1\b|\bbest in\b|\bcheapest\b/i, /\breview(ed)? by\b/i, /guaranteed? (lowest|cheapest)/i];
  return bad.filter((r) => r.test(text)).map(String);
}

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------
const ctxs = new Map(hubCands.map((l) => [l.slug, context(l)]));
const candidates = [];
for (const l of hubCands) for (const k of servicePlan(l)) {
  if (EXISTING_SERVICE_PAGE[`${l.slug}|${k}`]) continue;

  candidates.push({ l, svc: SERVICE_BY_KEY[k], pr: priorityOf(l) });
}
// Within a priority group, bigger places first (towns, then by households),
// so where two neighbours are too alike the place more people live in keeps
// its page.
const TYPE_RANK = { City: 0, Town: 1, Village: 2, "Suburban Area": 3 };
const size = (l) => l.census?.households || l.housing?.properties || 0;
const byWeight = (a, b) => (TYPE_RANK[a.settlement_type] ?? 4) - (TYPE_RANK[b.settlement_type] ?? 4) || size(b) - size(a) || a.drive_min - b.drive_min;
candidates.sort((a, b) => a.pr - b.pr || byWeight(a.l, b.l) || SERVICES.indexOf(a.svc) - SERVICES.indexOf(b.svc));

// Existing site pages are part of the comparison set, so a new page cannot
// duplicate an older one either.
const existingTexts = [];
const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { if (e.name.startsWith(".") || ["node_modules", "scripts", "docs", "api", "assets"].includes(e.name)) continue; const p = `${d}/${e.name}`; if (e.isDirectory()) walk(p); else if (e.name.endsWith(".html")) { const h = readFileSync(p, "utf8"); if (!h.includes(GENERATED_MARK) && !/noindex/.test(h.slice(0, 3000))) existingTexts.push({ url: p, sh: shingles(mainText(h, false)) }); } } };
walk(".");

const manifest = [];
const published = new Set(); // "slug|service"
// Pass 1 decides which service pages survive (pages link to each other, so
// links are filled in from the final set in pass 2).
const accepted = []; // {key, full, core}
function gate(cand, rendered, pool) {
  const slack = LIVE.has(rendered.url) ? STABILITY : 0;
  const full = shingles(mainText(rendered.html, false));
  const core = shingles(mainText(rendered.html, true));
  const prose = shingles(proseOf(rendered.html));
  const words = mainText(rendered.html, true).split(" ").length;
  const reasons = [];
  if (words < LIMITS.minWords[rendered.kind]) reasons.push(`too short: ${words} substantive words (minimum ${LIMITS.minWords[rendered.kind]})`);
  let maxFull = 0, maxCore = 0, worst = null, maxProse = 0, worstProse = null;
  for (const o of pool) {
    const jf = jaccard(full, o.full);
    if (jf > maxFull) { maxFull = jf; worst = o.key; }
    const jc = o.core ? jaccard(core, o.core) : 0;
    if (jc > maxCore) maxCore = jc;
    const jp = o.prose ? jaccard(prose, o.prose) : 0;
    if (jp > maxProse) { maxProse = jp; worstProse = o.key; }
  }
  for (const e of existingTexts) { const jf = jaccard(full, e.sh); if (jf > maxFull) { maxFull = jf; worst = e.url; } }
  if (maxFull > LIMITS.fullJaccard + slack) reasons.push(`near-duplicate of ${worst} (${Math.round(maxFull * 100)}% shared 5-word phrases)`);
  if (maxProse > LIMITS.proseJaccard + slack) reasons.push(`wording too similar to ${worstProse} once numbers and tables are ignored (${Math.round(maxProse * 100)}%)`);
  if (maxCore > LIMITS.coreJaccard + slack) reasons.push(`substantive content too similar to another page (${Math.round(maxCore * 100)}%)`);
  const text = mainText(rendered.html, true);
  if (cand.l && cand.svc) {
    const phrase = `${cand.svc.lower} in ${cand.l.name.toLowerCase()}`;
    const reps = text.split(phrase).length - 1;
    if (reps > LIMITS.maxPhraseRepeat) reasons.push(`keyword phrase "${phrase}" repeated ${reps} times`);
  }
  const claims = checkClaims(text);
  if (claims.length) reasons.push(`unsupported claim pattern: ${claims.join(", ")}`);
  if (!cand.l?.housing && rendered.kind !== "region") reasons.push("no housing data for this place");
  return { ok: !reasons.length, reasons, full, core, prose, maxProse: Math.round(maxProse * 100), words, maxFull: Math.round(maxFull * 100), maxCore: Math.round(maxCore * 100), worst };
}

// Provisional "published" set for rendering links during pass 1.
for (const c of candidates) published.add(`${c.l.slug}|${c.svc.key}`);
const passResults = new Map();
for (const c of candidates) {
  const r = plannedServicePage(c.l, c.svc, ctxs.get(c.l.slug), published);
  const g = gate(c, r, accepted);
  if (g.ok && !LIVE.has(r.url) && !PRIORITY_CONTENT[`${c.l.slug}|${c.svc.key}`]) {
    g.ok = false;
    g.reasons.push("passes the gate but not opened: no search demand evidence yet (see local-priority.mjs)");
  }
  passResults.set(`${c.l.slug}|${c.svc.key}`, g);
  if (g.ok) accepted.push({ key: r.url, full: g.full, core: g.core, prose: g.prose });
}
published.clear();
for (const [k, g] of passResults) if (g.ok) published.add(k);

// Hubs: gate against each other and existing pages.
const hubAccepted = [];
const hubPublished = new Set(Object.keys(EXISTING_HUB));
const hubResults = new Map();
const hubOrder = [...hubCands].sort((a, b) => priorityOf(a) - priorityOf(b) || byWeight(a, b));
for (const l of hubOrder) {
  if (EXISTING_HUB[l.slug]) continue;
  const r = hubPage(l, ctxs.get(l.slug), published, REGIONS[l.cluster]);
  const g = gate({ l }, r, hubAccepted);
  if (g.ok && !LIVE.has(r.url)) { g.ok = false; g.reasons.push("passes the gate but not opened: covered by the nearest hub"); }
  hubResults.set(l.slug, { g, r });
  if (g.ok) { hubAccepted.push({ key: r.url, full: g.full, core: g.core, prose: g.prose }); hubPublished.add(l.slug); }
}
// Withheld hubs: their place (and the places they covered) move to the
// nearest published hub, and links only ever point at published hubs.
for (const l of inScope) {
  if (hubPublished.has(l.slug)) { coveredBy.delete(l.slug); continue; }
  const pool = hubCands.filter((h) => hubPublished.has(h.slug) && (h.cluster === l.cluster || !hubCands.some((x) => x.cluster === l.cluster && hubPublished.has(x.slug))));
  if (!pool.length) continue;
  coveredBy.set(l.slug, pool.reduce((best, h) => (km(h, l) < km(best, l) ? h : best), pool[0]).slug);
}
coverList.clear();
for (const [s, h] of coveredBy) coverList.set(h, [...(coverList.get(h) || []), bySlug.get(s)]);
for (const [slug, c] of ctxs) {
  c.nearbyHubs = (bySlug.get(slug).nearby || []).map((n) => bySlug.get(n.slug)).filter((n) => n && hubPublished.has(n.slug)).slice(0, 6);
  c.covered = (coverList.get(slug) || []).sort((a, b) => a.name.localeCompare(b.name));
}
// A service page needs a published hub (its parent) to exist.
for (const k of [...published]) if (!hubPublished.has(k.split("|")[0])) { published.delete(k); passResults.get(k).reasons.push("parent location hub withheld"); passResults.get(k).ok = false; }

// Final check: render the service pages exactly as they will be written
// (with final links) and re-test them against each other in priority order,
// repeating until no page changes status.
for (let round = 0; round < 4; round++) {
  const acc = [];
  let dropped = 0;
  for (const c of candidates) {
    const key = `${c.l.slug}|${c.svc.key}`;
    if (!published.has(key)) continue;
    const r = plannedServicePage(c.l, c.svc, ctxs.get(c.l.slug), published);
    const full = shingles(mainText(r.html, false));
    const prose = shingles(proseOf(r.html));
    let worst = 0, worstKey = null, worstP = 0;
    for (const o of acc) { const j = jaccard(full, o.full); if (j > worst) { worst = j; worstKey = o.key; } const jp = jaccard(prose, o.prose); if (jp > worstP) worstP = jp; }
    const slack = LIVE.has(r.url) ? STABILITY : 0;
    if (worst > LIMITS.fullJaccard + slack || worstP > LIMITS.proseJaccard + slack) {
      published.delete(key); dropped++;
      const g = passResults.get(key);
      g.ok = false; g.reasons.push(`final check: ${Math.round(worst * 100)}% shared phrases with ${worstKey} once final links were added`);
      continue;
    }
    acc.push({ key: r.url, full, prose });
  }
  if (!dropped) break;
}

// Pass 2: render final pages with final link sets.
const outPages = [];
for (const c of candidates) {
  const key = `${c.l.slug}|${c.svc.key}`;
  const g = passResults.get(key);
  const entry = { type: "service", location: c.l.slug, place: c.l.name, service: c.svc.key, url: `/areas/${c.l.slug}/${c.svc.key}/`, priority: c.pr, published: published.has(key), reasons: g.reasons, words: g.words, max_similarity_pct: g.maxFull, most_similar: g.worst };
  manifest.push(entry);
  if (entry.published) outPages.push(plannedServicePage(c.l, c.svc, ctxs.get(c.l.slug), published));
}
for (const l of hubOrder) {
  if (EXISTING_HUB[l.slug]) { manifest.push({ type: "hub", location: l.slug, place: l.name, url: EXISTING_HUB[l.slug], published: true, existing: true, reasons: [] }); continue; }
  const { g } = hubResults.get(l.slug);
  manifest.push({ type: "hub", location: l.slug, place: l.name, url: `/areas/${l.slug}/`, priority: priorityOf(l), published: hubPublished.has(l.slug), reasons: g.reasons, words: g.words, max_similarity_pct: g.maxFull, most_similar: g.worst });
  if (hubPublished.has(l.slug)) outPages.push(hubPage(l, ctxs.get(l.slug), published, REGIONS[l.cluster]));
}
const members = {};
for (const l of REG.locations.filter((x) => x.boundary_status === "within-boundary" && !x.exclusion)) (members[l.cluster] ||= []).push(l);
for (const key of Object.keys(REGIONS)) {
  const r = regionPage(key, members[key] || [], published, hubPublished);
  if (r) { outPages.push(r); manifest.push({ type: "region", region: key, url: r.url, published: true, reasons: [] }); }
}

// Every page's own title/description/H1 must be unique.
for (const f of ["title", "desc", "h1"]) {
  const seen = new Map();
  for (const p of outPages) { if (seen.has(p[f])) throw new Error(`duplicate ${f}: "${p[f]}" on ${p.url} and ${seen.get(p[f])}`); seen.set(p[f], p.url); }
}

// Write pages; remove generated folders that are no longer published.
const keep = new Set(outPages.map((p) => p.url));
const rmStale = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const d = `${dir}/${e.name}`;
    rmStale(d);
    const f = `${d}/index.html`;
    if (existsSync(f) && readFileSync(f, "utf8").includes(GENERATED_MARK) && !keep.has(`/${d}/`)) rmSync(f);
    if (!readdirSync(d).length) rmSync(d, { recursive: true });
  }
};
if (existsSync("areas")) rmStale("areas");
for (const p of outPages) {
  const dir = p.url.replace(/^\//, "");
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}index.html`, p.html.replace("<!doctype html>", `<!doctype html>\n${GENERATED_MARK}`));
}

// ---------------------------------------------------------------------------
// Retired URLs: any /areas/ page that has ever been published and no longer
// is gets a permanent redirect to the page that now covers it (the place's
// hub, or the hub that covers the place), so links and any rankings carry
// over. The list only grows: scripts/data/local-retired.json.
{
  const RETIRED_PATH = "scripts/data/local-retired.json";
  const retired = existsSync(RETIRED_PATH) ? JSON.parse(readFileSync(RETIRED_PATH, "utf8")) : {};
  const everPublished = new Set(Object.keys(retired));
  for (const m of PREV_MANIFEST.pages) if (m.published && m.url.startsWith("/areas/")) everPublished.add(m.url);
  const live = new Set(outPages.map((p) => p.url));
  const target = (slug, anchor) => {
    const l = bySlug.get(slug);
    if (hubPublished.has(slug)) return `${hubUrl(l)}${anchor && EXISTING_HUB[slug] ? "#local-detail" : anchor}`;
    const h = coveredBy.get(slug);
    return h ? `${hubUrl(bySlug.get(h))}#place-${slug}` : "/areas.html";
  };
  const next = {};
  for (const url of everPublished) {
    if (live.has(url)) continue;
    const [, , slug, svcKey] = url.split("/");
    next[url] = svcKey ? target(slug, "#services") : target(slug, "");
  }
  writeFileSync(RETIRED_PATH, JSON.stringify(next, null, 1) + "\n");
  const vercel = JSON.parse(readFileSync("vercel.json", "utf8"));
  vercel.redirects = vercel.redirects.filter((r) => !(r.source.startsWith("/areas/") && !r.source.includes("(")));
  const rules = Object.entries(next).sort().map(([from, to]) => ({ source: from, destination: to, permanent: true, retiredLocal: true }));
  // Before the /areas/ pattern rules, so the specific redirect wins.
  const at = vercel.redirects.findIndex((r) => r.source.startsWith("/areas/("));
  vercel.redirects.splice(at < 0 ? vercel.redirects.length : at, 0, ...rules);
  writeFileSync("vercel.json", JSON.stringify(vercel, null, 2).replace(/,\n\s*"retiredLocal": true/g, "") + "\n");
  console.log(`retired local URLs redirected: ${rules.length}`);
}

// ---------------------------------------------------------------------------
// Links from existing pages (marker blocks)
// ---------------------------------------------------------------------------
const block = (name, inner) => `<!-- local:${name} -->\n${inner}\n<!-- /local:${name} -->`;
function setBlock(file, name, inner, insert) {
  let html = readFileSync(file, "utf8");
  const re = new RegExp(`<!-- local:${name} -->[\\s\\S]*?<!-- /local:${name} -->`);
  const b = block(name, inner);
  if (re.test(html)) html = html.replace(re, () => b);
  else html = insert(html, b);
  writeFileSync(file, html);
}
const beforeMainEnd = (html, b) => html.replace(/\n  <\/main>/, `\n${b}\n  </main>`);
const afterTownServices = (html, b) => {
  const i = html.indexOf("<!-- /site:town-services -->");
  if (i < 0) return beforeMainEnd(html, b);
  const j = html.indexOf("</section>", i) + "</section>".length;
  return html.slice(0, j) + "\n" + b + html.slice(j);
};
const beforeAreaLinks = (html, b) => html.includes("<!-- site:area-links -->") ? html.replace("<!-- site:area-links -->", `${b}\n<!-- site:area-links -->`) : beforeMainEnd(html, b);

// 1. Existing town pages: their local service pages, nearby hubs, covered places.
for (const [slug, file] of Object.entries(EXISTING_HUB)) {
  const l = bySlug.get(slug);
  if (!l) continue;
  const ctx = ctxs.get(slug) || context(l);
  const links = SERVICES.filter((s) => published.has(`${slug}|${s.key}`)).map((s) => `<a href="/areas/${slug}/${s.key}/">${s.name} in ${esc(l.name)}</a>`);
  const near = ctx.nearbyHubs.filter((n) => hubPublished.has(n.slug)).map((n) => `<a href="${hubUrl(n)}">${esc(n.name)}</a>`);
  const region = REGIONS[l.cluster];
  const inner = `    <section class="section" id="local-detail">
      <div class="container">
        <p class="kicker">${esc(l.name)} in detail</p>
        <h2 class="section-title">Local service pages for ${esc(l.name)}.</h2>
${links.length ? ul(links) : ""}
${factsBox(ctx)}
        <p>Nearby: ${near.join(", ")}.${region && !region.existing ? ` See all of <a href="${region.url}">${region.name}</a>.` : ""}</p>${ctx.covered.length ? `\n        <h3>Smaller places we cover from ${esc(l.name)}</h3>\n${ctx.covered.map((c) => coveredPlace(c, l, ctx).replace(/<h3 /g, "<h4 ").replace(/<\/h3>/g, "</h4>")).join("\n")}` : ""}
      </div>
    </section>`;
  setBlock(file.replace(/^\//, ""), "town-detail", inner, afterTownServices);
}

// 2. Main service pages: regional hubs and the local pages for that service.
const SERVICE_FILES = { "kitchen-fitting": "kitchen-installs.html", "bathroom-fitting": "bathroom-installs.html", "house-renovations": "full-house-renovations.html", "damp-proofing": "damp-proofing/index.html", "garage-conversions": "garage-conversions/index.html", "loft-conversions": "loft-conversions/index.html", orangeries: "orangeries/index.html", "conservatory-transformations": "conservatory-transformations/index.html", "garden-rooms": "garden-rooms/index.html", plastering: "plastering.html", "water-softeners": "water-treatment.html" };
for (const s of SERVICES) {
  const file = SERVICE_FILES[s.key];
  if (!existsSync(file)) continue;
  const byRegion = {};
  for (const k of published) { const [slug, key] = k.split("|"); if (key !== s.key) continue; const l = bySlug.get(slug); (byRegion[l.cluster] ||= []).push(l); }
  const groups = Object.entries(byRegion).sort((a, b) => Object.keys(REGIONS).indexOf(a[0]) - Object.keys(REGIONS).indexOf(b[0]));
  if (!groups.length) { // no local pages for this service: remove any old block
    const html = readFileSync(file, "utf8").replace(/\n?<!-- local:service-places -->[\s\S]*?<!-- \/local:service-places -->/, "");
    writeFileSync(file, html);
    continue;
  }
  const inner = `    <section class="section">
      <div class="container">
        <p class="kicker">Local pages</p>
        <h2 class="section-title">${s.name} near you.</h2>
        <p>Pages for individual towns and villages, with local planning, heritage and housing notes:</p>
${groups.map(([rk, ls]) => `        <h3><a href="${REGIONS[rk].url}">${REGIONS[rk].name}</a></h3>\n        <p>${ls.sort((a, b) => a.drive_min - b.drive_min).map((l) => `<a href="/areas/${l.slug}/${s.key}/">${esc(l.name)}</a>`).join(" &middot; ")}</p>`).join("\n")}
      </div>
    </section>`;
  setBlock(file, "service-places", inner, beforeAreaLinks);
}

// 3. areas.html: the full directory, plus the data note.
{
  const groups = Object.entries(REGIONS).map(([k, r]) => {
    const ls = (members[k] || []).filter((l) => hubPublished.has(l.slug)).sort((a, b) => a.name.localeCompare(b.name));
    return { k, r, ls };
  }).filter((g) => g.ls.length);
  const inner = `    <section class="section" id="all-places">
      <div class="container">
        <p class="kicker">Every place we cover</p>
        <h2 class="section-title">Towns, villages and suburbs within about 45 minutes of Hessle.</h2>
${groups.map(({ r, ls }) => `        <h3><a href="${r.url}">${r.name}</a></h3>\n        <ul class="area-list">\n${ls.map((l) => `          <li><a href="${hubUrl(l)}">${esc(l.name)}</a></li>`).join("\n")}\n        </ul>`).join("\n")}
      </div>
    </section>
    <section class="section" id="about-our-local-data">
      <div class="container">
        <p class="kicker">About our local data</p>
        <h2 class="section-title">Where the local facts on these pages come from.</h2>
        <p>Place names, settlement types, postcode districts and coordinates come from Ordnance Survey's OS Open Names. Road times are free-flow estimates from our base postcode (HU13 0BG) using OpenStreetMap routing, so real journeys at busy times take longer. Conservation areas and listed buildings come from Historic England's open data, counted within each place's mapped extent; your own address may be inside or outside a boundary, so we always check it. Property age and type figures are the Valuation Office Agency's Council Tax stock of properties (March 2025) for the statistical area (LSOA) covering each place, which can include surrounding countryside.</p>
        <p>Contains OS data &copy; Crown copyright and database right 2026. Contains Historic England data &copy; Historic England 2026. Contains VOA data &copy; Crown copyright 2025. Routing &copy; OpenStreetMap contributors. Licensed under the Open Government Licence v3.0 and the Open Database Licence.</p>
      </div>
    </section>`;
  setBlock("areas.html", "all-places", inner, beforeMainEnd);
}

// 4. Existing regional pages (North Lincolnshire, Lincolnshire, Hull, East Riding).
for (const [k, file] of [["north-lincolnshire", "areas/north-lincolnshire/index.html"], ["north-east-lincolnshire", "areas/lincolnshire/index.html"], ["hull", "hull.html"]]) {
  const ls = (members[k] || []).filter((l) => hubPublished.has(l.slug) && l.slug !== "hull").sort((a, b) => a.drive_min - b.drive_min);
  if (!ls.length) continue;
  const inner = `    <section class="section">
      <div class="container">
        <p class="kicker">Local pages</p>
        <h2 class="section-title">${k === "hull" ? "Hull suburbs and neighbourhoods" : `Towns and villages in ${REGIONS[k].name}`} with their own page.</h2>
        <ul class="area-list">
${ls.map((l) => `          <li><a href="${hubUrl(l)}">${esc(l.name)}</a></li>`).join("\n")}
        </ul>
      </div>
    </section>`;
  setBlock(file, "region-places", inner, beforeMainEnd);
}
{
  const inner = `    <section class="section">
      <div class="container">
        <p class="kicker">East Riding areas</p>
        <h2 class="section-title">The East Riding, area by area.</h2>
${ul(Object.entries(REGIONS).filter(([k, r]) => !r.existing).map(([k, r]) => `<a href="${r.url}">${r.name}</a>`))}
      </div>
    </section>`;
  setBlock("east-riding.html", "region-places", inner, beforeMainEnd);
}

// ---------------------------------------------------------------------------
// Manifest, CSV registry and keyword matrix (docs, not deployed)
// ---------------------------------------------------------------------------
writeFileSync("scripts/data/local-pages-manifest.json", JSON.stringify({ generated: today, limits: LIMITS, pages: manifest }, null, 1) + "\n");
mkdirSync("docs/seo/hyperlocal", { recursive: true });
const csv = (rows) => rows.map((r) => r.map((v) => { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(",")).join("\n") + "\n";
writeFileSync("docs/seo/hyperlocal/LOCATION-REGISTRY.csv", csv([
  ["slug", "name", "os_name", "settlement_type", "county", "parish", "postcode_district", "lat", "lon", "drive_min", "drive_km", "routing", "cluster", "boundary_status", "seed_names", "hub_url", "covered_by", "conservation_areas", "listed_buildings", "pre_1919_pct", "post_2000_pct", "top_type", "nearby", "publication"],
  ...REG.locations.map((l) => {
    const c = ctxs.get(l.slug);
    const pub = hubPublished.has(l.slug) ? "hub published" : coveredBy.has(l.slug) ? "covered by hub" : l.boundary_status === "outside-boundary" ? "outside boundary" : hubResults.get(l.slug) ? `hub withheld: ${hubResults.get(l.slug).g.reasons.join("; ")}` : "not eligible";
    return [l.slug, l.name, l.os_name, l.settlement_type, l.county, l.parish, l.postcode_district, l.lat, l.lon, l.drive_min, l.drive_km, "OSRM free-flow estimate", l.cluster, l.boundary_status, l.seed_names.join("; "), hubPublished.has(l.slug) ? hubUrl(l) : "", coveredBy.get(l.slug) || "", l.heritage.conservation_areas.map((x) => x.name).join("; "), l.heritage.listed_total, l.housing?.build_period_pct.pre_1919 ?? "", l.housing?.build_period_pct["2000_on"] ?? "", c && c.housing ? topType(c) : "", (l.nearby || []).slice(0, 5).map((n) => n.slug).join("; "), pub];
  }),
]));
const matrix = [["location", "service_cluster", "keyword_count", "intents", "keywords", "canonical_url", "page_status", "reason"]];
let keywordCount = 0;
const intents = (kw) => /cost|price|how much/.test(kw) ? "cost" : /fitters|builders|company|contractor|installers|plasterer|specialist/.test(kw) ? "provider" : /install|fitting/.test(kw) ? "installation" : /renovation|refurb|conversion/.test(kw) ? "renovation" : "service";
for (const l of REG.locations.filter((x) => x.boundary_status === "within-boundary" && !x.exclusion)) {
  const hubSlug = hubPublished.has(l.slug) ? l.slug : coveredBy.get(l.slug);
  const hub = hubSlug ? bySlug.get(hubSlug) : null;
  for (const s of [...SERVICES, ...HUB_ONLY_SERVICES]) {
    const key = `${l.slug}|${s.key}`;
    let url, status, reason = "";
    if (published.has(key)) { url = `/areas/${l.slug}/${s.key}/`; status = "own page"; }
    else if (EXISTING_SERVICE_PAGE[key]) { url = EXISTING_SERVICE_PAGE[key]; status = "existing page"; }
    else if (hub && published.has(`${hub.slug}|${s.key}`) && hub.slug !== l.slug) { url = `/areas/${hub.slug}/${s.key}/`; status = "targeted by nearest place's page"; reason = `${l.name} is covered from ${hub.name}`; }
    else if (hub && hubPublished.has(hub.slug)) { url = hubUrl(hub); status = "targeted by location hub"; const m = manifest.find((e) => e.location === l.slug && e.service === s.key); reason = m ? m.reasons.join("; ") : l.slug === "hull" ? "Hull-first main service page" : "no separate page planned for this place/service"; }
    else { url = s.mainPage; status = "targeted by main service page"; reason = "no hub"; }
    const kws = (s.keywords || []).flatMap((k) => [`${k} ${l.name}`, `${k} ${l.name} ${regionLabel(l)}`, `${k} near ${l.name}`]);
    if (s.key === "damp-proofing") kws.push(`damp survey cost ${l.name}`, `who can check damp in my house in ${l.name}`);
    if (s.key === "kitchen-fitting") kws.push(`how much is a new kitchen in ${l.name}`);
    if (s.key === "bathroom-fitting") kws.push(`how much does a new bathroom cost in ${l.name}`);
    // One row per place and service; keyword variants in one column.
    keywordCount += kws.length;
    const byIntent = {};
    for (const k of kws.map((x) => x.toLowerCase())) (byIntent[/^(how|who|what)/.test(k) ? "conversational" : intents(k)] ||= []).push(k);
    matrix.push([l.name, s.key, kws.length, Object.keys(byIntent).join("; "), Object.values(byIntent).flat().join("; "), url, status, reason]);
  }
}
writeFileSync("docs/seo/hyperlocal/KEYWORD-MATRIX.csv", csv(matrix));
writeFileSync("docs/seo/hyperlocal/PAGE-INVENTORY.csv", csv([["type", "url", "place", "service", "priority", "published", "words", "max_similarity_pct", "most_similar", "reasons"], ...manifest.map((m) => [m.type, m.url, m.place || m.region, m.service || "", m.priority ?? "", m.published, m.words ?? "", m.max_similarity_pct ?? "", m.most_similar ?? "", (m.reasons || []).join("; ")])]));

const pubServices = manifest.filter((m) => m.type === "service" && m.published).length;
const pubHubs = manifest.filter((m) => m.type === "hub" && m.published && !m.existing).length;
console.log(`local pages: ${pubHubs} hubs, ${pubServices} service pages, ${manifest.filter((m) => m.type === "region").length} regions written; ${manifest.filter((m) => !m.published).length} withheld; ${keywordCount} keyword variants in ${matrix.length - 1} place/service rows`);

// ---------------------------------------------------------------------------
// STATS.md: the numbers for the implementation report, rebuilt every time.
// ---------------------------------------------------------------------------
{
  const L = REG.locations;
  const within = L.filter((l) => l.boundary_status === "within-boundary");
  const svcM = manifest.filter((m) => m.type === "service");
  const hubM = manifest.filter((m) => m.type === "hub");
  const reasonCount = {};
  for (const m of manifest.filter((x) => !x.published)) for (const r of m.reasons) {
    const k = r.startsWith("near-duplicate") ? "Near-duplicate of a higher-priority page (over 48% shared phrases)" : r.startsWith("substantive") ? "Substantive content too similar to a higher-priority page (over 45%)" : r.startsWith("too short") ? "Too short" : r.startsWith("keyword phrase") ? "Keyword phrase repeated too often" : r.startsWith("parent") ? "Parent location hub withheld" : r.startsWith("no housing") ? "No housing data" : r;
    reasonCount[k] = (reasonCount[k] || 0) + 1;
  }
  const row = (cells) => `| ${cells.join(" | ")} |`;
  const byService = SERVICES.map((s) => { const a = svcM.filter((m) => m.service === s.key); return row([s.name, a.length, a.filter((m) => m.published).length, a.length - a.filter((m) => m.published).length]); });
  const byRegion = Object.entries(REGIONS).map(([k, r]) => {
    const ls = L.filter((l) => l.cluster === k && l.boundary_status === "within-boundary");
    return row([r.name, ls.length, ls.filter((l) => hubPublished.has(l.slug)).length, svcM.filter((m) => m.published && bySlug.get(m.location)?.cluster === k).length]);
  });
  const md = `# Hyperlocal build statistics

Generated by \`scripts/build-local-pages.mjs\` on ${today}. Do not edit by hand.

## Locations

| Measure | Count |
|---|---|
| Places in the registry (OS Open Names, in-scope councils, up to 50 min) | ${L.length} |
| Within the 45-minute boundary (OSRM free-flow estimate) | ${within.length} |
| Outside the boundary (kept in the registry, not published) | ${L.length - within.length} |
| Seed names from the brief with no OS populated place (aliases or covered by a hub) | ${REG.unmatched_seeds.length} |
| Places eligible for a hub (city, town, village or listed Hull suburb) | ${hubCands.length} |
| Location hubs published (new pages) | ${hubM.filter((m) => m.published && !m.existing).length} |
| Existing town pages kept as hubs | ${hubM.filter((m) => m.existing).length} |
| Hubs withheld by the quality gate (place covered by nearest hub instead) | ${hubM.filter((m) => !m.published).length} |
| Smaller places covered from a hub (hamlets, suburbs, withheld hubs) | ${coveredBy.size} |

## Services and pages

| Measure | Count |
|---|---|
| Service clusters with per-place pages | ${SERVICES.length} |
| Service clusters linked from hubs only | ${HUB_ONLY_SERVICES.length} |
| Keyword variants generated (place × service × keyword) | ${keywordCount} |
| Place × service combinations in the matrix | ${matrix.length - 1} |
| Service-location candidates evaluated | ${svcM.length} |
| Service-location pages published | ${svcM.filter((m) => m.published).length} |
| Service-location pages withheld | ${svcM.filter((m) => !m.published).length} |
| Regional hubs published (new) | ${manifest.filter((m) => m.type === "region").length} |
| New indexable pages in total | ${outPages.length} |

### By service

| Service | Candidates | Published | Withheld |
|---|---|---|---|
${byService.join("\n")}

### By region

| Region | Places in boundary | Hubs published | Service pages published |
|---|---|---|---|
${byRegion.join("\n")}

## Why pages were withheld

| Reason | Pages |
|---|---|
${Object.entries(reasonCount).sort((a, b) => b[1] - a[1]).map(([k, v]) => row([k, v])).join("\n")}

Withheld combinations stay in \`scripts/data/local-pages-manifest.json\` and
\`PAGE-INVENTORY.csv\`; their keywords are mapped in \`KEYWORD-MATRIX.csv\` to
the page that targets them instead.
`;
  writeFileSync("docs/seo/hyperlocal/STATS.md", md);
}
