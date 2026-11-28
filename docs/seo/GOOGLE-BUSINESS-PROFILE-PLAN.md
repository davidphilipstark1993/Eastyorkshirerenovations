# Google Business Profile plan

**Status:** a profile exists. It is linked in schema `sameAs` as `g.page/r/CaA4QBPRUpb2EBM`, and the footer has a review link. The site name was aligned to the profile name, "East Yorkshire Renovation", on 24 Nov (PR #19). Claude has no access to the profile, so **none of the steps below have been carried out.** Send screenshots or grant access (owner item A3) to have it audited.

## 1. Categories

Google picks results partly by category. Choose from Google's list; the names below are as they usually appear, so confirm them in the dashboard.

- **Primary:** *Damp proofing contractor* if damp is the main lead source you want; otherwise *Bathroom remodeler* or *General contractor*. Pick one main earner and keep it.
- **Secondary (add only what you actually do):** Bathroom remodeler, Kitchen remodeler, Plasterer, Carpenter, Electrician (only if Part P / competent-person registered, owner item P4), Construction company, Water softening equipment supplier (only while water treatment is active).

## 2. Business details

- **Name:** "East Yorkshire Renovation" exactly. No keywords added to the name: that breaks Google's guidelines and risks suspension.
- **Address:** Station Road, Hessle HU13 0BG, as on the site. If customers don't visit, set it as a **service-area business and hide the address**. The website already shows the street only, without a house number.
- **Service areas:** Hull, Hessle, Beverley, Cottingham, East Riding of Yorkshire, North Lincolnshire, Goole, Howden, Brough, Scunthorpe, Grimsby. Google allows up to 20; keep them inside the 30-mile area.
- **Hours:** Mon–Fri 08:00–16:30, matching the site and schema.
- **Phone:** 07498 951487. **Website:** see UTM tracking below.
- **Opening date:** 2025 (matches `foundingDate`).

## 3. Description (750-character limit; paste as written)

> East Yorkshire Renovation is a renovation and damp proofing firm based in Hessle, covering Hull, the East Riding and North Lincolnshire within about 30 miles. We carry out damp surveys (£119, deducted from the cost of any treatment we do), rising and penetrating damp treatment, condensation and mould control including PIV, and full kitchen, bathroom and house renovations, plus garage conversions, garden rooms and conservatory transformations. The person who surveys your damp is the person who quotes for it and answers for it afterwards. We reply to enquiries within 3 hours during opening hours.

## 4. Services and products

- **Services:** add each one with a one-line description and a link to its page, e.g. Damp survey → `/damp-proofing/damp-surveys/`, Bathroom renovation → `/bathroom-installs.html`.
- **Prices:** only where fixed and published: Damp survey £119, Landlord damp and mould report £99.

## 5. Photos

- Real job photos only. Use the same ones as the case studies; **no AI concept images** on the profile.
- Upload 3–5 each week from current jobs, mixing before, during and after shots, as long as the customer agrees.
- Add a team or van photo and the logo. Name files descriptively before uploading (e.g. `hessle-bathroom-walk-in-shower.jpg`).

## 6. Reviews

**Asking:**
- Ask every satisfied customer at handover. Send the review link (`https://g.page/r/CaA4QBPRUpb2EBM/review`) by text the same day.
- Ask all customers the same way. Google doesn't allow review gating (only asking happy customers) or incentives.

**Responding:**
- Reply to every review within 48 hours. Thank the customer by first name and mention the job and town ("the Hessle bathroom"), with no keyword stuffing.
- For a negative review: stay calm and factual, give no personal details, and offer a phone call.

**Getting reviews onto the site:** with the customer's permission, add the same text to `REVIEWS` in `scripts/data/business.mjs`. That turns on the review block on the site. Do **not** add `aggregateRating` schema for Google reviews.

## 7. Weekly routine (15 minutes)

| Day | Task |
|---|---|
| Mon | Post an update about a current job (photo + 2 sentences + link to the service page) |
| Wed | Upload 3–5 photos; answer any Q&A |
| Fri | Send review requests for jobs finished that week; reply to new reviews |
| Monthly | Check hours, services and categories; look at Performance (calls, website clicks, direction requests) |

## 8. UTM tracking

The site records UTM parameters (`attribution.js`) and includes them in the enquiry email. GA4 gets them after consent. So set these links in the profile:

- **Website:** `https://www.eastyorkshirerenovation.com/?utm_source=google&utm_medium=organic&utm_campaign=gbp`
- **Appointment link:** `https://www.eastyorkshirerenovation.com/damp-proofing/book-a-survey/?utm_source=google&utm_medium=organic&utm_campaign=gbp-booking`
- **Post buttons:** `...&utm_campaign=gbp-post`

## 9. Which page each kind of searcher should land on

| Searcher | Link to |
|---|---|
| Profile website button | Homepage (it covers all services) |
| Appointment / booking | `/damp-proofing/book-a-survey/` |
| Damp-focused posts | The damp service or guide page |
| Renovation posts | The case study, or `/bathroom-installs.html` / `/kitchen-installs.html` |
