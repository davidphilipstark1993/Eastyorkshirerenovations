# Eastyorkshirerenovations

Static site for eastyorkshirerenovation.com, hosted on Vercel. Forms post
to the serverless functions in `api/`.

## Making changes

- **Owner facts** (phone, WhatsApp, reviews, credentials, reply time,
  Google/social links): edit `scripts/data/business.mjs`. Anything left
  `null` is not shown on the site.
- **Header, footer, cookie/tracking script, business JSON-LD**: edit
  `scripts/lib/site.mjs`. These are stamped into every page.
- **Damp pages, guides, projects, About, privacy, 404**: edit the matching
  `scripts/build-*.mjs` or `scripts/data/*` file.

Then rebuild and commit:

```
node scripts/build-all.mjs
```

Other pages are plain HTML and can be edited directly; leave the
`<!-- site:NAME -->` blocks alone, as they are overwritten on the next build.

Search the source for `TODO(owner)` to find information still needed.

## Local area pages

Everything under `/areas/` (hubs for each town and village, service pages
such as `/areas/swanland/bathroom-fitting/`, and regional hubs) is generated
by `scripts/build-local-pages.mjs` from the location registry
(`scripts/data/locations.json`) and the service registry
(`scripts/data/local-services.mjs`). Each page passes a quality gate before
it is written. See `docs/seo/hyperlocal/MAINTENANCE.md` for how to add
places, services and case studies, and `docs/seo/hyperlocal/STATS.md` for
the current numbers.

## Enquiries, dashboard and handover

`docs/GROK-HANDOVER.md` explains the enquiry forms, the private dashboard at
`/admin/`, what each figure means, publishing rules and how to undo a
release. Run `npm test` after touching `api/` or `admin/`.

If you change `api/_lib/store.js` or update `@vercel/blob`, also run
`tests/store-live.mjs` (instructions at the top): the real store has caught
faults that the folder used by `npm test` can't.
