# Content strategy (28 Nov 2026)

This covers the existing guides and an editorial backlog. The backlog is a list of research items, not a publishing schedule: content is published in small, reviewed batches, and only when the facts are available. That rule matters because a large batch of unreviewed articles is exactly what the brief and Google's helpful-content guidance warn against.

**Rules for every article:**
- Answer the question in the first paragraph.
- Write in British English.
- Credit the owner as author (linked to `/about.html#owner`).
- Use the real publication date. The modified date is per-guide and is never earlier than the publication date.
- Link to the commercial page.
- Cite official sources only, and only where they have been checked word for word.
- No invented prices, durations, percentages or customer stories.
- Guides are built from `scripts/data/damp-guides.mjs` (damp) and `build-guides.mjs` (merged), and each needs a `LOCAL_CONTEXT` entry in `scripts/data/guide-local.mjs`.

## 1. Existing guides

| Guide | Verdict | Note |
|---|---|---|
| `/guides/awaabs-law-private-landlords/` | Retain + monitor | Time-sensitive: re-check GOV.UK after the consultation closes (18 Dec 2026) and update the date when it changes |
| `/guides/how-to-tell-if-its-rising-damp/` | Retain |  |
| `/guides/damp-or-condensation/` | Retain | Hub for the condensation cluster; link to mould-behind-wardrobes (done via related lists) |
| `/guides/damp-patches-on-internal-walls/` | Improve | 169 impr at pos ~47 for broad damp queries; add a section linking the new white-salts / chimney / replastering guides, and an 'inside vs outside wall' checklist |
| `/guides/is-black-mould-always-condensation/` | Retain |  |
| `/guides/damp-survey-cost-hull/` | Retain | Now links to the survey service page (Phase 3) |
| `/guides/damp-proofing-cost-hull/` | Expand | Add real price ranges ONLY once the owner supplies them (currently survey price only) |
| `/guides/what-does-a-damp-survey-include/` | Expand | Add an anonymised example report once the owner authorises one (brief §13) |
| `/guides/buying-a-house-with-damp/` | Retain |  |
| `/guides/how-long-does-damp-proofing-take/` | Retain |  |
| `/guides/does-a-new-damp-proof-course-fix-rising-damp/` | Retain | Only 3 inbound links; now linked from rising damp service page |
| `/guides/why-damp-comes-back-after-replastering/` | New 28 Nov |  |
| `/guides/white-salts-on-walls/` | New 28 Nov |  |
| `/guides/damp-chimney-breast/` | New 28 Nov |  |
| `/guides/mould-behind-wardrobes/` | New 28 Nov |  |
| `/guides/conservatory-transformation-cost-and-regulations/` | Retain | Merged guide (redirect target for 5 old URLs) - keep URL |
| `/guides/make-a-conservatory-usable-all-year/` | Retain | Merged guide |
| `/guides/garage-conversion-cost-planning-and-regulations/` | Expand | Needs a typical price once the owner supplies one; Part L/Part B detail check against current Approved Documents before editing |
| `/guides/what-goes-into-a-garage-conversion/` | Retain | Merged guide |
| `/guides/garden-room-cost-planning-and-regulations/` | Retain | Merged guide |
| `/guides/how-a-garden-room-is-built/` | Retain | Merged guide |
| `/guides/garden-room-ideas/` | Retain |  |
| `/guides/orangery-cost-build-time-and-planning/` | Retain | Ranks for orangery queries (pos 5-9 Beverley/Hull) - don't change titles before 14 Dec GSC review |
| `/guides/orangery-design-roofs-and-comparisons/` | Retain |  |
| `/guides/planning-an-outdoor-kitchen/` | Retain | Gets informational worktop/electrics queries; fine |
| `/guides/kitchen-and-bathroom-renovation-costs/` | Expand | Kitchen figure missing (owner item P2) |
| `/guides/planning-a-full-house-renovation/` | Improve | Only 3 inbound links; link from /hull.html and town pages once updated |

**Consolidation already done:** in PR #11 (Nov 2026), 49 old guide and blog URLs were merged into these guides and given 308 redirects. Every Search Console URL resolves. **Nothing else needs consolidating:** each guide targets a distinct question, and the near-duplicate check found no pair above 50% shared text.

## 2. Backlog (111 topics, 22 already covered)

Each row lists the topic, its keyword cluster, intent, the commercial page it supports, priority and any conflict with existing content. Two things are the same for every row, so they are stated once here instead of repeated:
- **Local targeting:** a closing `LOCAL_CONTEXT` section (Hull and East Riding housing) linking the matching town and damp pages.
- **Internal links:** link up to the service page shown, across to 2–3 related guides, and to a case study where one exists.

P1 means next batch, P2 means after that, P3 means only if demand appears in GSC. **DONE** means already covered by an existing URL: improve that URL instead of creating a duplicate.

| # | Topic | Category | Supports | Cluster | Intent | Priority | Existing-content conflict | Business info needed |
|---|---|---|---|---|---|---|---|---|
| 1 | Why are my walls wet in the morning? | Damp and mould | `/damp-proofing/` | condensation | Problem/informational | P1 | Overlaps damp-or-condensation: write as a section there first | - |
| 2 | Why is there damp behind my skirting boards? | Damp and mould | `/damp-proofing/` | rising/bridged damp, leaks | Problem | P1 | None | - |
| 3 | How much does a PIV unit cost to install? | Damp and mould | `/damp-proofing/` | condensation/PIV | Commercial investigation | P1 | None | Owner's PIV supply+fit price range |
| 4 | Can you sell a house with rising damp? | Damp and mould | `/damp-proofing/` | rising damp, pre-purchase | Problem/commercial | P2 | Partly covered by buying-a-house-with-damp (buyer side) - seller angle is distinct | - |
| 5 | Why are there white salts on my walls? | Damp and mould | `/damp-proofing/` | salts | Problem | DONE | Published 28 Nov | - |
| 6 | Can blocked gutters cause internal damp? | Damp and mould | `/damp-proofing/` | penetrating damp | Problem | P1 | None | - |
| 7 | How to stop mould behind wardrobes | Damp and mould | `/damp-proofing/` | condensation/mould | Problem | DONE | Published 28 Nov | - |
| 8 | Why Victorian terraced houses suffer from damp | Damp and mould | `/damp-proofing/` | Hull housing | Informational/local | P1 | None | Owner's Hull terrace experience (photos, typical findings) |
| 9 | Does home insurance cover damp damage? | Damp and mould | `/damp-proofing/` | damp, insurance | Informational | P3 | None | Must cite insurer/ABI sources; no business data |
| 10 | What causes damp on a chimney breast? | Damp and mould | `/damp-proofing/` | chimney damp | Problem | DONE | Published 28 Nov | - |
| 11 | How long after damp proofing can you decorate? | Damp and mould | `/damp-proofing/` | post-treatment | Informational | P2 | Covered in how-long-does-damp-proofing-take: improve that page instead | Plaster system the owner uses |
| 12 | Free vs paid damp surveys | Damp and mould | `/damp-proofing/` | survey | Commercial investigation | P1 | Partly in damp-survey-cost-hull: add a comparison section there rather than a new page | - |
| 13 | Why damp returns after replastering | Damp and mould | `/damp-proofing/` | plastering | Problem | DONE | Published 28 Nov | - |
| 14 | Can new windows cause condensation? | Damp and mould | `/damp-proofing/` | condensation | Problem | P1 | None | - |
| 15 | What does a failed damp-proof course look like? | Damp and mould | `/damp-proofing/` | rising damp | Problem | P2 | Overlap with how-to-tell-if-its-rising-damp: section first | - |
| 16 | Damp in a bay window: causes and fixes | Damp and mould | `/damp-proofing/` | penetrating damp | Problem | P2 | None | - |
| 17 | Is a dehumidifier enough to fix condensation? | Damp and mould | `/damp-proofing/` | condensation | Commercial investigation | P2 | None | - |
| 18 | Mould on ceilings: why it starts in corners | Damp and mould | `/damp-proofing/` | condensation/cold bridging | Problem | P2 | None | - |
| 19 | Cavity wall insulation and damp: what goes wrong | Damp and mould | `/damp-proofing/` | penetrating damp | Problem | P2 | None | Must check current guidance; owner experience |
| 20 | Damp in a cellar: tanking vs ventilation | Damp and mould | `/damp-proofing/` | cellar | Commercial investigation | P3 | Cellar tanking page covers service; guide is the comparison | - |
| 21 | Do I need a damp survey before replastering? | Damp and mould | `/damp-proofing/` | survey | Commercial | P2 | None | - |
| 22 | What is a damp meter reading and can I trust it? | Damp and mould | `/damp-proofing/` | survey | Informational | P2 | Overlap with what-does-a-damp-survey-include | - |
| 23 | Raised patios and paths bridging the damp-proof course | Damp and mould | `/damp-proofing/` | bridged DPC | Problem/local | P1 | Mentioned in several guides; deserves its own page (very common in Hull) | - |
| 24 | Damp on a solid wall vs a cavity wall | Damp and mould | `/damp-proofing/` | diagnosis | Informational | P2 | None | - |
| 25 | Black mould in a bathroom: extractor fan sizing | Damp and mould | `/damp-proofing/` | condensation | Commercial | P2 | None | Fan models the owner fits |
| 26 | Damp and mould in rented homes: what tenants can do | Damp and mould | `/damp-proofing/` | landlord/tenant | Informational | P2 | Awaab guide is landlord-side; tenant side distinct | - |
| 27 | How to read a damp survey report | Damp and mould | `/damp-proofing/` | survey | Informational | P2 | Needs example report | Anonymised report (owner) |
| 28 | Timber decay from damp: wet rot vs dry rot | Damp and mould | `/damp-proofing/` | timber | Problem | P3 | Only if owner offers timber inspections | Confirm timber work offered |
| 29 | How much does a bathroom renovation cost in Hull? | Bathrooms | `/bathroom-installs.html` | bathroom cost | Commercial investigation | P1 | Partly in kitchen-and-bathroom-renovation-costs (around £6,000 figure) - split only if GSC shows separate demand | - |
| 30 | Bathroom renovation on a £5,000 budget: what's possible? | Bathrooms | `/bathroom-installs.html` | bathroom cost | Commercial investigation | P2 | Must reconcile with the published ~£6,000 typical figure | Owner sign-off on what £5k buys |
| 31 | How long does a bathroom renovation take? | Bathrooms | `/bathroom-installs.html` | timescale | Informational | P1 | None | Owner's typical durations |
| 32 | How much does a walk-in shower cost to install? | Bathrooms | `/bathroom-installs.html` | walk-in shower | Commercial investigation | P2 | None | Owner price range |
| 33 | Small bathroom renovation ideas for Hull terraced houses | Bathrooms | `/bathroom-installs.html` | small bathrooms | Inspiration/local | P2 | None | Real photos (Hull/Hessle jobs) |
| 34 | Common bathroom renovation mistakes | Bathrooms | `/bathroom-installs.html` | bathroom | Informational | P2 | None | - |
| 35 | Wet room vs walk-in shower | Bathrooms | `/bathroom-installs.html` | wet rooms | Commercial investigation | P2 | Bathroom page section first (report 04) | - |
| 36 | Bathroom extractor fans: regulations and sizing | Bathrooms | `/bathroom-installs.html` | ventilation | Informational | P3 | Links to condensation | Check Approved Document F |
| 37 | Can you put a bathroom downstairs? | Bathrooms | `/bathroom-installs.html` | layout | Informational | P3 | None | - |
| 38 | Tiles vs wall panels in a bathroom | Bathrooms | `/bathroom-installs.html` | materials | Commercial investigation | P3 | None | - |
| 39 | Ensuite in a small bedroom: what's needed | Bathrooms | `/bathroom-installs.html` | ensuites | Informational | P3 | Cherry Burton case study supports it | - |
| 40 | Replacing a bath with a shower: pros and cons | Bathrooms | `/bathroom-installs.html` | shower | Commercial investigation | P2 | None | - |
| 41 | How much does a new kitchen cost in Hull? | Kitchens | `/kitchen-installs.html` | kitchen cost | Commercial investigation | P1 | Blocked: kitchen figure not published (owner P2) | Owner typical kitchen price |
| 42 | Kitchen renovation vs kitchen replacement | Kitchens | `/kitchen-installs.html` | kitchen | Commercial investigation | P2 | None | - |
| 43 | Can you live in your house during a kitchen renovation? | Kitchens | `/kitchen-installs.html` | kitchen process | Informational | P2 | None | Owner's process |
| 44 | How to budget for a complete kitchen renovation | Kitchens | `/kitchen-installs.html` | kitchen cost | Commercial investigation | P2 | Overlap with cost article: combine | - |
| 45 | How long does a kitchen fit take? | Kitchens | `/kitchen-installs.html` | timescale | Informational | P2 | None | Owner's durations |
| 46 | Knocking through to make a kitchen diner | Kitchens | `/kitchen-installs.html` | layout | Informational | P2 | Structural - needs building regs check | - |
| 47 | Kitchen worktop options compared | Kitchens | `/kitchen-installs.html` | materials | Commercial investigation | P3 | None | - |
| 48 | Supply-and-fit vs fit-only kitchens | Kitchens | `/kitchen-installs.html` | kitchen | Commercial investigation | P2 | None | Does the owner do fit-only? |
| 49 | Kitchen electrics and Part P | Kitchens | `/kitchen-installs.html` | electrics | Informational | P3 | Blocked on Part P status (owner P4) | - |
| 50 | Shaker kitchens in period homes | Kitchens | `/kitchen-installs.html` | inspiration | Inspiration | P3 | Cottingham case study | - |
| 51 | How much does it cost to convert a garage into a bedroom? | Garage conversions | `/garage-conversions/` | garage cost | Commercial investigation | P1 | Partly in garage-conversion-cost guide | Owner price range |
| 52 | Single vs double garage conversion costs | Garage conversions | `/garage-conversions/` | garage cost | Commercial investigation | P2 | Combine with cost article | - |
| 53 | How to convert a garage into a home office | Garage conversions | `/garage-conversions/` | garage to office | Informational | P2 | Service sub-page exists: guide must be the how-to, not a duplicate | - |
| 54 | Does a garage conversion add value to your home? | Garage conversions | `/garage-conversions/` | value | Commercial investigation | P2 | None | Needs a cited source (no invented % uplift) |
| 55 | Can you convert a detached garage into living space? | Garage conversions | `/garage-conversions/` | detached | Informational | P2 | None | Check planning/building regs |
| 56 | Garage conversion building regulations | Garage conversions | `/garage-conversions/` | regulations | Informational | DONE | Covered in garage-conversion-cost-planning-and-regulations | - |
| 57 | Garage conversion insulation requirements | Garage conversions | `/garage-conversions/` | insulation | Informational | DONE | Covered in what-goes-into-a-garage-conversion | - |
| 58 | Garage conversion heating options | Garage conversions | `/garage-conversions/` | heating | Informational | DONE | Covered in what-goes-into-a-garage-conversion | - |
| 59 | Can you convert a garage without planning permission? | Garage conversions | `/garage-conversions/` | planning | Informational | DONE | Covered in cost/planning guide; check ERYC/Hull permitted development conditions on new estates | - |
| 60 | Garage conversion vs house extension | Garage conversions | `/garage-conversions/` | comparison | Commercial investigation | P2 | None | - |
| 61 | Converting a garage on a new-build estate: covenants and conditions | Garage conversions | `/garage-conversions/` | planning | Informational/local | P2 | None | Check sources |
| 62 | Garage conversion damp proofing: floors and walls | Garage conversions | `/garage-conversions/` | damp | Informational | DONE | Covered in what-goes-into-a-garage-conversion | - |
| 63 | Garage to gym: flooring, ventilation and power | Garage conversions | `/garage-conversions/` | garage to gym | Informational | P3 | Sub-page exists | - |
| 64 | How much does a conservatory roof replacement cost? | Conservatories and orangeries | `/conservatory-transformations/` | conservatory cost | Commercial investigation | DONE | Covered in conservatory-transformation-cost-and-regulations | Owner price range would strengthen it |
| 65 | Tiled vs glass conservatory roofs | Conservatories and orangeries | `/conservatory-transformations/` | roof types | Commercial investigation | P1 | Partly in cost guide - dedicated comparison page justified | - |
| 66 | Is it worth insulating an old conservatory? | Conservatories and orangeries | `/conservatory-transformations/` | insulation | Commercial investigation | P2 | Partly in make-a-conservatory-usable-all-year | - |
| 67 | Conservatory conversion vs house extension | Conservatories and orangeries | `/conservatory-transformations/` | comparison | Commercial investigation | P2 | Partly in orangery comparisons guide | - |
| 68 | Can you remove the doors between a house and conservatory? | Conservatories and orangeries | `/conservatory-transformations/` | regulations | Informational | P1 | None | Check Approved Document L (thermal separation) before writing |
| 69 | How to make a conservatory warmer in winter | Conservatories and orangeries | `/conservatory-transformations/` | comfort | Problem | DONE | Covered in make-a-conservatory-usable-all-year | - |
| 70 | How to stop a conservatory overheating | Conservatories and orangeries | `/conservatory-transformations/` | comfort | Problem | DONE | Covered in make-a-conservatory-usable-all-year | - |
| 71 | Can a conservatory become a year-round living room? | Conservatories and orangeries | `/conservatory-transformations/` | comfort | Commercial investigation | DONE | Covered in make-a-conservatory-usable-all-year | - |
| 72 | Does a solid conservatory roof need building regulations? | Conservatories and orangeries | `/conservatory-transformations/` | regulations | Informational | DONE | Covered in cost/regulations guide | - |
| 73 | Orangery vs conservatory: which costs more? | Conservatories and orangeries | `/conservatory-transformations/` | orangeries | Commercial investigation | DONE | Covered in orangery-design-roofs-and-comparisons | - |
| 74 | Orangeries in conservation areas: what's allowed | Conservatories and orangeries | `/conservatory-transformations/` | planning/local | Informational/local | P2 | None | Check ERYC guidance (Beverley queries rank 5-9) |
| 75 | The cost of renovating a three-bedroom house in Hull | Full house and general renovation | `/full-house-renovations.html` | full renovation cost | Commercial investigation | P2 | None | Owner cost ranges |
| 76 | How much does it cost to renovate a Victorian terrace? | Full house and general renovation | `/full-house-renovations.html` | period homes | Commercial investigation | P2 | None | Owner cost ranges |
| 77 | How much does it cost to plaster a room in Hull? | Full house and general renovation | `/full-house-renovations.html` | plastering cost | Commercial investigation | P2 | Links /plastering.html | Owner price range |
| 78 | How much does a full house rewire cost? | Full house and general renovation | `/full-house-renovations.html` | electrical cost | Commercial investigation | P3 | Blocked on Part P status | Owner price range |
| 79 | How to budget for a rental property refurbishment | Full house and general renovation | `/full-house-renovations.html` | landlord refurb | Commercial investigation | P2 | Blocked: owner to confirm landlord refurb work (P4) | - |
| 80 | Renovating a house before selling | Full house and general renovation | `/full-house-renovations.html` | renovation | Informational | P2 | None | - |
| 81 | What order should you renovate a house in? | Full house and general renovation | `/full-house-renovations.html` | planning | Informational | DONE | Covered in planning-a-full-house-renovation | - |
| 82 | How much should you budget for unexpected renovation costs? | Full house and general renovation | `/full-house-renovations.html` | budget | Informational | P2 | Section in planning guide first | - |
| 83 | Renovating an older property in East Yorkshire | Full house and general renovation | `/full-house-renovations.html` | period homes/local | Informational/local | P2 | None | - |
| 84 | Do I need building regulations for a renovation? | Full house and general renovation | `/full-house-renovations.html` | regulations | Informational | P2 | None | Check current Hull CC / ERYC building control guidance |
| 85 | Removing a chimney breast: what's involved | Full house and general renovation | `/full-house-renovations.html` | structural | Informational | P3 | Links damp-chimney-breast | Building regs/structural |
| 86 | Lath and plaster ceilings: repair or replace? | Full house and general renovation | `/full-house-renovations.html` | plastering | Commercial investigation | P2 | None | - |
| 87 | Skimming vs replastering | Full house and general renovation | `/full-house-renovations.html` | plastering | Commercial investigation | P2 | None | - |
| 88 | Loft room renovation: what's involved | Full house and general renovation | `/full-house-renovations.html` | loft | Informational | P3 | Loft case study supports it | - |
| 89 | Coving and textured ceiling removal | Full house and general renovation | `/full-house-renovations.html` | decorating | Informational | P3 | Mentioned on Anlaby page | Asbestos caution: older textured coatings can contain asbestos - must say test first |
| 90 | How much does a garden office cost? | Garden rooms and outdoor kitchens | `/garden-rooms/` | garden room cost | Commercial investigation | DONE | Covered in garden-room-cost-planning-and-regulations | - |
| 91 | What is the best foundation for a garden room? | Garden rooms and outdoor kitchens | `/garden-rooms/` | foundations | Informational | DONE | Covered in how-a-garden-room-is-built | - |
| 92 | Can you use a garden room as a bedroom? | Garden rooms and outdoor kitchens | `/garden-rooms/` | regulations | Informational | P1 | None | Check permitted development + building regs (sleeping accommodation) |
| 93 | Garden rooms vs garage conversions | Garden rooms and outdoor kitchens | `/garden-rooms/` | comparison | Commercial investigation | P1 | None (bridges two services) | - |
| 94 | Do garden rooms need planning permission? | Garden rooms and outdoor kitchens | `/garden-rooms/` | planning | Informational | DONE | Covered in cost/planning guide | - |
| 95 | Garden room electrics: what you need | Garden rooms and outdoor kitchens | `/garden-rooms/` | electrics | Informational | DONE | Covered in how-a-garden-room-is-built | - |
| 96 | Garden bar ideas | Garden rooms and outdoor kitchens | `/garden-rooms/` | inspiration | Inspiration | DONE | Covered in garden-room-ideas | - |
| 97 | Outdoor kitchen worktops that survive the British weather | Garden rooms and outdoor kitchens | `/garden-rooms/` | outdoor kitchens | Informational | DONE | Covered in planning-an-outdoor-kitchen (gets these queries) | - |
| 98 | Does an outdoor kitchen need planning permission? | Garden rooms and outdoor kitchens | `/garden-rooms/` | planning | Informational | P3 | None | - |
| 99 | Covered outdoor kitchen: pergola vs gazebo | Garden rooms and outdoor kitchens | `/garden-rooms/` | outdoor kitchens | Commercial investigation | P3 | Sub-page covered-outdoor-kitchens exists | - |
| 100 | Why Hull homes have hard water | Water treatment | `/water-treatment.html` | hard water/local | Informational/local | P2 | None | Cite water company hardness data |
| 101 | How much does a water softener cost to install? | Water treatment | `/water-treatment.html` | cost | Commercial investigation | P2 | Prices provisional (owner P1) | Confirm package prices |
| 102 | Water softener vs water filter | Water treatment | `/water-treatment.html` | comparison | Commercial investigation | P2 | None | No health claims |
| 103 | Are water softeners worth installing? | Water treatment | `/water-treatment.html` | value | Commercial investigation | P3 | None | No unsupported savings claims |
| 104 | Can you drink softened water? | Water treatment | `/water-treatment.html` | safety | Informational | P3 | None | Must cite DWI/water company guidance |
| 105 | Limescale on taps and showers: causes and fixes | Water treatment | `/water-treatment.html` | hard water | Problem | P3 | None | - |
| 106 | Choosing a renovation company in Hull: questions to ask | Local and trust | `/areas.html` | trust | Commercial investigation | P2 | None | - |
| 107 | Planning permission in the East Riding: where to start | Local and trust | `/areas.html` | planning/local | Informational/local | P2 | None | Link ERYC planning pages |
| 108 | Building control in Hull vs the East Riding | Local and trust | `/areas.html` | regulations/local | Informational/local | P3 | None | Check both councils' pages |
| 109 | Conservation areas around Hull: what homeowners need to know | Local and trust | `/areas.html` | planning/local | Informational/local | P2 | Uses verified ERYC list (Phase 3) | - |
| 110 | What a written renovation quote should include | Local and trust | `/areas.html` | trust | Commercial investigation | P2 | None | Owner's quote format |
| 111 | Renovating after flooding in Hull | Local and trust | `/areas.html` | damp/local | Informational/local | P3 | 2007 floods mentioned on damp Hull page | Cite sources |

## 3. Next batch (P1)

Write these when the facts are available. The ones that need owner input are listed in `SEO-BUSINESS-OWNER-REQUIRED.md`.

- Why are my walls wet in the morning? (can be written from general building knowledge plus checked sources)
- Why is there damp behind my skirting boards? (can be written from general building knowledge plus checked sources)
- How much does a PIV unit cost to install? (needs: Owner's PIV supply+fit price range)
- Can blocked gutters cause internal damp? (can be written from general building knowledge plus checked sources)
- Why Victorian terraced houses suffer from damp (needs: Owner's Hull terrace experience (photos, typical findings))
- Free vs paid damp surveys (can be written from general building knowledge plus checked sources)
- Can new windows cause condensation? (can be written from general building knowledge plus checked sources)
- Raised patios and paths bridging the damp-proof course (can be written from general building knowledge plus checked sources)
- How much does a bathroom renovation cost in Hull? (can be written from general building knowledge plus checked sources)
- How long does a bathroom renovation take? (needs: Owner's typical durations)
- How much does a new kitchen cost in Hull? (needs: Owner typical kitchen price)
- How much does it cost to convert a garage into a bedroom? (needs: Owner price range)
- Tiled vs glass conservatory roofs (can be written from general building knowledge plus checked sources)
- Can you remove the doors between a house and conservatory? (needs: Check Approved Document L (thermal separation) before writing)
- Can you use a garden room as a bedroom? (needs: Check permitted development + building regs (sleeping accommodation))
- Garden rooms vs garage conversions (can be written from general building knowledge plus checked sources)

## 4. Published in this project

| URL | Words | Sources |
|---|---|---|
| `/guides/why-damp-comes-back-after-replastering/` | ~910 | Consistent with the site's own rising damp page |
| `/guides/white-salts-on-walls/` | ~760 | – |
| `/guides/damp-chimney-breast/` | ~755 | ERYC tenant condensation advice (checked word for word) |
| `/guides/mould-behind-wardrobes/` | ~760 | ERYC tenant advice; GOV.UK damp and mould guidance (updated 1 Apr 2026), quoted word for word |

## 5. Case studies: architecture and how to add one

The architecture is already in place. Each entry in `scripts/data/projects.mjs` becomes `/projects/<category>/<slug>/`, which has:
- a breadcrumb trail;
- service and town links;
- before, during and after galleries;
- optional problem, findings, price band, duration, customer quote and FAQ fields;
- schema.

Empty categories stay `noindex` until their first project exists. The `/projects/` intro now names only the categories that have real projects.

**What the six existing case studies are missing:** each currently has only 100–170 words, describing what the photos show. The fields that would make them strong are `problem`, `found`, `duration`, `priceBand` and `quote`, and all of these need the owner (item E1).

**Owner intake: send this for each finished job.**
1. Town (and whether the customer is OK with the town being named).
2. Photos: before, during and after. The *during* shots are the most persuasive and the hardest to fake.
3. What the customer asked for, and what you found when you opened things up.
4. What you did, and what was used (brands are fine).
5. Days on site.
6. A price band, only if you're happy to publish one.
7. The customer's own words, only with their permission (ideally the same text as their Google review).

Then add the entry to `projects.mjs`, put the images in `/assets/img/project/` (JPEG; then make WebP versions as described in the changelog), and run `node scripts/build-all.mjs`. The sitemap, category page, links and schema all update automatically.

**AI and concept images:** they are never added to `projects.mjs`. On service pages they must carry a visible "AI-generated / concept" label, as the current garage, conservatory and damp images do.
