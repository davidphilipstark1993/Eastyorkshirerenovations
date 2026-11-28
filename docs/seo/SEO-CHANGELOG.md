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
