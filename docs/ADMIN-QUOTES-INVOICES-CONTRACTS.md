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

## Invoices

1. **Make an invoice**: open an accepted quote and press **Invoice the full amount** or **Invoice: <stage>** (for example the 25% deposit), or use **New invoice** on the Invoices tab for anything else.
2. **Check it and send it**: change the heading, lines and payment terms (default 14 days) while it's a draft, then **Save and email to customer**. It sends a PDF and a private link with your bank details and the invoice number as the payment reference. Sending needs bank details in Settings. Amounts are locked once sent: cancel it and make a new one if they're wrong.
3. **Record payments**: open the invoice, enter the amount and date, and press **Record payment**. Part payments show as *Part paid*; the invoice becomes *Paid* when the balance reaches £0. Each payment is also added to the enquiry, so "Money received" on the Enquiries tab includes it.
4. **Reminders**: unpaid invoices get reminders 3 days before the due date, on the due date, then 7, 14 and 30 days overdue, getting firmer each time. They stop when the invoice is paid, cancelled or paused, or the customer presses stop. Only the latest one due is sent, never a backlog.
5. **Late payment interest**: for **business** customers (tick "This customer is a business"), the 14 and 30 day reminders mention statutory interest at 8% above the Bank of England base rate under the Late Payment of Commercial Debts (Interest) Act 1998. That Act doesn't apply to homeowners, so their reminders don't mention it. Charging a homeowner interest needs a term in your contract agreeing it.

### Numbers

Quotes and invoices are numbered by the day they're issued: **20261229** for the first that day, then **20261229/2**, **20261229/3** and so on. Quotes and invoices are counted separately, so a quote and an invoice can both be 20261229. A draft starts with the day it was made, and takes the day it's emailed (or marked as sent) if that's later. Numbers are never reused, and cancelled invoices keep theirs. PDF file names use a dash in place of the slash (20261229-2.pdf).

### Logo and standard payment terms

- **Logo:** the logo (assets/img/logo-eyr.jpg) is at the top of every quote, invoice and contract PDF, on the customer's quote/invoice page, and at the top of every email to customers: quotes, invoices, automatic follow-ups and reminders, and the enquiry acknowledgement. Emails load it from the website, so email apps that block images show the text as normal.
- **Standard payment terms:** in Settings, under Quotes, set **Standard payment terms** (text) and **Standard payment stages** (one per line, e.g. `Deposit 10%`, adding up to 100%). Every new quote starts with them; change them on any quote without affecting Settings or other quotes. Quotes already made keep their own terms. The terms show under "Payment terms" on the quote PDF and the customer's page.

### Changing a quote's status by hand

Every quote that isn't a confirmed job has a **Status** box near the top. Pick **Sent**, **Accepted** or **Declined**, the date, and for accepted or declined how they told you (phone, email, in person) and any reason, then press **Change status**. Nothing is emailed.

- From a draft, Accepted or Declined marks it as sent on that date first (it gets that day's number).
- Accepted and Declined stop follow-ups. Sent puts a quote that was accepted or declined back to open.
- An accepted quote can't be changed once it's invoiced, has a contract record, or the job is confirmed.
- Opened and Expired are worked out automatically.
- API: `{"action":"quote-status","id":"q_…","to":"sent"|"accepted"|"declined","on":"YYYY-MM-DD","how":"phone"|"email"|"person"|"other","reason":"…"}`.

### Converting a quote into an invoice

Once a quote is **Accepted**, its panel shows **Convert to an invoice**: **Invoice the full amount**, or one button per payment stage (for example "Invoice: Deposit (10%)"). That makes a draft invoice with the customer, work and amounts filled in, linked to the quote, for you to check and send.

### Deleting

- **Quotes:** drafts, and sent quotes that weren't accepted (sent, opened, expired or declined), can be deleted from the quote panel (**Delete this quote**, then confirm). The customer's link stops working, follow-ups stop, and the enquiry's quote figure is cleared with a note in its history. Accepted quotes, and any quote with an invoice or contract record made from it, can't be deleted. API: `{"action": "quote-delete", "id": "q_..."}`.
- **Invoices:** only drafts can be deleted. A sent invoice is **cancelled** instead, so its number stays on record, as accounting rules (and HMRC, if VAT registered) expect.

### Quotes sent some other way

Open the draft, then **Already sent it another way? Mark as sent without emailing**, enter the date it was sent, and press **Save and mark as sent**. The quote is numbered for that date, marked *Sent*, given a customer link, and the enquiry shows it as quoted on that date. Follow-ups run from that date as normal (only the latest one due is sent, and only once live sending is on). Nothing is emailed. Through the API: `{"action": "quote-mark-sent", "id": "q_...", "sentOn": "2026-12-17"}`.

## JCT contracts

1. **Library**: upload your own purchased JCT contract PDFs (Contracts tab), for example Minor Works, Intermediate or Home Owner/Occupier. They're stored privately and only you can download them. JCT wording is copyright, so the site never writes it.
2. **Contract record**: open an accepted quote and press **Create a contract record**. The customer (employer), your legal name (contractor), the site, the works, the contract sum and the payment stages are filled in from the quote. Choose the form, and add start, completion and signed dates.
3. **Particulars summary**: the **Contract particulars summary (PDF)** lists those details for you to copy into the JCT form. It says plainly that it isn't a contract and contains no JCT terms.
4. **Signing**: get the JCT form signed as you normally would, then upload the signed copy and set the status to *Signed* (it needs the signed date). Online e-signing (DocuSign, Adobe Acrobat Sign and others) is paid and isn't connected; it can be added later if you want it.
5. **Status**: Being prepared, Sent for signing, Signed, Work in progress, Complete, Cancelled. Records with a signed copy can't be deleted, only cancelled.

## Settings

Business details, the legal name shown on invoices (a sole trader trading under a business name must show their own name), VAT number, sign-off name, where replies go, bank details (stored in the private store, never in the code), quote validity, and the wording of every email. Placeholders such as `{firstName}` and `{link}` are filled in; `{link}` must stay in every email.

## Customer links

Links look like `/doc/#t=<random>`. They contain no customer details, aren't sent to our server in the page address, and stop working on the date shown (quote validity plus 60 days by default). You can change the date, make a new link (the old one stops), or turn the link off.

## Backups and undoing

- **Download a full backup** (Quotes tab, Email log section) saves every enquiry, quote, invoice, contract record, setting and email log entry as one JSON file. Uploaded contract PDFs aren't in it: download those from the Contracts tab. Do this before any big change.
- Nothing here changes existing enquiries except adding the quote amount and outcome when you send or confirm a quote, exactly as typing them by hand would. New data lives in new folders (`quotes/`, `settings/`, `sendlog/`, `automation/`, `links/`), so reverting the code leaves enquiries untouched.

## Tests

`npm test` runs the API tests. `node tests/e2e-docs.mjs <folder>` walks through a quote in a real browser and saves screenshots and the PDF.

## API access for assistants (Cocka)

The dashboard can be used by an assistant with an **admin API key** instead of the emailed sign-in link.

1. Sign in to /admin/, open **Settings**, and under **API access for assistants** press **Make a new key** (name: Cocka).
2. Copy the key straight away: it is shown once and only a hash of it is stored. Put it into the assistant's secure settings, not a chat or an email.
3. The assistant sends it with every request, as either of these headers:
   - `Authorization: Bearer eyr_admin_...`
   - `x-eyr-admin-key: eyr_admin_...`
4. With the key it can do everything the signed-in dashboard can: `GET /api/admin` returns enquiries, quotes, invoices and contracts, and `POST /api/admin` with a JSON body (`{"action": "edit", "id": "EYR-...", "edits": {...}}`, `{"action": "quote-create", ...}` and so on) makes changes. That includes sending quotes and invoices to customers.
5. Keys can't make, replace or turn off keys, or change sign-in: that needs the emailed link. Every request made with a key is listed under **What keys have done**, and enquiry changes are marked with the key's name in the enquiry's history.

Making a key with the same name replaces the old one at once. **Turn off** stops a key immediately. Up to 5 keys can exist, one per assistant. Wrong keys are refused (they never fall back to a signed-in session), and repeated wrong keys are blocked for 10 minutes.

The **reporting key for Grok** (`eyr_...`, Enquiries tab) is separate. It only reads totals and can't open the dashboard.
