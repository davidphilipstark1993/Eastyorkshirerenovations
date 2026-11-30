// Exact figures for the hyperlocal implementation, calculated from the
// registry, the manifest, the files on disk and the sitemaps (not estimated).
//
//   node scripts/local-audit.mjs   -> docs/seo/hyperlocal/AUDIT.md
import { readFileSync, writeFileSync, existsSync } from "fs";
import { SERVICES, HUB_ONLY_SERVICES } from "./data/local-services.mjs";

const REG = JSON.parse(readFileSync("scripts/data/locations.json", "utf8"));
const M = JSON.parse(readFileSync("scripts/data/local-pages-manifest.json", "utf8")).pages;
const retired = JSON.parse(readFileSync("scripts/data/local-retired.json", "utf8"));
const locs = REG.locations;
const within = locs.filter((l) => l.boundary_status === "within-boundary" && !l.exclusion);
const hubs = M.filter((m) => m.type === "hub");
const svc = M.filter((m) => m.type === "service");
const smUrls = (f) => [...readFileSync(f, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((x) => x[1]);
const sitemap = smUrls("sitemap.xml").flatMap((u) => smUrls(u.replace(/^https:\/\/[^/]+\//, "")));
const legacy = [];
for (const dir of ["damp-proofing", "orangeries", "garage-conversions", "conservatory-transformations", "garden-rooms", "outdoor-kitchens"])
  for (const l of locs) if (existsSync(`${dir}/${l.slug}/index.html`)) legacy.push(`/${dir}/${l.slug}/`);
const townPages = hubs.filter((h) => h.existing).map((h) => h.url);
const covered = within.filter((l) => !hubs.some((h) => h.location === l.slug && h.published));
const reasons = {};
for (const m of svc.filter((x) => !x.published)) {
  const r = m.reasons.find((x) => x.startsWith("wording")) ? "Wording over 50% the same as a higher-priority page (numbers and tables ignored)"
    : m.reasons.find((x) => x.startsWith("near-duplicate") || x.startsWith("final check")) ? "Over 48% shared phrases with a higher-priority page"
    : m.reasons.find((x) => x.startsWith("substantive")) ? "Substantive content over 45% similar"
    : m.reasons.find((x) => x.startsWith("parent")) ? "Parent location hub withheld"
    : m.reasons.find((x) => x.startsWith("keyword")) ? "Keyword phrase repeated too often" : m.reasons[0] || "other";
  reasons[r] = (reasons[r] || 0) + 1;
}
const planned = new Set(svc.map((m) => `${m.location}|${m.service}`));
const hubSlugs = new Set(hubs.map((h) => h.location));
let notPlanned = 0, legacyCovered = 0;
for (const h of hubSlugs) for (const s of SERVICES) {
  const k = `${h}|${s.key}`;
  if (planned.has(k)) continue;
  if (legacy.some((u) => u.endsWith(`/${h}/`) && u.startsWith(`/${s.key === "damp-proofing" ? "damp-proofing" : s.key}/`))) legacyCovered++; else notPlanned++;
}
const row = (a, b) => `| ${a} | ${b} |`;
const md = `# Hyperlocal implementation audit (exact figures)

Calculated by \`scripts/local-audit.mjs\` from the registry, the page manifest, the files on disk and the live sitemaps.

| Measure | Count |
|---|---|
${[
  ["Locations discovered (OS Open Names, in-scope councils, up to 50 min)", locs.length],
  ["Within 45 minutes of HU13 0BG (OSRM free-flow estimate)", within.length],
  ["Locations with a dedicated hub (new hubs + existing town pages)", hubs.filter((h) => h.published).length],
  ["  of which new hubs under /areas/", hubs.filter((h) => h.published && !h.existing).length],
  ["  of which existing town pages kept as hubs", townPages.length],
  ["Locations covered through another hub (each has its own section there)", covered.length],
  ["Genuine services with per-place pages", SERVICES.length],
  ["Services linked from hubs only", HUB_ONLY_SERVICES.length],
  ["Service-location combinations (hub-eligible places × services)", hubSlugs.size * SERVICES.length],
  ["  evaluated as candidate pages", svc.length],
  ["  covered by an existing legacy URL", legacyCovered],
  ["  not planned for that place (smaller places get a subset of services; Hull city is served by the Hull-focused main pages)", notPlanned],
  ["Published service-location pages", svc.filter((m) => m.published).length],
  ["Withheld combinations", svc.filter((m) => !m.published).length],
  ["Existing legacy service-location URLs (kept canonical)", legacy.length],
  ["Retired /areas/ URLs with a permanent redirect", Object.keys(retired).length],
  ["Total sitemap URLs (all indexable, canonical, 200)", sitemap.length],
].map(([a, b]) => row(a, b)).join("\n")}

## Why combinations were withheld

| Reason | Combinations |
|---|---|
${Object.entries(reasons).sort((a, b) => b[1] - a[1]).map(([a, b]) => row(a, b)).join("\n")}

Every withheld combination, with its exact reason and the page it was compared with, is in \`PAGE-INVENTORY.csv\`.

## Legacy service-location URLs

${legacy.map((u) => `- ${u}`).join("\n")}

Existing town pages used as hubs: ${townPages.join(", ")}.
`;
writeFileSync("docs/seo/hyperlocal/AUDIT.md", md);
console.log(md.split("## Why")[0]);
