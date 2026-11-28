# 90-day plan and reporting (from 28 Nov 2026)

## Days 1–30 (to 28 Dec)

| Who | Task |
|---|---|
| Owner | **Renew the domain / turn on auto-renew** (it expires 11 Feb 2027). Decide on registering `.co.uk` and the plural `.com` (D2, D3) |
| Owner | Google Business Profile: categories, description, services, UTM links (`GOOGLE-BUSINESS-PROFILE-PLAN.md`) |
| Owner | Start asking for reviews at every handover; add the first ones to `REVIEWS` |
| Owner | Confirm prices (P1) and supply the P1 price data (P2, C2); confirm Part P (P4) |
| Owner | GA4: check `generate_lead` is marked as a key event; register `form_type` and `landing_page` as custom dimensions so leads can be reported by service and landing page |
| Owner | Tier-1 citations: Bing Places, Apple Business Connect, Yell, FreeIndex |
| Site | **14 Dec:** export a Search Console *Compare* report (17 Nov–14 Dec vs the previous period) and run the dashboard script. This is the first fair read of the 2 Nov and 16–28 Nov changes |
| Site | After 14 Dec, adjust titles only where the data supports it: queries in positions 4–20 with impressions but no clicks (see `SEO-KEYWORD-MAP.csv`) |
| Site | Re-check the Awaab's Law guide after the GOV.UK consultation closes (18 Dec) |

## Days 31–60 (to 27 Jan)

| Who | Task |
|---|---|
| Owner | Case study details for the 6 existing jobs (E1) and every new job, using the intake list in `SEO-CONTENT-STRATEGY.md` §5 |
| Site | Write P1 articles whose facts are now available: blocked gutters and internal damp; raised patios bridging the DPC; new windows and condensation; damp behind skirting boards; tiled vs glass conservatory roofs; garden rooms vs garage conversions |
| Site | Expand case studies with the owner's details |
| Owner/Site | Tier-2: decide on trade-body membership; supplier installer listings |
| Site | Request indexing in GSC for new and changed URLs; check *Pages → Not indexed* reasons |

## Days 61–90 (to 26 Feb)

| Who | Task |
|---|---|
| Site | Second GSC comparison; Lighthouse re-run on the 11 baseline pages; `node scripts/seo-audit.mjs` |
| Site | P1 cost articles, once the owner's prices are in |
| Owner | Tier-3 outreach: 5 estate or letting agents, 2 surveyors, 1 local press pitch (winter condensation) |
| Site | Decide on any new town pages using the location matrix rule: a real local job plus verified local facts |

## Monthly report (one page)

| Metric | Source | Note |
|---|---|---|
| Organic clicks and impressions, total and **non-branded** | GSC Performance; filter queries not containing "east yorkshire renovation" / "eyr" | GSC anonymises rare queries, so the non-branded figure is a lower bound |
| CTR and average position for the 34 keyword clusters | `python3 scripts/seo-keyword-map.py <unzipped GSC export>` | Rewrites the CSV with the new period |
| Local ranking spot-check (8 terms) | Manual, see `SEO-COMPETITOR-ANALYSIS.md` | Note the map pack separately |
| Indexed pages | GSC *Pages* | Expect about 108 indexable pages |
| Organic enquiries | GA4 `generate_lead` (session source: organic) **plus** the enquiry emails' UTM/landing fields | GA4 only counts visitors who accepted cookies, so the emails are the complete count |
| Enquiries by service | `form_type` (general / damp / water) and the email content | – |
| Enquiries by landing page | `landing_page` parameter (GA4) and the `landingPage` field in emails | – |
| Calls and WhatsApp | GA4 `contact` (method) and GBP call stats | These are clicks, not confirmed calls |
| CTA clicks vs leads | `cta_click` vs `generate_lead` | Shows where people drop out of the form |
| Reviews | GBP review count and rating | – |
| Referring domains | GSC *Links* | – |
| Revenue | Only if the owner records the job value per enquiry source | Not available today; no figures are invented |

**Baselines to compare against:** `SEO-BASELINE.md` (GSC 25 Oct–21 Nov: 35 clicks, 2,379 impressions; Lighthouse table).
