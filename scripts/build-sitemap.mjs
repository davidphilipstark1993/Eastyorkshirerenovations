// Rebuilds the XML sitemaps from every page's canonical URL, with <lastmod>
// taken from git: the date of the last commit that touched the page, or
// today if it has uncommitted changes. Pages marked noindex are left out.
//
//   node scripts/build-sitemap.mjs   (run before committing page changes)
//
// sitemap.xml is a sitemap index (the URL already submitted to Search
// Console), pointing to one sitemap per kind of page:
//   sitemap-main.xml            home, about, contact, work, privacy, areas
//   sitemap-services.xml        main service pages and their sub-pages
//   sitemap-locations.xml       town pages, area hubs and regional hubs
//   sitemap-local-services.xml  service pages for a specific town or village
//   sitemap-guides.xml          guides
//   sitemap-projects.xml        project case studies
import { readFileSync, writeFileSync, existsSync, rmSync } from "fs";
import { execFileSync } from "child_process";
import { htmlFiles } from "./sync-layout.mjs";

const SITE = "https://www.eastyorkshirerenovation.com";
const today = new Date().toISOString().slice(0, 10);
const dirty = new Set(
  execFileSync("git", ["status", "--porcelain", "--untracked-files=all"], { encoding: "utf8" })
    .split("\n")
    .filter(Boolean)
    .map((l) => l.slice(3).replace(/^"|"$/g, ""))
);
// One git call for every file's last commit date (newest first, so the
// first date seen for a file is its latest).
const lastCommit = new Map();
{
  let date = null;
  for (const line of execFileSync("git", ["log", "--format=@%cs", "--name-only"], { encoding: "utf8", maxBuffer: 1 << 28 }).split("\n")) {
    if (line.startsWith("@")) date = line.slice(1);
    else if (line && !lastCommit.has(line)) lastCommit.set(line, date);
  }
}
const lastmod = (file) => (dirty.has(file) ? today : lastCommit.get(file) || today);

const places = new Set(JSON.parse(readFileSync("scripts/data/locations.json", "utf8")).locations.map((l) => l.slug).concat(["east-yorkshire", "east-riding"]));
const SERVICE_ROOT = new Set(["free-estimate/", "services.html", "kitchen-installs.html", "bathroom-installs.html", "full-house-renovations.html", "plastering.html", "electrical.html", "joinery.html", "decorating.html", "water-treatment.html"]);
const MAIN = new Set(["", "about.html", "contact.html", "work.html", "privacy.html", "areas.html"]);

function group(path) {
  const segs = path.split("/").filter(Boolean);
  if (MAIN.has(path)) return "main";
  if (segs[0] === "projects") return "projects";
  if (segs[0] === "guides") return "guides";
  if (segs[0] === "areas") return segs.length >= 3 ? "local-services" : "locations";
  if (segs.length === 1 && places.has(segs[0].replace(/\.html$/, ""))) return "locations";
  if (segs.length === 1 && segs[0] === "hull.html") return "locations";
  if (SERVICE_ROOT.has(path)) return "services";
  if (segs.length === 2 && places.has(segs[1])) return "local-services";
  return "services";
}

const groups = { main: [], services: [], locations: [], "local-services": [], guides: [], projects: [] };
for (const f of htmlFiles(".")) {
  const html = readFileSync(f, "utf8");
  if (/<meta name="robots" content="[^"]*noindex/.test(html)) continue;
  const loc = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  if (!loc) continue;
  groups[group(loc.replace(SITE + "/", ""))].push({ loc, lastmod: lastmod(f.replace(/^\.\//, "")) });
}

const urlset = (entries) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((e) => `  <url>\n    <loc>${e.loc}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n  </url>`).join("\n")}
</urlset>
`;
const isHome = (e) => /^https:\/\/[^/]+\/$/.test(e.loc);
const index = [];
let total = 0;
for (const [name, entries] of Object.entries(groups)) {
  const file = `sitemap-${name}.xml`;
  if (!entries.length) { if (existsSync(file)) rmSync(file); continue; }
  entries.sort((a, b) => isHome(b) - isHome(a) || a.loc.localeCompare(b.loc));
  writeFileSync(file, urlset(entries));
  index.push({ loc: `${SITE}/${file}`, lastmod: entries.reduce((m, e) => (e.lastmod > m ? e.lastmod : m), "0000-00-00") });
  total += entries.length;
}
writeFileSync(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${index.map((s) => `  <sitemap>\n    <loc>${s.loc}</loc>\n    <lastmod>${s.lastmod}</lastmod>\n  </sitemap>`).join("\n")}
</sitemapindex>
`
);
console.log(`sitemap.xml: index of ${index.length} sitemaps, ${total} URLs (${Object.entries(groups).map(([k, v]) => `${k} ${v.length}`).join(", ")})`);
