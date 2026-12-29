# Quotes, invoices and contracts in the EYR admin

Everything lives in the existing dashboard at `/admin/` (one-time sign-in link to the business inbox). No new paid services: storage is the existing private Vercel Blob store, email is the existing SendGrid sender (`FROM_EMAIL`), PDFs are made with the free `pdf-lib` library, and reminders run in the existing 6:30am daily job (`/api/daily`).

## Quotes

1. **Make a quote**: open an enquiry and press **Create a quote** (customer details are copied across), or use **New quote** on the Quotes tab.
2. **Fill it in**: lines (description, quantity, unit, price each), VAT (20% only works once a VAT number is in Settings, otherwise choose No VAT), how many days it's valid (default 30), notes, what's not included, and optional payment stages that add up to 100%.
3. **Send it**: **Save and email to customer** emails a branded PDF and a private link from the business address. The enquiry's quote amount and date are filled in, so the weekly figures and the £7,000 target stay current.
4. **Watch it**: the quote shows *Sent*, *Opened (page)* (the customer opened the link, the reliable signal), *Opened (email)* (their email app loaded our image, which Apple Mail does automatically, so treat it as a hint), then *Accepted*, *Declined* or *Expired*.
5. **When it's accepted**: the customer typed their name and ticked the box (time and IP address recorded). That is acceptance of the quotation, not a contract: press **Confirm the job** to mark the enquiry won, then agree the start date and terms in writing.

Follow-ups go 3, 7 and 14 days after sending unless the quote is accepted, declined, expired, paused, or you press **Customer replied**. Each automated email has a link for the customer to stop reminders.

### Automated emails: dry run first

Automated emails start in **dry run**: each morning the system works out what it would send, emails David a list, and shows the full emails under **Quotes > Automated emails**. Nothing goes to customers. Once a dry run has at least one email and David has read it, **Turn on live sending** switches it on. **Stop live sending** goes back to dry run at any time. Every email (and every dry-run email) is in the **Email log**.

## Settings

Business details, VAT number, sign-off name, where replies go, bank details (stored in the private store, never in the code), quote validity, and the wording of every email. Placeholders such as `{firstName}` and `{link}` are filled in; `{link}` must stay in every email.

## Customer links

Links look like `/doc/#t=<random>`. They contain no customer details, aren't sent to our server in the page address, and stop working on the date shown (quote validity plus 60 days by default). You can change the date, make a new link (the old one stops), or turn the link off.

## Backups and undoing

- **Download a full backup** (Quotes tab, Email log section) saves every enquiry, quote, setting and email log entry as one JSON file. Do this before any big change.
- Nothing here changes existing enquiries except adding the quote amount and outcome when you send or confirm a quote, exactly as typing them by hand would. New data lives in new folders (`quotes/`, `settings/`, `sendlog/`, `automation/`, `links/`), so reverting the code leaves enquiries untouched.

## Tests

`npm test` runs the API tests. `node tests/e2e-docs.mjs <folder>` walks through a quote in a real browser and saves screenshots and the PDF.
