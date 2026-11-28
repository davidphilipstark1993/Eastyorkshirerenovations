# SEO baseline (28 Nov 2026, before the master-project changes)

Every figure here is measured. Nothing is estimated.

## Site inventory (source crawl, `scripts/seo-audit.mjs`)

| Metric | Value |
|---|---|
| HTML pages | 109 |
| Indexable pages | 103 (5 empty project categories are noindex, plus 404.html) |
| Sitemap URLs | 103 (matches the indexable pages exactly) |
| Max crawl depth from homepage | 2 clicks (50 pages at depth 1, 57 at depth 2) |
| Orphan pages | 0 |
| Median main-content words (indexable) | 634 |
| Pages under 300 words | 14 (9 of them under `/projects/`) |
| Redirects in vercel.json | 144 before this phase, 334 after |
| Analytics / conversion tracking | GA4 and Meta Pixel, consent-gated (`assets/js/consent.js`): `generate_lead` and `contact` events |
| JSON-LD types in use | HomeAndConstructionBusiness (one `@id`), BreadcrumbList (107 pages), FAQPage (79), Service (51), Article and Person (23 guides), WebSite and WebPage (homepage and hubs), ItemList (2) |

## Live server (production, 28 Nov 2026)

| Metric | Value |
|---|---|
| Sitemap URLs returning 200 | 103 / 103 |
| Average / max time to first byte | 0.11 s / 0.31 s (Vercel edge, cache HIT) |
| Compression | Brotli |
| HSTS | `max-age=63072000` |
| Apex → www | **307** (temporary) |
| http → https | 308 |
| HTML cache-control | `public, max-age=0, must-revalidate` (Vercel default) |

## Search Console: Performance, last 28 days (25 Oct–21 Nov 2026, web)

Source: `~/Downloads/eastyorkshirerenovation.com-Performance-on-Search-2026-11-23.zip`.

| Metric | Value |
|---|---|
| Clicks | 35 |
| Impressions | 2,379 |
| CTR | 1.5% |
| Clicks by device | Mobile 23 (CTR 3.1%, avg pos 25.8) · Desktop 12 (CTR 0.75%, avg pos 29.2) · Tablet 0 |
| Queries listed | 260. They account for 3 clicks and 1,622 impressions; the other 32 clicks are on queries Google anonymises |
| Non-branded queries in positions 4–20 | 69 |
| Pages with impressions | 89 |
| Homepage | 17 clicks, 489 impressions, avg pos 5.1 (about half of all clicks) |

**Highest-impression queries in positions 4–20** (these are the Phase 3 targets):

| Query | Impr. | Clicks | Pos. |
|---|---|---|---|
| orangeries beverley | 47 | 0 | 8.4 |
| bathroom renovations hull | 43 | 0 | 13.1 |
| hull orangeries | 23 | 0 | 5.7 |
| beverley orangeries | 18 | 0 | 6.8 |
| does an outdoor kitchen need an electrical hookup | 14 | 0 | 6.1 |
| damp roof in barton-upon-humber | 13 | 0 | 12.3 |
| home renovations | 9 | 0 | 4.1 |
| joinery installation | 9 | 0 | 12.4 |
| bathroom installers near me | 7 | 0 | 11.7 |
| residential garage conversion goole | 6 | 0 | 10.5 |
| house refurbishments beverley / hull | 5 / 5 | 0 | 5.4 / 9.2 |
| garage conversions in hull | 5 | 0 | 12.4 |

**Caveats:**
- "home renovation" (182 impressions) and "renovations" (90) show an average position of about 1 with 0 clicks. That pattern is typical of a local-pack or Business Profile appearance, not an organic blue link.
- The 2 Nov and 15–24 Nov site changes need about 4 weeks of data before they can be judged. The next comparison window is 17 Nov–14 Dec.
- No field (CrUX) data exists yet, because traffic is too low.

## Lighthouse, mobile lab (live site, 28 Nov 2026, Lighthouse 12)

Columns: performance / accessibility / best practices / SEO · FCP · LCP · CLS · TBT

| Page | Perf | A11y | BP | SEO | FCP | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 0.9 s | 1.7 s | 0 | 30 ms |
| `/damp-proofing/` | 96 | 100 | 100 | 100 | 0.9 s | 2.1 s | 0 | 170 ms |
| `/damp-proofing/damp-surveys/` | 100 | 100 | 100 | 100 | 0.9 s | 1.4 s | 0 | 0 ms |
| `/damp-proofing/book-a-survey/` | 100 | 100 | 100 | 100 | 0.8 s | 1.4 s | 0 | 0 ms |
| `/bathroom-installs.html` | 99 | 100 | 100 | 100 | 0.9 s | 2.0 s | 0 | 0 ms |
| `/kitchen-installs.html` | 99 | 100 | 100 | 100 | 0.9 s | 2.0 s | 0 | 0 ms |
| `/garage-conversions/` | 99 | 100 | 100 | 100 | 1.0 s | 2.2 s | 0 | 50 ms |
| `/hessle.html` | 100 | 100 | 100 | 100 | 0.8 s | 1.8 s | 0 | 20 ms |
| `/guides/what-does-a-damp-survey-include/` | 99 | 100 | 100 | 100 | 1.0 s | 1.4 s | 0 | 140 ms |
| `/projects/bathrooms/hull-bathroom-renovation/` | 100 | 100 | 100 | 100 | 0.8 s | 1.9 s | 0 | 0 ms |
| `/contact.html` | 100 | 100 | 100 | 100 | 0.8 s | 1.6 s | 0 | 30 ms |

All 11 pages meet the brief's lab targets: LCP ≤ 2.5 s, CLS ≤ 0.1, accessibility, best practices and SEO all 100, and performance ≥ 95. The weakest page is `/damp-proofing/` (96, LCP 2.1 s, TBT 170 ms), so Phase 2 starts there. The guide, case study and contact page failed on the first run because of a Lighthouse runtime error and were re-run on their own.

These are lab numbers from a single run per page on a simulated mid-range phone with throttled 4G. They are not field data.


## Lighthouse, mobile lab: final (production, 28 Nov 2026, after Phase 6)

| Page | Perf / LCP before | Perf | A11y | BP | SEO | FCP | LCP | CLS | TBT | Page weight KB |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` | 100 / 1.7 s | 100 | 100 | 100 | 100 | 1.1 s | 1.7 s | 0 | 0 ms | 165 |
| `/damp-proofing/` | 96 / 2.1 s | 100 | 100 | 100 | 100 | 0.9 s | 1.7 s | 0 | 0 ms | 172 |
| `/damp-proofing/damp-surveys/` | 100 / 1.4 s | 100 | 100 | 100 | 100 | 0.9 s | 1.3 s | 0 | 0 ms | 171 |
| `/damp-proofing/book-a-survey/` | 100 / 1.4 s | 100 | 100 | 100 | 100 | 0.8 s | 1.3 s | 0 | 80 ms | 92 |
| `/bathroom-installs.html` | 99 / 2.0 s | 100 | 100 | 100 | 100 | 0.9 s | 1.7 s | 0 | 0 ms | 186 |
| `/kitchen-installs.html` | 99 / 2.0 s | 100 | 100 | 100 | 100 | 0.9 s | 1.3 s | 0 | 0 ms | 175 |
| `/garage-conversions/` | 99 / 2.2 s | 99 | 100 | 100 | 100 | 0.9 s | 2.2 s | 0 | 10 ms | 240 |
| `/hessle.html` | 100 / 1.8 s | 100 | 100 | 100 | 100 | 0.8 s | 1.5 s | 0 | 40 ms | 133 |
| `/guides/what-does-a-damp-survey-include/` | 99 / 1.4 s | 100 | 100 | 100 | 100 | 0.8 s | 1.2 s | 0 | 0 ms | 92 |
| `/projects/bathrooms/hull-bathroom-renovation/` | 100 / 1.9 s | 100 | 100 | 100 | 100 | 0.8 s | 1.5 s | 0 | 0 ms | 187 |
| `/contact.html` | 100 / 1.6 s | 100 | 100 | 100 | 100 | 0.8 s | 1.4 s | 0 | 0 ms | 119 |
| `/howden.html` | new page | 100 | 100 | 100 | 100 | 0.8 s | 1.5 s | 0 | 20 ms | 157 |
| `/guides/mould-behind-wardrobes/` | new page | 100 | 100 | 100 | 100 | 0.8 s | 1.2 s | 0 | 10 ms | 93 |

Every page meets the lab targets: LCP ≤ 2.5 s, CLS 0, performance ≥ 99, and 100 for accessibility, best practices and SEO. The garage page's weight fell from 1,520 KB to 240 KB once its concept videos stopped preloading. These are lab figures from a single run each; there is still no field (CrUX) data.
