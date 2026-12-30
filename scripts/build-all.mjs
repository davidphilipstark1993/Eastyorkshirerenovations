// Rebuilds the generated pages and shared blocks, in the right order.
//
//   node scripts/build-all.mjs
//
// Run this after changing scripts/data/business.mjs (owner facts, reviews),
// the damp or guide content, project data, or the shared header/footer in
// scripts/lib/site.mjs. Then commit the result.
//
// Older one-off generators (build-orangeries.mjs, build-garden-rooms.mjs and
// so on) are deliberately not run: those pages have since been edited
// directly, and sync-layout.mjs keeps their shared blocks up to date.
import { execFileSync, spawn } from "child_process";

// Hand-edited pages with a visible FAQ list. Their FAQPage JSON-LD is rebuilt
// from the questions on the page, so the schema always matches the copy.
// Generated pages build their own FAQ schema and are not listed here.
const HAND_EDITED_FAQ_PAGES = [
  "index.html", "bathroom-installs.html", "kitchen-installs.html", "decorating.html", "electrical.html",
  "full-house-renovations.html", "joinery.html", "plastering.html", "water-treatment.html",
  "anlaby.html", "beverley.html", "brough.html", "cottingham.html", "hessle.html", "howden.html", "kirk-ella.html",
  "north-ferriby.html", "south-cave.html", "swanland.html", "willerby.html",
  ...["conservatory-transformations", "garage-conversions", "garden-rooms", "orangeries", "outdoor-kitchens"].flatMap((d) => [`${d}/index.html`, `${d}/hull/index.html`, `${d}/east-yorkshire/index.html`]),
  "garage-conversions/goole/index.html", "orangeries/beverley/index.html",
  ...["garage-to-bedroom", "garage-to-gym", "garage-to-office", "garage-to-playroom"].map((s) => `garage-conversions/${s}/index.html`),
  ...["cost", "covered-outdoor-kitchens", "design"].map((s) => `outdoor-kitchens/${s}/index.html`),
];

const steps = [
  "build-damp-proofing.mjs", // damp hub, service pages, town pages, booking page
  "build-guides.mjs", // guides, guides index, vercel.json redirects
  "build-projects.mjs", // project pages and project category pages
  "build-about.mjs",
  "build-privacy.mjs",
  "build-regional-pages.mjs", // Hull, East Yorkshire, North Lincolnshire, Lincolnshire
  "build-estimate.mjs", // /free-estimate/
  "build-404.mjs",
  "build-loft-conversions.mjs", // main loft conversions page
  "build-local-pages.mjs", // area hubs, service-location pages, regional hubs (quality gated)
  ["sync-faq-schema.mjs", ...HAND_EDITED_FAQ_PAGES], // FAQPage JSON-LD on hand-edited pages
  "build-llms.mjs", // /llms.txt
  "sync-layout.mjs", // shared head/header/footer/JSON-LD on every page
  "fix-image-sizes.mjs", // true width/height on every <img>
  "responsive-images.mjs", // resized JPEGs + srcset for phones
  "set-share-images.mjs", // og:image on pages without a generator
  "restore-date-only-changes.mjs", // undo rewrites where only the date moved
  "build-sitemap.mjs", // last, so lastmod reflects everything above
];

for (const step of steps) {
  const [s, ...args] = Array.isArray(step) ? step : [step];
  process.stdout.write(`${s}: `);
  const out = execFileSync("node", [`scripts/${s}`, ...args], { encoding: "utf8" }).trim().split("\n");
  console.log(out[out.length - 1]);
}
// Two read-only checks, run side by side. Shared blocks must be up to date,
// and the SEO audit fails the build on any CRITICAL issue (broken link,
// missing canonical/title/H1, sitemap mismatch, orphan page, invalid JSON-LD, ...).
const check = (args, stdout) => new Promise((resolve, reject) => {
  spawn("node", args, { stdio: ["ignore", stdout, "inherit"] })
    .on("error", reject)
    .on("close", (code) => (code === 0 ? resolve() : reject(new Error(`${args[0]} failed`))));
});
const results = await Promise.allSettled([
  check(["scripts/sync-layout.mjs", "--check"], "inherit"),
  check(["scripts/sync-faq-schema.mjs", "--check", ...HAND_EDITED_FAQ_PAGES], "ignore"),
  check(["scripts/seo-audit.mjs", "--strict"], "ignore"),
]);
for (const r of results) if (r.status === "rejected") { console.error(r.reason.message); process.exitCode = 1; }
if (results[2].status === "fulfilled") console.log("seo-audit: no critical issues");
