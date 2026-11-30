# Hyperlocal implementation audit (exact figures)

Calculated by `scripts/local-audit.mjs` from the registry, the page manifest, the files on disk and the live sitemaps.

| Measure | Count |
|---|---|
| Locations discovered (OS Open Names, in-scope councils, up to 50 min) | 505 |
| Within 45 minutes of HU13 0BG (OSRM free-flow estimate) | 461 |
| Locations with a dedicated hub (new hubs + existing town pages) | 208 |
|   of which new hubs under /areas/ | 196 |
|   of which existing town pages kept as hubs | 12 |
| Locations covered through another hub (each has its own section there) | 253 |
| Genuine services with per-place pages | 11 |
| Services linked from hubs only | 5 |
| Service-location combinations (hub-eligible places × services) | 2948 |
|   evaluated as candidate pages | 1365 |
|   covered by an existing legacy URL | 12 |
|   not planned for that place (smaller places get a subset of services; Hull city is served by the Hull-focused main pages) | 1571 |
| Published service-location pages | 202 |
| Withheld combinations | 1163 |
| Existing legacy service-location URLs (kept canonical) | 13 |
| Retired /areas/ URLs with a permanent redirect | 529 |
| Total sitemap URLs (all indexable, canonical, 200) | 522 |

## Why combinations were withheld

| Reason | Combinations |
|---|---|
| Wording over 50% the same as a higher-priority page (numbers and tables ignored) | 827 |
| Substantive content over 45% similar | 129 |
| Keyword phrase repeated too often | 103 |
| Over 48% shared phrases with a higher-priority page | 91 |
| Parent location hub withheld | 13 |

Every withheld combination, with its exact reason and the page it was compared with, is in `PAGE-INVENTORY.csv`.

## Legacy service-location URLs

- /damp-proofing/barton-upon-humber/
- /damp-proofing/hull/
- /damp-proofing/beverley/
- /damp-proofing/brigg/
- /damp-proofing/scunthorpe/
- /damp-proofing/grimsby/
- /orangeries/hull/
- /orangeries/beverley/
- /garage-conversions/hull/
- /garage-conversions/goole/
- /conservatory-transformations/hull/
- /garden-rooms/hull/
- /outdoor-kitchens/hull/

Existing town pages used as hubs: /hessle.html, /cottingham.html, /willerby.html, /anlaby.html, /kirk-ella.html, /swanland.html, /north-ferriby.html, /beverley.html, /south-cave.html, /brough.html, /hull.html, /howden.html.
