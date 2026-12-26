# East Yorkshire Renovation: working guide for Grok

Last updated 26 December 2026. Keep this file current: whoever changes how something works changes this too.

**This repository is public.** Never put customer details, Search Console or Analytics figures, enquiry numbers, prices agreed with customers, street names or keys in it. Live figures belong in the dashboard.

## 1. The goal

£7,000 of **qualified new enquiry value in any rolling 7 days**, by 31 March 2027. That is the value of work people ask about. It is not turnover and must never be reported as income.

## 2. Who does what

| Grok | Claude Code | David |
|---|---|---|
| Improves existing pages, titles and case studies; weekly report; spots problems | Anything in section 9 | Qualifies enquiries, quotes, records results, supplies job photos and facts |

## 3. How the site works

- Static HTML on Vercel. Merging to `main` deploys to https://www.eastyorkshirerenovation.com. The apex, `http://` and `*.vercel.app` addresses redirect there with a 308.
- `node scripts/build-all.mjs` rebuilds generated pages, shared blocks, sitemaps and redirects, then fails on any critical SEO fault. Run it twice after adding a case study.
- Shared blocks sit between `<!-- site:NAME -->` markers and are overwritten on every build. Edit `scripts/lib/site.mjs`, not the page.

| To change | Edit |
|---|---|
| Phone, insurance, reviews, footer links | `scripts/data/business.mjs` |
| Price and scope block, local links on service pages | `scripts/data/service-offers.mjs` |
| Case studies | `scripts/data/projects.mjs` |
| Local pages (`/areas/place/service/`) | `scripts/data/local-services.mjs`, and `local-priority.mjs` for hand-written sections |
| Damp pages, guides, estimate page, privacy | the matching `scripts/build-*.mjs` |
| Kitchens, bathrooms, plastering, garages, conservatories, orangeries, water, homepage, contact | the HTML file itself |

## 4. Priority services and their pages

1. Damp: `/damp-proofing/`, `/damp-proofing/book-a-survey/`
2. Garage conversions: `/garage-conversions/`
3. Conservatories: `/conservatory-transformations/`
4. Bathrooms: `/bathroom-installs.html`
5. Kitchens: `/kitchen-installs.html`
6. Orangeries: `/orangeries/`
7. Water treatment: `/water-treatment.html`
8. Full renovations: `/full-house-renovations.html`

### One page per search

Audited 26 December 2026: no place has both `/areas/place/service/` and `/service/place/`. Each pair has one address. Keep it that way.

| Search | Page |
|---|---|
| Orangeries Beverley / Hull | `/orangeries/beverley/`, `/orangeries/hull/` |
| Garage conversions Hull / Goole | `/garage-conversions/hull/`, `/garage-conversions/goole/` |
| Garage conversions Beverley | `/areas/beverley/garage-conversions/` |
| Conversion specialists Pocklington | `/areas/pocklington/loft-conversions/` |
| Plasterers Hull | `/plastering.html` |
| Plastering Anlaby | `/areas/anlaby/plastering/` |
| Bathroom renovations Hull | `/bathroom-installs.html` |
| Kitchen installation Hull | `/kitchen-installs.html` |
| Damp proofing Hull / Beverley / Scunthorpe / Grimsby | `/damp-proofing/<place>/` |
| Loft conversions Grimsby / Scunthorpe | `/areas/<place>/loft-conversions/` |
| Orangery cost | `/guides/orangery-cost-build-time-and-planning/` |

## 5. Enquiry routes

| Route | Page | Use it for |
|---|---|---|
| Free estimate, up to 5 photos | `/free-estimate/` | Every renovation or conversion |
| Damp survey £119, landlord report £99 | `/damp-proofing/book-a-survey/` | Anything about damp or mould |
| Free water assessment | `/water-treatment.html#water-assessment-form` | Softeners and filtration |
| Short contact form | `/contact.html` | People who want something simpler |
| Phone and WhatsApp | everywhere | Added to the dashboard by hand |

Link to a form with the service and place after the `#`, for example `/free-estimate/#estimate-form?service=garage-conversion&area=Goole`. Service names are the keys in `api/_lib/services.js`. **Don't use `?service=` in the address:** it once created about 4,000 near-identical links for Google to crawl.

Wording rules: an estimate is an initial view by a person, never a quotation or structural advice. Survey dates are requests until David confirms. Nothing is paid on the website. Concept images are always labelled.

## 6. Dashboard

https://www.eastyorkshirerenovation.com/admin/ (David only). Sign-in is a one-time link sent to the business inbox. It covers every enquiry with its source, value, visit, quote, result, payments, photos and history.

David's routine: open new enquiries, choose Qualified or Not suitable, correct the value, set a follow-up date, then record the visit, quote and result. An email at about 6:30am lists what's due, and on Mondays the week's totals.

### Figures for Grok

David makes a reporting key at the bottom of the dashboard. Then:

`GET https://www.eastyorkshirerenovation.com/api/report` with the header `Authorization: Bearer <key>`

It returns totals only, with no names, contact details or messages. Keep the key out of this repository.

### What the figures mean

| Term | Meaning |
|---|---|
| Enquiry | A form sent, or a call or message David added. Clicks on phone and WhatsApp links are never enquiries |
| Repeat | Same phone or email, same kind of work, within 60 days, first job still open: joined to the first enquiry and not counted again |
| Qualified | David decided it is a real job the business wants. Nothing qualifies automatically |
| Qualified value | Sum of the values of qualified enquiries **received** in the period |
| Value source | Fixed price (high confidence) · David's own figure (high) · bottom of the customer's budget band (medium) · published typical or lowest guide price (low) · none |
| Quoted | Quotes dated in the period, after any survey fee deduction |
| Quote win rate | Won ÷ (won + lost), quoted jobs decided in the period |
| Expected revenue | Open quotes × win rate. Hidden until 5 quotes are decided |
| Contracted | Agreed value of jobs marked won, after any survey fee deduction |
| Received | Payments David recorded, including survey fees |
| Today, 7 and 28 days | London calendar days including today |

Tests and spam are left out of everything. A test has a name starting `TEST` or an address at example.com.

### Google Analytics and Meta Pixel (only after cookie consent)

| Event | When |
|---|---|
| `generate_lead` with `form_type` general, damp, water or estimate | A form was accepted by the server |
| `contact` with `method` phone, whatsapp or email | A link was tapped: interest only |
| `cta_click` with `cta_target` | A form button was tapped: interest only |

Booked surveys, qualified leads and accepted quotes are recorded in the dashboard only and aren't sent to Google or Meta. Analytics always undercounts, because it misses everyone who declines cookies. The dashboard is the record of enquiries.

## 7. Improving pages safely

- Improve an existing page before thinking about a new one. Don't create batches of location pages.
- Change one page's title or description, then leave it 4 weeks before judging it.
- Never delete, redirect or noindex a page without checking its clicks, impressions, links and what the searcher wanted.
- Never invent reviews, ratings, qualifications, jobs, prices, guarantees or places. No star ratings in structured data.
- Published prices: damp survey £119, landlord report £99, typical bathroom about £6,000, average kitchen about £8,500, water packages £1,795 to £4,495. Everything else is a UK guide range and must say so. A new price needs David's agreement.
- Damp guarantees are "up to 30 years, depending on the treatment", and nothing else.
- AI images carry the "Concept image" label and are never described as our work.
- Write plainly in British English with facts a local homeowner can use.

### Publishing a case study

1. Get from David: the work, the town, real photos, and permission. Duration, price and quotes only if he confirms them.
2. Resize photos, remove EXIF and GPS, and check for faces, number plates, house numbers and documents.
3. Add it to `scripts/data/projects.mjs` (the rules are at the top). No street or customer names.
4. Run `node scripts/build-all.mjs` twice, look at the page on a phone, open a pull request.

### Reviews

Add real ones to `REVIEWS` in `scripts/data/business.mjs`, worded exactly as on Google, first name and initial only.

## 8. Weekly report (Mondays)

1. Qualified value for the last 7 days against £7,000, and the 7 days before.
2. Enquiries received, qualified, waiting, and not suitable.
3. Quotes sent, won and lost; contracted value; money received. Keep these separate.
4. Where enquiries came from, and which services and first pages brought them.
5. Search Console, 28 days against the previous 28: clicks, impressions, and the pages in section 4.
6. What changed on the site, and one to three things to do next.
7. Overdue follow-ups for David, and anything wrong in "Is the data complete?".

Say "not known" where data is missing. Don't claim a ranking, enquiry or sale that isn't in the data.

## 9. Leave these to Claude Code

Anything in `api/`, `admin/`, `vercel.json`, `assets/js/`, consent and tracking, redirects, structured data, the build scripts, storage, secrets, and online payments.

## 10. Deploying and undoing

1. Branch, change, `npm test`, `node scripts/build-all.mjs`, pull request, check the preview, merge.
2. Check the live page, and `/sitemap.xml` if pages were added.
3. To undo: `git revert -m 1 <merge commit>` in a new pull request, or in Vercel choose the previous deployment and "Instant Rollback". Neither touches stored enquiries.

Enquiries and photos live in the private Vercel Blob store `eyr-enquiry-photos` (London). Never delete or empty it. Download a CSV from the dashboard each month as a backup.

Secrets in Vercel (production): `SENDGRID_API_KEY`, `TO_EMAIL`, `FROM_EMAIL`, `BLOB_READ_WRITE_TOKEN`, `CRM_SECRET` (changing it signs David out), `CRON_SECRET`. Preview deployments have no store: forms there send email only.

## 11. Known limits

- The business inbox, calls and WhatsApp aren't connected. David adds those by hand.
- Search Console and Analytics aren't connected to the dashboard.
- Online payment for surveys isn't built. It needs a payment account and agreed refund terms.
- No concept image generator. Concepts are made and sent by a person.
- The store suits up to a few thousand enquiries. Beyond that, move `api/_lib/store.js` to a database.
- No genuine photos yet of orangeries, conservatories, garden rooms, water treatment or damp surveys.
