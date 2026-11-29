/**
 * Real completed projects only. Never invent a project, customer, location,
 * cost, timescale or image here — add an entry only once you have genuine
 * details/photos to back it up.
 *
 * Shape of a project:
 * {
 *   slug: string,              // becomes /projects/<category>/<slug>/
 *   category: string,          // must be a key in CATEGORIES below
 *   title: string,
 *   location: string,          // plain text, e.g. "Hessle"
 *   locationLink: { label, href } | null,   // link to a matching /areas or town page, if one exists
 *   service: { label, href },  // link to the relevant service page
 *   images: {
 *     before: [{ src, alt }],  // src WITHOUT extension, e.g. "/assets/img/project/foo" (both .jpg + .webp must exist)
 *     during: [{ src, alt }],
 *     after:  [{ src, alt }],
 *   },
 *   summary: string,           // one-line standfirst
 *   metaDescription?: string,  // optional; use when summary + suffix would pass ~160 chars
 *   workCompleted: string,     // what was actually done — genuine only
 *   outcome: string,           // the result, in the customer's/site's own words
 *   materials: string[] | null,  // optional
 *   heading: string,           // descriptive H1, e.g. "Hessle bathroom with a walk-in shower"
 *   seoTitle: string,          // <title>, under 60 characters
 *   problem: string | null,    // what the customer came to us with - only if known
 *   found: string | null,      // what we found on the first visit - only if known
 *   priceBand: string | null,  // e.g. "£8,000-£10,000" - only if the owner confirms it
 *   duration: string | null,   // time on site - only if confirmed
 *   quote: { text, name } | null, // the customer's own words - only with their permission
 *   related: [{ label, href }], // related service pages
 *   faqs: [{ q, a }] | null,   // optional, project-specific FAQs
 * }
 */

export const CATEGORIES = {
  "orangeries": { label: "Orangeries", serviceHref: "/orangeries/" },
  "conservatory-transformations": { label: "Conservatory Transformations", serviceHref: "/conservatory-transformations/" },
  "garden-rooms": { label: "Garden Rooms", serviceHref: "/garden-rooms/" },
  "garage-conversions": { label: "Garage Conversions", serviceHref: "/garage-conversions/" },
  "outdoor-kitchens": { label: "Outdoor Kitchens", serviceHref: "/outdoor-kitchens/" },
  "bathrooms": { label: "Bathroom Installs", serviceHref: "/bathroom-installs.html" },
  "kitchens": { label: "Kitchen Installs", serviceHref: "/kitchen-installs.html" },
  "full-house-renovations": { label: "Full House Renovations", serviceHref: "/full-house-renovations.html" },
};

// Migrated from the existing, already-published case studies on /work.html.
// Only fields that were already stated there are carried across; cost and
// timescale are left null (that page flagged them as unconfirmed too).
export const projects = [
  {
    slug: "hessle-bathroom-renovation",
    category: "bathrooms",
    title: "Hessle bathroom renovation",
    location: "Hessle",
    locationLink: { label: "Hessle", href: "/hessle.html" },
    service: { label: "Bathroom Installs", href: "/bathroom-installs.html" },
    images: {
      before: [],
      during: [],
      after: [{ src: "/assets/img/project/bathroom-finished-hessle", alt: "Finished bathroom renovation in Hessle" }],
    },
    summary: "A bright, fully tiled bathroom with a modern walk-in shower enclosure.",
    workCompleted: "Full bathroom refit with marble-effect tiling and a walk-in shower.",
    outcome: "A bright, fully tiled bathroom with a modern walk-in shower enclosure.",
    materials: ["Marble-effect wall and floor tiling", "Walk-in shower enclosure"],
    heading: "Hessle bathroom with marble-effect tiling and a walk-in shower",
    seoTitle: "Hessle Bathroom Renovation with Walk-in Shower | EYR",
    // TODO(owner): add the customer's problem, what we found, the time on site,
    // a price band and (with permission) a customer quote, if known.
    problem: null,
    found: null,
    duration: null,
    priceBand: null,
    quote: null,
    related: [{ label: "Bathroom Installs", href: "/bathroom-installs.html" }, { label: "Plastering", href: "/plastering.html" }],
    faqs: null,
  },
  {
    slug: "hull-bathroom-renovation",
    category: "bathrooms",
    title: "Hull bathroom renovation",
    location: "Hull",
    locationLink: { label: "Hull", href: "/hull.html" },
    service: { label: "Bathroom Installs", href: "/bathroom-installs.html" },
    images: {
      before: [{ src: "/assets/img/project/bathroom-before-hull", alt: "Bathroom strip-out before renovation, Hull" }],
      during: [],
      after: [{ src: "/assets/img/project/bathroom-finished-hull", alt: "Finished bathroom renovation in Hull" }],
    },
    summary: "A dated bathroom rebuilt into a modern space with a dark vanity unit and glass shower screen.",
    workCompleted: "Complete strip-out to bare floorboards, followed by a full retile and refit.",
    outcome: "A dated bathroom rebuilt into a modern space with a dark vanity unit and glass shower screen.",
    materials: ["Full retile", "Dark vanity unit", "Glass shower screen"],
    heading: "Hull bathroom stripped back to the floorboards and rebuilt",
    seoTitle: "Hull Bathroom Renovation: Full Strip-out and Refit | EYR",
    // TODO(owner): add the customer's problem, what we found, the time on site,
    // a price band and (with permission) a customer quote, if known.
    problem: null,
    found: null,
    duration: null,
    priceBand: null,
    quote: null,
    related: [{ label: "Bathroom Installs", href: "/bathroom-installs.html" }, { label: "Full House Renovations", href: "/full-house-renovations.html" }],
    faqs: null,
  },
  {
    slug: "cottingham-kitchen-renovation",
    category: "kitchens",
    title: "Cottingham kitchen renovation",
    location: "Cottingham",
    locationLink: { label: "Cottingham", href: "/cottingham.html" },
    service: { label: "Kitchen Installs", href: "/kitchen-installs.html" },
    images: {
      before: [],
      during: [],
      after: [{ src: "/assets/img/project/kitchen-finished", alt: "Finished kitchen renovation in Cottingham" }],
    },
    summary: "A bright, modern kitchen with plenty of storage and worktop space.",
    workCompleted: "New shaker-style cabinetry, marble-effect worktops and integrated appliances.",
    outcome: "A bright, modern kitchen with plenty of storage and worktop space.",
    materials: ["Shaker-style cabinetry", "Marble-effect worktops", "Integrated appliances"],
    heading: "Cottingham kitchen with shaker units and marble-effect worktops",
    seoTitle: "Cottingham Kitchen Renovation, Shaker Style | EYR",
    // TODO(owner): add the customer's problem, what we found, the time on site,
    // a price band and (with permission) a customer quote, if known.
    problem: null,
    found: null,
    duration: null,
    priceBand: null,
    quote: null,
    related: [{ label: "Kitchen Installs", href: "/kitchen-installs.html" }, { label: "Electrical work", href: "/electrical.html" }],
    faqs: null,
  },
  // Added 24 Nov 2026 from real photos already on the site. Everything below
  // describes only what the photos show; the rest is left null for the owner.
  {
    slug: "howden-bathroom-renovation",
    category: "bathrooms",
    title: "Howden bathroom renovation",
    location: "Howden",
    locationLink: { label: "Howden, East Yorkshire", href: "/howden.html" },
    service: { label: "Bathroom Installs", href: "/bathroom-installs.html" },
    images: {
      before: [],
      during: [],
      after: [
        { src: "/assets/img/project/bathroom-howden-basin", alt: "Bathroom with grey stone-effect wall and floor tiles, a black vanity unit and a close-coupled toilet" },
        { src: "/assets/img/project/bathroom-finished-howden", alt: "Black-framed mirror cabinet and matt black basin tap against large grey stone-effect wall tiles" },
      ],
    },
    summary: "A dark, modern bathroom with large grey stone-effect tiles on the walls and floor, a black vanity unit and matt black fittings.",
    metaDescription: "Bathroom refit in Howden, East Yorkshire: grey stone-effect wall and floor tiles, a black vanity unit and matt black fittings. Photos of the finished room.",
    workCompleted: "Bathroom refit with large-format grey stone-effect tiles on the walls and floor, a black vanity unit with a white basin, a close-coupled toilet, a black-framed mirror cabinet and a wall extractor fan.",
    outcome: "A dark, modern bathroom with large grey stone-effect tiles on the walls and floor, a black vanity unit and matt black fittings.",
    materials: ["Large-format grey stone-effect wall and floor tiles", "Black vanity unit with white basin", "Matt black basin tap", "Black-framed mirror cabinet", "Wall extractor fan"],
    heading: "Howden bathroom with grey stone-effect tiles and black fittings",
    seoTitle: "Howden Bathroom Renovation, Stone-Effect Tiles | EYR",
    // TODO(owner): the customer's problem, what we found, time on site, a price
    // band, before/during photos and (with permission) a customer quote.
    problem: null,
    found: null,
    duration: null,
    priceBand: null,
    quote: null,
    related: [{ label: "Bathroom renovations", href: "/bathroom-installs.html" }, { label: "Electrical work", href: "/electrical.html" }],
    faqs: null,
  },
  {
    slug: "cherry-burton-ensuite-renovation",
    category: "bathrooms",
    title: "Cherry Burton ensuite renovation",
    location: "Cherry Burton",
    locationLink: { label: "Cherry Burton, near Beverley", href: "/beverley.html" },
    service: { label: "Bathroom Installs", href: "/bathroom-installs.html" },
    images: {
      before: [],
      during: [],
      after: [{ src: "/assets/img/project/ensuite-cherry-burton", alt: "Ensuite shower enclosure with an electric shower, wave-pattern feature tiles and a sliding glass door" }],
    },
    summary: "A compact ensuite with a fully tiled shower enclosure, an electric shower and a wave-pattern feature wall.",
    metaDescription: "Ensuite renovation in Cherry Burton, near Beverley: a tiled shower enclosure, electric shower and wave-pattern feature wall. Photos of the finished room.",
    workCompleted: "Ensuite refit with a shower tray and sliding glass door, an electric shower, wave-pattern feature tiles on the back wall of the shower, tiled side walls and a new basin.",
    outcome: "A compact ensuite with a fully tiled shower enclosure, an electric shower and a wave-pattern feature wall.",
    materials: ["Electric shower", "Shower tray with sliding glass door", "Wave-pattern feature wall tiles", "Basin"],
    heading: "Cherry Burton ensuite with an electric shower and feature tiling",
    seoTitle: "Cherry Burton Ensuite Renovation, Near Beverley | EYR",
    // TODO(owner): the customer's problem, what we found, time on site, a price
    // band, before/during photos and (with permission) a customer quote.
    problem: null,
    found: null,
    duration: null,
    priceBand: null,
    quote: null,
    related: [{ label: "Bathroom renovations", href: "/bathroom-installs.html" }, { label: "Renovations in Beverley", href: "/beverley.html" }],
    faqs: null,
  },
  {
    slug: "loft-room-renovation",
    category: "full-house-renovations",
    title: "Loft room renovation",
    location: "East Yorkshire",
    locationLink: { label: "East Yorkshire", href: "/east-riding.html" },
    service: { label: "Full House Renovations", href: "/full-house-renovations.html" },
    images: {
      before: [{ src: "/assets/img/project/loft-before", alt: "Loft space before renovation, East Yorkshire" }],
      during: [],
      after: [
        { src: "/assets/img/project/loft-finished", alt: "Finished loft room renovation, East Yorkshire" },
        { src: "/assets/img/project/loft-finished-2", alt: "Finished loft room renovation, second view" },
      ],
    },
    summary: "A bright, carpeted loft room with a Velux window, ready to use as a bedroom or study.",
    workCompleted: "Full plastering, decorating and carpet fit to convert a bare loft space into a usable room.",
    outcome: "A bright, carpeted loft room with a Velux window, ready to use as a bedroom or study.",
    materials: ["Plastering", "Decorating", "Carpet", "Velux window"],
    heading: "A bare loft turned into a usable bedroom or study",
    seoTitle: "Loft Room Renovation, East Yorkshire | EYR",
    // TODO(owner): add the customer's problem, what we found, the time on site,
    // a price band and (with permission) a customer quote, if known.
    problem: null,
    found: null,
    duration: null,
    priceBand: null,
    quote: null,
    related: [{ label: "Full House Renovations", href: "/full-house-renovations.html" }, { label: "Plastering", href: "/plastering.html" }, { label: "Decorating", href: "/decorating.html" }],
    faqs: null,
  },

  // TEMPLATE, not published (draft: true). Fill in from a real job in Beverley,
  // add the photos, then delete the draft line and run node scripts/build-all.mjs.
  {
    draft: true,
    slug: "beverley-TODO-job-type",            // e.g. "beverley-kitchen-renovation"
    category: "TODO",                      // bathrooms | kitchens | full-house-renovations | garage-conversions | ...
    title: "Beverley TODO renovation",
    location: "Beverley",
    locationLink: { label: "Beverley", href: "/beverley.html" },
    service: { label: "TODO", href: "TODO" },  // e.g. { label: "Kitchen Installs", href: "/kitchen-installs.html" }
    images: { before: [], during: [], after: [] }, // { src: "/assets/img/project/<name>" (no extension), alt: "what the photo shows" }
    summary: "TODO: one line on what the job was.",
    workCompleted: "TODO: what we actually did.",
    outcome: "TODO: the finished result.",
    materials: null,                       // ["TODO", ...]
    heading: "TODO: descriptive H1, e.g. 'Beverley kitchen with ...'",
    seoTitle: "TODO under 60 characters",
    problem: null,                         // what the customer came to us with
    found: null,                           // what we found when we opened it up
    priceBand: null,                       // only if you're happy to publish it
    duration: null,                        // days on site
    quote: null,                           // { text, name } - the customer's own words, with permission
    related: [],
    faqs: null,
  },
  // TEMPLATE, not published (draft: true). Fill in from a real job in Hull,
  // add the photos, then delete the draft line and run node scripts/build-all.mjs.
  {
    draft: true,
    slug: "hull-TODO-job-type",            // e.g. "hull-kitchen-renovation"
    category: "TODO",                      // bathrooms | kitchens | full-house-renovations | garage-conversions | ...
    title: "Hull TODO renovation",
    location: "Hull",
    locationLink: { label: "Hull", href: "/hull.html" },
    service: { label: "TODO", href: "TODO" },  // e.g. { label: "Kitchen Installs", href: "/kitchen-installs.html" }
    images: { before: [], during: [], after: [] }, // { src: "/assets/img/project/<name>" (no extension), alt: "what the photo shows" }
    summary: "TODO: one line on what the job was.",
    workCompleted: "TODO: what we actually did.",
    outcome: "TODO: the finished result.",
    materials: null,                       // ["TODO", ...]
    heading: "TODO: descriptive H1, e.g. 'Hull kitchen with ...'",
    seoTitle: "TODO under 60 characters",
    problem: null,                         // what the customer came to us with
    found: null,                           // what we found when we opened it up
    priceBand: null,                       // only if you're happy to publish it
    duration: null,                        // days on site
    quote: null,                           // { text, name } - the customer's own words, with permission
    related: [],
    faqs: null,
  },
  // TEMPLATE, not published (draft: true). Fill in from a real job in Hessle,
  // add the photos, then delete the draft line and run node scripts/build-all.mjs.
  {
    draft: true,
    slug: "hessle-TODO-job-type",            // e.g. "hessle-kitchen-renovation"
    category: "TODO",                      // bathrooms | kitchens | full-house-renovations | garage-conversions | ...
    title: "Hessle TODO renovation",
    location: "Hessle",
    locationLink: { label: "Hessle", href: "/hessle.html" },
    service: { label: "TODO", href: "TODO" },  // e.g. { label: "Kitchen Installs", href: "/kitchen-installs.html" }
    images: { before: [], during: [], after: [] }, // { src: "/assets/img/project/<name>" (no extension), alt: "what the photo shows" }
    summary: "TODO: one line on what the job was.",
    workCompleted: "TODO: what we actually did.",
    outcome: "TODO: the finished result.",
    materials: null,                       // ["TODO", ...]
    heading: "TODO: descriptive H1, e.g. 'Hessle kitchen with ...'",
    seoTitle: "TODO under 60 characters",
    problem: null,                         // what the customer came to us with
    found: null,                           // what we found when we opened it up
    priceBand: null,                       // only if you're happy to publish it
    duration: null,                        // days on site
    quote: null,                           // { text, name } - the customer's own words, with permission
    related: [],
    faqs: null,
  },
  // TEMPLATE, not published (draft: true). Fill in from a real job in Swanland,
  // add the photos, then delete the draft line and run node scripts/build-all.mjs.
  {
    draft: true,
    slug: "swanland-TODO-job-type",            // e.g. "swanland-kitchen-renovation"
    category: "TODO",                      // bathrooms | kitchens | full-house-renovations | garage-conversions | ...
    title: "Swanland TODO renovation",
    location: "Swanland",
    locationLink: { label: "Swanland", href: "/swanland.html" },
    service: { label: "TODO", href: "TODO" },  // e.g. { label: "Kitchen Installs", href: "/kitchen-installs.html" }
    images: { before: [], during: [], after: [] }, // { src: "/assets/img/project/<name>" (no extension), alt: "what the photo shows" }
    summary: "TODO: one line on what the job was.",
    workCompleted: "TODO: what we actually did.",
    outcome: "TODO: the finished result.",
    materials: null,                       // ["TODO", ...]
    heading: "TODO: descriptive H1, e.g. 'Swanland kitchen with ...'",
    seoTitle: "TODO under 60 characters",
    problem: null,                         // what the customer came to us with
    found: null,                           // what we found when we opened it up
    priceBand: null,                       // only if you're happy to publish it
    duration: null,                        // days on site
    quote: null,                           // { text, name } - the customer's own words, with permission
    related: [],
    faqs: null,
  },
  // TEMPLATE, not published (draft: true). Fill in from a real job in North Ferriby,
  // add the photos, then delete the draft line and run node scripts/build-all.mjs.
  {
    draft: true,
    slug: "north-ferriby-TODO-job-type",            // e.g. "north-ferriby-kitchen-renovation"
    category: "TODO",                      // bathrooms | kitchens | full-house-renovations | garage-conversions | ...
    title: "North Ferriby TODO renovation",
    location: "North Ferriby",
    locationLink: { label: "North Ferriby", href: "/north-ferriby.html" },
    service: { label: "TODO", href: "TODO" },  // e.g. { label: "Kitchen Installs", href: "/kitchen-installs.html" }
    images: { before: [], during: [], after: [] }, // { src: "/assets/img/project/<name>" (no extension), alt: "what the photo shows" }
    summary: "TODO: one line on what the job was.",
    workCompleted: "TODO: what we actually did.",
    outcome: "TODO: the finished result.",
    materials: null,                       // ["TODO", ...]
    heading: "TODO: descriptive H1, e.g. 'North Ferriby kitchen with ...'",
    seoTitle: "TODO under 60 characters",
    problem: null,                         // what the customer came to us with
    found: null,                           // what we found when we opened it up
    priceBand: null,                       // only if you're happy to publish it
    duration: null,                        // days on site
    quote: null,                           // { text, name } - the customer's own words, with permission
    related: [],
    faqs: null,
  },
];
