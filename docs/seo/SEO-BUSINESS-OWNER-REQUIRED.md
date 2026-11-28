# Business owner required

These are items only the owner can answer or do. Nothing here has been guessed or published. Each item notes the phase it blocks. Items carried over from the Nov 2026 passes are marked *(carried)*.

## Domains and hosting

| ID | Item | Why it matters | Blocks |
|---|---|---|---|
| D1 | ~~Apex redirect 307 → 308~~ **Done 28 Nov** (Vercel API). It is now a 308 | – | – |
| D2 | **eastyorkshirerenovation.com expires 11 Feb 2027.** Turn on auto-renew at GoDaddy | If it lapses, the site and its email go down | none, but urgent |
| D3 | Do you want `eastyorkshirerenovation.co.uk` and `eastyorkshirerenovations.com` registered? Both are currently **unregistered**, and the plural one is attached to the Vercel project but doesn't resolve | Protects the brand. Each domain would be pointed at www with a 308 | optional |

## Pricing and claims

| ID | Item | Blocks |
|---|---|---|
| P1 | Confirm these published prices are still correct: **£119 damp survey**, **£99 landlord damp report**, **around £6,000 typical bathroom**, and water treatment "provisional launch prices" of **£1,795–£4,495** | Phase 3 |
| P2 | *(carried)* Kitchen typical price: nothing is published yet | Phase 3 |
| P3 | AI crawlers: `robots.txt` currently allows everything, including GPTBot, ClaudeBot and Google-Extended (used for AI training). Keep allowing them, or allow search crawlers only and block training? | Phase 5 |
| P4 | *(carried)* Are you Part P registered? Do you offer roof repairs? Do you do landlord refurbishment work (not only damp reports)? | Phases 3–4 |

## Tracking and accounts

| ID | Item | Blocks |
|---|---|---|
| A1 | GA4 (`G-W48LSE6YBN`) and the Meta Pixel are already installed behind the cookie banner. Please confirm that the GA4 property has **`generate_lead` marked as a key event** and that you can see data in it | Phase 6 |
| A2 | A Search Console export of **Pages (indexing)** and **Sitemaps**. We only have Performance exports (2 and 23 Nov) | Phase 3 |
| A3 | Google Business Profile access, or screenshots of the categories, services and review count | Phase 6 |

## Content evidence

| ID | Item | Blocks |
|---|---|---|
| E1 | For each existing case study (Hull, Hessle and Howden bathrooms, Cherry Burton ensuite, Cottingham kitchen, loft room): what the job involved, how long it took, any problems found, and whether the customer is happy to be quoted. The pages are currently 100–170 words each | Phase 4 |
| E2 | Qualifications, years trading and any trade memberships you want shown. (£2,000,000 public liability cover is already on the site; confirm it is still current.) | Phase 4 |

## Added in Phases 3–4 (28 Nov 2026)

| ID | Item | Blocks |
|---|---|---|
| C1 | **Author name:** guides are credited to "David, owner" and link to the About page. Do you want your surname and a photo shown? Both strengthen the author signal. Set `OWNER.name` and `OWNER.photo` in `scripts/data/business.mjs` | Phase 5 (E-E-A-T) |
| C2 | **Prices for the P1 articles:** PIV supply and fit; walk-in shower; garage-to-bedroom conversion; typical bathroom and kitchen durations | Content backlog |
| C3 | An **anonymised example damp survey report**, with names, address and photos of people removed | Content and conversion |
| C4 | Do you do **timber decay inspections**? (Only write timber content if yes) | Content backlog |
| C5 | **Customer reviews:** the `REVIEWS` list is empty, so no review block shows anywhere. Add genuine ones (the same text as on Google) | Trust |
