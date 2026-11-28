# SEO master project: progress

Brief: the "East Yorkshire Renovation master SEO optimisation project" (28 Nov 2026). All docs are in `docs/seo/`. `/docs` is in `.vercelignore`, so none of it is deployed.

| Phase | Status | PR (merge) |
|---|---|---|
| 1. Technical foundations | Done, live | #21 (42c51d6) |
| 2. Performance and on-page | Done, live. Apex 307 → 308 changed in Vercel | #22 (ad0d3a5) |
| 3. Commercial and geographical | Done, live | #23 |
| 4. Content and authority | Done, live | #24 |
| 5. Structured data and AI search | Done, live | #25 (9d5a236) |
| 6. Conversions and local growth | Done, live | #26 (5ca1831) |
| 7. Final testing | Done | #27 |

## Deliverables (all in `docs/seo/`)

SEO-AUDIT, SEO-BASELINE, SEO-SCORECARD, SEO-KEYWORD-MAP.csv, SEO-CONTENT-STRATEGY, SEO-LOCATION-MATRIX.csv, SEO-INTERNAL-LINKING, SEO-COMPETITOR-ANALYSIS, SEO-BACKLINK-STRATEGY, GOOGLE-BUSINESS-PROFILE-PLAN, SEO-90-DAY-PLAN, SEO-BUSINESS-OWNER-REQUIRED, SEO-PROGRESS, SEO-CHANGELOG.

## Next actions

1. **Owner:** renew the domain (expires 11 Feb 2027), then work through `SEO-BUSINESS-OWNER-REQUIRED.md`.
2. **14 Dec:** GSC Compare export → dashboard → title review for queries in positions 4–20 (`SEO-90-DAY-PLAN.md`).
3. **Next content batch:** the P1 topics in `SEO-CONTENT-STRATEGY.md` §3 that need no owner data.

## How to work on the site

- Edit generators in `scripts/`, not generated HTML. Then run `node scripts/build-all.mjs`, which ends with `seo-audit --strict` and fails on any CRITICAL issue.
- `build-guides.mjs` owns the `vercel.json` redirects. It keeps the `headers` key.
- New town page: add it to `TOWNS` in `scripts/lib/site.mjs` and to the cards on `/areas.html`.
- New photos: JPEG into `assets/img/...`. `responsive-images.mjs` adds srcset and WebP wrapping once `.webp` files exist next to the JPEGs. Make those with any WebP encoder; this Mac has none installed, so on 28 Nov they were made with headless Chrome's encoder at quality 0.8.
- Prices: only the £119 survey, £99 landlord report and around £6,000 bathroom are published. Don't add others without the owner.
