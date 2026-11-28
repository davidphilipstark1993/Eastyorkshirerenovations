# Internal linking (audited 28 Nov 2026)

Measured with `node scripts/seo-audit.mjs --json`. The audit counts inbound links from other pages, and depth is the number of clicks from the homepage.

## How links are generated (don't hand-edit these blocks)

| System | Where | What it does |
|---|---|---|
| Town ↔ service mesh | `TOWNS` and the local-page map in `scripts/lib/site.mjs` (`<!-- site:town-services -->`, `<!-- site:areas -->`) | Every service page links to every town page. Every town page links to every core service, using the town's own local page where one exists (e.g. Hull → `/orangeries/hull/`). **To add a town, add it to `TOWNS`** (done for Howden on 28 Nov) |
| Damp service → guides | `SERVICE_GUIDES` in `scripts/build-damp-proofing.mjs` | Each damp service page lists its guides |
| Guide → related | `related:` in `scripts/data/damp-guides.mjs` and the `build-guides.mjs` data | The "Related" block at the end of each guide |
| Project → service + town | `services` and `locationLink` in `scripts/data/projects.mjs` | Each case study links to its service page and its town page |
| Header, footer and breadcrumbs | `sync-layout.mjs` | Site-wide navigation |

## State after Phase 3

- **Orphans:** 0. **Max depth:** 2. **Inbound links per indexable page:** minimum 2, median 16.
- **Case studies:** every one links to its service page and its town or regional page. The Howden case study now links to the new `/howden.html` instead of `/east-riding.html`.
- **Guides:** every guide links to its main commercial page. Fixed: `/guides/damp-survey-cost-hull/` didn't link to `/damp-proofing/damp-surveys/`.

**Least-linked pages** (all reachable within 2 clicks):

| Page | Inbound | Action |
|---|---|---|
| `/projects/full-house-renovations/` | 2 | Fine for a category page; it gains links as case studies are added |
| `/guides/does-a-new-damp-proof-course-fix-rising-damp/`, `/guides/planning-a-full-house-renovation/` | 3 | Linked from their service pages and the guides index. Add contextual links when related guides are written (Phase 4) |
| `/outdoor-kitchens/cost/`, `/outdoor-kitchens/design/` | 3 | Low priority (P3 cluster) |
| `/conservatory-transformations/hull/` | 4 → **6** | Added contextual links from `/orangeries/hull/` and `/conservatory-transformations/east-yorkshire/`. This page targets "conservatory roof replacement hull" |

## Anchor text rules

- Use descriptive, natural anchors ("conservatory roof replacement in Hull", "£119 damp survey"). Don't repeat the same exact-match anchor many times on one page.
- Link to the canonical URL with its trailing slash (`/damp-proofing/hull/`). The audit warns about links that point to redirects.
- Town page "Around X" sections link only to genuinely neighbouring towns.

## Checklist for new pages

1. Is it linked from its parent hub and at least two related pages? (The audit flags orphans as CRITICAL.)
2. Does it link up to its commercial service page and across to one or two guides?
3. If it's a town page, add it to `TOWNS` in `scripts/lib/site.mjs` and to the `/areas.html` cards.
4. Run `node scripts/build-all.mjs`. The sitemap updates and the audit runs strictly.
