# SEO master project: progress

Brief: the "East Yorkshire Renovation master SEO optimisation project" (28 Nov 2026). Docs live in `docs/seo/`. `/docs` is in `.vercelignore`, so none of this is deployed.

| Phase | Status | Branch / PR |
|---|---|---|
| 1. Technical foundations | **Done**, live 28 Nov (PR #21, 42c51d6) | `seo-phase1-technical-2026-11-28` |
| 2. Performance and on-page | Next (baseline recorded) | – |
| 3. Commercial and geographical | Not started. Keyword maps from 24 Nov exist (reports 02, 12) and should be reused | – |
| 4. Content and authority | Not started | – |
| 5. Structured data and AI search | Not started. Entity, FAQ and WebSite schema already in place (PR #18) | – |
| 6. Conversions and local growth | Not started. GA4 and Pixel already exist behind consent | – |
| 7. Final testing | Not started | – |

## Deliverables

- Done: SEO-AUDIT, SEO-BASELINE, SEO-CHANGELOG, SEO-PROGRESS, SEO-BUSINESS-OWNER-REQUIRED (first version).
- To do: SEO-SCORECARD (Phase 7, with a before score taken from the baseline); KEYWORD-MAP.csv and LOCATION-MATRIX.csv (Phase 3, starting from reports 02 and 12); CONTENT-STRATEGY and INTERNAL-LINKING (Phases 3–4); COMPETITOR-ANALYSIS, BACKLINK-STRATEGY, GOOGLE-BUSINESS-PROFILE-PLAN and 90-DAY-PLAN (Phase 6).

## Next actions

1. Merge Phase 1, then confirm on production that `eastyorkshirerenovations.vercel.app` gives a 308 to www.
2. Phase 2: run viewport tests at 320, 375, 390 and 430 px on the 11 baseline pages; set cache headers for `/assets/fonts` and `/assets/img`; review title and description click-through using the GSC queries in positions 4–20.
3. Get answers to owner item D2 (domain expiry).

## Constraints to remember

- Owner rules: only the £6,000 bathroom, £119 survey and £99 landlord report prices are published. Don't add other prices without asking.
- Generated pages: edit the generator in `scripts/`, not the HTML. Run `node scripts/build-all.mjs`, then `node scripts/seo-audit.mjs --strict`.
- `build-guides.mjs` owns `vercel.json` redirects. Add new redirects there.
