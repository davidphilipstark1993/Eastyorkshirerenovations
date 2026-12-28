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
 *   location: string | null,   // plain text, e.g. "Hessle"; null leaves it off the page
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

// Photo shorthand: P("file-name", "alt text", "caption") for /assets/img/project/.
const P = (name, alt, caption) => ({ src: `/assets/img/project/${name}`, alt, ...(caption ? { caption } : {}) });

// Migrated from the existing, already-published case studies on /work.html.
// Only fields that were already stated there are carried across; cost and
// timescale are left null (that page flagged them as unconfirmed too).
export const projects = [
  // ---- Added 26 Dec 2026. Scope of each job in the owner's own words that day;
  // everything else describes only what his photos show. Street names and house
  // numbers are left off. Location strings carry the county on purpose: a bare
  // town name would make these the "nearest project" on local pages, and that
  // copy expects a price and duration, which we don't have for these jobs.
  {
    slug: "beverley-house-refurbishment",
    category: "full-house-renovations",
    title: "Beverley house refurbishment",
    location: "Beverley, East Yorkshire",
    locationLink: { label: "Beverley", href: "/beverley.html" },
    service: { label: "Full House Renovations", href: "/full-house-renovations.html" },
    photosHeading: "Before, during and after.",
    images: {
      before: [
        P("beverley-refurb-kitchen-before", "Stripped-out kitchen with bare plaster, broken wall tiles and a worn tiled floor", "The old kitchen, stripped out"),
        P("beverley-refurb-shower-room-before", "Shower room with an open shower tray, small basin unit and old floor tiles", "The shower room before"),
        P("beverley-refurb-bedroom-before", "Bedroom with bare floorboards and patchy, stripped walls", "A bedroom, stripped back"),
      ],
      during: [
        P("beverley-refurb-living-room-before", "Through living room with stripped walls, bare floor and tools laid out", "The living room part-way through"),
        P("beverley-refurb-bedroom-plastered", "The same bedroom with freshly plastered walls and bare floorboards", "The bedroom replastered"),
      ],
      after: [
        P("beverley-refurb-kitchen", "Finished galley kitchen with white units, black worktops and a grey wood-effect floor", "The new kitchen"),
        P("beverley-refurb-shower-room", "Finished shower room with a framed glass enclosure, white wall panels, basin unit and toilet", "The finished shower room"),
        P("beverley-refurb-bedroom", "Finished bedroom with white walls, fitted cupboards and dark grey carpet", "A bedroom, decorated and carpeted"),
        P("beverley-refurb-small-bedroom", "Narrow bedroom with white walls, dark grey carpet and a bright window", "The small bedroom"),
        P("beverley-refurb-living-room", "Through living room with white walls and dark grey carpet, seen as the job finishes", "The living room, with the last tools to clear"),
      ],
    },
    summary: "A tired Beverley house given a new kitchen, a new bathroom, new flooring and fresh decoration throughout.",
    metaDescription: "House refurbishment in Beverley: new kitchen, new shower room, replastered walls, new flooring and decorating throughout. Before, during and after photos.",
    workCompleted: "This was a general refurbishment. We replastered the stripped walls, fitted a new kitchen with white units and black worktops, and renewed the shower room with a glass enclosure and white wall panels. New carpet and wood-effect flooring went down and the whole house was decorated.",
    outcome: "Clean, bright rooms from front to back, with a kitchen and shower room ready to use.",
    materials: ["White kitchen units with black worktops", "Glass shower enclosure and white wall panels", "Replastered walls", "Dark grey carpet and wood-effect flooring", "White painted walls and woodwork"],
    heading: "Beverley house with a new kitchen, bathroom and floors",
    seoTitle: "Beverley House Refurbishment, Before & After | EYR",
    // TODO(owner): the customer's problem, time on site, a price band, a quote.
    problem: null, found: null, duration: null, priceBand: null, quote: null,
    related: [{ label: "Full House Renovations", href: "/full-house-renovations.html" }, { label: "Kitchen Installs", href: "/kitchen-installs.html" }, { label: "Bathroom Installs", href: "/bathroom-installs.html" }, { label: "Renovations in Beverley", href: "/beverley.html" }],
    faqs: null,
  },
  {
    // Town from the owner's own paperwork.
    slug: "gainsborough-six-bed-hmo",
    category: "full-house-renovations",
    title: "Six-bedroom HMO in Gainsborough",
    location: "Gainsborough, Lincolnshire",
    locationLink: { label: "Gainsborough, Lincolnshire", href: "/areas/lincolnshire/" },
    service: { label: "Full House Renovations", href: "/full-house-renovations.html" },
    heroImage: P("gainsborough-hmo-bedroom-boarded", "Large bedroom with newly boarded external walls, two windows and an old fireplace opening"),
    photosHeading: "Insulation, wiring and boarding, room by room.",
    images: {
      before: [],
      during: [
        P("gainsborough-hmo-bedroom-battened", "Front bedroom with timber battens fixed to the outside walls and floorboards lifted", "Bedroom walls battened, floorboards lifted"),
        P("gainsborough-hmo-bedroom-boarded", "The bedroom with its outside wall boarded around two windows", "A front bedroom, boarded"),
        P("gainsborough-hmo-insulated-boards", "Stack of foil-backed insulated boards leaning against a stripped wall", "Insulated boards ready to go up"),
        P("gainsborough-hmo-kitchen-battened", "Large kitchen with a red tiled floor and battens on the outside wall", "The kitchen, battened"),
        P("gainsborough-hmo-kitchen-boarded", "The same kitchen with the outside wall boarded around the windows", "The kitchen, boarded"),
        P("gainsborough-hmo-kitchen-full-length", "Long kitchen with a red tiled floor, boarded outside wall and new cables at the ceiling", "The full length of the kitchen, with cables in for the lights"),
        P("gainsborough-hmo-red-room-battened", "Room with red walls and battens around a tall window", "Another room, battened"),
        P("gainsborough-hmo-red-room-boarded", "The same room with the window wall boarded", "The same room, boarded"),
        P("gainsborough-hmo-bedroom-external-wall", "Bedroom with its outside wall lined with new boards around a window, and a cable ready for the ceiling light", "Another outside wall insulated and boarded"),
        P("gainsborough-hmo-hallway-wiring", "Hallway with red and grey cables running down the walls before boarding is finished", "The rewire under way in the hallway"),
        P("gainsborough-hmo-shower-room", "Bathroom part-way through with a tiled shower wall, black shower fittings, toilet and basin", "Bathroom part-way through"),
        P("gainsborough-hmo-bathroom-boarded", "Bathroom with new boarding, a toilet and a boiler on the wall, with floorboards lifted for pipework", "Bathroom boarded, with the floor open for pipework"),
      ],
      after: [],
    },
    summary: "A full refurbishment to create a six-bedroom shared house with two bathrooms, completed in around three months for around £65,000.",
    metaDescription: "Six-bed, two-bath HMO refurbishment in Gainsborough: rewire, alarm system, fire doors, new windows and internal wall insulation. Around 3 months, £65,000.",
    workCompleted: "We carried out the whole refurbishment. All the external walls were insulated from the inside: stripped, battened and lined with insulated boards. The house was rewired, an alarm system went in, the windows were replaced and fire doors were fitted. We put in two bathrooms, lifting floors where the pipework needed to run, then finished with new flooring, skirting, architraves and paint throughout.",
    outcome: "A six-bedroom HMO with two bathrooms, insulated outside walls, new wiring and fire doors. The job took around three months and cost around £65,000. Our photos were taken while the work was under way.",
    materials: ["Internal insulation to all external walls", "Full rewire", "Alarm system", "Fire doors", "Replacement windows", "Two bathrooms", "New flooring", "New skirting and architraves", "Painted throughout"],
    heading: "A six-bedroom HMO in Gainsborough, fully refurbished",
    seoTitle: "Six-Bedroom HMO Refurbishment, Gainsborough | EYR",
    // Scope, time and cost from the owner, 28 Dec 2026.
    // TODO(owner): finished photos, a quote.
    problem: null, found: null, duration: "around 3 months", priceBand: "around £65,000", quote: null,
    related: [{ label: "Landlord and HMO refurbishments", href: "/full-house-renovations.html#landlords" }, { label: "Bathroom Installs", href: "/bathroom-installs.html" }, { label: "Plastering", href: "/plastering.html" }, { label: "Lincolnshire", href: "/areas/lincolnshire/" }],
    faqs: null,
  },
  {
    slug: "crowle-garage-conversion-ensuite",
    category: "garage-conversions",
    title: "Garage converted to a bedroom and ensuite",
    location: "Near Crowle, North Lincolnshire",
    locationLink: { label: "Near Crowle, North Lincolnshire", href: "/areas/crowle/" },
    service: { label: "Garage Conversions", href: "/garage-conversions/" },
    photosHeading: "From garage to bedroom.",
    images: {
      before: [],
      during: [
        P("crowle-garage-shell", "Inside of a garage with block walls, a concrete floor and two new window openings", "The shell, with the garage door already replaced by a wall"),
        P("insulation-fit", "Insulation boards laid over the floor of a garage being converted", "Insulating the floor"),
        P("crowle-garage-ensuite", "Small ensuite with plastered walls, a basin unit and a toilet going in", "The ensuite going in"),
      ],
      after: [
        P("garage-conversion-render", "Garage door replaced with a rendered wall and two windows", "The rendered front wall and windows"),
        P("garage-conversion-front-evening", "Front entrance of a house in the evening, with the rendered wall of the converted garage on the right", "The finished front of the house"),
      ],
    },
    summary: "A garage near Crowle turned into a bedroom with its own ensuite, with a new rendered wall and windows where the door used to be.",
    metaDescription: "Garage conversion near Crowle, North Lincolnshire: a bedroom and ensuite with an insulated floor and a rendered front wall in place of the garage door.",
    workCompleted: "We replaced the garage door with a new wall and two windows and rendered the outside. Inside, the concrete floor was insulated, the walls were plastered and an ensuite with a toilet and basin was built into the space.",
    outcome: "An extra bedroom and ensuite on the ground floor, without adding to the footprint of the house.",
    materials: ["New front wall with two windows", "Cream render", "Insulated floor", "Plastered walls", "Ensuite with toilet and basin unit"],
    heading: "A garage near Crowle turned into a bedroom and ensuite",
    seoTitle: "Garage to Bedroom & Ensuite Near Crowle | EYR",
    // TODO(owner): finished inside photos, time on site, a price band, a quote.
    problem: null, found: null, duration: null, priceBand: null, quote: null,
    related: [{ label: "Garage Conversions", href: "/garage-conversions/" }, { label: "Garage to bedroom conversions", href: "/garage-conversions/garage-to-bedroom/" }, { label: "Bathroom Installs", href: "/bathroom-installs.html" }, { label: "Beverley garage conversion", href: "/projects/garage-conversions/beverley-garage-conversion/" }],
    faqs: null,
  },
  {
    // Three of the owner's photo folders show this one house (same kitchen,
    // fireplaces, boiler and floorboards), so it is written up once.
    slug: "hull-rental-refurbishment",
    category: "full-house-renovations",
    title: "Hull rental refurbishment",
    location: "Hull, East Yorkshire",
    locationLink: { label: "Hull", href: "/hull.html" },
    service: { label: "Full House Renovations", href: "/full-house-renovations.html" },
    photosHeading: "The same rooms, before and after.",
    images: {
      before: [
        P("hull-rental-living-room-before", "Living room with bare boards, torn wallpaper, a black fireplace and a ceiling rose", "The living room before"),
        P("hull-rental-back-bedroom-before", "Back bedroom with bare floorboards and a boiler on the wall", "Back bedroom before"),
        P("hull-rental-front-bedroom-before", "Front bedroom with bare floorboards and blue skirting", "Front bedroom before"),
      ],
      during: [
        P("hull-rental-kitchen-boarded", "Empty kitchen with newly boarded walls and a concrete floor", "Kitchen walls boarded"),
        P("hull-rental-kitchen-units", "White kitchen units and worktops being fitted on a bare concrete floor", "Units and worktops going in"),
      ],
      after: [
        P("hull-rental-kitchen", "Finished kitchen with white units, black worktops, an oven and hood, and a dark wood-effect floor", "The finished kitchen"),
        P("hull-rental-kitchen-hob", "Kitchen run with a black worktop, hob, built-in oven and chimney hood", "Hob, oven and hood"),
        P("living-room-period-fireplace", "Refurbished living room with a black period fireplace, ceiling rose, alcove shelves and new grey carpet", "The living room, with its fireplace kept"),
        P("hull-rental-through-lounge", "Through lounge with grey carpet, two black fireplaces and white alcove shelves", "Looking through both reception rooms"),
        P("hull-rental-back-bedroom", "Back bedroom with white walls, new skirting and dark grey carpet", "Back bedroom after"),
        P("hull-rental-front-bedroom", "Front bedroom with white walls and dark grey carpet", "Front bedroom after"),
      ],
    },
    summary: "A Hull rental house refurbished with a new kitchen, decoration and carpets, keeping its period fireplaces and ceiling rose.",
    metaDescription: "Rental refurbishment in Hull: a new kitchen, plastering, decorating and carpets, with the period fireplaces kept. Before and after photos of the same rooms.",
    workCompleted: "We boarded and plastered the kitchen and fitted white units, black worktops, an oven, hob and hood. Elsewhere we repaired walls, renewed skirting and doors, painted throughout and laid grey carpet. The black fireplaces, alcove shelves and ceiling rose stayed.",
    outcome: "A plain, hard-wearing finish that suits a rental, without losing the features that give the house its character.",
    materials: ["White kitchen units with black worktops", "Built-in oven, hob and chimney hood", "New skirting and boarded doors", "Grey carpet and wood-effect kitchen floor"],
    heading: "A Hull rental house refurbished from bare boards",
    seoTitle: "Rental Property Refurbishment in Hull | EYR",
    // TODO(owner): the street, time on site, a price band, a quote.
    problem: null, found: null, duration: null, priceBand: null, quote: null,
    related: [{ label: "Landlord and HMO refurbishments", href: "/full-house-renovations.html#landlords" }, { label: "Kitchen Installs", href: "/kitchen-installs.html" }, { label: "Decorating", href: "/decorating.html" }, { label: "Renovations in Hull", href: "/hull.html" }],
    faqs: null,
  },
  {
    slug: "cottingham-house-refurbishment-for-resale",
    category: "full-house-renovations",
    title: "Cottingham refurbishment for resale",
    location: "Cottingham, East Yorkshire",
    locationLink: { label: "Cottingham", href: "/cottingham.html" },
    service: { label: "Full House Renovations", href: "/full-house-renovations.html" },
    photosHeading: "The finished house.",
    images: {
      before: [], during: [],
      after: [
        P("living-room-cottingham", "Refurbished through living room in Cottingham with a wood-effect floor and white walls", "Through living room"),
        P("kitchen-finished", "Finished kitchen renovation in Cottingham", "The kitchen"),
        P("bathroom-cottingham-herringbone-floor", "Cottingham bathroom with grey tiles, a bath and a herringbone wood-effect floor", "The bathroom"),
        P("cottingham-refurb-bathroom-shower", "Bath with a fixed shower head, glass screen and large grey wall tiles", "Shower over the bath"),
        P("cottingham-refurb-dormer-bedroom", "Bedroom with a wide window, white walls and grey carpet", "Bedroom with a wide window"),
        P("cottingham-refurb-bedroom", "Bedroom with white walls, boarded doors and grey carpet", "Another bedroom"),
      ],
    },
    summary: "A Cottingham house refurbished for resale, with a new kitchen and bathroom, new floors and neutral decoration.",
    metaDescription: "Cottingham house refurbished for resale: new kitchen, grey tiled bathroom, wood-effect flooring, carpets and neutral decorating. Photos of the finished rooms.",
    workCompleted: "The house was refurbished to go on the market. The kitchen and bathroom were replaced, wood-effect flooring was laid downstairs and grey carpet in the bedrooms, and every room was decorated in white with new boarded doors.",
    outcome: "One consistent, neutral finish throughout, so a buyer can move straight in.",
    materials: ["Shaker-style kitchen with marble-effect worktops", "Grey bathroom tiles and herringbone wood-effect floor", "Wood-effect flooring downstairs", "Grey bedroom carpet", "White boarded doors with black handles"],
    heading: "A Cottingham house refurbished ready to sell",
    seoTitle: "Cottingham House Refurbishment for Resale | EYR",
    // TODO(owner): before photos, time on site, a price band, a quote.
    problem: null, found: null, duration: null, priceBand: null, quote: null,
    related: [{ label: "Full House Renovations", href: "/full-house-renovations.html" }, { label: "The Cottingham kitchen in detail", href: "/projects/kitchens/cottingham-kitchen-renovation/" }, { label: "Decorating", href: "/decorating.html" }, { label: "Renovations in Cottingham", href: "/cottingham.html" }],
    faqs: null,
  },
  {
    // The owner asked for this to be described as a 20-bed HMO.
    slug: "hull-20-bed-hmo-ensuites",
    category: "full-house-renovations",
    title: "Five ensuite bedrooms in a 20-bed HMO, Hull",
    location: "Hull, East Yorkshire",
    locationLink: { label: "Hull", href: "/hull.html" },
    service: { label: "Full House Renovations", href: "/full-house-renovations.html" },
    heroImage: P("hull-hmo-ensuites-arch-boarded", "Newly boarded HMO bedroom with a window, seen through a rounded archway"),
    photosHeading: "Insulated, then boarded.",
    images: {
      before: [],
      during: [
        P("hull-hmo-ensuites-insulated-ceiling", "Metal ceiling frame packed with insulation in a narrow room", "Ceiling framed and insulated"),
        P("hull-hmo-ensuites-insulated-wall", "Metal stud wall packed with insulation beside a doorway", "New partition wall packed with insulation"),
        P("hull-hmo-ensuites-arch-ceiling", "Plasterboard on a board lifter under an insulated ceiling, seen through an archway", "Lifting ceiling boards into place"),
        P("hull-hmo-ensuites-arch-boarded", "Newly boarded room with a window, seen through a rounded archway", "Boarded, with the original arch kept"),
        P("hull-hmo-ensuites-room-boarded", "Bedroom with newly boarded walls and ceiling and a side window", "A bedroom boarded out"),
        P("hull-hmo-ensuites-pipework", "Boarded ensuite wall with pipework ready for a basin and shower", "Ensuite pipework ready for the fittings"),
        P("hull-hmo-ensuites-shower-room-boarded", "Small ensuite with boarded walls, a window and an extractor duct in the ceiling", "An ensuite boarded, with its extractor duct in"),
      ],
      after: [],
    },
    summary: "Insulating and boarding five bedrooms in a 20-bed HMO in Hull, each with its own ensuite.",
    metaDescription: "Five bedrooms and five ensuites insulated and boarded in a 20-bed HMO in Hull, with new partition walls and ceilings. Photos from each stage.",
    workCompleted: "We insulated and boarded five bedrooms and their ensuites in a 20-bed HMO. Metal-framed partitions and ceilings were packed with insulation before the plasterboard went on, and the ensuite walls were boarded around the pipework and extractor ducts.",
    outcome: "Five bedrooms and five ensuites closed in and ready for the finishing trades.",
    materials: ["Metal stud partitions and ceiling frames", "Wall and ceiling insulation", "Plasterboard"],
    heading: "Five HMO bedrooms and ensuites in Hull, insulated and boarded",
    seoTitle: "Ensuite Bedrooms in a 20-Bed HMO, Hull | EYR",
    // TODO(owner): finished photos.
    problem: null, found: null, duration: null, priceBand: null, quote: null,
    related: [{ label: "Plastering and boarding", href: "/plastering.html" }, { label: "Commercial and landlord work", href: "/full-house-renovations.html#landlords" }, { label: "Joinery", href: "/joinery.html" }, { label: "Renovations in Hull", href: "/hull.html" }],
    faqs: null,
  },
  {
    slug: "scunthorpe-shop-and-flat-refurbishment",
    category: "full-house-renovations",
    title: "Scunthorpe shop and flat refurbishment",
    location: "Scunthorpe, North Lincolnshire",
    locationLink: { label: "Scunthorpe", href: "/areas/scunthorpe/" },
    service: { label: "Full House Renovations", href: "/full-house-renovations.html" },
    photosHeading: "New floor, new plaster, fresh paint.",
    images: {
      before: [],
      during: [
        P("scunthorpe-shop-floor", "Fresh concrete floor at the front of a shop with stripped edges and shuttered windows", "New floor laid at the front of the shop"),
        P("scunthorpe-shop-plastered", "Long shop unit with freshly plastered walls and a bare floor", "The shop replastered"),
        P("scunthorpe-upstairs-plastered", "Freshly plastered room with a tall window", "A freshly plastered room"),
      ],
      after: [
        P("scunthorpe-shop-painted", "Long shop unit painted white, looking towards the front door", "The shop painted"),
        P("scunthorpe-back-room", "Long back room painted white with new skirting and a window at the end", "A back room painted"),
        P("scunthorpe-inner-door", "White hallway with a part-glazed door", "Hallway and glazed door"),
      ],
    },
    summary: "A Scunthorpe shop with a flat above it, refurbished and treated for damp.",
    metaDescription: "Refurbishment and damp treatment for a shop and the flat above it in Scunthorpe: new floor, replastering, joinery and decorating. Photos of each stage.",
    workCompleted: "We refurbished the shop downstairs and the flat upstairs, and treated the damp. Part of the shop floor was relaid, the walls were replastered, and skirting and doors were fitted before everything was painted white.",
    outcome: "A clean, white shop unit and flat, ready for final floor coverings.",
    materials: ["Damp treatment", "New floor to the front of the shop", "Replastered walls", "Skirting and doors", "White painted walls and ceilings"],
    heading: "A Scunthorpe shop and flat, treated for damp and refurbished",
    seoTitle: "Scunthorpe Shop & Flat Refurbishment, Damp Work | EYR",
    // TODO(owner): the cause of the damp and treatment used, time, price, quote.
    problem: null, found: null, duration: null, priceBand: null, quote: null,
    related: [{ label: "Damp Proofing", href: "/damp-proofing/" }, { label: "Plastering", href: "/plastering.html" }, { label: "Commercial and landlord work", href: "/full-house-renovations.html#landlords" }, { label: "Renovations in Scunthorpe", href: "/areas/scunthorpe/" }],
    faqs: null,
  },
  {
    slug: "hull-landlord-refurbishment",
    category: "full-house-renovations",
    title: "Full refurbishment for a Hull landlord",
    location: "West Hull",
    locationLink: { label: "West Hull", href: "/hull.html" },
    service: { label: "Full House Renovations", href: "/full-house-renovations.html" },
    photosHeading: "From fresh plaster to finished rooms.",
    images: {
      before: [],
      during: [
        P("hull-landlord-room-plastered", "Bedroom with fresh plaster, bare boards and a cupboard opening", "A bedroom replastered"),
        P("hull-landlord-lounge-plastered", "Bay-window room with fresh plaster and new skirting", "Bay-window room plastered, skirting going on"),
        P("hull-landlord-room-painted", "The bedroom painted white, with paint pots and a radiator waiting to go back", "The bedroom painted"),
      ],
      after: [
        P("room-bay-window-hull", "Refurbished room in Hull with a square bay window, white walls and dark grey carpet", "The bay-window room finished"),
        P("hull-landlord-bedroom", "Front bedroom with two windows, white walls and dark grey carpet", "The front bedroom"),
        P("hull-landlord-bathroom", "Long bathroom with a bath, grey shower panels, toilet, towel rail and dark wood-effect floor", "The new bathroom"),
      ],
    },
    summary: "A west Hull rental taken back to plaster and finished with a new bathroom, joinery, decoration and carpets.",
    metaDescription: "Full refurbishment of a west Hull rental for a landlord: replastering, new joinery, a new bathroom, decorating and carpets. Photos from plaster to finish.",
    workCompleted: "We carried out a full refurbishment for the landlord. The rooms were replastered, new skirting and doors were fitted, a new bathroom went in with grey shower panels over the bath, and the house was painted white and carpeted.",
    outcome: "A house with a consistent finish throughout, ready to let.",
    materials: ["Replastered walls and ceilings", "New skirting and doors", "Bath with grey shower panels", "Chrome towel rail", "Dark grey carpet and wood-effect bathroom floor"],
    heading: "A west Hull house refurbished for a landlord",
    seoTitle: "Landlord House Refurbishment in West Hull | EYR",
    // TODO(owner): time on site, a price band, a quote.
    problem: null, found: null, duration: null, priceBand: null, quote: null,
    related: [{ label: "Landlord and HMO refurbishments", href: "/full-house-renovations.html#landlords" }, { label: "Plastering", href: "/plastering.html" }, { label: "Bathroom Installs", href: "/bathroom-installs.html" }, { label: "Renovations in Hull", href: "/hull.html" }],
    faqs: null,
  },
  {
    slug: "east-hull-house-refurbishment",
    category: "full-house-renovations",
    title: "East Hull full refurbishment",
    location: "East Hull",
    locationLink: { label: "East Hull", href: "/hull.html" },
    service: { label: "Full House Renovations", href: "/full-house-renovations.html" },
    heroImage: P("east-hull-front-room", "Front room with a bay window, white walls and dark grey carpet in the sun"),
    photosHeading: "The finished house.",
    images: {
      before: [], during: [],
      after: [
        P("east-hull-front-room", "Front room with a bay window, white walls and dark grey carpet in the sun", "The bay-window front room"),
        P("east-hull-bathroom", "Bathroom with a square basin, toilet, bath, marble-effect panels and dark floor", "The new bathroom"),
        P("east-hull-shower", "Bath with a shower, glass screen and grey marble-effect wall panels", "Marble-effect panels around the bath"),
        P("east-hull-bedroom", "Bedroom with white walls, dark carpet and a tall window", "A back bedroom"),
        P("east-hull-chimney-bedroom", "Bedroom with a chimney breast, white walls and dark carpet", "Another bedroom"),
        P("east-hull-staircase", "Carpeted staircase and landing with a white spindled balustrade", "Stairs and landing"),
        P("east-hull-garden-room", "Glazed garden room with white frames and a dark grey floor", "The glazed room at the back"),
      ],
    },
    summary: "A full refurbishment of an east Hull house, with a new bathroom, carpets, doors and decoration.",
    metaDescription: "Full house refurbishment in east Hull: a new bathroom with marble-effect panels, new doors, carpets and decorating throughout. Photos of the finished rooms.",
    workCompleted: "This was a full refurbishment. A new bathroom went in with grey marble-effect panels, a glass screen and a shower over the bath. The rooms, stairs and landing were painted, boarded doors were hung and dark grey carpet was laid.",
    outcome: "A bright, matching finish in every room, from the bay-window front room to the glazed room overlooking the garden.",
    materials: ["Marble-effect bathroom wall panels", "Bath with shower and glass screen", "White boarded doors", "Dark grey carpet", "White painted walls and woodwork"],
    heading: "An east Hull house refurbished from top to bottom",
    seoTitle: "East Hull Full House Refurbishment | EYR",
    // TODO(owner): before photos, time on site, a price band, a quote.
    problem: null, found: null, duration: null, priceBand: null, quote: null,
    related: [{ label: "Full House Renovations", href: "/full-house-renovations.html" }, { label: "Bathroom Installs", href: "/bathroom-installs.html" }, { label: "Decorating", href: "/decorating.html" }, { label: "Renovations in Hull", href: "/hull.html" }],
    faqs: null,
  },
  {
    // The "red walls" house. The owner confirmed Hull as "probably" (26 Dec 2026).
    slug: "hull-terrace-full-refurbishment",
    category: "full-house-renovations",
    title: "Hull terrace taken back to brick",
    location: "Hull, East Yorkshire",
    locationLink: { label: "Hull", href: "/hull.html" },
    service: { label: "Full House Renovations", href: "/full-house-renovations.html" },
    photosHeading: "From bare brick to painted rooms.",
    images: {
      before: [
        P("hull-terrace-kitchen-stripped", "Room with old plaster missing and bare brick showing on the wall", "Old plaster off, back to brick"),
        P("hull-terrace-landing-before", "Landing with bare boards and old red painted walls", "The landing before"),
        P("hull-terrace-bedroom-before", "Bedroom with stripped, patchy walls, an old gas fire and bare boards", "Front bedroom before"),
      ],
      during: [
        P("hull-terrace-room-replastered", "Room with one wall freshly plastered, another still stripped, and a new door being hung", "Replastering and hanging new doors"),
        P("hull-terrace-small-room-plastered", "Small room with fresh plaster and a new door", "A small room plastered"),
        P("hull-terrace-rear-frame", "Small timber-framed addition clad in boards behind a brick house", "The timber-framed addition at the back"),
        P("hull-terrace-rear-wrapped", "The addition wrapped in blue membrane with battens fixed", "Wrapped and battened"),
      ],
      after: [
        P("hull-terrace-bedroom-painted", "The front bedroom painted white with new skirting", "Front bedroom painted"),
        P("hull-terrace-bay-window", "Bay-window room painted white, with lengths of new timber on the floor", "Bay-window room painted, joinery to finish"),
      ],
    },
    summary: "A terraced house stripped back to brick, replastered and refitted, with a small timber-framed addition at the back.",
    metaDescription: "Full refurbishment of a Hull terraced house: stripped back to brick, replastered, new doors and skirting and a timber-framed rear addition. Photos by stage.",
    workCompleted: "This was a full refurbishment. Failed plaster came off, in places back to the brick, and the rooms were boarded and replastered. We hung new doors, fitted new skirting, painted the rooms and built a small timber-framed addition at the back of the house.",
    outcome: "Stripped, patchy rooms became clean white ones. Our photos run up to the painting stage, before the floors went down.",
    materials: ["Plasterboard and new plaster", "Boarded doors and new skirting", "Timber-framed rear addition with breather membrane", "White painted walls and ceilings"],
    heading: "A Hull terrace stripped to brick and rebuilt inside",
    seoTitle: "Hull Terrace, Full House Refurbishment | EYR",
    // TODO(owner): confirm the town, finished photos, time, price, quote.
    problem: null, found: null, duration: null, priceBand: null, quote: null,
    related: [{ label: "Full House Renovations", href: "/full-house-renovations.html" }, { label: "Plastering", href: "/plastering.html" }, { label: "Joinery", href: "/joinery.html" }, { label: "Renovations in Hull", href: "/hull.html" }],
    faqs: null,
  },
  {
    slug: "beverley-extension-and-kitchen",
    category: "full-house-renovations",
    title: "Beverley extension, kitchen and bathroom",
    location: "Beverley, East Yorkshire",
    locationLink: { label: "Beverley", href: "/beverley.html" },
    service: { label: "Full House Renovations", href: "/full-house-renovations.html" },
    photosHeading: "The kitchen going in.",
    images: {
      before: [],
      during: [
        P("beverley-extension-tall-units", "Pale green shaker kitchen units with a tall larder cupboard", "Tall units and the first base units"),
        P("beverley-extension-kitchen-run", "Long, freshly painted kitchen with units going in along both sides", "The full length of the new kitchen"),
        P("beverley-extension-peninsula", "Kitchen peninsula with a dishwasher and pale green panels being fitted", "Building the peninsula"),
      ],
      after: [],
    },
    summary: "An extension and small refurbishment in Beverley, with a new kitchen and bathroom.",
    metaDescription: "Extension and refurbishment in Beverley with a new shaker kitchen and bathroom. Photos of the pale green units, larder and peninsula being fitted.",
    workCompleted: "We built an extension and refurbished part of the house, including a new kitchen and bathroom. The kitchen has pale green shaker units, a tall larder cupboard and a peninsula with a dishwasher built in.",
    outcome: "More space and a new kitchen and bathroom, all handled as one job. Our photos show the kitchen part-way through fitting.",
    materials: ["Pale green shaker kitchen units", "Tall larder cupboard", "Peninsula with built-in dishwasher"],
    heading: "A Beverley extension with a new kitchen and bathroom",
    seoTitle: "Beverley Extension, Kitchen & Bathroom | EYR",
    // TODO(owner): photos of the extension, bathroom and finished kitchen.
    problem: null, found: null, duration: null, priceBand: null, quote: null,
    related: [{ label: "Full House Renovations", href: "/full-house-renovations.html" }, { label: "Kitchen Installs", href: "/kitchen-installs.html" }, { label: "Bathroom Installs", href: "/bathroom-installs.html" }, { label: "Renovations in Beverley", href: "/beverley.html" }],
    faqs: null,
  },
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
    photosHeading: "From rotten floorboards to finished room.",
    images: {
      before: [
        P("hull-bathroom-original", "Old bathroom with white tiles, a blue border, a shower bath and bare floorboards", "Before: old tiles and rotten floorboards"),
      ],
      during: [
        P("hull-bathroom-floor-out", "Bathroom with the suite out, floorboards lifted and tiles off one wall", "Suite out and floorboards lifted"),
        P("hull-bathroom-new-subfloor", "Bathroom stripped back to brick on the window wall, with a new boarded floor", "Stripped to brick, with a new floor boarded"),
        P("hull-bathroom-walls-stripped", "Bathroom with bare walls and a levelled floor", "Walls prepared for tiling and floor levelled"),
        P("hull-bathroom-floor-tiles", "Large marble-effect floor tiles being laid with levelling clips", "Floor tiles going down, held level with clips"),
      ],
      after: [
        P("bathroom-hull-marble-tiles", "Finished Hull bathroom with marble-effect tiles, a lit LED mirror, chrome towel rail and dark vanity unit", "Finished: marble-effect tiles, LED mirror and dark vanity unit"),
        P("hull-bathroom-shower-screen", "The finished bathroom seen past the glass shower screen, with marble-effect tiles on the walls and floor", "The finished room from the shower side"),
      ],
    },
    summary: "A dated bathroom with rotten floorboards, stripped back to brick and rebuilt with marble-effect tiles, a dark vanity unit and an LED mirror.",
    metaDescription: "Hull bathroom renovation from start to finish: rotten floor out, window wall back to brick, then marble-effect tiles, a dark vanity unit and an LED mirror.",
    workCompleted: "We took out the old suite and the rotten floorboards and stripped the window wall back to brick. A new floor was boarded and levelled and the walls were prepared for tiling. Large marble-effect tiles then went down on the floor, held level with clips while they set, and up the walls. We finished with a dark vanity unit, a toilet, a glass shower screen, a chrome towel rail and an LED mirror. The bathroom was part of a full refurbishment we carried out for a landlord.",
    outcome: "A bright, fully tiled bathroom on a sound new floor, in place of one with rotten boards and dated tiles.",
    materials: ["New boarded and levelled floor", "Marble-effect wall and floor tiles", "Dark vanity unit", "LED mirror", "Chrome towel rail", "Glass shower screen"],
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
  // number is left off the page). Written from his photos, Feb to Aug 2025, and
  // his descriptions (26 and 28 Dec 2026): an old pub converted to six
  // one- and two-bedroom flats; EYR did everything except the electrics.
  {
    slug: "green-lane-hull-renovation",
    category: "full-house-renovations",
    title: "Green Lane, Hull: six flats",
    location: "Green Lane, Hull",
    locationLink: { label: "Green Lane, Hull", href: "/hull.html" },
    service: { label: "Full House Renovations", href: "/full-house-renovations.html" },
    heroImage: { src: "/assets/img/project/green-lane-wide", alt: "Large room at Green Lane with a row of tall arched windows, bare boards and the first stud walls going up" },
    photosHeading: "From old pub to painted rooms.",
    images: {
      before: [
        { src: "/assets/img/project/green-lane-arched-room-before", alt: "Long stripped-out room with arched windows, exposed ceiling timbers and bare floorboards", caption: "The arched-window room at the start" },
        P("green-lane-old-toilets", "Old toilets being stripped out, with bare walls, a steel prop and new timber stacked on the floor", "Stripping out the old pub toilets"),
      ],
      during: [
        { src: "/assets/img/project/green-lane-outside", alt: "Red brick upper floor of the Green Lane building with a row of tall arched windows", caption: "The old pub from outside, with the tops of the arched windows still boarded" },
        { src: "/assets/img/project/green-lane-stud-walls", alt: "Timber stud walls dividing a large room with arched windows", caption: "New stud walls dividing the space" },
        { src: "/assets/img/project/green-lane-arched-window-first-studs", alt: "Tall arched window beside the first timber studs fixed to an old plastered wall", caption: "First studs going up beside an arched window" },
        { src: "/assets/img/project/green-lane-tall-stud-walls", alt: "Full-height timber stud walls under exposed ceiling timbers", caption: "Full-height walls framed for the new rooms" },
        { src: "/assets/img/project/green-lane-walls-insulated", alt: "Timber stud walls filled with insulation, with two door openings", caption: "Stud walls packed with insulation" },
        P("green-lane-metal-studs-insulated", "Metal stud wall packed with insulation beside a newly boarded wall", "Metal stud walls insulated, then boarded"),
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
        P("green-lane-painted-doors", "White painted attic hallway with a new door and a view into a room with a round window", "Doors hung and walls painted"),
        { src: "/assets/img/project/green-lane-round-window", alt: "Small round window set into a white painted attic ceiling", caption: "The round attic window" },
      ],
    },
    summary: "An old pub in Hull converted into six flats with one or two bedrooms each, from the bare shell up to the attic.",
    metaDescription: "Pub to flats conversion at Green Lane, Hull: an old pub turned into six one and two-bedroom flats with handmade double-glazed wooden windows. Photos by stage.",
    workCompleted: "We carried out everything except the electrics. The old pub was stripped out, then the large open rooms were divided with timber and metal stud walls and the walls and ceilings packed with insulation. The arched openings were fitted with handmade, double-glazed wooden windows. The rooms were boarded and plastered, working around those windows and the sloping attic ceilings. In the attic, the first kitchen units went in, doors and skirting were fitted and the walls and ceilings painted.",
    outcome: "Six flats, with one or two bedrooms each, in a building that used to be a pub. The arched window openings, attic dormers and small round window are all still there. Our photos follow the job up to August 2025.",
    materials: ["Handmade double-glazed wooden windows", "Timber and metal stud walls", "Wall and ceiling insulation", "Plasterboard and plaster", "Doors, frames and skirting", "Painted walls and ceilings"],
    heading: "An old pub in Hull, converted into six flats",
    seoTitle: "Pub Converted to Six Flats, Hull | EYR",
    // TODO(owner): the customer's problem, time on site, a price band, finished photos and a quote (with permission).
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
    title: "Luddington loft conversion",
    location: "Luddington, North Lincolnshire",
    locationLink: { label: "Luddington, North Lincolnshire", href: "/areas/north-lincolnshire/" },
    service: { label: "Loft Conversions", href: "/loft-conversions/" },
    heroImage: { src: "/assets/img/project/loft-conversion-wide", alt: "Loft with sloping ceilings, two roof windows and a newly boarded floor during conversion" },
    photosHeading: "From open joists to a fitted shower room.",
    images: {
      before: [P("loft-shower-bare-joists", "Open loft with the floor joists and insulation exposed and two roof windows", "The start: open joists and insulation")],
      during: [
        P("loft-shower-floor-boarded", "Loft floor boarded over, with pipework in place and an opening for the stairs", "Floor down, pipework through for the shower room"),
        P("loft-shower-stud-walls", "Timber stud walls dividing a loft into separate rooms", "Stud walls dividing the space"),
        P("luddington-loft-partitions-boarded", "New partition walls covered in plasterboard under a sloping loft ceiling", "The new walls boarded"),
        P("loft-shower-room-plastered", "Loft shower room at the plastered stage with a roof window and shower tray", "Shower room plastered, with the tray in place"),
        P("luddington-loft-roof-window-fitting", "Roof window part-way through fitting, with the opening still to be boarded", "A roof window going in"),
        P("luddington-loft-three-roof-windows", "Three roof windows in the dark tiled roof of a brick house", "The three roof windows from outside"),
        P("luddington-loft-door-linings", "Door frames and white architraves fitted in a freshly plastered loft", "Door linings and architraves fitted"),
      ],
      after: [
        P("loft-shower-room-door-hung", "Plastered loft room with a roof window, new skirting and a boarded oak-style door", "Bedroom with skirting fitted and the door hung"),
        P("loft-shower-room-fitted", "Loft shower room with a black and white checked floor, glass shower enclosure, toilet, small basin and chrome towel rail under a roof window", "The shower room fitted out"),
      ],
    },
    summary: "One open loft in Luddington, near Crowle, turned into two bedrooms and a shower room in one month for £12,000.",
    metaDescription: "Loft conversion in Luddington, near Crowle: two bedrooms and a shower room under roof windows, finished in 1 month for £12,000. Photos from start to finish.",
    workCompleted: "We carried out the whole conversion. We insulated and boarded the floor, ran the pipework for a shower room, then built stud walls to divide the loft around a small landing at the top of the stairs. The new walls were boarded and plastered, and the skirting, door frames and doors followed. In the shower room we fitted a glass enclosure, a toilet, a small basin, a chrome towel rail and a black and white checked floor.",
    outcome: "Two bedrooms and a shower room in what had been a single open space, in one month and for £12,000. Our photos show the shower room fitted out, with the walls plastered and ready to decorate.",
    materials: ["Insulated and boarded floor", "Timber stud walls, plasterboarded and plastered", "Roof windows", "Glass shower enclosure, toilet, basin and chrome towel rail", "Black and white checked floor", "Skirting, door frames and boarded doors"],
    heading: "An open loft turned into two bedrooms and a shower room",
    seoTitle: "Two-Bedroom Loft Conversion, Luddington | EYR",
    // Time and cost from the owner, 28 Dec 2026.
    // TODO(owner): the customer's problem, what we found, decorated photos
    // and (with permission) a quote.
    problem: null,
    found: null,
    duration: "1 month",
    priceBand: "£12,000",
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
      during: [
        P("dormer-frame-membrane", "Rear dormer under construction behind scaffolding, wrapped in membrane and battened for tiles", "Dormer frame wrapped and battened"),
        P("north-cave-tile-hanging", "Rows of red tiles being nailed to timber battens on the dormer wall", "Hanging the tiles, row by row"),
        P("north-cave-dormer-tiling", "Red tiles being hung around the new dormer window", "Tiles going on around the window"),
        P("north-cave-dormer-side", "Tiled front and side of the dormer from the scaffolding, with lead laid along the bottom edge", "The front and side tiled"),
        P("north-cave-leadwork", "Lead flashing along the foot of the tiled dormer, above the gutter", "Leadwork where the dormer meets the roof below"),
        P("north-cave-bedroom-plastered", "Freshly plastered bedroom inside the new dormer", "The dormer room plastered"),
        P("north-cave-shower-room-during", "Shower room part-way through, with a toilet in place and pipework showing", "Shower room part-way through"),
      ],
      after: [
        P("loft-rear-dormer-tiled", "Rear dormer clad in red tiles on a terraced house with a pantile roof", "The finished dormer"),
        P("north-cave-bedroom-finished", "Finished bedroom with white walls, dark grey carpet and a radiator under the window", "The dormer bedroom finished"),
        P("north-cave-landing", "White painted landing with dark carpet and a white balustrade", "The landing decorated"),
        P("north-cave-shower-room-finished", "Shower room with a walk-in shower, marble-effect panels, towel rail, toilet and basin under a sloping ceiling", "The finished shower room"),
        P("north-cave-under-stairs-wc", "Toilet and basin fitted under the stairs, seen through the door from the kitchen", "The WC under the stairs"),
      ],
    },
    summary: "A red-tiled rear dormer on a terraced house, with a finished bedroom inside, a new shower room upstairs and a WC fitted under the stairs.",
    metaDescription: "Rear dormer in North Cave, East Yorkshire, with a new bedroom, a walk-in shower room and a WC under the stairs. Done in 3 months, with photos.",
    workCompleted: "We carried out the whole job. With scaffolding up across the back of the house, we built the dormer out from the rear roof slope, wrapped the frame in a breather membrane, fixed battens and hung it with red tiles. The window, leadwork and guttering went in with it. Inside, the dormer room was plastered, painted and carpeted. We also installed a new shower room upstairs and fitted a WC and basin into the space under the stairs, off the kitchen.",
    outcome: "A bright bedroom in the new dormer, a walk-in shower room on the same floor and a second toilet downstairs, in a space that is often just a cupboard. The whole job took three months.",
    materials: ["Rear dormer with red hung tiles", "White double window", "Leadwork, black guttering and downpipe", "Walk-in shower with marble-effect wall panels and a glass screen", "Toilet and basin under the stairs", "Plastering, painting and carpet"],
    heading: "North Cave dormer with a new bathroom and under-stairs WC",
    seoTitle: "North Cave Dormer, Bathroom & Under-Stairs WC | EYR",
    // Time from the owner, 28 Dec 2026; no cost given.
    // TODO(owner): the customer's problem, a price band and
    // (with permission) a customer quote.
    problem: null,
    found: null,
    duration: "3 months",
    priceBand: null,
    quote: null,
    related: [{ label: "Loft Conversions", href: "/loft-conversions/" }, { label: "Bathroom Installs", href: "/bathroom-installs.html" }, { label: "Plastering", href: "/plastering.html" }, { label: "Luddington loft conversion", href: "/projects/full-house-renovations/loft-room-renovation/" }],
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
