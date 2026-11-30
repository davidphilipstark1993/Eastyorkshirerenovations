// Master service registry for the hyperlocal pages (areas/<place>/<service>/).
//
// One entry per search-intent cluster: "kitchen fitting", "kitchen fitters",
// "kitchen installation" and "kitchen renovation" are one cluster with one
// canonical page per place, never several competing pages.
//
// Every fact here is either a published EYR figure (scripts/data/business.mjs,
// the service pages, the case studies) or general UK regulation that applies
// everywhere. Place-specific facts come only from scripts/data/locations.json.
// Do not add prices, guarantees or timescales here unless the owner has
// published them.
//
// Each service exports content functions taking `L` (the place context built
// in scripts/build-local-pages.mjs). Paragraph pickers use `L.flags`, so the
// advice on a page follows the housing data for that place.

const a = (href, text) => `<a href="${href}">${text}</a>`;

// Shared outbound references (government / standards bodies only).
export const REF = {
  pd: "https://www.planningportal.co.uk/permission/common-projects",
  partyWall: "https://www.gov.uk/party-walls-building-works",
  asbestos: "https://www.hse.gov.uk/asbestos/",
  vat708: "https://www.gov.uk/guidance/buildings-and-construction-vat-notice-708",
  bats: "https://www.gov.uk/guidance/bats-protection-surveys-and-licences",
  eicr: "https://www.gov.uk/government/publications/electrical-safety-standards-in-the-private-rented-sector-guidance-for-landlords-tenants-and-local-authorities",
  mees: "https://www.gov.uk/guidance/domestic-private-rented-property-minimum-energy-efficiency-standard-landlord-guidance",
  floodMap: "https://flood-map-for-planning.service.gov.uk/",
  approvedDocs: "https://www.gov.uk/government/collections/approved-documents",
};

// ---------------------------------------------------------------------------
// Service definitions
// ---------------------------------------------------------------------------
export const SERVICES = [
  {
    key: "kitchen-fitting",
    name: "Kitchen Fitting",
    lower: "kitchen fitting",
    noun: "kitchen",
    mainPage: "/kitchen-installs.html",
    mainLabel: "kitchen fitting and renovations",
    projectCategory: "kitchens",
    keywords: ["kitchen fitting", "kitchen fitters", "kitchen installation", "kitchen installers", "kitchen renovation", "kitchen refurbishment", "new kitchen", "kitchen fitting cost", "kitchen fitter near me"],
    guides: [["/guides/kitchen-and-bathroom-renovation-costs/", "Kitchen and bathroom renovation costs"]],
    related: ["bathroom-fitting", "plastering", "house-renovations"],
    cta: { label: "Request a free kitchen quote", kind: "quote" },
    titleTail: "Kitchen Fitters",
    desc: (L) => `Kitchen fitting in ${L.name}: design, removal, plumbing, electrics, tiling and finishing by one ${L.baseShort} team${L.driveText ? `, ${L.driveText}` : ""}. Free quote and site visit.`,
    intro: (L) => `We fit and renovate kitchens in ${L.name}${L.parentText}: taking out the old one, any plumbing, electrical and plastering changes, fitting the units and worktops, tiling and the final finish, handled by one team. ${L.drivePara}`,
    included: (L) => [
      "Measured survey and layout planning, including where services can and can't move",
      "Careful removal and disposal of the old kitchen",
      L.flags.oldStock ? "Wall and floor repairs found once the old kitchen is out (common in older houses)" : "Making good walls, floors and ceilings once the old units are out",
      "First-fix plumbing and electrics, then second-fix once units are in",
      "Unit assembly and installation, worktops, upstands and splashbacks",
      "Appliance fitting (gas appliances connected by a Gas Safe registered engineer)",
      "Tiling, plastering and decorating so the room is finished, not just fitted",
    ],
    homes: (L) => pickHomes(L, {
      oldStock: `With ${L.pct.pre_1919}% of homes in ${L.lsoaPhrase} built before 1919, many kitchens here are in rear additions or narrow back rooms with solid walls, uneven floors and chimney breasts. That affects where tall units fit, how pipes and cables are routed (surface runs or chased into solid masonry), and whether the floor needs levelling before a new floor finish goes down.`,
      interwar: `About ${L.pct["1919_1944"]}% of homes in ${L.lsoaPhrase} date from 1919 to 1944. Kitchens in inter-war houses are often small and separate from the dining room, so the usual question is whether to open them up. Taking out a wall between kitchen and dining room is often possible, but it needs checking: if it is load-bearing it needs a steel or beam, structural calculations and building regulations approval.`,
      postwar: `The largest group of homes in ${L.lsoaPhrase} was built between 1945 and 1972 (${L.pct["1945_1972"]}%). Kitchens from that era were designed around far fewer appliances, so a refit is usually a chance to add sockets, improve lighting and fit proper extraction, as well as change the layout.`,
      lateC20: `${L.pct["1973_1999"]}% of homes in ${L.lsoaPhrase} were built between 1973 and 1999. In these houses the original fitted kitchen has usually reached the end of its life, but the room itself is sound, so most of the budget goes on the units, worktops and appliances rather than on repairs.`,
      newBuild: `${L.pct["2000_on"]}% of homes in ${L.lsoaPhrase} have been built since 2000. Kitchens in newer houses are often replaced for layout or quality rather than condition; the services are modern, so moving a sink or hob is usually simpler, though open-plan rooms with engineered joists need care where pipes or cables cross the floor.`,
      bungalows: `Bungalows make up ${L.typ.bungalow}% of homes here. If you are planning for later life, a bungalow kitchen refit is a good time to think about worktop and wall-unit heights, pull-out storage and lighting.`,
      terraces: `Terraced houses make up ${L.typ.terraced}% of the housing here, and terrace kitchens are often galley-shaped. Getting the most from them usually comes down to the corner units, tall storage and where the boiler and washing machine go.`,
      detached: `With ${L.typ.detached}% of homes detached, larger kitchen-diners and kitchens with islands are common requests here; an island with a sink or hob needs services run under the floor, which is easier to plan before the floor finish is chosen.`,
    }),
    regs: (L) => [`A kitchen refit inside the house doesn't normally need planning permission${L.flags.listedAny ? ", although in a listed building internal changes can need listed building consent" : ""}. Building regulations cover new electrical circuits (Part P), gas work (Gas Safe registered engineers only), extraction (Approved Document F: 30 litres per second for a hood over the hob) and any load-bearing wall, which needs structural calculations and approval.`],
    stages: (L) => [
      ["Site visit and quote", `We visit your home in ${L.name}, measure up, look at what is behind the existing kitchen where we can, and give you a written quote that separates the units from the fitting work.`],
      ["Design and ordering", "You choose units, worktops and appliances; we check the layout works with your plumbing, waste, gas and electrics before anything is ordered."],
      ["Strip-out and first fix", "The old kitchen comes out, then pipework and wiring go in where the new layout needs them. Any hidden problems are shown to you and agreed before we carry on."],
      ["Plastering and preparation", "Walls and ceilings are made good or skimmed, and the floor is prepared for the new finish."],
      ["Fitting", "Units, worktops, sinks, taps and appliances go in, followed by splashbacks or tiling."],
      ["Second fix and handover", "Sockets, lighting and appliances are connected and tested, the room is decorated, and we go through everything with you."],
    ],
    cost: (L) => [
      `On average our kitchens come to around £8,500 supply and fit. The real figure for a kitchen in ${L.name} depends on the size of the room, how far the layout changes (moving a sink or hob means moving waste, water and sometimes gas), the units and worktops you choose, and what is found when the old kitchen comes out.`,
      L.flags.oldStock ? "In older houses, budget for some making good: uneven walls, old plaster and floors that need levelling are common once units are removed." : "In newer houses there is usually less remedial work, so more of the budget goes on the kitchen itself.",
    ],
    tips: [
      { when: (L) => L.flags.oldStock || L.flags.someOld, h: "Check the walls before tall units go up", p: "Solid walls and old plaster can be uneven or soft. We check fixings and flatness before wall units and tall housings are hung, and dot-and-dab or reboard where needed." },
      { when: (L) => L.flags.newBuild || L.flags.lateC20, h: "Look at the boiler and its flue", p: "In many 1980s to 2000s houses the boiler sits in a kitchen wall unit. Moving it is possible but adds cost; boxing it in neatly is often the better option." },
      { when: (L) => L.flags.rural, h: "Plan deliveries and parking", p: `Kitchen deliveries arrive on large vehicles. On narrower village lanes we plan delivery times and where the van can wait, so units are not left outside.` },
      { when: () => true, h: "Decide on appliances early", p: "Integrated appliances set the size of the units around them, so we need the model numbers before the kitchen is ordered." },
      { when: (L) => L.flags.bungalows, h: "Think about access", p: "Pull-out larders, drawers instead of base cupboards and a raised oven are simple changes that make a kitchen easier to use for years." },
      { when: (L) => L.flags.detached || L.flags.semis, h: "Consider knocking through", p: "Joining a kitchen and dining room is a common request in semi-detached and detached houses. We can arrange the structural calculation and building control approval if the wall is load-bearing." },
      { when: (L) => L.flags.flats, h: "Flats: check the lease", p: "If you live in a flat, check your lease and the managing agent's rules before moving any waste or water pipes, and tell neighbours below about noisy days." },
    ],
    faqs: (L) => [
      { q: `How much does a new kitchen cost in ${L.name}?`, a: `Our kitchens average around £8,500 supply and fit, but the price depends on size, layout changes and the units you choose. We give a free written quote after a site visit in ${L.name}.` },
      { q: `How long does a kitchen fit take?`, a: "A straightforward replacement in the same layout is quicker than a kitchen where walls, plumbing or wiring move. We give you a programme with the quote, and tell you which days you will be without a working kitchen." },
      { q: `Do I need planning permission for a new kitchen in ${L.name}?`, a: `Not for a refit inside the house${L.flags.listedAny ? ", unless the house is listed, when listed building consent may be needed for internal changes" : ""}. Building regulations still cover new electrical circuits, gas work and structural changes, and we arrange those parts.` },
    ],
  },

  {
    key: "bathroom-fitting",
    name: "Bathroom Fitting",
    lower: "bathroom fitting",
    noun: "bathroom",
    mainPage: "/bathroom-installs.html",
    mainLabel: "bathroom renovations",
    projectCategory: "bathrooms",
    keywords: ["bathroom fitting", "bathroom fitters", "bathroom installation", "bathroom renovation", "bathroom refurbishment", "en-suite", "en-suite renovation", "wet room", "shower room", "downstairs toilet", "bathroom tiling", "bathroom fitting cost"],
    guides: [["/guides/kitchen-and-bathroom-renovation-costs/", "Kitchen and bathroom renovation costs"]],
    related: ["kitchen-fitting", "plastering", "damp-proofing"],
    cta: { label: "Request a free bathroom quote", kind: "quote" },
    titleTail: "Bathroom Fitters",
    desc: (L) => `Bathroom fitting in ${L.name}: bathrooms, en-suites, shower rooms and wet rooms, stripped out, waterproofed, tiled and finished by one team. Free quote.`,
    intro: (L) => `We renovate bathrooms, en-suites, shower rooms and wet rooms in ${L.name}${L.parentText}: strip-out, plumbing and electrics, waterproofing, tiling and the finished room, with one team responsible for the lot. ${L.drivePara}`,
    included: (L) => [
      "Strip-out of the old suite, tiles and boxing, and disposal",
      "Floor and wall repairs, including replacing rotten boards or levelling where needed",
      "Plumbing alterations, new waste routes and pressure checks",
      "Waterproofing (tanking) of shower areas and wet room floors",
      "Bathroom electrics: extractor fan, lighting and shaver points, on RCD-protected circuits",
      L.flags.bungalows ? "Level-access showers, grab-rail fixings and easier-to-use taps on request" : "Showers, baths, vanity units and storage fitted and sealed",
      "Wall and floor tiling, then plastering and decorating",
    ],
    homes: (L) => pickHomes(L, {
      oldStock: `${L.pct.pre_1919}% of homes in ${L.lsoaPhrase} were built before 1919. Bathrooms in houses of that age are often later additions, in a rear extension or a converted bedroom, with timber floors that need checking for strength and rot before heavy baths or stone tiles go down. Solid external walls also make good extraction more important, because there is no cavity to stop cold surfaces attracting condensation.`,
      interwar: `About ${L.pct["1919_1944"]}% of homes in ${L.lsoaPhrase} date from 1919 to 1944. Inter-war bathrooms are often small with a separate toilet; combining the two into one larger room is a popular change, and the wall between them is usually non-structural, though we check before it comes out.`,
      postwar: `${L.pct["1945_1972"]}% of homes in ${L.lsoaPhrase} were built between 1945 and 1972. Bathrooms from that era tend to be compact, with the cylinder cupboard next door; if you are moving to a combi boiler, that cupboard can often become part of a bigger bathroom or a shower.`,
      lateC20: `${L.pct["1973_1999"]}% of homes in ${L.lsoaPhrase} were built between 1973 and 1999, many with a main bathroom plus a small en-suite. Upgrading the en-suite shower to a larger tray or a walk-in screen is one of the most common jobs in houses of this age.`,
      newBuild: `${L.pct["2000_on"]}% of homes in ${L.lsoaPhrase} were built from 2000 onwards. Newer bathrooms are usually replaced to change the layout or the quality of fittings. Engineered joists limit where new waste pipes can run, so moving a toilet needs planning rather than guesswork.`,
      bungalows: `Bungalows account for ${L.typ.bungalow}% of homes here, and we are often asked to replace a bath with a level-access shower. That usually means a low-profile tray or a wet-room floor, a waterproofed floor and walls, and solid fixings for grab rails, even if you don't fit them straight away.`,
      terraces: `With ${L.typ.terraced}% of homes terraced, many bathrooms here are long and narrow. A shower bath or a walk-in screen at one end, wall-hung units and good lighting make the most of the space.`,
      detached: `Detached houses make up ${L.typ.detached}% of homes here, so en-suites, second bathrooms and downstairs toilets are frequent projects alongside main bathrooms.`,
    }),
    regs: (L) => [`A new bathroom inside the house doesn't normally need planning permission. A bathroom is a special location for electrical work, so new circuits are notifiable under Part P and must be RCD protected, and a new extractor should meet Approved Document F (15 litres per second).${L.flags.flats ? " In a flat, check the lease before moving waste pipes." : ""}`],
    stages: (L) => [
      ["Site visit and quote", `We look at the room, the pipe and waste routes and the boiler, then give you a written quote for your ${L.name} bathroom with the suite and fitting priced clearly.`],
      ["Strip-out", "The old suite, tiles and boxing come out. Floors and walls are checked, and any rot, leaks or loose plaster are shown to you before they are put right."],
      ["First fix", "New pipework, wastes and cables go in for the new layout, then the walls are boarded or plastered."],
      ["Waterproofing", "Shower areas and wet-room floors are tanked so water stays where it should."],
      ["Tiling and fitting", "Walls and floors are tiled, then the suite, brassware, furniture and screens are fitted."],
      ["Testing and handover", "Everything is tested for leaks, the extractor and lighting are commissioned, sealant goes on, and the room is cleaned."],
    ],
    cost: (L) => [
      `A typical bathroom we fit comes to around £6,000. The price for your ${L.name} bathroom depends on the room size, the suite, how much is tiled, whether it becomes a wet room or keeps a shower tray, and whether pipes and the toilet move.`,
      L.nearestProject?.bathrooms ? `For a real example, our ${projectLink(L.nearestProject.bathrooms)} ${L.nearestProject.bathrooms.p.priceBand ? `came to ${L.nearestProject.bathrooms.p.priceBand}` : "is written up in full"}${L.nearestProject.bathrooms.p.duration ? ` and took ${L.nearestProject.bathrooms.p.duration} on site` : ""}.` : "",
    ],
    tips: [
      { when: (L) => L.flags.oldStock || L.flags.someOld, h: "Check the floor first", p: "Old timber floors under bathrooms often have water damage. Finding it before tiling costs far less than lifting a new floor later." },
      { when: () => true, h: "Ventilation matters as much as the suite", p: "A properly sized, quiet extractor fan with an overrun timer stops mould on ceilings and sealant. Ask for one even if the old room never had one." },
      { when: (L) => L.flags.bungalows, h: "Plan for later life now", p: "A level-access shower and reinforced walls cost little extra during a refit and avoid a second renovation later." },
      { when: (L) => L.flags.newBuild || L.flags.lateC20, h: "Combi boilers and showers", p: "If you have a combi boiler, the shower's flow depends on your mains pressure. We check flow rates before you choose a large rainfall head." },
      { when: (L) => L.flags.terraces, h: "Use the width you have", p: "In a narrow bathroom, wall-hung toilets and basins free up floor space and make cleaning easier." },
      { when: (L) => L.flags.detached || L.flags.semis, h: "Adding an en-suite", p: "Taking space from a bedroom for an en-suite works best where the waste can reach the existing soil stack. We check the route before you commit to the layout." },
      { when: (L) => L.flags.hard, h: "Hard water and glass screens", p: "Limescale builds up quickly on screens and taps in hard-water areas. Easy-clean glass coatings help, and some customers add a water softener at the same time." },
    ],
    faqs: (L) => [
      { q: `How much does a bathroom renovation cost in ${L.name}?`, a: `A typical bathroom we fit costs around £6,000, depending on size, suite, tiling and layout changes. We quote for free after a site visit.` },
      { q: "Can you turn a bath into a walk-in shower or wet room?", a: "Yes. We check the floor structure and the waste route first, then waterproof the floor and walls before tiling. A full wet room needs a fall to the drain across the floor, which suits some rooms better than others." },
      { q: `Do you fit en-suites and downstairs toilets in ${L.name}?`, a: "Yes. Both depend mainly on getting the waste to the soil stack, and a downstairs toilet also needs its own ventilation. We check both on the site visit." },
    ],
  },

  {
    key: "house-renovations",
    name: "House Renovations",
    lower: "house renovations",
    noun: "renovation",
    mainPage: "/full-house-renovations.html",
    mainLabel: "full house renovations",
    projectCategory: "full-house-renovations",
    keywords: ["house renovations", "full house renovation", "home renovations", "property refurbishment", "house refurbishment", "internal alterations", "room renovations", "rental property refurbishment", "renovation contractor", "renovation company", "house renovation cost"],
    guides: [["/guides/planning-a-full-house-renovation/", "Planning a full house renovation"]],
    related: ["kitchen-fitting", "bathroom-fitting", "damp-proofing", "plastering"],
    cta: { label: "Request a free renovation quote", kind: "quote" },
    titleTail: "Refurbishment",
    desc: (L) => `House renovations and refurbishment in ${L.name}: damp, plastering, electrics, kitchens, bathrooms and decorating run by one team on one schedule. Free quote.`,
    intro: (L) => `We renovate and refurbish homes in ${L.name}${L.parentText}, from a few rooms to a whole house: repairs and damp first, then electrics, plumbing, plastering, kitchens, bathrooms, flooring and decorating, in the right order and with one point of contact. ${L.drivePara}`,
    included: (L) => [
      "A survey of the whole house before work is priced, including damp and the condition of plaster and floors",
      "Strip-out and removal of old fixtures, finishes and waste",
      "Internal alterations: stud walls, door openings and, with structural approval, wall removals",
      "Rewiring or electrical upgrades and plumbing alterations",
      "Plastering, skimming and replastering",
      "Kitchens, bathrooms, flooring and joinery",
      "Decorating and a final snagging visit",
    ],
    homes: (L) => pickHomes(L, {
      oldStock: `${L.pct.pre_1919}% of homes in ${L.lsoaPhrase} were built before 1919. Renovating a house of that age usually starts with the fabric: solid walls, old lime plaster, suspended timber floors and chimney breasts all need the right materials. Covering solid walls with impermeable plaster or paint is one of the most common causes of damp we see in older houses.`,
      interwar: `About ${L.pct["1919_1944"]}% of homes in ${L.lsoaPhrase} were built between 1919 and 1944. Inter-war houses often still have original wiring in places, small separate rooms and early cavity walls; a renovation tends to combine a rewire with opening up the ground floor.`,
      postwar: `${L.pct["1945_1972"]}% of homes in ${L.lsoaPhrase} date from 1945 to 1972. Houses of this era are often sound but tired: original wiring and heating, single-skin extensions, textured ceilings and small kitchens. Textured coatings and some boards from before 2000 can contain asbestos, so they are tested before they are disturbed.`,
      lateC20: `${L.pct["1973_1999"]}% of homes in ${L.lsoaPhrase} were built between 1973 and 1999. Renovations here are usually about layout and finish rather than repairs: new kitchens and bathrooms, knocking through, replacing doors and flooring, and upgrading insulation.`,
      newBuild: `${L.pct["2000_on"]}% of homes in ${L.lsoaPhrase} have been built since 2000. In newer houses, renovation work is mostly cosmetic or layout-led, and some estates have planning conditions that affect garages and extensions, so we check the planning history first.`,
      bungalows: `Bungalows are ${L.typ.bungalow}% of homes here. Bungalow renovations often include the loft (storage or a room), level-access bathrooms and widening doorways.`,
      flats: `Flats and maisonettes are ${L.typ.flat}% of homes here. Flat refurbishments need the freeholder's or managing agent's agreement for some work, and careful planning of noisy days and deliveries.`,
      terraces: `Terraced houses are ${L.typ.terraced}% of homes here. Shared walls bring the Party Wall etc. Act 1996 into play for some structural work, and rear access often decides how materials and skips are handled.`,
    }),
    regs: (L) => [`Structural alterations, rewiring, replacement windows and heating work are covered by building regulations. ${L.flags.postwar || L.flags.interwar || L.flags.oldStock || L.flags.someOld ? `Before stripping out a pre-2000 house, have it checked for asbestos (${a(REF.asbestos, "HSE guidance")}).` : ""} ${L.flags.terraces || L.flags.semis ? `Work on a shared wall can bring in the ${a(REF.partyWall, "Party Wall etc. Act 1996")}.` : ""} A home empty for two years or more can qualify for 5% VAT on the renovation (${a(REF.vat708, "HMRC VAT Notice 708")}); landlords should line the work up with the ${a(REF.eicr, "five-yearly electrical safety check")}.`],
    stages: (L) => [
      ["Survey and scope", `We go through the house in ${L.name} with you, check for damp and structural issues, and agree what is in and out of the job.`],
      ["Programme and quote", "You get a written quote and a programme showing the order of trades, the rooms affected each week, and the decisions we need from you and when."],
      ["Strip-out and repairs", "Old finishes come out, then repairs are made: damp causes, floors, ceilings and anything found behind the walls, agreed with you before we proceed."],
      ["First fix", "Electrics, plumbing and any structural or stud-wall work go in before walls are closed up."],
      ["Plastering and fitting", "Plastering, then kitchens, bathrooms, joinery and flooring."],
      ["Decorating and snagging", "Decorating, a final clean and a walk-round to agree any snags."],
    ],
    cost: (L) => [
      `There is no honest single price for a house renovation in ${L.name}: it depends on the number of rooms, the condition of the fabric, whether you are rewiring or replumbing, and the kitchen and bathroom specification. The quickest way to a reliable figure is a survey and an itemised quote, which we provide free.`,
      L.nearestProject?.["full-house-renovations"] ? `As a guide, our ${projectLink(L.nearestProject["full-house-renovations"])} ${L.nearestProject["full-house-renovations"].p.priceBand ? `came to ${L.nearestProject["full-house-renovations"].p.priceBand}` : ""}${L.nearestProject["full-house-renovations"].p.duration ? ` over ${L.nearestProject["full-house-renovations"].p.duration}` : ""}.` : "",
    ],
    tips: [
      { when: () => true, h: "Fix damp before finishes", p: "Plastering or decorating over an unsolved damp problem is the most expensive mistake in a renovation. A damp survey first costs far less than redoing rooms." },
      { when: (L) => L.flags.oldStock || L.flags.someOld, h: "Use breathable materials on solid walls", p: "Lime plaster and breathable paints let solid walls dry out. Gypsum and modern masonry paints can trap moisture in them." },
      { when: (L) => L.flags.postwar || L.flags.interwar, h: "Test before you strip out", p: "Artex, floor tiles and some boards from before 2000 can contain asbestos. A survey before strip-out keeps the programme on track." },
      { when: (L) => L.flags.flats, h: "Get consent in writing", p: "If you own a flat, get the freeholder's consent for structural or plumbing changes before the start date is fixed." },
      { when: () => true, h: "Make decisions early", p: "Kitchen, bathroom and flooring choices drive the electrics and plumbing. Deciding them before first fix avoids changes once walls are plastered." },
      { when: (L) => L.flags.rural, h: "Plan skips and storage", p: "On village properties without parking, skip permits, wait-and-load collections and secure storage for materials need sorting before the start." },
      { when: (L) => L.flags.conservation || L.flags.listedMany, h: "Check heritage status first", p: "If your house is listed, internal alterations can need listed building consent too. We check the list entry before pricing." },
    ],
    faqs: (L) => [
      { q: `Can you manage a full renovation in ${L.name} from start to finish?`, a: "Yes. We run the trades in sequence and you have one point of contact. Where specialist work is needed, such as structural calculations, we arrange it as part of the job." },
      { q: "Can I live in the house during the work?", a: "Often, yes, if one kitchen or bathroom stays usable and the work is done in phases. We plan the programme around that if you need it." },
      { q: "Do you refurbish rental properties?", a: "Yes, including turnarounds between tenants, and we can carry out landlord damp and mould reports. Electrical work is tested and certified on completion." },
    ],
  },

  {
    key: "damp-proofing",
    name: "Damp Proofing",
    lower: "damp proofing",
    noun: "damp",
    mainPage: "/damp-proofing/",
    mainLabel: "damp proofing and damp surveys",
    projectCategory: "damp-proofing",
    keywords: ["damp proofing", "damp survey", "damp specialist", "damp proofing company", "rising damp treatment", "penetrating damp", "condensation control", "black mould treatment", "damp proof course", "cellar tanking", "basement waterproofing", "damp plaster repairs", "pre-purchase damp survey", "landlord damp and mould report", "damp proofing cost"],
    guides: [["/guides/what-does-a-damp-survey-include/", "What a damp survey includes"], ["/guides/damp-or-condensation/", "Damp or condensation?"], ["/guides/damp-proofing-cost-hull/", "Damp proofing costs"]],
    related: ["plastering", "house-renovations"],
    cta: { label: "Book a £119 damp survey", kind: "damp" },
    titleTail: "Damp Surveys",
    desc: (L) => `Damp proofing in ${L.name}: £119 damp surveys that find the cause, then rising damp, penetrating damp, condensation and mould treated properly. Book online.`,
    intro: (L) => `We carry out damp surveys and damp proofing in ${L.name}${L.parentText}. Every job starts with finding the cause, because rising damp, penetrating damp and condensation need different fixes, and treating the wrong one is how damp comes back. ${L.drivePara}`,
    included: (L) => [
      "A £119 damp survey with moisture readings and a written report of the cause",
      "Pre-purchase damp surveys for buyers, and £99 landlord damp and mould reports",
      "Rising damp treatment, including remedial damp-proof courses where they are the right answer",
      "Penetrating damp repairs: gutters, pointing, render, sills and ground levels",
      "Condensation control: extraction, positive input ventilation and heating advice",
      "Mould treatment, and replastering of salt-damaged walls",
      L.flags.oldStock ? "Breathable lime-based repairs for solid-walled older houses" : "Cellar and basement tanking where a below-ground room needs to stay dry",
    ],
    homes: (L) => pickHomes(L, {
      oldStock: `${L.pct.pre_1919}% of homes in ${L.lsoaPhrase} were built before 1919, mostly with solid walls and no cavity. These houses were designed to let moisture in and out; cement render, raised ground levels and plastic paints stop them drying, and that trapped moisture is often mistaken for rising damp. We check those causes before recommending any injected damp-proof course.`,
      interwar: `About ${L.pct["1919_1944"]}% of homes in ${L.lsoaPhrase} were built between 1919 and 1944. Houses of this age often have early cavity walls, slate or bitumen damp-proof courses and suspended timber floors; blocked air bricks and bridged cavities are common causes of damp low on the walls.`,
      postwar: `${L.pct["1945_1972"]}% of homes in ${L.lsoaPhrase} date from 1945 to 1972. Damp in houses of this era is more often condensation or a specific defect (a leaking gutter, a failed sill, a patio laid above the damp-proof course) than true rising damp.`,
      lateC20: `${L.pct["1973_1999"]}% of homes in ${L.lsoaPhrase} were built between 1973 and 1999. These houses have cavity walls and plastic damp-proof courses, so black mould and wet windows are usually condensation, made worse where trickle vents are closed and extractors are weak.`,
      newBuild: `${L.pct["2000_on"]}% of homes in ${L.lsoaPhrase} were built from 2000 onwards. Well-sealed newer homes depend on their ventilation working; mould in these houses is usually condensation, and the fix is airflow and extraction, not chemical treatment.`,
      bungalows: `Bungalows are ${L.typ.bungalow}% of homes here. With every room on the ground floor, ground levels, air bricks and floor voids matter more, and condensation tends to gather on the coldest external corners and behind wardrobes.`,
      flats: `Flats are ${L.typ.flat}% of homes here. Damp in a flat can come from a neighbour's leak or a shared roof or gutter, so the survey also tells you what is the freeholder's responsibility.`,
    }),
    regs: (L) => [`Damp treatment rarely needs planning permission, though new render or replacement windows can${L.flags.conservation ? ", particularly in a conservation area" : ""}. Landlords: our ${a("/guides/awaabs-law-private-landlords/", "guide to Awaab's Law")} explains where the law stands on damp and mould in rented homes.`],
    stages: (L) => [
      ["Book a survey", `You book online or by phone. We aim to inspect within 5 days of your request in ${L.name}.`],
      ["Survey", "We take moisture readings, look at the outside of the building, check ground levels, gutters, pointing and ventilation, and find the source."],
      ["Written report", "You get a report explaining the cause and what we recommend, with a quote if work is needed. Sometimes the fix is a gutter or an extractor, not damp proofing."],
      ["Repair the cause", "The cause is fixed first: an external defect, a ventilation problem or, where it is genuinely rising damp, a damp-proof course."],
      ["Strip and replaster", "Salt-damaged plaster is removed and the wall replastered with a suitable system, then left to dry before decorating."],
      ["Guarantee and aftercare", "Damp proofing work is backed by written guarantees of up to 30 years, and we explain the drying period and what to watch for."],
    ],
    cost: (L) => [
      `A damp survey costs £119 and a landlord damp and mould report £99. The cost of any treatment depends on the cause and how much plaster has to be replaced; some problems are solved with ventilation or a small external repair, others need a damp-proof course and replastering of several walls.`,
      L.nearestProject?.["damp-proofing"] ? `For a real example, our ${projectLink(L.nearestProject["damp-proofing"])} ${L.nearestProject["damp-proofing"].p.priceBand ? `came to ${L.nearestProject["damp-proofing"].p.priceBand}` : ""}${L.nearestProject["damp-proofing"].p.duration ? ` and took ${L.nearestProject["damp-proofing"].p.duration}` : ""}.` : "",
    ],
    tips: [
      { when: () => true, h: "Don't redecorate over damp", p: "Stain blockers and new paint hide damp for a while but trap it in the wall. Find the cause first." },
      { when: (L) => L.flags.oldStock || L.flags.someOld, h: "Look outside first", p: "On older houses, check gutters, downpipes, pointing and whether paths or flower beds sit above the damp-proof course. These cause more damp than a failed damp course." },
      { when: (L) => L.flags.lateC20 || L.flags.newBuild || L.flags.postwar, h: "Mould on window reveals is usually condensation", p: "Keep trickle vents open, use extractors with the door shut while cooking and showering, and avoid drying washing on radiators." },
      { when: (L) => L.flags.bungalows, h: "Keep air bricks clear", p: "Suspended floors need airflow underneath. Air bricks blocked by paths, soil or extensions are a common cause of damp floors and musty smells." },
      { when: (L) => L.flags.buying, h: "Buying? Survey before exchange", p: "A pre-purchase damp survey gives you a cause and a costed fix to negotiate with, rather than a vague note on a mortgage valuation." },
      { when: (L) => L.flags.flats || L.flags.terraces, h: "Check shared defects", p: "In terraces and flats, damp can come from a shared gutter, a neighbour's chimney or a party-wall defect. The survey identifies where the water is actually coming from." },
    ],
    faqs: (L) => [
      { q: `How much is a damp survey in ${L.name}?`, a: `£119, with a written report explaining the cause and what we recommend. We aim to inspect within 5 days of your request.` },
      { q: "Do I need a damp-proof course?", a: "Only if the survey shows rising damp. Many damp problems are penetrating damp or condensation, and a damp-proof course would not fix them." },
      { q: `Do you do landlord damp and mould reports in ${L.name}?`, a: "Yes. Our landlord damp and mould report costs £99 and sets out the cause, the risk and the remedial work recommended." },
    ],
  },

  {
    key: "garage-conversions",
    name: "Garage Conversions",
    lower: "garage conversion",
    noun: "garage conversion",
    mainPage: "/garage-conversions/",
    mainLabel: "garage conversions",
    projectCategory: "garage-conversions",
    keywords: ["garage conversion", "garage conversions", "garage conversion builders", "garage conversion cost", "garage to bedroom", "garage to office", "garage to gym", "integral garage conversion"],
    guides: [["/guides/garage-conversion-cost-planning-and-regulations/", "Garage conversion costs, planning and regulations"], ["/guides/what-goes-into-a-garage-conversion/", "What goes into a garage conversion"]],
    related: ["loft-conversions", "garden-rooms", "house-renovations"],
    cta: { label: "Request a garage conversion quote", kind: "quote" },
    titleTail: "Conversion Builders",
    desc: (L) => `Garage conversions in ${L.name}: the garage door replaced with a wall and window, then insulation, electrics, plastering and flooring. Building regs handled. Free quote.`,
    intro: (L) => `We convert garages in ${L.name}${L.parentText} into bedrooms, offices, playrooms and gyms: a new front wall and window where the door was, insulated floor, walls and ceiling, electrics and heating, plastering and flooring, with building regulations approval handled. ${L.drivePara}`,
    included: () => [
      "Removal of the garage door and a new insulated wall with window, built on suitable foundations",
      "Damp-proof membrane and an insulated, raised floor",
      "Insulated walls and ceiling to current building regulations",
      "Electrics, lighting and heating, extended or new",
      "Ventilation and, where needed, fire-safety measures such as an escape window",
      "Plastering, skirting, doors, flooring and decorating",
      "Building control application and inspections",
    ],
    homes: (L) => pickHomes(L, {
      newBuild: `${L.pct["2000_on"]}% of homes in ${L.lsoaPhrase} have been built since 2000, and integral and attached garages are common on newer estates. Some of those estates have planning conditions that remove permitted development rights or require the garage to stay available for parking, so we check the planning history for your address before anything else.`,
      lateC20: `${L.pct["1973_1999"]}% of homes in ${L.lsoaPhrase} were built between 1973 and 1999, a period when attached and integral single garages were standard. These garages are usually the right size for a bedroom, study or snug, and the existing walls are often single-skin, so they need insulating or lining.`,
      postwar: `${L.pct["1945_1972"]}% of homes in ${L.lsoaPhrase} date from 1945 to 1972. Garages from this era are often attached at the side, sometimes with a flat roof that needs replacing or upgrading as part of the conversion.`,
      detached: `Detached homes are ${L.typ.detached}% of the housing here, and detached houses with double or integral garages are the most frequent garage conversion projects we price.`,
      semis: `Semi-detached houses make up ${L.typ.semi}% of homes here. A side garage on a semi often converts to a downstairs bedroom, shower room or utility, linked through to the kitchen.`,
      bungalows: `Bungalows are ${L.typ.bungalow}% of homes here. Converting a bungalow's garage can add a bedroom on the same level as everything else, which suits multi-generational living.`,
      oldStock: `${L.pct.pre_1919}% of homes in ${L.lsoaPhrase} are pre-1919. Garages on older plots are usually later, separate buildings, which are converted like a garden room or outbuilding rather than as part of the house.`,
    }),
    regs: (L) => [`Converting an attached or integral garage is often permitted development when the outside change is a matching wall and window, unless the property's permitted development rights were removed${L.flags.newBuild ? " (more common on newer estates)" : ""}. Turning a garage into a habitable room needs building regulations approval: foundations, damp protection, insulation, ventilation, fire safety and electrics are inspected.`],
    stages: (L) => [
      ["Site visit and checks", `We check the garage in ${L.name}, its floor level, walls and roof, and look up any planning conditions on your property.`],
      ["Building control", "We submit the building regulations application, and a structural note for the new wall where needed."],
      ["Front wall and window", "The door comes out and the new wall goes up on suitable foundations, with the window fitted."],
      ["Floor, walls and ceiling", "Damp-proof membrane, insulation and a new floor; studwork or insulated lining to the walls; insulated ceiling."],
      ["First fix and plastering", "Electrics, heating and ventilation go in, then plasterboard and plaster."],
      ["Finishing", "Doors, skirting, flooring and decorating, then building control's final inspection and completion certificate."],
    ],
    cost: (L) => [
      `The cost of a garage conversion in ${L.name} depends on the size of the garage, the floor level, the condition of the walls and roof, and what the room is for (a bedroom with an en-suite costs more than a study).`,
      L.nearestProject?.["garage-conversions"] ? `For a real figure, our ${projectLink(L.nearestProject["garage-conversions"])} came to ${L.nearestProject["garage-conversions"].p.priceBand} and took ${L.nearestProject["garage-conversions"].p.duration}.` : "",
    ],
    tips: [
      { when: (L) => L.flags.newBuild, h: "Check planning conditions", p: "Some newer estates require garages to stay as parking. Your council's planning register shows any conditions on the original permission." },
      { when: () => true, h: "Mind the floor level", p: "Garage floors are usually lower than the house. Raising the floor with insulation lets the room meet the house at one level." },
      { when: () => true, h: "Think about parking", p: "Losing the garage can push cars onto the street. Check the driveway still fits what you need." },
      { when: (L) => L.flags.lateC20 || L.flags.postwar, h: "Single-skin walls need lining", p: "Many older garages have single-thickness brick walls, which need an insulated lining and moisture protection to meet building regulations." },
      { when: (L) => L.flags.bungalows || L.flags.detached, h: "Use it for a ground-floor bedroom", p: "With a shower room alongside, a converted garage gives a ground-floor bedroom, useful for visiting family or later life." },
    ],
    faqs: (L) => [
      { q: `Do I need planning permission to convert my garage in ${L.name}?`, a: "Often not, if your permitted development rights are intact and the outside change is a matching wall and window. Some estates have conditions requiring the garage to stay, so we check first. Turning it into a habitable room needs building regulations approval." },
      { q: "How long does a garage conversion take?", a: L.nearestProject?.["garage-conversions"]?.p.duration ? `Our ${L.nearestProject["garage-conversions"].p.location} garage conversion took ${L.nearestProject["garage-conversions"].p.duration}. Larger or more complex conversions take longer.` : "It depends on the size and spec. We give you a programme with the quote." },
      { q: "Can a converted garage be a bedroom?", a: "Yes, provided it meets building regulations for a habitable room, including ventilation and a means of escape in case of fire." },
    ],
  },

  {
    key: "loft-conversions",
    name: "Loft Conversions",
    lower: "loft conversion",
    noun: "loft conversion",
    mainPage: "/loft-conversions/",
    mainLabel: "loft conversions",
    projectCategory: "full-house-renovations",
    projectFilter: (p) => p.slug === "loft-room-renovation",
    keywords: ["loft conversion", "loft conversions", "loft conversion builders", "loft conversion cost", "dormer loft conversion", "velux loft conversion", "rooflight loft conversion", "loft room"],
    guides: [["/guides/planning-a-full-house-renovation/", "Planning a full house renovation"]],
    related: ["house-renovations", "plastering", "bathroom-fitting"],
    cta: { label: "Request a loft conversion visit", kind: "visit" },
    titleTail: "Loft Conversion Builders",
    desc: (L) => `Loft conversions in ${L.name}: rooflight and dormer lofts, stairs, insulation, electrics and finishing, with building regulations approval arranged. Free site visit.`,
    intro: (L) => `We carry out loft conversions in ${L.name}${L.parentText}, from rooflight conversions within the existing roof to dormer lofts that add headroom, along with the stairs, floor, insulation, electrics, plastering and finishing. ${L.drivePara}`,
    included: () => [
      "A feasibility check of headroom, roof structure and where the stairs can go",
      "Structural calculations and building regulations application (arranged with an engineer)",
      "New floor joists and any steels the design needs",
      "Rooflights or a dormer, and roof alterations",
      "Insulation, fire-safety measures and a staircase to building regulations",
      "Electrics, heating and, if wanted, an en-suite or shower room",
      "Plastering, joinery, fitted storage in the eaves and decorating",
    ],
    homes: (L) => pickHomes(L, {
      oldStock: `${L.pct.pre_1919}% of homes in ${L.lsoaPhrase} were built before 1919. Older roofs with traditional rafters and purlins often convert well, but the existing ceiling joists are rarely strong enough for a floor, and solid gable walls need checking before steels bear on them.`,
      interwar: `About ${L.pct["1919_1944"]}% of homes in ${L.lsoaPhrase} date from 1919 to 1944, and hipped-roof inter-war semis are a classic loft conversion. Headroom is often good, and a hip-to-gable or rear dormer usually adds most of the usable space.`,
      postwar: `${L.pct["1945_1972"]}% of homes in ${L.lsoaPhrase} were built between 1945 and 1972. Roofs of this era are often traditionally framed and can be converted, though lower pitches limit headroom.`,
      lateC20: `${L.pct["1973_1999"]}% of homes in ${L.lsoaPhrase} were built between 1973 and 1999, when trussed rafter roofs became standard. Trussed roofs can be converted, but the trusses have to be replaced or strengthened with an engineered design, which affects the cost.`,
      newBuild: `${L.pct["2000_on"]}% of homes in ${L.lsoaPhrase} have been built since 2000. Many newer roofs use trussed rafters and lower pitches, so some lofts suit storage or a modest room better than a full conversion; we tell you honestly which yours is.`,
      bungalows: `Bungalows are ${L.typ.bungalow}% of homes here, and a bungalow loft can become one or two bedrooms. The stair position is the main design question, because it takes space from the floor below.`,
      terraces: `Terraced houses are ${L.typ.terraced}% of homes here. Terrace lofts usually involve the party walls on both sides, so the Party Wall etc. Act 1996 is part of the planning.`,
    }),
    regs: (L) => [`Many lofts are permitted development within 40 cubic metres of added roof volume on a terraced house or 50 on a semi or detached house, with no extension on the roof slope that faces the road at the front${L.flags.conservation ? `; inside a conservation area (${L.caNames.length === 1 ? `the ${L.caNames[0]} conservation area touches ${L.name}` : `${L.caNames.length} touch ${L.name}`}), dormers need planning permission` : ""}. Converting a loft into a room needs building regulations approval for structure, fire safety, stairs and insulation${L.flags.terraces || L.flags.semis ? `, and party wall notices apply to steels in a shared wall (${a(REF.partyWall, "guidance")})` : ""}. If bats use the roof, a survey may be needed (${a(REF.bats, "Natural England")}).`],
    stages: (L) => [
      ["Feasibility visit", `We measure the headroom in your ${L.name} loft, check the roof structure and work out where a staircase can go without spoiling the floor below.`],
      ["Design and approvals", "Drawings, structural calculations and the building regulations application; planning or a lawful development certificate if needed; party wall notices where they apply."],
      ["Structure", "New floor joists, steels where required, and roof alterations, rooflights or the dormer."],
      ["Stairs and first fix", "The staircase goes in, then electrics, heating and any plumbing, with fire-safety measures."],
      ["Insulation and plastering", "Insulation to current standards, then plasterboard and plaster."],
      ["Finishing", "Joinery, eaves storage, flooring and decorating, and building control's completion certificate."],
    ],
    cost: (L) => [
      `The cost of a loft conversion in ${L.name} depends mostly on the roof structure (traditional rafters or trussed), whether a dormer is needed for headroom, the stair position, and whether you want a bathroom in the loft. We give a fixed written quote once the design and structural calculations are done.`,
      L.loftProject ? `You can see a finished example in our ${projectLink(L.loftProject)} case study.` : "",
    ],
    tips: [
      { when: () => true, h: "Measure the headroom", p: "As a rough guide, you need about 2.2 metres or more from the top of the ceiling joists to the underside of the ridge for a comfortable room." },
      { when: () => true, h: "Plan the stairs first", p: "The best loft layout is useless if the stairs take half a bedroom below. Building regulations allow reduced headroom over loft stairs in some cases, which helps." },
      { when: (L) => L.flags.terraces || L.flags.semis, h: "Serve party wall notices early", p: "If steels go into a shared wall, your neighbours need notice under the Party Wall etc. Act 1996 before work starts." },
      { when: (L) => L.flags.conservation, h: "Rooflights may avoid planning", p: "If a dormer would need permission because of the conservation area, a rooflight conversion can sometimes give enough space without it." },
      { when: (L) => L.flags.bungalows, h: "Think about who will use it", p: "A bungalow loft is ideal for a guest room or a home office, keeping the main bedrooms on the ground floor." },
      { when: (L) => L.flags.lateC20 || L.flags.newBuild, h: "Trussed roofs need an engineer", p: "Never cut trussed rafters without an engineered design. Replacing them is normal in a conversion, but it must be designed." },
    ],
    faqs: (L) => [
      { q: `Do I need planning permission for a loft conversion in ${L.name}?`, a: `Often not, if it fits within permitted development limits${L.flags.conservation ? ", but if your house is inside a conservation area (one or more touch " + L.name + "), dormers need planning permission" : ""}. Converting a loft into a room needs building regulations approval.` },
      { q: "Is my loft suitable for a conversion?", a: "It depends on headroom, the roof structure and where the stairs can go. We check all three on a free site visit." },
      { q: "Can you add a bathroom in the loft?", a: "Often, yes, if the waste can reach the soil stack. We check the route at the feasibility stage." },
    ],
  },

  {
    key: "orangeries",
    name: "Orangeries",
    lower: "orangery",
    noun: "orangery",
    mainPage: "/orangeries/",
    mainLabel: "orangeries",
    projectCategory: "orangeries",
    keywords: ["orangery", "orangeries", "orangery builders", "orangery cost", "orangery extension", "lantern roof extension"],
    guides: [["/guides/orangery-cost-build-time-and-planning/", "Orangery cost, build time and planning"], ["/guides/orangery-design-roofs-and-comparisons/", "Orangery design, roofs and comparisons"]],
    related: ["conservatory-transformations", "garden-rooms", "kitchen-fitting"],
    cta: { label: "Request an orangery design visit", kind: "visit" },
    titleTail: "Orangery Builders",
    desc: (L) => `Orangeries in ${L.name}: designed and built with brick piers, lantern roofs and proper insulation. Planning and building regulations checked for your address.`,
    intro: (L) => `We design and build orangeries in ${L.name}${L.parentText}: foundations, brickwork, glazing, a solid perimeter roof with a lantern, insulation, heating and electrics, finished inside to match the rest of the house. ${L.drivePara}`,
    included: () => [
      "Design visit and drawings, including how the orangery joins the house",
      "Planning check, and a planning application or lawful development certificate where needed",
      "Foundations, floor slab and insulated floor",
      "Brick piers or dwarf walls to match the house, and high-performance glazing",
      "Solid perimeter roof with a roof lantern, insulated to building regulations",
      "Electrics, lighting, heating and plastering",
      "Flooring, decorating and making good where it meets the house",
    ],
    homes: (L) => pickHomes(L, {
      detached: `Detached houses are ${L.typ.detached}% of homes here, and a detached house with a reasonable rear garden is where an orangery usually works best: there is room for the extension and the house is not overlooked on both sides.`,
      semis: `Semi-detached houses are ${L.typ.semi}% of homes here. On a semi, the orangery usually sits on the rear wall away from the neighbour, and the boundary rules for height and depth decide its size.`,
      oldStock: `${L.pct.pre_1919}% of homes in ${L.lsoaPhrase} were built before 1919. On older houses the brick colour, bond and mortar of the piers matter, and the junction with a solid wall needs detailing so the house can still breathe.`,
      lateC20: `${L.pct["1973_1999"]}% of homes in ${L.lsoaPhrase} date from 1973 to 1999. Many of these houses already have a conservatory; replacing it with an orangery on the same footprint is a common route, and the existing base needs checking before it is reused.`,
      newBuild: `${L.pct["2000_on"]}% of homes in ${L.lsoaPhrase} were built since 2000. Check whether your estate's planning permission removed permitted development rights; if it did, an orangery needs a planning application.`,
      bungalows: `Bungalows are ${L.typ.bungalow}% of homes here. On a bungalow, the orangery roof has to sit below the eaves and gutters, which shapes the lantern and the internal ceiling height.`,
    }),
    regs: (L) => [`A rear orangery can be permitted development within limits (generally 3 metres deep on an attached house, 4 metres on a detached one, 4 metres high, with eaves no higher than 3 metres within 2 metres of a boundary)${L.flags.conservation ? "; side extensions are not permitted development in a conservation area" : ""}. With a mostly solid roof, an orangery normally needs building regulations approval. See the ${a(REF.pd, "Planning Portal")} for the full conditions.`],
    stages: (L) => [
      ["Design visit", `We look at your ${L.name} house and garden, talk through size, roof and doors, and check permitted development and any conservation or listing issues.`],
      ["Drawings and approvals", "Drawings, building regulations application, and planning or a lawful development certificate if needed."],
      ["Groundworks", "Foundations, drainage alterations, floor slab and insulation."],
      ["Structure and roof", "Brick piers, frames and glazing, then the insulated perimeter roof and lantern."],
      ["First fix and plastering", "Electrics and heating go in, then plastering, and the opening into the house is formed."],
      ["Finishing", "Flooring and decorating, and building control's completion certificate."],
    ],
    cost: (L) => [
      `The cost of an orangery in ${L.name} depends on its size, the brickwork and glazing specification, the lantern, the floor finish and heating, and whether drains or a wall into the house need altering. Our ${a("/guides/orangery-cost-build-time-and-planning/", "orangery cost guide")} explains each factor; we price your design in writing after the visit.`,
    ],
    tips: [
      { when: () => true, h: "Decide what it is for", p: "A dining room, a kitchen extension and a garden lounge need different heating, flooring and door positions." },
      { when: () => true, h: "Check the drains", p: "Many rear extensions sit over a drain. Building over or near a public sewer needs the water company's agreement, so we check early." },
      { when: (L) => L.flags.conservation || L.flags.listedMany, h: "Match the house", p: "Brick, mortar and joinery that match the house make approval easier and the extension look as if it belongs." },
      { when: (L) => L.flags.lateC20, h: "Reusing a conservatory base", p: "An existing conservatory base is often too shallow for an orangery's heavier walls and roof. We check before planning to reuse it." },
      { when: (L) => L.flags.detached, h: "Orientation matters", p: "A south-facing orangery needs solar-control glass and ventilation in the lantern to avoid overheating." },
    ],
    faqs: (L) => [
      { q: `Do I need planning permission for an orangery in ${L.name}?`, a: `Not always. Many rear orangeries are permitted development within size limits${L.flags.conservation ? `; inside the conservation area the rules are tighter` : ""}. We check your address before design.` },
      { q: "Does an orangery need building regulations approval?", a: "Normally yes, because its solid roof means it does not meet the conservatory exemption. We handle the application." },
      { q: "What is the difference between an orangery and a conservatory?", a: "An orangery has brick piers and a mostly solid roof with a lantern; a conservatory is mostly glazed. Orangeries are warmer in winter and cooler in summer." },
    ],
  },

  {
    key: "conservatory-transformations",
    name: "Conservatory Transformations",
    lower: "conservatory transformation",
    noun: "conservatory",
    mainPage: "/conservatory-transformations/",
    mainLabel: "conservatory transformations",
    projectCategory: "conservatory-transformations",
    keywords: ["conservatory transformation", "conservatory conversion", "conservatory roof replacement", "solid conservatory roof", "insulated conservatory roof", "conservatory refurbishment"],
    guides: [["/guides/conservatory-transformation-cost-and-regulations/", "Conservatory transformation costs and regulations"], ["/guides/make-a-conservatory-usable-all-year/", "Making a conservatory usable all year"]],
    related: ["orangeries", "garden-rooms", "plastering"],
    cta: { label: "Request a conservatory quote", kind: "quote" },
    titleTail: "Conservatory Conversions",
    desc: (L) => `Conservatory transformations in ${L.name}: solid insulated roofs, insulated walls and ceilings, plastering and electrics, so the room works all year. Free quote.`,
    intro: (L) => `We transform conservatories in ${L.name}${L.parentText} that are too hot in summer and too cold in winter: replacing glass or polycarbonate roofs with insulated solid roofs, insulating and lining the inside, and finishing the room so it feels like part of the house. ${L.drivePara}`,
    included: () => [
      "A structural check of the base, dwarf walls and frames",
      "Replacement of the glazed or polycarbonate roof with an insulated solid roof, where suitable",
      "Insulated internal lining, ceiling and, where needed, floor",
      "Electrics, lighting and heating",
      "Plastering, skirting, flooring and decorating",
      "Building regulations application where the change requires it",
    ],
    homes: (L) => pickHomes(L, {
      lateC20: `${L.pct["1973_1999"]}% of homes in ${L.lsoaPhrase} date from 1973 to 1999, and many conservatories added to houses of this era in the 1990s and 2000s now have failing polycarbonate roofs, leaking seals or frames that have dropped. These are the most common transformation projects.`,
      newBuild: `${L.pct["2000_on"]}% of homes in ${L.lsoaPhrase} were built since 2000. Newer conservatories are often in good structural condition, which makes a roof replacement simpler.`,
      bungalows: `Bungalows are ${L.typ.bungalow}% of homes here. Bungalow conservatories often have low roof pitches limited by the gutter line, which affects which solid roof system suits them.`,
      detached: `Detached homes are ${L.typ.detached}% of the housing here, and larger conservatories on detached houses benefit most from a solid roof, because more roof area means more heat gain and loss.`,
      semis: `Semi-detached houses are ${L.typ.semi}% of homes here. On a semi, the conservatory is often against the boundary, which makes fire-resistance of the new roof and wall a design point.`,
      oldStock: `${L.pct.pre_1919}% of homes in ${L.lsoaPhrase} are pre-1919. Where an older house has a modern conservatory, a transformation can be detailed in brick and timber to suit the house rather than replicating the uPVC.`,
    }),
    regs: (L) => [`Fitting a solid roof to a conservatory normally needs building regulations approval, because the room stops meeting the conservatory exemption. Planning permission is not usually needed if the size and height stay the same${L.flags.listedAny ? ", but check if your house is listed" : ""}.`],
    stages: (L) => [
      ["Survey", `We check the base, walls and frames of your ${L.name} conservatory, because a new roof is only as good as what it sits on.`],
      ["Approvals", "Building regulations application, and any structural details for the frames or a ring beam."],
      ["Roof replacement", "The old roof comes off and the new insulated roof goes on, usually within a few days so the room is not left open."],
      ["Insulation and lining", "Walls and ceiling are insulated and boarded; the floor is improved if needed."],
      ["Electrics and plastering", "Lighting, sockets and heating, then plastering."],
      ["Finishing", "Skirting, flooring, decorating and completion sign-off."],
    ],
    cost: (L) => [
      `The cost of a conservatory transformation in ${L.name} depends on the conservatory size, its shape (lean-to, Victorian or Edwardian), the roof system, how much of the walls and floor are upgraded, and the finishes.`,
      L.nearestProject?.["conservatory-transformations"] ? `For a real figure, our ${projectLink(L.nearestProject["conservatory-transformations"])} came to ${L.nearestProject["conservatory-transformations"].p.priceBand} and took ${L.nearestProject["conservatory-transformations"].p.duration}.` : "",
    ],
    tips: [
      { when: () => true, h: "Check the base first", p: "A solid roof is heavier than glass or polycarbonate. Cracked dwarf walls or a shallow base need sorting before the new roof goes on." },
      { when: () => true, h: "Keep some light", p: "Rooflights or glazed panels in the new roof keep the room bright, which matters most on north-facing conservatories." },
      { when: (L) => L.flags.lateC20 || L.flags.newBuild, h: "Old polycarbonate roofs", p: "If your roof is discoloured, noisy in rain or leaking at the ridge, it is near the end of its life, and a solid roof is often better value than a new polycarbonate one." },
      { when: (L) => L.flags.semis || L.flags.terraces, h: "Boundary walls", p: "Where the conservatory is close to the boundary, the roof and wall need the right fire resistance." },
    ],
    faqs: (L) => [
      { q: `Do I need building regulations for a solid conservatory roof in ${L.name}?`, a: "Normally yes. Fitting a solid roof means the room no longer meets the conservatory exemption, so the structure, insulation and ventilation are checked by building control." },
      { q: "Will a solid roof make the room dark?", a: "Not if it is designed with rooflights or glazed panels. A light internal finish also helps." },
      { q: "How long does a conservatory transformation take?", a: L.nearestProject?.["conservatory-transformations"]?.p.duration ? `Our ${L.nearestProject["conservatory-transformations"].p.location} conservatory conversion took ${L.nearestProject["conservatory-transformations"].p.duration}.` : "We give you a programme with the quote." },
    ],
  },

  {
    key: "garden-rooms",
    name: "Garden Rooms",
    lower: "garden room",
    noun: "garden room",
    mainPage: "/garden-rooms/",
    mainLabel: "garden rooms",
    projectCategory: "garden-rooms",
    keywords: ["garden room", "garden rooms", "garden office", "garden gym", "garden room builders", "insulated garden room", "garden room cost", "garden studio"],
    guides: [["/guides/garden-room-cost-planning-and-regulations/", "Garden room cost, planning and regulations"], ["/guides/how-a-garden-room-is-built/", "How a garden room is built"]],
    related: ["orangeries", "garage-conversions", "conservatory-transformations"],
    cta: { label: "Request a garden room quote", kind: "quote" },
    titleTail: "Garden Offices",
    desc: (L) => `Garden rooms in ${L.name}: insulated garden offices, gyms and studios on proper bases, with power, lighting and heating. Planning rules checked. Free quote.`,
    intro: (L) => `We build insulated garden rooms in ${L.name}${L.parentText}: garden offices, gyms, studios and hobby rooms on a proper base, with power, lighting and heating, built to be used all year. ${L.drivePara}`,
    included: () => [
      "Site visit, positioning and a planning check for your garden",
      "Base: concrete, ground screws or a timber frame on piers, to suit the ground",
      "Insulated timber frame, walls, floor and roof",
      "Doors and windows, external cladding and roof covering",
      "Armoured power cable from the house, consumer unit, lighting and sockets",
      "Heating, and data or network cabling if you need it",
      "Internal lining, flooring and decorating",
    ],
    homes: (L) => pickHomes(L, {
      detached: `Detached homes are ${L.typ.detached}% of the housing here, and larger rear gardens make it easier to keep a garden room more than 2 metres from the boundary, which allows a taller roof under permitted development.`,
      semis: `Semi-detached houses are ${L.typ.semi}% of homes here. Most semi gardens take a garden office or gym comfortably, usually within 2 metres of a boundary, so the 2.5 metre height limit applies.`,
      terraces: `Terraced houses are ${L.typ.terraced}% of homes here. Terrace gardens are often narrow, with access only through the house or a shared passage, so we plan for materials that can be carried through.`,
      newBuild: `${L.pct["2000_on"]}% of homes in ${L.lsoaPhrase} have been built since 2000. Newer estates sometimes have conditions limiting outbuildings, and gardens can have shallow drains or soakaways to avoid.`,
      oldStock: `${L.pct.pre_1919}% of homes in ${L.lsoaPhrase} were built before 1919, often with mature gardens and trees. Root protection and the choice of base (screws or piers rather than a slab) matter near established trees.`,
      bungalows: `Bungalows are ${L.typ.bungalow}% of homes here, and a garden room can add a separate office or hobby space without changing the bungalow itself.`,
    }),
    regs: (L) => [`A garden room is usually permitted development if it is behind the house, no more than 2.5 metres high within 2 metres of a boundary, and not used for sleeping${L.flags.conservation ? "; in a conservation area, an outbuilding beside the house needs planning permission" : ""}. Building regulations usually don't apply under 15 square metres (or 30 if it is at least 1 metre from the boundary), but the electrics are notifiable.`],
    stages: (L) => [
      ["Site visit", `We look at your ${L.name} garden, the ground, access, trees and the cable route from the house.`],
      ["Design and checks", "We agree size, layout and finishes, and confirm whether planning or building regulations apply."],
      ["Base", "The base goes in to suit the ground and any trees."],
      ["Frame and shell", "Frame, insulation, roof, doors and windows, and cladding."],
      ["Electrics and lining", "Armoured cable from the house, then lighting, sockets and heating, and the internal lining."],
      ["Finishing", "Flooring, decorating and electrical certification."],
    ],
    cost: (L) => [
      `Garden room costs depend on size, the base, insulation and glazing, cladding and roof, and the length of the power cable run from the house. Our ${a("/guides/garden-room-cost-planning-and-regulations/", "garden room cost guide")} explains the main factors, and we price your design in writing.`,
    ],
    tips: [
      { when: () => true, h: "Measure the cable run", p: "The distance from your consumer unit to the garden room affects cable size and cost. Shorter, simpler routes save money." },
      { when: () => true, h: "Respect the 2 metre line", p: "Keeping the building at least 2 metres from the boundary allows a taller roof without planning permission." },
      { when: (L) => L.flags.terraces, h: "Plan access", p: "If everything has to come through the house, choose a system that arrives in panels small enough to carry." },
      { when: (L) => L.flags.oldStock || L.flags.rural, h: "Mind the trees", p: "Ground screws or piers disturb roots less than a concrete slab." },
      { when: () => true, h: "Office use needs data", p: "If you will work from it, run a network cable or a good mesh point. It is easier during the build than afterwards." },
    ],
    faqs: (L) => [
      { q: `Do I need planning permission for a garden room in ${L.name}?`, a: `Usually not, if it meets the outbuilding size and position limits and isn't used for sleeping${L.flags.conservation ? `; in the conservation area, outbuildings to the side of the house need permission` : ""}.` },
      { q: "Can I use a garden room all year?", a: "Yes, if it is properly insulated and heated. Ours are built as insulated rooms, not summerhouses." },
      { q: "Do garden rooms need building regulations?", a: "Usually not under 15 square metres, or under 30 square metres if at least 1 metre from the boundary or built mainly of non-combustible materials. The electrics are still notifiable work." },
    ],
  },

  {
    key: "plastering",
    name: "Plastering",
    lower: "plastering",
    noun: "plastering",
    mainPage: "/plastering.html",
    mainLabel: "plastering",
    projectCategory: null,
    keywords: ["plastering", "plasterers", "plasterer", "plaster skimming", "skimming", "replastering", "ceiling plastering", "lath and plaster repair", "plastering cost"],
    guides: [["/guides/why-damp-comes-back-after-replastering/", "Why damp comes back after replastering"]],
    related: ["damp-proofing", "house-renovations", "kitchen-fitting"],
    cta: { label: "Request a plastering quote", kind: "quote" },
    titleTail: "Plasterers",
    desc: (L) => `Plastering in ${L.name}: skimming, replastering, ceiling repairs, lath-and-plaster and replastering after damp, using the right plaster for your walls. Free quote.`,
    intro: (L) => `We plaster homes in ${L.name}${L.parentText}: skimming walls and ceilings, patch repairs, full replastering, plasterboarding and replastering after damp, with the plaster chosen to suit how the wall is built. ${L.drivePara}`,
    included: (L) => [
      "Skimming walls and ceilings ready for decorating",
      "Patch repairs that blend into the surrounding wall",
      "Full replastering of blown or damaged walls",
      L.flags.oldStock || L.flags.someOld ? "Lath-and-plaster ceiling repairs, or overboarding and skimming" : "Plasterboarding, dot-and-dab and stud wall boarding",
      L.flags.oldStock ? "Lime plaster for solid walls that need to breathe" : "Replastering after damp treatment with a suitable system",
      "Dust sheeting, clean-up and drying advice",
    ],
    homes: (L) => pickHomes(L, {
      oldStock: `${L.pct.pre_1919}% of homes in ${L.lsoaPhrase} were built before 1919. Solid-walled houses of that age were plastered in lime, which lets the wall dry out; replacing it with gypsum on an outside wall can lead to damp patches, so we often recommend lime or a breathable system on those walls.`,
      interwar: `About ${L.pct["1919_1944"]}% of homes in ${L.lsoaPhrase} date from 1919 to 1944, when lath-and-plaster ceilings were still common. Sagging or cracked lath ceilings can be overboarded and skimmed, or taken down and reboarded.`,
      postwar: `${L.pct["1945_1972"]}% of homes in ${L.lsoaPhrase} were built from 1945 to 1972. Many have textured ceilings; textured coatings applied before 2000 can contain asbestos, so they are tested before being sanded or scraped, though they can usually be skimmed over.`,
      lateC20: `${L.pct["1973_1999"]}% of homes in ${L.lsoaPhrase} were built between 1973 and 1999, mostly with plasterboard and gypsum skim. Plastering work in these houses is usually reskimming, cracks at board joints, and patching after rewiring.`,
      newBuild: `${L.pct["2000_on"]}% of homes in ${L.lsoaPhrase} have been built since 2000, often dry-lined with dot-and-dab plasterboard. Repairs to dot-and-dab walls need care, because the boards are only fixed at intervals.`,
    }),
    regs: (L) => [`Plastering doesn't normally need planning permission or building regulations approval.${L.flags.listedAny ? " In a listed building, replacing historic lime plaster or lath can need listed building consent, and like-for-like repair is usually expected." : ""}`],
    stages: (L) => [
      ["Look and quote", `We check the walls and ceilings in your ${L.name} home, tap for hollow plaster, and look for the cause if there is damp.`],
      ["Protect the room", "Floors and furniture are sheeted, and work areas are masked."],
      ["Preparation", "Loose plaster comes off, cracks are taped, and surfaces are bonded or boarded as needed."],
      ["Plastering", "Backing coats where needed, then the finish coat to a flat, smooth surface."],
      ["Drying", "We explain drying times; new plaster needs to dry before a mist coat and decorating."],
    ],
    cost: (L) => [
      `Plastering costs depend on the area, whether it is a skim or a full replaster, ceiling height, access and the condition of the surface. Lime plastering takes longer than gypsum and costs more, but on solid walls it is often the right choice.`,
    ],
    tips: [
      { when: () => true, h: "Let it dry", p: "Painting new plaster too soon traps moisture. Use a diluted mist coat once the plaster has dried evenly." },
      { when: (L) => L.flags.oldStock || L.flags.someOld, h: "Don't put gypsum on damp solid walls", p: "On solid walls with damp, gypsum can blow and stain. Find the cause, then use a suitable breathable or salt-resistant system." },
      { when: (L) => L.flags.postwar || L.flags.interwar, h: "Test textured ceilings", p: "Old textured coatings can contain asbestos. A test costs little and tells you whether skimming over is the safest option." },
      { when: (L) => L.flags.newBuild || L.flags.lateC20, h: "Cracks at board joints", p: "Fine cracks along plasterboard joints in newer houses are often movement, not failure. Taping and reskimming usually sorts them." },
    ],
    faqs: (L) => [
      { q: `Do you do small plastering jobs in ${L.name}?`, a: "Yes, from patch repairs and single ceilings to whole houses." },
      { q: "Should my walls be lime plastered?", a: "If they are solid walls in an older house, often yes, particularly outside walls. Plasterboard and modern walls are fine with gypsum." },
      { q: "How long before I can paint new plaster?", a: "It depends on thickness, temperature and ventilation. We tell you on the day, and a skim usually dries much faster than a full replaster." },
    ],
  },

  {
    key: "water-softeners",
    name: "Water Softener Installation",
    lower: "water softener installation",
    noun: "water softener",
    mainPage: "/water-treatment.html",
    mainLabel: "water treatment and water softeners",
    projectCategory: null,
    keywords: ["water softener installation", "water softeners", "water softener fitting", "home water treatment", "whole house water filtration", "water filtration system", "limescale protection", "drinking water filter", "water assessment", "hard water"],
    guides: [],
    related: ["bathroom-fitting", "kitchen-fitting"],
    cta: { label: "Book a free home water assessment", kind: "water" },
    titleTail: "Water Treatment",
    desc: (L) => `Water softener installation in ${L.name}: a free home water assessment, then softening or filtration specified for your home, installed and commissioned.`,
    intro: (L) => `We install water softeners and whole-home water treatment in ${L.name}${L.parentText}, starting with a free home water assessment so the system matches your water, household and plumbing. ${L.drivePara}`,
    included: () => [
      "A free home water assessment, including a hardness test at your tap",
      "System selection: softening, filtration or both",
      "Installation on the incoming main, with bypass and isolation valves",
      "A separate unsoftened drinking water tap where recommended",
      "Drain and overflow connections, commissioning and handover",
      "Aftercare and servicing terms confirmed in your written quote",
    ],
    homes: (L) => pickHomes(L, {
      oldStock: `${L.pct.pre_1919}% of homes in ${L.lsoaPhrase} are pre-1919, where plumbing has often been altered many times. We check where the main enters the house and whether there is space and a drain point for a softener nearby.`,
      lateC20: `${L.pct["1973_1999"]}% of homes in ${L.lsoaPhrase} date from 1973 to 1999. In these houses the softener usually goes under the kitchen sink or in a utility or garage, close to where the main comes in.`,
      newBuild: `${L.pct["2000_on"]}% of homes in ${L.lsoaPhrase} were built since 2000, often with combi or unvented systems. A softener protects plate heat exchangers and unvented cylinders from scale, but has to be sized for the flow rate those systems need.`,
      bungalows: `Bungalows are ${L.typ.bungalow}% of homes here; the main often comes up in a kitchen or utility, which is usually a convenient place for a softener.`,
      flats: `Flats are ${L.typ.flat}% of homes here. In flats, space and access to the incoming main are the deciding factors, and a compact unit may be needed.`,
    }),
    regs: (L) => [`Your mains water is safe; softening is about limescale. ${L.waterSupplierLine} Installing a treatment unit can be notifiable to the water supplier under the Water Supply (Water Fittings) Regulations 1999, which we handle, and we fit an unsoftened drinking tap because softened water isn't recommended for baby formula.`],
    stages: (L) => [
      ["Free assessment", `We visit your ${L.name} home, test the hardness, look at where the main comes in and talk through what matters to you.`],
      ["Recommendation", "A written recommendation and quote; prices are confirmed after the assessment."],
      ["Installation", "The system goes on the incoming main with bypass valves, a drain connection and, where recommended, a drinking-water tap."],
      ["Commissioning", "We set the system up for your water and household, test it and show you how it works."],
      ["Aftercare", "Salt, servicing and aftercare as agreed in your quote."],
    ],
    cost: (L) => [
      `Our water treatment packages currently start from £1,795 installed. These are provisional launch prices; the final price is confirmed after your free home water assessment, because hardness, household size, water use and plumbing all affect what you need.`,
    ],
    tips: [
      { when: () => true, h: "Check your supplier's figures", p: "Your water supplier publishes hardness by postcode. It gives you a starting point before our on-site test." },
      { when: () => true, h: "Keep a drinking tap", p: "A separate unsoftened tap for drinking and cooking is recommended practice." },
      { when: (L) => L.flags.newBuild || L.flags.lateC20, h: "Protect your boiler", p: "Limescale reduces the efficiency of combi boilers and unvented cylinders; softening protects them." },
      { when: () => true, h: "Plan the space", p: "A softener needs a drain and room for salt top-ups. Under the sink, a utility or the garage are common positions." },
    ],
    faqs: (L) => [
      { q: `Is the water hard in ${L.name}?`, a: `Hardness varies by supply. Check your water supplier's postcode checker, or book our free home water assessment, which includes a test at your tap in ${L.name}.` },
      { q: "How much does a water softener cost?", a: "Our packages currently start from £1,795 installed (provisional launch prices). The final price is confirmed after the free assessment." },
      { q: "Is softened water safe to drink?", a: "For most adults, yes, but it isn't recommended for making up baby formula, so we recommend keeping an unsoftened drinking tap." },
    ],
  },
];

export const SERVICE_BY_KEY = Object.fromEntries(SERVICES.map((s) => [s.key, s]));

// Services we offer that are linked from hubs but have no per-place pages:
// they are usually part of a wider job, so a page per village would add
// nothing distinct (kept in the keyword matrix, mapped to the main page).
export const HUB_ONLY_SERVICES = [
  { key: "outdoor-kitchens", name: "Outdoor kitchens", mainPage: "/outdoor-kitchens/", keywords: ["outdoor kitchen", "outdoor kitchens", "garden kitchen", "outdoor kitchen builders"] },
  { key: "electrical", name: "Electrical work and rewiring", mainPage: "/electrical.html", keywords: ["electrician", "electrical installations", "rewiring", "house rewire", "consumer unit upgrade"] },
  { key: "joinery", name: "Joinery and carpentry", mainPage: "/joinery.html", keywords: ["joinery", "joiner", "carpentry", "carpenter", "fitted wardrobes", "stud walls", "internal doors", "staircase repairs"] },
  { key: "decorating", name: "Decorating", mainPage: "/decorating.html", keywords: ["painting", "decorating", "painter and decorator"] },
  { key: "flooring-tiling", name: "Flooring and tiling (as part of a renovation)", mainPage: "/full-house-renovations.html", keywords: ["flooring", "floor fitting", "tiling", "tiler"] },
];

// ---------------------------------------------------------------------------
// helpers used by the content above
// ---------------------------------------------------------------------------

// Picks the housing paragraphs that apply to this place, most significant
// first (largest share), at most three. If the data is missing, returns a
// neutral paragraph instead of a guess.
function pickHomes(L, paras) {
  if (L.__allHomes) return paras; // build-local-pages turns these into guide modules
  if (!L.housing) return [`We don't have reliable housing-age data for ${L.name}, so we assess each property on the first visit.`];
  const score = {
    oldStock: L.pct.pre_1919, interwar: L.pct["1919_1944"], postwar: L.pct["1945_1972"], lateC20: L.pct["1973_1999"], newBuild: L.pct["2000_on"],
    bungalows: L.typ.bungalow, terraces: L.typ.terraced, detached: L.typ.detached, semis: L.typ.semi, flats: L.typ.flat,
  };
  const keys = Object.keys(paras).filter((k) => L.flags[k]).sort((x, y) => (score[y] || 0) - (score[x] || 0));
  // Name the statistical area once; later paragraphs refer back to it.
  const out = keys.slice(0, 3).map((k, i) => (i ? paras[k].split(L.lsoaPhrase).join("the same area") : paras[k]));
  if (!out.length) {
    const top = Object.keys(paras).filter((k) => score[k] !== undefined).sort((x, y) => score[y] - score[x])[0];
    if (top) out.push(paras[top]);
  }
  return out;
}

export function projectLink(np) {
  return `<a href="${np.p.url}">${np.p.title}</a> case study${np.km > 1 ? ` (${np.km} km away)` : ""}`;
}
