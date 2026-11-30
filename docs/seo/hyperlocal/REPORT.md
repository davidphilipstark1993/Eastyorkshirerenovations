# Hyperlocal SEO implementation report (29 November 2026)

Implementation of the mass hyperlocal SEO brief for eastyorkshirerenovation.com.
The live numbers are kept up to date in [STATS.md](STATS.md); this report
records what was done, how it was checked and what remains open.

## Status

| Item | Result |
|---|---|
| Checkpoint before work | `867fe54` on `main` (restore with `git revert` of the merge below) |
| Implementation commit | `e9e0716` |
| Merged to production | `5611398` (PR #31), deployed by Vercel's Git integration |
| Production verified | Yes, 29 Nov 2026: all 821 sitemap URLs return 200 live; redirects, canonicals, forms and structured data checked (below) |

## What was built

**Location registry** (`scripts/data/locations.json`, CSV in `LOCATION-REGISTRY.csv`)
- 2,025 OS Open Names populated places within 70 km straight line were routed from HU13 0BG with OSRM. Straight-line distance was only a pre-filter.
- 505 places in the in-scope councils were kept: East Riding, Hull, North Lincolnshire and North East Lincolnshire, plus Caistor, Keelby and the Kelseys from the brief.
- 463 of those are within the 45-minute boundary. The other 42 (for example Foston on the Wolds, the Kelks, Gembling, Adlingfleet and Bridlington) are kept as outside the boundary and not published. Existing pages that mention Bridlington were left as they were.
- Places outside the stated service counties (North Yorkshire, Doncaster and Wakefield) were excluded from publication.
- 29 seed names have no OS populated place. They are recorded with reasons: informal Hull districts and roads became aliases of the Hull hub, and farm or locality names are covered from the nearest hub.
- Goxhill is split into two records: `goxhill-north-lincolnshire` (village, 21 min) and `goxhill-east-riding` (Holderness locality, 41 min, covered from a hub). Other repeated names, such as Wressle (DN20) and Wressle (YO8), carry their postcode district.
- Per-place fields come from five sources:
  - Ordnance Survey: name, type, coordinates, postcode district and county.
  - postcodes.io: parish, ward and the statistical area (LSOA).
  - VOA Council Tax stock, March 2025: build-period and property-type mix.
  - Historic England: listed buildings, with Grade I and II* named, and conservation areas with designation year.
  - Environment Agency Flood Map for Planning: a nine-point sample, tested against the actual shapes because the API's own filter only uses bounding boxes.
- Each record also has its OSRM drive time, cluster, nearby places and publication status.
- Routing method: OSRM public server, car profile, free-flow (no traffic). Every time is labelled as an estimate on the pages.

**Service registry** (`scripts/data/local-services.mjs`)
- 11 clusters get per-place pages: kitchen fitting, bathroom fitting, house renovations, damp proofing, garage conversions, loft conversions, orangeries, conservatory transformations, garden rooms, plastering and water softener installation.
- 5 are hub-only: outdoor kitchens, electrical, joinery, decorating, and flooring/tiling as part of a renovation.
- Synonyms are grouped into one canonical page per place.
- Only published figures are used: kitchen average £8,500, typical bathroom £6,000, £119 damp survey, £99 landlord report, water treatment from £1,795 (provisional), damp guarantees of up to 30 years, and case-study price bands and durations.
- Loft conversions got a new main page (`/loft-conversions/`), with no invented projects, prices or credentials.

**Pages** (`scripts/build-local-pages.mjs`)
- 164 new location hubs at `/areas/<place>/`. The 12 existing town pages, such as `/swanland.html`, stay as hubs and gained a block of local links and facts.
- 533 service-location pages at `/areas/<place>/<service>/`.
- 7 new regional hubs: West Hull villages, Beverley villages, Humber villages, Yorkshire Wolds and Driffield, Market Weighton and Pocklington, Holderness, and Howden and Goole. The North Lincolnshire, Lincolnshire and Hull pages were kept and extended.
- 1 new main service page (loft conversions). That makes 705 new indexable pages, and 821 indexable URLs in total.
- No pages were created where they would compete with existing ones:
  - Hull city service pages (the main service pages already target Hull).
  - Existing `/damp-proofing/<town>/`, `/orangeries/<town>/` and `/garage-conversions/<town>/` pages.
  - "House renovations" pages for towns that already have a town page.
- Each service page contains:
  - a local facts panel and a housing analysis driven by the VOA data, with tables;
  - local heritage, flood and planning notes, plus a short regulations summary;
  - what's included, cost factors with real case-study figures where nearby, and practical advice;
  - a nearby case study, related services, nearby places, FAQs, and contact and visit CTAs with the service and area prefilled.

## Quality gate and withheld pages

- Of 1,332 service-location candidates and 264 hub candidates, 887 were withheld. Most collided on similarity with a higher-priority page:
  - 817 had substantive content over 45% similar to such a page.
  - 791 were near-duplicates (over 48% shared phrases).
  - 47 had their parent hub withheld.
  - 4 repeated the keyword phrase too often.
- Pages were checked in the brief's order of priority, so the earlier group wins any tie:

| Priority group | Service pages published |
|---|---|
| 1. West Hull villages | 89 of 92 |
| 2. Beverley villages | 99 of 208 |
| 3. Humber villages | 114 of 219 |
| 4. Rest of the East Riding | 159 of 606 |
| 5. North Lincolnshire | 72 of 207 |

  Per-service and per-region figures are in STATS.md.
- Withheld pages are not written and not in any sitemap. Their keywords are mapped in `KEYWORD-MATRIX.csv` to the hub or nearby page that serves them. No synonym rewriting was used to get pages past the gate.
- Keyword matrix: 176,102 keyword variants across 7,376 place × service rows (service, county, provider, cost, installation, renovation and conversational forms). No search volumes are included, because none were available.

## Checks run

- `node scripts/build-all.mjs`: all steps pass, layout check clean, and the SEO audit (`--strict`) reports 0 critical issues.
  - 825 pages, 821 indexable, 821 in sitemaps, maximum crawl depth 3, no orphans, no broken internal links, and no duplicate titles, descriptions or H1s.
  - No near-duplicate warnings among indexable pages. All JSON-LD parses.
  - The 20 remaining warnings are thin existing case-study pages that predate this work.
- Mobile checked at 390 px (iPhone 13 emulation): no horizontal scroll on service, hub or region pages. Desktop checked at 1,280 px.
- Live checks after deploy:
  - 821 of 821 sitemap URLs return 200.
  - `/areas/x`, `/areas/x/index.html` and `/loft-conversions` all return a 308 to the slash version.
  - robots.txt references the sitemap index.
  - Canonicals and H1s are correct on sample pages from every region and service.
  - Phone, WhatsApp and email links are present, and the consent script loads.
  - Contact and damp forms were tested with the honeypot filled (303, nothing sent).
  - On the live contact page, the message prefill and the hidden `pageService` and `pageArea` fields are populated.
  - The live service page carries HomeAndConstructionBusiness, BreadcrumbList, FAQPage, Service and WebPage JSON-LD. There is one business entity only, the Hessle business; no per-village LocalBusiness entities were created.

## Not done / blockers

- **Search Console and Bing Webmaster Tools**: no authorised access from this environment. The sitemap index is at the URL already submitted (`/sitemap.xml`), so Google will pick up the child sitemaps on its next fetch. To speed this up, resubmit it in Search Console. No performance baseline could be taken, and no indexing claims are made.
- **Search volume and keyword difficulty**: no keyword data source was available, so the matrix carries none.
- **Routing**: drive times are OSRM free-flow estimates. Real journeys at busy times take longer, and places near the 45-minute line may be beyond it in practice.
- **Owner input that would let more pages through the gate**: genuine jobs in specific villages, photos for the case studies, and reviews (still empty in `business.mjs`).
- **AI crawlers**: robots.txt is unchanged (open question P3 in SEO-BUSINESS-OWNER-REQUIRED.md).

## Maintenance

See [MAINTENANCE.md](MAINTENANCE.md) for adding places, services and case studies and refreshing the source data.

## Update: more individual pages (29 November 2026, second release)

Goal: publish more of the withheld pages by making each page genuinely
individual, not by loosening the gate.

- **New data: ONS Census 2021.** Pulled from Nomis: central heating fuel, tenure, age and bedroom occupancy for every statistical area, plus accommodation type.
  - Villages now use the census **Output Areas** that actually cover them (about 125 households each), not the larger statistical area they share with their neighbours.
  - This was the main cause of duplication: places such as North and South Newbald, or Beswick and Lund, had identical figures.
- **Household notes** (`scripts/data/local-households.mjs`): each place is compared with its council average, and service-specific advice is written only where the figures change it. Examples:
  - off-gas homes: induction circuits, oil-boiler flues, shower supply;
  - private lets: landlord reports, electrical checks, energy rating;
  - older residents: level access, Disabled Facilities Grants;
  - spare or short bedrooms: what loft and garage conversions are for.
- **Tailored lists:** "What's included" and the cost drivers are now partly chosen from the place's data. That covers older fabric, conservation and listing, off-gas, flood zone, rural access, older residents, landlords, flats, newer estates and shared walls, each limited to the services where it applies.
- **Hubs** list named listed buildings, linked to their Historic England entries, and show census household tables.
- **Stricter gate:** a new wording-only check compares pages with numbers, tables and the facts panel removed, at a 50% limit. This stops pages passing on different figures alone. The earlier release had no such check; most of its pages shared 50–60% of their wording.
- **Fairer tie-breaks:** within each priority group, towns and larger villages are checked first, so bigger places keep their page when two neighbours are too alike.

Result, with all four similarity checks in force:

| | First release | Now |
|---|---|---|
| New location hubs | 164 | 199 |
| Service-location pages | 533 | 657 |
| New indexable pages in total | 705 | 863 |
| Indexable URLs in sitemaps | 821 | 980 |
| Site-wide "similar pages" audit notices | about 10,800 | about 6,500 |

Most remaining withheld pages are neighbouring villages whose data really is near-identical: they share Output Areas, have no conservation area, and have no listed buildings or case studies. Those places stay covered by the nearest hub. A real job or owner knowledge in one of those villages is the way to get its page published.

## Phase 2: external audit fixes (30 November 2026)

Exact figures are in [AUDIT.md](AUDIT.md), regenerated by `node scripts/local-audit.mjs`.

**Service pages are now practical guides, not statistics pages**
- Census tables, housing tables and household summaries were removed from service pages. They stay on the location hubs, which carry the full local data.
- Each service page now leads with practical modules from `scripts/data/local-guides.mjs`: design options, waterproofing, waste routes, ventilation, structure, materials, common problems and so on.
- One core module is always shown, plus up to seven chosen by what the place's data makes relevant. Examples: solid-wall advice where pre-1919 homes are common, off-gas cooking and showers, wet rooms where bungalows and older residents are common, trussed roofs on newer estates, skip permits from the named council, and building control.
- Modules are written conditionally ("if your home has solid walls") and never assume a property's characteristics.
- Pages also cover what's included, cost and duration factors, local considerations, a nearby case study, related pages and FAQs. The CTA block now states how quotes work.

**Wording and regulatory checks**
- Conservation areas now use one form: "the Beverley conservation area (designated 1968)". They are described as lying within or touching a place, not "the village is a conservation area".
- Unconditional claims now carry their conditions. "Always needs building regulations" became "converting a loft or garage into a habitable room needs building regulations approval", and "needs no planning permission" became "doesn't normally need".

**Coverage**
- Hamlets and smaller settlements now have flood and Output Area census data. Each one covered by a hub has its own section on that hub: where it is, its listed buildings, conservation area, flood sample and heating, plus enquiry links prefilled with the place name.
- Suburbs with their own civil parish and at least 400 households (e.g. Molescroft) can now have a hub.
- Hubs have a services table with a prefilled enquiry link for every service.
- House-renovation pages are now considered for places with an older town page, such as Swanland, Hessle and Kirk Ella, because "full house renovation" is a different search from "renovations in X".

**Stricter, honest gate**
- A final check re-renders every service page with its final links and re-tests it. The earlier build checked pages assuming every candidate would be published, which made them look more distinct than they were.
- Thresholds are unchanged.

**Result**
- 202 practical service-location pages, down from 657 statistics-led pages; 196 new hubs; 522 sitemap URLs.
- The 529 retired /areas/ URLs each have a permanent redirect (`scripts/data/local-retired.json`) to the hub or hub section that now covers them, so no link breaks.

Fewer standalone pages is the expected outcome of the audit's own rules. Practical advice on bathrooms or lofts is largely the same from one village to the next, and publishing it 650 times with local statistics attached is exactly the repetition the audit objected to. Where a place has no standalone page, its hub covers the service with local notes and an enquiry link.

## Phase 2b: more individual service pages (30 November 2026)

**New data: what each place is built on, and how exposed it is**
- **Ground:** British Geological Survey 1:50,000 mapping (superficial deposits and bedrock), sampled at nine points per place. Collected by `scripts/geo/fetch-geology.py` into `scripts/data/geo/geology.json`.
- **Exposure:** approximate distance to the North Sea coast and to the Humber estuary, from a traced shoreline accurate to about a kilometre.

**New practical modules** (`groundModules` in `scripts/data/local-guides.mjs`), each shown only for the services it affects:
- foundations on clay till, soft alluvial or tidal ground, peat, sand and gravel, or chalk;
- soakaways and percolation tests under Approved Document H;
- how the ground affects damp at the base of walls;
- hard water from chalk, for kitchens, bathrooms and water softeners;
- wind-driven rain and salt air near the coast and the Humber.

**Keyword stuffing removed:** section headings no longer repeat the full "[service] in [place]" phrase. It stays in the title, H1 and intro, and the place name stays only in headings that are about the place.

**Result:** thresholds unchanged, 249 service-location pages (from 202), 569 sitemap URLs. Pages that come back are removed from the retired-redirect list automatically (515 remain).
