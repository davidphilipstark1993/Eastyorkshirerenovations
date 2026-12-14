# SEO changelog

Earlier work (Oct–Nov 2026, PRs #11–#20) is recorded in `docs/seo-audit-2026-11-15.md` and in the owner's SEO-reports folder outside the repo.

## 28 Nov 2026: Phase 1, technical foundations (branch `seo-phase1-technical-2026-11-28`)

**No page URLs changed and no content was removed.** Every URL in the sitemap still returns 200.

| Change | Files | Verified |
|---|---|---|
| 308 redirects from duplicate addresses to the canonical URL: `/dir` and `/dir/index.html` go to `/dir/` (for all 81 directory pages), `/index.html` goes to `/`, and `/page.html/` goes to `/page.html` (for all 26 root pages) | `scripts/build-guides.mjs` (generator), `vercel.json` | Preview deployment: each of these is a single hop to a 200; all 103 sitemap URLs are 200; `/api/contact` is untouched (still 405 on GET) |
| Host redirect: `eastyorkshirerenovations.vercel.app/*` → `https://www.eastyorkshirerenovation.com/*` (308) | `scripts/build-guides.mjs`, `vercel.json` | Can only be tested on production after merge |
| The water treatment hero card heading changed from H3 to H2. The new `.assessment-card-title` class keeps the same size and font | `water-treatment.html`, `assets/css/styles.css` | Audit heading-order check passes |
| New static SEO audit script | `scripts/seo-audit.mjs` | Runs on all 109 pages in under 1 s |
| Sitemap lastmod refreshed by the build | `sitemap.xml` | 103 URLs |

**Total redirects:** 334. Vercel's limit is 2,048.

## 28 Nov 2026: Phase 2, performance and on-page (branch `seo-phase2-performance-2026-11-28`)

| Change | Files | Verified |
|---|---|---|
| **Apex redirect 307 → 308**, a Vercel domain setting changed through the API. `https://eastyorkshirerenovation.com/*` now 308s to www | Vercel project settings | curl: 308 on `/` and `/hessle.html` |
| **WebP for every content image.** I wrote 117 `.webp` files next to their JPEGs, keeping a WebP only when it was at least 15% smaller. In total they are 22.3 MB smaller than the JPEGs. They were encoded with the system Chrome's WebP encoder (q 0.8), because no image tools are installed. The encoder script is not part of the site; to add WebP for new photos, re-run it from the session notes or convert by hand | `assets/img/**/*.webp` | – |
| `responsive-images.mjs` now wraps each local JPEG `<img>` in `<picture class="pic">` with a WebP `<source>` (same srcset and sizes), but only when every WebP file exists. Older hand-made `<picture>`s also get a phone-sized WebP source. `picture.pic { display: contents }` keeps layout identical | `scripts/responsive-images.mjs`, `assets/css/styles.css`, all pages | Headless Chrome at 320, 375, 390 and 430 px on 13 pages: every loaded image is WebP, nothing is broken, and there is no horizontal overflow. Re-running the script changes nothing |
| Header and footer logo get a WebP source (16 KB → 5 KB on every page) | `scripts/lib/site.mjs` | `sync-layout --check` reports 0 pages out of date |
| Cache headers: fonts 1 year `immutable`; images and video 30 days plus `stale-while-revalidate`. HTML, CSS and JS keep Vercel's default revalidation because their filenames are not versioned | `vercel.json` (`headers`; build-guides keeps this key) | after merge |
| Removed 11 **empty, 0-byte, unreferenced** placeholder JPEGs (`case-*.jpg`, `gallery-*.jpg`, `hero-renovation.jpg`) | `assets/img/` | grep: 0 references |

**Not changed, on purpose:** titles and meta descriptions. Changes from 2, 16 and 24 Nov are still being measured; the next GSC comparison is 17 Nov–14 Dec. Changing titles again now would reset that test. The CTR candidates are listed in `SEO-KEYWORD-MAP.csv` (Phase 3).

**Accessibility:** Lighthouse accessibility is 100 on all 11 baseline pages. The only element under 24 px is the skip link, which is deliberately visible only on keyboard focus.

**Phase 2 result (Lighthouse mobile, production, 28 Nov after merge):** performance 99–100 on all 11 pages (before: 96–100). `/damp-proofing/` went from 96 to 100, with LCP 2.1 s → 1.7 s. Bathroom LCP 2.0 → 1.6 s, kitchen 2.0 → 1.4 s, Hessle 1.8 → 1.5 s. Full table in `SEO-BASELINE.md`.

## 28 Nov 2026: Phase 3, commercial and geographical (branch `seo-phase3-local-2026-11-28`)

| Change | Files | Evidence / verification |
|---|---|---|
| **New page `/howden.html`.** It is justified by a real completed job (the Howden bathroom case study), a verified conservation area (ERYC directory entry `howden`), and Howden being 18 miles from Hessle, inside the 30-mile area. Its content covers that job, the published £6,000 bathroom figure, planning, the £119 damp survey, nearby areas and 3 FAQs. Howden is added to `TOWNS` (so the service ↔ town links are automatic) and to `/areas.html`, and the Howden case study now links to it | `howden.html`, `scripts/lib/site.mjs`, `scripts/data/projects.mjs`, `areas.html` | 495 words, depth 1, 15 inbound links, no overflow at 375 px, all images WebP |
| **Seven thinner town pages** (Anlaby, Willerby, Kirk Ella, Swanland, North Ferriby, South Cave, Brough) each gain: a "Planning, building control and damp surveys" section with the council's conservation-area status from the **official ERYC appraisal directory** (linked); the £119 survey and 5-day inspection aim; an "Around X" section linking neighbouring town pages; and new FAQs (conservation area and damp survey). FAQ schema is regenerated from the visible questions | the 7 `.html` files | Words: Anlaby 243 → 486, N Ferriby 293 → 427, Willerby 316 → 436, Kirk Ella 310 → 446, Swanland 305 → 435, South Cave 303 → 438, Brough 382 → 523. FAQ counts in the visible page and the schema match |
| North Ferriby's vague "some properties sit within a conservation area" now names the two real areas (North Ferriby, North Ferriby Parkfield) | `north-ferriby.html` | ERYC directory |
| Concept videos: `preload="none"` with WebP poster frames (taken from each video) and width/height set. The 14–32 MB MP4s now load only when someone presses play | 3 pages, `assets/img/video/*.webp`, `styles.css` (`height: auto`) | Garage hub page weight was 1,520 KB in Lighthouse before this |
| Internal links: `/conservatory-transformations/hull/` gets 2 contextual links; the damp survey cost guide links to the damp survey service page | 2 pages, `scripts/data/damp-guides.mjs` | `SEO-INTERNAL-LINKING.md` |
| New docs: `SEO-KEYWORD-MAP.csv` (34 clusters with GSC figures), `SEO-LOCATION-MATRIX.csv` (26 towns), `SEO-INTERNAL-LINKING.md` | `docs/seo/` | – |

**Deliberately not built:**
- **Town pages for Walkington, Market Weighton, Goole (general), Driffield, Bridlington, Hornsea and the N/NE Lincs towns:** there is no real local job and no distinct GSC demand yet. The 24 Nov rule is no town page without a real local job. The matrix lists each as a candidate.
- **A Hessle damp page:** `/hessle.html` already has a damp section, and a separate page would duplicate it.
- **A separate PIV page:** PIV is covered on `/damp-proofing/condensation-control/`, and no PIV queries appear in GSC.

## 28 Nov 2026: Phase 4, content and authority (branch `seo-phase4-content-2026-11-28`)

| Change | Files | Verified |
|---|---|---|
| **4 new damp guides:** why damp comes back after replastering; white salts on walls; damp on a chimney breast; mould behind wardrobes. Each answers the question in the first paragraph, has 3 FAQs (with schema), a local Hull/East Riding section and related links, and is linked from the matching damp service pages (`SERVICE_GUIDES`). External sources are cited only where checked word for word: GOV.UK damp and mould guidance (updated 1 Apr 2026) and East Riding Council's advice for tenants | `scripts/data/damp-guides.mjs`, `scripts/data/guide-local.mjs`, `scripts/build-damp-proofing.mjs` | 755–912 words, depth 2, audit clean |
| Guide dates: `dateModified` is now per-guide (optional `updated`) and never earlier than `datePublished`. Before, a new guide would have shown "Updated 15 Nov" under "Published 28 Nov" | `scripts/build-guides.mjs` | The new guides show only the published date; existing guides are unchanged |
| **Author entity:** the byline is "By David, owner", linked to `/about.html#owner` with `rel="author"`. There is one `Person` `@id` (`/about.html#owner`) shared by every guide's Article schema and a Person block on the About page. Article `publisher` is now just a reference to the business `@id`, so there is no longer a second "Organization" type for the same entity | `scripts/build-guides.mjs`, `scripts/build-about.mjs` | – |
| **Honesty fix on `/projects/`:** the intro claimed "real completed projects, with real photos" of orangeries, conservatories, garden rooms, garage conversions and outdoor kitchens, none of which exist. The intro is now generated from the categories that actually have projects. The meta description was corrected to match, and `work.html` no longer mentions "extensions" | `scripts/build-projects.mjs`, `work.html` | – |
| New `SEO-CONTENT-STRATEGY.md`: verdicts on all 27 guides, a 111-topic backlog (22 already covered, 89 new), the P1 batch, and the case study intake | `docs/seo/` | – |

**Not done, on purpose:** case studies have not been expanded, because only the owner knows the job details (item E1). Cost articles are blocked on prices (items P2 and C2).

## 28 Nov 2026: Phase 5, structured data and AI search (branch `seo-phase5-schema-2026-11-28`)

**Audit first.** Every JSON-LD block on all 114 pages was parsed and each `@id` was compared across pages. Before this phase's fixes:
- the business entity (`/#business`), owner, website and webpage IDs were already consistent: no conflicting type, name, phone, address or URL;
- there was no rating or review markup (correct, since `REVIEWS` is empty);
- every breadcrumb had sequential positions and an `item` on all but the last element.

| Change | Files | Why |
|---|---|---|
| `provider` in the `Service` schema now references the business `@id` on 32 hand-edited service pages and in the shared `serviceLd` generator. Before, those blocks described an anonymous business with no `@id`, which search engines can read as a second, separate entity | 32 pages, `scripts/lib/layout.mjs` | Entity consistency |
| `Offer` with price and GBP on the damp survey (£119), pre-purchase survey (£119) and landlord report (£99) `Service` blocks. These are the fixed prices already printed on those pages; nothing else is priced in schema | `scripts/build-damp-proofing.mjs` | Machine-readable pricing that matches the visible text |
| The audit now warns on any `provider`, `publisher` or `worksFor` without an `@id` | `scripts/seo-audit.mjs` | Regression guard |
| Meta descriptions for `/projects/` and `/work.html` trimmed under 165 characters | – | – |

### AI search (AEO/GEO) status

| Requirement | State |
|---|---|
| Clear factual business description | In the business schema and on the About page and homepage (Hessle base, services, 30-mile area, N Lincs) |
| Direct answers | Every guide opens with a one-paragraph answer. The homepage has a "Quick answers" FAQ (PR #18). Service pages have visible FAQs, with schema generated from the visible text |
| Consistent entity | One business `@id`, one owner `Person` `@id`, `sameAs` pointing to the Google profile, Facebook and Instagram |
| Transparent costs | £119 survey, £99 landlord report and around £6,000 typical bathroom, all visible on the pages and marked up where fixed. Other prices are deliberately not published (owner rule) |
| Service areas | A plain-text list on About and the areas pages, plus `areaServed` in schema. There is a town page for every place with a real job or verified local content |
| Accessible HTML | Static HTML: no content or links depend on JavaScript |
| Sources | New guides cite GOV.UK and ERYC, checked word for word |
| Crawler access | `robots.txt` allows all. Search crawlers and AI-training crawlers are treated the same until the owner decides (item P3) |
| Not done, deliberately | No `llms.txt` or other "AI files", because there is no evidence they affect citations and the brief says not to add them. No guarantee of AI citations is implied anywhere |

## 28 Nov 2026: Phase 6, conversions and local growth (branch `seo-phase6-conversions-2026-11-28`)

**Existing tracking:** reviewed, and it was already sound. GA4 and the Meta Pixel load only after consent. `generate_lead` fires only after a real form submission (`?submitted=1`), and the flag is then removed from the URL so a refresh can't count the lead twice. Phone, WhatsApp and email clicks are sent as `contact`. `attribution.js` adds UTM, landing page and referrer to the enquiry email without cookies. No personal data goes to analytics.

| Change | Files | Verified |
|---|---|---|
| New `cta_click` event (`cta_target`: quote_form or damp_survey_booking; `cta_page`) for quote and booking buttons. It is kept **separate** from `generate_lead`, so intent and confirmed enquiries are never mixed | `assets/js/consent.js` | Headless test with Google and Meta requests **blocked**: no events and no tracker requests before consent; after accepting, a `cta_click` and a `contact` event; one `generate_lead` with `landing_page`; **0** after a refresh |
| `generate_lead` now carries `landing_page` (from `attribution.js` sessionStorage) for "enquiries by landing page" reporting | `assets/js/consent.js` | same test |
| `autocomplete` on the name, phone, email and postcode fields (contact and water forms; the survey form already had it). Postcode is upper-cased on mobile keyboards | `contact.html`, `water-treatment.html` | – |
| New docs: competitor analysis, backlink strategy, Google Business Profile plan, 90-day plan with reporting framework | `docs/seo/` | – |
| Keyword-map and location-matrix generators moved into the repo for monthly re-runs | `scripts/seo-keyword-map.py`, `scripts/seo-location-matrix.py` | Both regenerate the CSVs identically |

**Forms (reviewed, unchanged):** each form has a honeypot field, server-side length limits and control-character stripping, required fields, a success redirect with a confirmation message, and the reply-time promise ("within 3 hours during opening hours") beside it.

**Not built:** the AI concept-visual photo-upload journey (owner item O1, needs confirmation that the offer is real).

## 28 Nov 2026: Phase 7, final testing (branch `seo-phase7-final-2026-11-28`)

**Results on production:**
- **Recrawl:** all 108 sitemap URLs return 200. Each has a canonical equal to its URL, no noindex, JSON-LD that parses, exactly one H1, and the phone link.
- **Redirect suite:** 16 of 17 behaved as expected. The failure: `eastyorkshirerenovations.vercel.app` redirected `/hessle.html` but **not** `/` or trailing-slash paths, because a `/:path*` source misses those. **Fixed** by changing the source to `/(.*)` (`scripts/build-guides.mjs`); verified after merge.
- **Forms:** all three endpoints (`/api/contact`, `/api/damp-enquiry`, `/api/water-assessment`) return 400 when required fields are missing, and 303 to the confirmation page on the honeypot path, which sends no email. A real submission was **not** sent, because it would email the owner. Ask the owner to send one test enquiry per form.
- **Mobile:** no overflow at 320 px on Howden, two new guides, North Ferriby or the garage page. Video posters render at 16:9, and no MP4 is requested on scroll.
- **Lighthouse:** 13 pages at 99–100 (table in `SEO-BASELINE.md`).
- **Docs:** `SEO-SCORECARD.md` written: 193 → 216 out of 250.

## 29 Nov 2026: kitchen price and case study templates (branch `kitchen-price-2026-11-29`)

| Change | Files |
|---|---|
| The owner supplied an average kitchen figure: **"on average, a kitchen we supply and fit comes to around £8,500"**. It now appears in the kitchen page's price guide, its cost intro and FAQ (schema synced), the meta, OG and Twitter descriptions, a new homepage FAQ "What does a new kitchen cost?", the cost guide's kitchen section and its local block | `kitchen-installs.html`, `index.html`, `scripts/data/legacy-guides.json`, `scripts/data/guide-local.mjs` |
| `draft: true` support for projects: draft entries are never built, listed, linked or added to the sitemap | `scripts/build-projects.mjs` |
| 5 draft case study templates (Beverley, Hull, Hessle, Swanland, North Ferriby), ready to fill in from real jobs | `scripts/data/projects.mjs` |

## 14 December 2026: performance recovery

- Reopened four local pages that had been redirected on 30 November and have search demand: Beverley garage conversions, and loft conversions in Scunthorpe, Brigg and Pocklington. Each has its own local section and passes the unchanged quality gate.
- Added local sections to Grimsby loft conversions, Goole orangeries and Anlaby plastering.
- Orangery roles separated: `/orangeries/` covers Hull and the East Riding, `/orangeries/beverley/` covers Beverley, and `/orangeries/hull/` covers Hull house types.
- Linked the published case studies from the garage, conservatory, bathroom, full renovation and Hull damp pages. Two of those pages still said no projects had been published.
- Corrected 27 loft pages that gave a false distance to the finished loft room.
- Shorter, clearer descriptions on area hubs and on kitchen, bathroom, garage, loft and conservatory local pages.
- Stable publication and accurate sitemap dates: see `hyperlocal/MAINTENANCE.md`.
- Search Console figures and the keyword baseline are kept outside this public repo.
