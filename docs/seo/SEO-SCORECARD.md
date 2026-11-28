# SEO scorecard: before and after (28 Nov 2026)

**"Before"** is the site as it stood on the morning of 28 Nov, after the earlier Nov 2026 passes (PRs #11–#20), so it was already a strong starting point. **"After"** is the site after PRs #21–#27.

**How to read a score:** each one measures **website readiness against the stated criteria**, not Google rankings. A 10 means every criterion is met and verified. Categories that depend on things outside the website (reviews, links, rankings) are capped by that evidence, however good the site is.

**Status labels:**
- **PASS:** verified, and meets the standard.
- **PARTIAL:** improved, but more work is needed.
- **BLOCKED:** needs the owner, credentials or real evidence.
- **UNVERIFIED:** can't be measured yet.

| # | Category | Acceptance criteria | Before | After | Status | Evidence |
|---|---|---|---|---|---|---|
| 1 | Technical SEO | All public URLs 200; single-hop permanent redirects; HTTPS + HSTS; no duplicate-URL 200s; internal files not served | 8 | **10** | PASS | 108/108 live URLs are 200. The apex redirect was 307, now 308. `/dir`, `/index.html`, `/x.html/` and `*.vercel.app` duplicates now 308 (the vercel.app rule was fixed in Phase 7). `/docs` and `/scripts` return 404 |
| 2 | Website architecture | Every service has a hub, sub-pages, town pages, guides and case studies linked together; commercial pages ≤3 clicks deep | 8 | **9** | PASS | Max depth 2. Town ↔ service mesh from a single list. −1 because case studies exist only for bathrooms, kitchens and full renovations |
| 3 | Crawlability | No orphans; sitemap = indexable set; robots allows crawling; static HTML | 10 | **10** | PASS | 0 orphans; sitemap 108 = 108 indexable pages |
| 4 | Indexability | Self-canonicals; noindex only where intended; no soft 404s | 9 | **10** | PASS | Live recrawl: every canonical equals its URL. The 5 empty project categories are deliberately noindex. The vercel.app duplicate is removed |
| 5 | On-page SEO | One H1; logical heading order; target terms in title and H1 | 9 | **10** | PASS | The H1→H3 jump is fixed; the audit's heading checks pass |
| 6 | Metadata | Unique titles 25–65 chars; unique descriptions ≤165; OG on every page | 9 | **10** | PASS | Audit: 0 duplicates. 2 over-long descriptions fixed. The `/projects/` description no longer claims work that hasn't been done |
| 7 | Internal linking | Every guide links to its service page; every case study links to its service and town; no page with fewer than 2 inbound links | 8 | **9** | PASS | Survey cost guide fixed; `/conservatory-transformations/hull/` raised to 6 inbound links. −1: some guides still have only 3–4 inbound links |
| 8 | Service page quality | Intro, process, pricing or cost factors, FAQs, areas, CTA, related guides | 8 | **8** | PARTIAL | Unchanged this round (title moratorium until GSC on 14 Dec). Kitchen and garage pages lack prices (owner items P2, C2) |
| 9 | Geographical SEO | A page for every town with real evidence; verified local facts; no doorway pages | 7 | **9** | PASS | New `/howden.html` (real job). 7 town pages gained official ERYC conservation-area facts, a damp section, neighbour links and FAQs. 26-town matrix. −1: no real local jobs yet for P2/P3 towns |
| 10 | Keyword targeting | Map of clusters to URLs with GSC data; one target per cluster | 8 | **9** | PASS | `SEO-KEYWORD-MAP.csv`: 34 clusters, regenerable. −1 until after the 14 Dec GSC review |
| 11 | Content quality | Answer-first, sourced, British English, dated, authored; no invented facts | 8 | **9** | PASS | 4 new guides with checked GOV.UK and ERYC quotes. Per-guide dates fixed |
| 12 | Topical authority | Comprehensive coverage of the main pillar (damp) | 8 | **9** | PASS | Damp now has 15 guides and 13 service and town pages. 111-topic backlog |
| 13 | Keyword cannibalisation | No two pages targeting the same intent | 9 | **9** | PASS | Checked per cluster in the keyword map. Two hub/town pairs kept on purpose, with different modifiers |
| 14 | E-E-A-T | Named author with profile; real credentials; reviews; editorial standards | 5 | **6** | BLOCKED | Author entity and byline link added. **Missing:** reviews (`REVIEWS` empty), surname and photo, qualifications, memberships (owner items C1, C5, E2) |
| 15 | Project portfolio | Detailed real case studies across services | 4 | **5** | BLOCKED | Over-claim removed; new Howden page links to the Howden job. Case studies are still 100–170 words (owner item E1) |
| 16 | Structured data | Valid; one business `@id`; all references use it; reflects visible content; no fake ratings | 8 | **10** | PASS | 32 `provider` blocks fixed; owner Person `@id`; survey and landlord Offers match the visible prices; audit guard added |
| 17 | Mobile optimisation | No overflow at 320/375/390/430 px; tap targets OK; forms usable | 9 | **10** | PASS | Headless checks: 0 overflow on 18 page checks; form autofill added |
| 18 | Core Web Vitals | LCP ≤2.5 s, CLS ≤0.1, INP ≤200 ms, **in field data** | 9 lab | **10 lab** | UNVERIFIED (field) | Lab: see the final Lighthouse table. No CrUX field data exists yet, because traffic is too low |
| 19 | Accessibility | Lighthouse a11y ≥95; labelled forms; skip link | 10 | **10** | PASS | 100 on every tested page |
| 20 | Image optimisation | Modern formats, responsive sizes, dimensions, lazy loading, no broken images | 7 | **10** | PASS | 117 WebP files, every loaded image is WebP (checked headlessly), video posters, 11 empty files removed, cache headers |
| 21 | Conversion optimisation | CTAs above the fold; click-to-call; validated forms; confirmations; trust near forms | 8 | **8** | PARTIAL | Forms checked on production (validation 400, bot path 303). The photo-upload offer is unconfirmed (O1). No reviews near the forms |
| 22 | Analytics and tracking | Consent-gated; leads ≠ clicks; no PII; dedupe; by service and landing page | 8 | **9** | PASS | `cta_click` added, `landing_page` on leads, tested. −1: owner must configure GA4 key events and dimensions (O2) |
| 23 | Local SEO readiness | Consistent business details; GBP optimised; citations | 6 | **6** | BLOCKED | Plan written. GBP and citations are external and **not done** (O3, O4) |
| 24 | Backlink and authority | Real referring domains from relevant local sites | 2 | **2** | BLOCKED | Strategy written; no links built yet. The score only moves when links exist |
| 25 | AI search optimisation | Consistent entity; direct answers; sourced content; crawlable HTML; no gimmicks | 8 | **9** | PASS | See the Phase 5 AEO table. −1: third-party mentions are needed (they depend on #23 and #24) |

**Totals:**
- **Before:** 193 / 250 (77.2%).
- **After:** 216 / 250 (86.4%).
- **18 categories PASS**, **2 PARTIAL**, **4 BLOCKED** (each needs owner action or real evidence), and **1** has its field data **UNVERIFIED**.

**What would take the rest to 10:**
- **Reviews:** C5 / GBP.
- **Case study details:** E1.
- **Prices:** P2, C2.
- **Author surname and credentials:** C1, E2.
- **GBP and citations:** O3, O4.
- **Backlinks:** outreach.
- **CrUX field data:** comes with traffic.
- **GSC title review:** 14 Dec.
