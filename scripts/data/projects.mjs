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
 *   // an image may also have a caption; without one it is labelled Before, During or After
 *   heroImage?: { src, alt },  // optional main and preview photo; default is the first "after" photo
 *   photosHeading?: string,    // optional heading for the photo section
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
  "damp-proofing": { label: "Damp Proofing", serviceHref: "/damp-proofing/" },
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
      after: [{ src: "/assets/img/project/bathroom-hull-marble-tiles", alt: "Finished bathroom renovation in Hull" }],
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
  // Address and go-ahead from the owner, 26 Dec 2026 ("1 Green Lane"; the house
  // number is left off the page). Written from his photos, Feb to Aug 2025. They
  // show the attic painted but other floors still in progress, so nothing here
  // says the whole building is finished or what it is used for.
  {
    slug: "green-lane-hull-renovation",
    category: "full-house-renovations",
    title: "Green Lane, Hull renovation",
    location: "Green Lane, Hull",
    locationLink: { label: "Green Lane, Hull", href: "/hull.html" },
    service: { label: "Full House Renovations", href: "/full-house-renovations.html" },
    heroImage: { src: "/assets/img/project/green-lane-wide", alt: "Large room at Green Lane with a row of tall arched windows, bare boards and the first stud walls going up" },
    photosHeading: "From bare shell to painted rooms.",
    images: {
      before: [{ src: "/assets/img/project/green-lane-arched-room-before", alt: "Long stripped-out room with arched windows, exposed ceiling timbers and bare floorboards", caption: "The arched-window room at the start" }],
      during: [
        { src: "/assets/img/project/green-lane-outside", alt: "Red brick upper floor of the Green Lane building with a row of tall arched windows", caption: "The building from outside, partway through the job" },
        { src: "/assets/img/project/green-lane-stud-walls", alt: "Timber stud walls dividing a large room with arched windows", caption: "New stud walls dividing the space" },
        { src: "/assets/img/project/green-lane-arched-window-first-studs", alt: "Tall arched window beside the first timber studs fixed to an old plastered wall", caption: "First studs going up beside an arched window" },
        { src: "/assets/img/project/green-lane-tall-stud-walls", alt: "Full-height timber stud walls under exposed ceiling timbers", caption: "Full-height walls framed for the new rooms" },
        { src: "/assets/img/project/green-lane-walls-insulated", alt: "Timber stud walls filled with insulation, with two door openings", caption: "Stud walls packed with insulation" },
        { src: "/assets/img/project/green-lane-arched-windows-boarded", alt: "Two tall arched windows in a newly plasterboarded room", caption: "Walls and ceiling boarded around the arched windows" },
        { src: "/assets/img/project/green-lane-attic-before", alt: "Attic room with two dormer windows and patched, stripped-back walls", caption: "The attic at the start" },
        { src: "/assets/img/project/green-lane-attic-insulated", alt: "Attic walls packed with insulation between studs around two dormer windows", caption: "Attic walls insulated" },
        { src: "/assets/img/project/green-lane-attic-boarded", alt: "Attic room lined with new plasterboard, with two dormer windows", caption: "Attic boarded" },
        { src: "/assets/img/project/green-lane-attic-plastered", alt: "Freshly plastered attic room with dormer windows", caption: "Attic plastered" },
        { src: "/assets/img/project/green-lane-round-window-plastered", alt: "Freshly plastered attic room with a small round window in the sloping ceiling", caption: "Plastered around the round window" },
        { src: "/assets/img/project/green-lane-attic-kitchen-units", alt: "Large plastered attic room with the first white kitchen units along one wall", caption: "First kitchen units in the attic" },
      ],
      after: [
        { src: "/assets/img/project/green-lane-attic-painted", alt: "Attic room painted white with two dormer windows and bare floorboards", caption: "Attic painted" },
        { src: "/assets/img/project/green-lane-round-window", alt: "Small round window set into a white painted attic ceiling", caption: "The round attic window" },
      ],
    },
    summary: "A large Hull building with tall arched windows, divided into new rooms, insulated, boarded and plastered from the bare shell up to the attic.",
    metaDescription: "Renovation at Green Lane, Hull: a large building with arched windows given new stud walls, insulation, plasterboard and plaster. Photos of each stage.",
    workCompleted: "We divided the large open rooms with timber and metal stud walls, then packed the walls and ceilings with insulation. The rooms were boarded and plastered, working around the tall arched windows and the sloping attic ceilings. In the attic, the first kitchen units went in, doors and skirting were fitted and the walls and ceilings painted.",
    outcome: "The attic has gone from stripped-out space to bright, painted rooms, with its dormer windows and small round window as the main features. Our photos follow the job up to August 2025.",
    materials: ["Timber and metal stud walls", "Wall and ceiling insulation", "Plasterboard and plaster", "Doors, frames and skirting", "Painted walls and ceilings"],
    heading: "A Hull building with arched windows, renovated from the shell",
    seoTitle: "Green Lane, Hull Building Renovation | EYR",
    // TODO(owner): what the building is now used for, the customer's problem,
    // time on site, a price band, finished photos and a quote (with permission).
    problem: null,
    found: null,
    duration: null,
    priceBand: null,
    quote: null,
    related: [{ label: "Full House Renovations", href: "/full-house-renovations.html" }, { label: "Plastering", href: "/plastering.html" }, { label: "Joinery", href: "/joinery.html" }, { label: "Renovations in Hull", href: "/hull.html" }],
    faqs: null,
  },

  // Photos: the owner's "Dormer" folder, Dec 2024 to Feb 2025 (supplied 26 Dec
  // 2026), plus the fitted shower room from his "bathroom" folder. The walls are
  // still bare plaster in all of them, so nothing here says it is decorated. The red-tiled dormer in the same folder is a different house.
  {
    slug: "loft-room-renovation",
    category: "full-house-renovations",
    title: "Loft conversion with a shower room",
    location: "East Yorkshire",
    locationLink: { label: "East Yorkshire", href: "/east-riding.html" },
    service: { label: "Loft Conversions", href: "/loft-conversions/" },
    heroImage: { src: "/assets/img/project/loft-conversion-wide", alt: "Loft with sloping ceilings, two roof windows and a newly boarded floor during conversion" },
    photosHeading: "From open joists to a fitted shower room.",
    images: {
      before: [{ src: "/assets/img/project/loft-shower-bare-joists", alt: "Open loft with the floor joists and insulation exposed and two roof windows", caption: "The start: open joists and insulation" }],
      during: [
        { src: "/assets/img/project/loft-shower-floor-boarded", alt: "Loft floor boarded over, with pipework in place and an opening for the stairs", caption: "Floor down, pipework through for the shower room" },
        { src: "/assets/img/project/loft-shower-stud-walls", alt: "Timber stud walls dividing a loft into separate rooms", caption: "Stud walls dividing the space" },
        { src: "/assets/img/project/loft-roof-windows", alt: "Two roof windows fitted in a dark tiled roof on a brick house", caption: "Roof windows from the outside" },
      ],
      after: [
        { src: "/assets/img/project/loft-shower-room-door-hung", alt: "Plastered loft room with a roof window, new skirting and a boarded oak-style door", caption: "Plastered room with skirting fitted and the door hung" },
        { src: "/assets/img/project/loft-shower-room-plastered", alt: "Loft shower room at the plastered stage with a roof window and shower tray", caption: "Shower room plastered, with the tray in place" },
        { src: "/assets/img/project/loft-shower-room-fitted", alt: "Loft shower room with a black and white checked floor, glass shower enclosure, toilet, small basin and chrome towel rail under a roof window", caption: "The same shower room fitted out" },
      ],
    },
    summary: "One open loft divided into two rooms with a shower room between them, each lit by a roof window.",
    metaDescription: "Loft conversion in East Yorkshire: an open loft divided into two rooms and a shower room, with new floors, stud walls and plastering. Photos of each stage.",
    workCompleted: "We insulated and boarded the floor, ran the pipework for a shower room, then built stud walls to divide the loft around a small landing at the top of the stairs. The new walls were boarded and plastered, and the skirting, door frames and doors followed. In the shower room we fitted a glass enclosure, a toilet, a small basin, a chrome towel rail and a black and white checked floor.",
    outcome: "Two separate rooms and a shower room in what had been a single open space. Our photos show the shower room fitted out, with the walls plastered and ready to decorate.",
    materials: ["Insulated and boarded floor", "Timber stud walls, plasterboarded and plastered", "Roof windows", "Glass shower enclosure, toilet, basin and chrome towel rail", "Black and white checked floor", "Skirting, door frames and boarded doors"],
    heading: "An open loft turned into two rooms and a shower room",
    seoTitle: "Loft Conversion with Shower Room, East Yorkshire | EYR",
    // TODO(owner): the town, the customer's problem, what we found, time on
    // site, a price band, decorated photos and (with permission) a quote.
    problem: null,
    found: null,
    duration: null,
    priceBand: null,
    quote: null,
    related: [{ label: "Loft Conversions", href: "/loft-conversions/" }, { label: "Joinery", href: "/joinery.html" }, { label: "Plastering", href: "/plastering.html" }, { label: "Bathroom Installs", href: "/bathroom-installs.html" }],
    faqs: null,
  },

  // Address and scope from the owner, 26 Dec 2026: dormer, bathroom and an
  // under-stairs WC. Street and house number are left off the page. The rest is
  // from his photos, Aug 2024 to Jan 2025.
  {
    slug: "rear-dormer-loft-conversion",
    category: "full-house-renovations",
    title: "North Cave dormer, bathroom and WC",
    location: "North Cave, East Yorkshire",
    locationLink: { label: "North Cave", href: "/areas/north-cave/" },
    service: { label: "Loft Conversions", href: "/loft-conversions/" },
    heroImage: { src: "/assets/img/project/north-cave-dormer-wide", alt: "Back of a terraced house in North Cave with a red tile-hung dormer above a brick ground floor" },
    photosHeading: "From timber frame to finished rooms.",
    images: {
      before: [],
      during: [],
      after: [
        { src: "/assets/img/project/dormer-frame-membrane", alt: "Rear dormer under construction behind scaffolding, wrapped in membrane and battened for tiles", caption: "Dormer frame wrapped and battened" },
        { src: "/assets/img/project/north-cave-dormer-tiling", alt: "Red tiles being hung around the new dormer window", caption: "Tiles going on around the window" },
        { src: "/assets/img/project/loft-rear-dormer-tiled", alt: "Rear dormer clad in red tiles on a terraced house with a pantile roof", caption: "The finished dormer" },
        { src: "/assets/img/project/north-cave-bedroom-plastered", alt: "Freshly plastered bedroom inside the new dormer", caption: "The dormer room plastered" },
        { src: "/assets/img/project/north-cave-bedroom-finished", alt: "Finished bedroom with white walls, dark grey carpet and a radiator under the window", caption: "The same room finished" },
        { src: "/assets/img/project/north-cave-landing", alt: "White painted landing with dark carpet and a white balustrade", caption: "The landing decorated" },
        { src: "/assets/img/project/north-cave-shower-room-during", alt: "Shower room part-way through, with a toilet in place and pipework showing", caption: "Shower room part-way through" },
        { src: "/assets/img/project/north-cave-shower-room-finished", alt: "Shower room with a walk-in shower, marble-effect panels, towel rail, toilet and basin under a sloping ceiling", caption: "The finished shower room" },
        { src: "/assets/img/project/north-cave-under-stairs-wc", alt: "Toilet and basin fitted under the stairs, seen through the door from the kitchen", caption: "The WC under the stairs" },
      ],
    },
    summary: "A red-tiled rear dormer on a terraced house, with a finished bedroom inside, a new shower room upstairs and a WC fitted under the stairs.",
    metaDescription: "Rear dormer in North Cave, East Yorkshire, with a new bedroom, a walk-in shower room and a WC under the stairs. Photos from timber frame to finished rooms.",
    workCompleted: "With scaffolding up across the back of the house, we built the dormer out from the rear roof slope, wrapped the frame in a breather membrane, fixed battens and hung it with red tiles. The window, flashing and guttering went in with it. Inside, the dormer room was plastered, painted and carpeted. We also installed a new shower room upstairs and fitted a WC and basin into the space under the stairs, off the kitchen.",
    outcome: "A bright bedroom in the new dormer, a walk-in shower room on the same floor and a second toilet downstairs, in a space that is often just a cupboard.",
    materials: ["Rear dormer with red hung tiles", "White double window", "Flashing, black guttering and downpipe", "Walk-in shower with marble-effect wall panels and a glass screen", "Toilet and basin under the stairs", "Plastering, painting and carpet"],
    heading: "North Cave dormer with a new bathroom and under-stairs WC",
    seoTitle: "North Cave Dormer, Bathroom & Under-Stairs WC | EYR",
    // TODO(owner): the customer's problem, time on site, a price band and
    // (with permission) a customer quote.
    problem: null,
    found: null,
    duration: null,
    priceBand: null,
    quote: null,
    related: [{ label: "Loft Conversions", href: "/loft-conversions/" }, { label: "Bathroom Installs", href: "/bathroom-installs.html" }, { label: "Plastering", href: "/plastering.html" }, { label: "Loft conversion with a shower room", href: "/projects/full-house-renovations/loft-room-renovation/" }],
    faqs: null,
  },

  // Supplied by the owner 29 Nov 2026. Stays a draft until the before,
  // during and after photos are added; then delete the draft line.
  {
    slug: "beverley-garage-conversion",
    category: "garage-conversions",
    title: "Beverley garage conversion",
    location: "Beverley",
    locationLink: { label: "Beverley", href: "/beverley.html" },
    service: { label: "Garage Conversions", href: "/garage-conversions/" },
    images: { before: [], during: [], after: [] }, // TODO(owner): photos
    summary: "An unused garage in Beverley turned into an insulated room that can be used all year, without building an extension.",
    metaDescription: "Garage conversion in Beverley: new front wall and window, full insulation, moisture protection, electrics, plastering and flooring in 10 working days.",
    workCompleted: "We removed the garage door and built a new external wall with a window, then insulated the floor, walls and ceiling, added moisture protection and prepared the floor. Inside we built studwork, altered the electrics, plasterboarded and plastered, then fitted the flooring and skirting boards and decorated.",
    outcome: "A cold garage that had become a storage space is now a bright, warm room used as part of the house, with no change to the footprint of the property.",
    materials: null,
    heading: "Beverley garage turned into a warm, usable room",
    seoTitle: "Garage Conversion in Beverley | Case Study | EYR",
    problem: "The garage had become a storage area. The homeowners wanted a comfortable, fully insulated room they could use all year, without the cost and disruption of a traditional extension.",
    found: "Once the internal finishes came off, the floor was uneven, the existing insulation was not enough, and the room needed extra moisture protection to stay warm and dry. We talked the homeowners through this and agreed the extra work before carrying on.",
    priceBand: "£8,000–£12,000",
    duration: "10 working days",
    quote: null, // TODO(owner): customer's own words, with permission
    related: [{ label: "Garage Conversions", href: "/garage-conversions/" }, { label: "Garage conversion costs and regulations", href: "/guides/garage-conversion-cost-planning-and-regulations/" }, { label: "Plastering", href: "/plastering.html" }],
    faqs: null,
  },
  // Supplied by the owner 29 Nov 2026. Stays a draft until the photos are
  // added AND the specifics below are filled in (the cause found and the
  // treatment used). Needs a "damp-proofing" entry in CATEGORIES when published.
  {
    slug: "hull-damp-investigation-and-replastering",
    category: "damp-proofing",
    title: "Hull damp investigation and repair",
    location: "Hull",
    locationLink: { label: "Hull", href: "/damp-proofing/hull/" },
    service: { label: "Damp Proofing", href: "/damp-proofing/" },
    images: { before: [], during: [], after: [] }, // TODO(owner): photos
    summary: "Damp patches in a Hull house kept coming back after redecorating. We found the cause, fixed it and replastered.",
    workCompleted: "We inspected the walls and took moisture readings, then removed the damaged plaster and checked where water could be getting in. We put right the cause, applied a damp treatment, replastered the affected walls ready for decoration, and gave the owner advice on ventilation, drying and maintenance.",
    outcome: "The walls were restored and ready to decorate once the drying period was over. Because the cause was dealt with rather than covered up, the damp should not keep returning as it did after the earlier redecorating.",
    materials: null,
    heading: "Damp that kept coming back in a Hull house",
    seoTitle: "Damp Investigation and Repair in Hull | Case Study | EYR",
    problem: "Damp patches, crumbling plaster and staining kept appearing on internal walls. Redecorating had only hidden them for a while. The owner wanted the cause found and fixed, not covered up.",
    found: "Moisture readings and removing sections of plaster showed deteriorated plaster and moisture coming into the wall. Decorating could never have fixed it.",
    priceBand: "£1,500–£3,000",
    duration: "5 working days",
    quote: null, // TODO(owner): customer's own words, with permission
    related: [{ label: "Damp Surveys", href: "/damp-proofing/damp-surveys/" }, { label: "Why damp comes back after replastering", href: "/guides/why-damp-comes-back-after-replastering/" }, { label: "Damp proofing in Hull", href: "/damp-proofing/hull/" }],
    faqs: null,
  },
  // Supplied by the owner 29 Nov 2026. Stays a draft until the before,
  // during and after photos are added; then delete the draft line.
  {
    slug: "hessle-family-bathroom-refurbishment", // not "hessle-bathroom-renovation": that slug is the existing case study
    category: "bathrooms",
    title: "Hessle family bathroom refurbishment",
    location: "Hessle",
    locationLink: { label: "Hessle", href: "/hessle.html" },
    service: { label: "Bathroom Installs", href: "/bathroom-installs.html" },
    images: { before: [], during: [], after: [] }, // TODO(owner): photos
    summary: "An outdated family bathroom in Hessle refitted with modern fittings, better storage and easy-clean surfaces.",
    workCompleted: "We stripped out the old suite and the wall and floor coverings, repaired the damaged floor, altered the plumbing, and prepared and waterproofed the wet areas. Then we fitted the new suite and bathroom furniture, tiled the walls and floor, and finished, sealed and tested everything.",
    outcome: "A modern, practical family bathroom with more storage and surfaces that are easy to keep clean.",
    materials: null,
    heading: "Hessle family bathroom, refitted from the floor up",
    seoTitle: "Family Bathroom Refurbishment in Hessle | EYR",
    problem: "The bathroom was dated and no longer suited the household. The homeowners wanted a contemporary, practical room with better storage, modern fittings and surfaces that are easier to clean.",
    found: "Once the old suite and tiles were off, parts of the floor had deteriorated, some plumbing connections were ageing, and the surfaces behind the old tiles had been poorly prepared. We put all of this right before fitting the new bathroom.",
    priceBand: "£5,000–£8,000",
    duration: "8 working days",
    quote: null, // TODO(owner)
    related: [{ label: "Bathroom renovations", href: "/bathroom-installs.html" }, { label: "Kitchen and bathroom renovation costs", href: "/guides/kitchen-and-bathroom-renovation-costs/" }, { label: "Renovations in Hessle", href: "/hessle.html" }],
    faqs: null,
  },
  // Supplied by the owner 29 Nov 2026. Stays a draft until the before,
  // during and after photos are added; then delete the draft line.
  {
    slug: "swanland-conservatory-conversion",
    category: "conservatory-transformations",
    title: "Swanland conservatory conversion",
    location: "Swanland",
    locationLink: { label: "Swanland", href: "/swanland.html" },
    service: { label: "Conservatory Transformations", href: "/conservatory-transformations/" },
    images: { before: [], during: [], after: [] }, // TODO(owner): photos
    summary: "A Swanland conservatory that was too hot in summer and too cold in winter, insulated and finished inside as a year-round room.",
    workCompleted: "We removed the internal finishes and assessed the structure, then insulated it and improved the junctions with the house. We built an internal framework, plasterboarded and plastered, altered the electrics and lighting, fitted new flooring and skirting boards, and decorated.",
    outcome: "A room that is far more comfortable through the seasons and looks like part of the house, instead of a space that depended on the weather.",
    materials: null,
    heading: "Swanland conservatory made usable all year",
    seoTitle: "Conservatory Conversion in Swanland | Case Study | EYR",
    problem: "The conservatory was uncomfortably warm in summer and often too cold in winter. The homeowners wanted to keep the space but make it comfortable, better insulated and better looking, so it felt like part of the house.",
    found: "When the existing finishes came off, the insulation was limited, and several junctions between the conservatory and the house needed extra attention. We agreed the improvements with the homeowners before going further.",
    priceBand: "£7,000–£12,000",
    duration: "10 working days",
    quote: null, // TODO(owner)
    related: [{ label: "Conservatory transformations", href: "/conservatory-transformations/" }, { label: "Making a conservatory usable all year", href: "/guides/make-a-conservatory-usable-all-year/" }, { label: "Renovations in Swanland", href: "/swanland.html" }],
    faqs: null,
  },
  // Supplied by the owner 29 Nov 2026. Stays a draft until the before,
  // during and after photos are added; then delete the draft line.
  {
    slug: "north-ferriby-internal-refurbishment",
    category: "full-house-renovations",
    title: "North Ferriby internal refurbishment",
    location: "North Ferriby",
    locationLink: { label: "North Ferriby", href: "/north-ferriby.html" },
    service: { label: "Full House Renovations", href: "/full-house-renovations.html" },
    images: { before: [], during: [], after: [] }, // TODO(owner): photos
    summary: "Several dated rooms in a North Ferriby home repaired and refurbished by one team, without structural work.",
    workCompleted: "We removed the old fixtures and finishes, carried out internal repairs, repaired walls and ceilings, plastered and skimmed, and prepared and laid new flooring. We also replaced joinery and skirting boards, made electrical and plumbing alterations where needed, then decorated, snagged and handed over after a final inspection.",
    outcome: "A fresh, modern interior with the underlying repairs done properly, organised through one firm instead of several separate contractors.",
    materials: null,
    heading: "North Ferriby home refurbished room by room",
    seoTitle: "Property Refurbishment in North Ferriby | Case Study | EYR",
    problem: "Many of the internal finishes were dated, and earlier repairs had left several areas needing more work. The homeowners wanted one coordinated renovation instead of organising several contractors themselves.",
    found: "Under the old finishes there was damaged plasterwork, uneven surfaces, deteriorated flooring in places, and earlier repairs that needed redoing. We explained each finding and agreed any extra work before doing it.",
    priceBand: "£10,000–£15,000",
    duration: "15 working days",
    quote: null, // TODO(owner)
    related: [{ label: "Full house renovations", href: "/full-house-renovations.html" }, { label: "Planning a full house renovation", href: "/guides/planning-a-full-house-renovation/" }, { label: "Renovations in North Ferriby", href: "/north-ferriby.html" }],
    faqs: null,
  },
];
