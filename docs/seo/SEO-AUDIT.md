# SEO audit: Phase 1, technical foundations (28 Nov 2026)

Branch `seo-phase1-technical-2026-11-28`. This builds on the Nov 2026 passes (PRs #11–#20, see `docs/seo-audit-2026-11-15.md`). Those passes already fixed most technical basics, so this phase is mostly verification. Only the items marked FIXED needed changes.

**Read this file together with:** `SEO-BASELINE.md` (numbers), `SEO-CHANGELOG.md` (what changed) and `SEO-BUSINESS-OWNER-REQUIRED.md` (questions only the owner can answer).

## How it was checked

1. **Source crawl.** `node scripts/seo-audit.mjs` is new, reusable and has no dependencies. It parses all 109 HTML files and builds the internal link graph from the homepage. It checks every item in the brief's §3 and §21 lists that can be tested statically.
2. **Live crawl.** All 103 sitemap URLs were fetched from production. So were all 89 URLs in the Search Console Pages export (25 Oct–21 Nov) and all 8 outbound links.
3. **Domain checks.** Host and protocol redirects were tested with curl. Registry records were checked (Nominet WHOIS and Verisign RDAP). The domains listed in the Vercel project were reviewed.
4. **Redirect checks.** The new redirects were tested on a preview deployment before merge (see the changelog).

## Results by check

| Area | Status | Evidence / notes |
|---|---|---|
| HTTP status of public pages | PASS | All 103 sitemap URLs return 200 on production, with an average TTFB of 0.11 s |
| Search Console URLs | PASS | All 89 reported URLs return either 200 or a single-hop 308 to the merged guide (old guide URLs from PR #11) |
| Broken internal links | PASS | 0 in the source crawl |
| Broken external links | PASS | 8 outbound links, all 200 |
| Redirect chains and loops | PASS | Every 308 goes straight to a 200, and none loop (tested on preview) |
| HTTP → HTTPS | PASS | 308 on both hosts, with HSTS `max-age=63072000` |
| Apex → www | **PARTIAL (owner)** | Still a **307 (temporary)**. Plain `http://` on the apex takes 2 hops (308 to https apex, then 307 to www). This is a Vercel domain setting and can't be changed in code. See owner item D1 |
| Canonical tags | PASS | Exactly 1 per page. Every indexable page's canonical is its own URL |
| Duplicate URLs / trailing slash | **FIXED** | Before: `/damp-proofing`, `/damp-proofing/index.html`, `/index.html` and `/hessle.html/` all returned 200 copies (each with the correct canonical). Now each one 308s to the canonical URL |
| `*.vercel.app` duplicate | **FIXED** | Before: `eastyorkshirerenovations.vercel.app` served the whole site with 200 and no noindex. Now a host 308 sends it to www. Preview deployments already send `x-robots-tag: noindex` |
| Uppercase URLs | PASS | No internal links use uppercase. `/Hessle.html` returns 404, which is correct |
| Accidental noindex | PASS | Only 5 empty `/projects/<category>/` pages use `noindex, follow` (deliberate, since PR #18), plus 404.html |
| robots.txt | PASS | `Allow: /` with the www sitemap line. AI crawlers are not blocked (see owner item P3) |
| XML sitemap | PASS | 103 URLs, which equals the 103 indexable pages exactly. No noindex or missing pages, no duplicates |
| Orphans / crawl depth | PASS | 0 orphans. Every indexable page is at most **2 clicks** from the homepage |
| Titles | PASS | Every title is unique and between 25 and 65 characters |
| Meta descriptions | PASS | Every indexable page has a unique description |
| H1 | PASS | Every page has exactly one H1, and no H1 is duplicated |
| Heading hierarchy | **FIXED** | `water-treatment.html` jumped from H1 to H3 in the hero card. That heading is now an H2 and looks the same |
| Images | PASS | No broken images. All have alt text and width/height. (The audit initially flagged an `<img>` inside an HTML comment, which was a false positive; the audit now ignores comments.) |
| JSON-LD | PASS | All blocks parse. There is one business `@id` (`/#business`) site-wide, and the other mentions are `provider` references to it |
| Open Graph | PASS | og:title, og:image and og:url are on every indexable page. og:url matches the canonical, and every og:image file exists |
| JS rendering | PASS | Static HTML. All content and links are in the initial response, and JS is tiny and deferred |
| Mobile basics | PASS | Viewport and `lang="en-GB"` on every page. Deeper tests are in Phase 2 |
| Thin content | **WARN (Phase 3/4)** | 14 indexable pages have fewer than 300 words of main content. 9 are project pages and categories (`/projects/…`), plus `anlaby.html` (243), `north-ferriby.html` (293), `work.html` (183) and `contact.html` (168; acceptable for a contact page) |
| Near-duplicate pages | PASS | No pair of pages shares more than 50% of its text. The most similar pair is `/projects/kitchens/` and `/projects/full-house-renovations/` at 38%, because both are short category pages |
| Soft 404s | PASS | Missing URLs return a real 404 status with the custom 404 page |
| Internal files exposed | PASS | `/docs`, `/scripts`, `README.md`, `package.json` and `vercel.json` all return 404 on production |
| Analytics | PASS (reviewed in Phase 6) | GA4 (`G-W48LSE6YBN`) and the Meta Pixel load from `assets/js/consent.js` **only after the visitor accepts cookies**. It sends `generate_lead` and `contact` events. (This row first said "no analytics" because the check only searched the HTML; corrected 28 Nov.) |

## Domains

| Domain | Finding | Action |
|---|---|---|
| eastyorkshirerenovation.com | Registered at GoDaddy (nameservers `domaincontrol.com`). **Expires 11 Feb 2027** | Owner: turn on auto-renew (D2) |
| eastyorkshirerenovation.co.uk | **Not registered** (Nominet: "No match"). Nobody owns it, so there is nothing to redirect | Owner: register it (about £5–10 a year) to protect the brand, then point it at Vercel and 308 it to www (D3). This is optional and has no direct ranking value |
| eastyorkshirerenovations.com (plural) | Attached to the Vercel project but **not registered** (RDAP 404, no DNS). It doesn't resolve | Owner: register it (it matches the old brand and the logo), or remove it from the Vercel project (D3) |

## Carried forward to later phases

- **Phase 2:** Lighthouse on 11 page types (baseline in `SEO-BASELINE.md`); 320/375/390/430 px viewport checks; cache headers on `/assets/fonts` and images (currently `max-age=0`).
- **Phase 3:** thin location pages Anlaby and North Ferriby (expand them or fold them into the regional page); `work.html` versus `/projects/` overlap.
- **Phase 4:** the project case studies (100–171 words each) need real job details from the owner.
- **Phase 6:** review the existing consent-gated GA4 and Pixel events.

## Re-running

```
node scripts/seo-audit.mjs            # report
node scripts/seo-audit.mjs --strict   # exits 1 on any CRITICAL (use before merging)
node scripts/seo-audit.mjs --json     # per-page data
```
