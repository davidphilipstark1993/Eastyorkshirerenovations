// Practical guide modules for the service-location pages.
//
// Each service has "core" modules (always shown: design options, the main
// technical points) and conditional modules shown only where the place's data
// makes them relevant, ranked by how strongly it applies. Conditional text is
// worded for the homeowner ("if your house has solid walls...") and never
// assumes anything about an individual property from area statistics.
//
// `L` is the place context from build-local-pages.mjs: L.flags, L.pct (VOA
// build period %), L.typ (VOA type %), L.l.census, L.l.flood, L.caNames, L.name.
//
// Technical statements follow the Approved Documents, the GPDO 2015
// (householder permitted development), HSE, GOV.UK and NHS guidance, and are
// written with their usual exceptions. Prices only where EYR publishes them.

const a = (href, text) => `<a href="${href}">${text}</a>`;
const C = (L) => L.l.census || { heating_pct: {}, tenure_pct: {}, occupancy_pct: {} };
const pct = (L, k) => (L.pct && L.pct[k]) || 0;
const typ = (L, k) => (L.typ && L.typ[k]) || 0;
const PD = "https://www.planningportal.co.uk/permission/common-projects";
const DFG = "https://www.gov.uk/disabled-facilities-grants";
const GAS_LANDLORD = "https://www.hse.gov.uk/gas/landlords/index.htm";
const ASBESTOS = "https://www.hse.gov.uk/asbestos/";
const PARTY = "https://www.gov.uk/party-walls-building-works";
const FLOOD = "https://flood-map-for-planning.service.gov.uk/";

// --- shared conditional modules (reused across services where relevant) ---
const shared = {
  listed: (what) => ({
    id: "listed", when: (L) => L.flags.listedAny || L.flags.conservation, score: (L) => 30 + (L.heritage.listed_total || 0) / 3,
    h: "Listed buildings and conservation areas",
    p: (L) => `${L.caLead || `No conservation area lies within ${L.name}'s mapped extent.`}${L.heritage.listed_total ? ` Historic England records ${L.heritage.listed_total} listed building${L.heritage.listed_total === 1 ? "" : "s"} there.` : ""} If your home is listed, listed building consent is needed for works that affect its character, which can include ${what}. In a conservation area, some permitted development rights are reduced. We check the status of your address before design work starts.`,
  }),
  flood: (advice) => ({
    id: "flood", when: (L) => L.flags.flood, score: (L) => 20 + 8 * ((L.l.flood?.fz3 || 0) + (L.l.flood?.fz2 || 0)),
    h: "Flood risk",
    p: (L) => `${L.floodText} That is a sample, not a property check: look up your own address on the ${a(FLOOD, "government's flood map for planning")}. ${advice}`,
  }),
  privateLets: (advice) => ({
    id: "lets", when: (L) => L.flags.privateLets, score: (L) => C(L).tenure_pct.private_rented + 10,
    h: "If the property is let",
    p: (L) => `About ${C(L).tenure_pct.private_rented}% of households around ${L.name} rent privately. ${advice}`,
  }),
  older: (advice) => ({
    id: "access", when: (L) => L.flags.older || L.flags.bungalows, score: (L) => (C(L).aged_65_plus_pct || 0) + typ(L, "bungalow") / 2,
    h: "Planning for later life",
    p: (L) => `${C(L).aged_65_plus_pct ? `${C(L).aged_65_plus_pct}% of residents around ${L.name} are 65 or over. ` : ""}${advice} If someone in the home is disabled, the council may help through a ${a(DFG, "Disabled Facilities Grant")}; the council assesses eligibility.`,
  }),
  rural: (advice) => ({
    id: "rural", when: (L) => L.flags.rural, score: () => 18,
    h: "Access and deliveries",
    p: (L) => `${L.name} is classed as rural by the ONS. ${advice}`,
  }),
  flats: (advice) => ({
    id: "flats", when: (L) => L.flags.flats, score: (L) => typ(L, "flat"),
    h: "Flats and maisonettes",
    p: (L) => `${typ(L, "flat")}% of homes in the area are flats or maisonettes. ${advice}`,
  }),
};

export const GUIDES = {
  "kitchen-fitting": [
    { id: "layout", core: true, h: "Layouts and design options",
      p: () => `Most kitchens are one of four shapes: galley, L-shaped, U-shaped, or open-plan with an island or peninsula. What decides the best one is where the window, doors and existing services are, and how many people cook at once. Islands need room around them; most designers allow about a metre of clear floor on each working side. Storage is usually where a new kitchen gains most: deep pan drawers instead of base cupboards, a larder unit, and proper corner solutions rather than blind corners.` },
    { id: "services", core: true, h: "Moving the sink, hob and extraction",
      p: () => `Moving the sink means re-routing its waste, which needs a steady fall to the drain; long runs need a larger pipe and sometimes a pump. Moving a gas hob is a job for a Gas Safe registered engineer. A ducted extractor that vents outside works better than a recirculating one, but the duct needs a short, direct route, so the hob position and the extraction should be decided together.` },
    { id: "worktops", core: true, h: "Worktops and splashbacks",
      p: () => `Laminate is the most affordable and comes in stone and wood effects. Solid wood is warm but needs oiling and care around the sink. Quartz, granite and sintered stone are made to measure: they are templated once the units are fitted and installed a little later, so the programme allows for that gap. Splashbacks can be tiles, glass or an upstand in the worktop material.` },
    { id: "solid-walls", when: (L) => L.flags.oldStock || L.flags.someOld, score: (L) => pct(L, "pre_1919"),
      h: "If your house has solid walls",
      p: (L) => `About ${pct(L, "pre_1919")}% of homes around ${L.name} were built before 1919, when most houses had solid walls. In houses like that, walls are rarely flat or square, so units are scribed to fit and wall cupboards need fixings suited to old brick and plaster. Cables can run on the surface or be chased into the masonry. Damp at floor level behind old units is common, so we check before the new kitchen goes in.` },
    { id: "knock-through", when: (L) => L.flags.semis || L.flags.detached || L.flags.interwar || L.flags.postwar, score: (L) => typ(L, "semi") + typ(L, "detached") / 2,
      h: "Opening up to the dining room",
      p: () => `Joining the kitchen and dining room is the most common layout change in semi-detached and detached houses. If the wall is load-bearing, it needs a beam designed by a structural engineer, temporary support while it goes in, and building regulations approval. Floors in the two rooms are often at different levels or built differently, so the floor finish is planned at the same time.` },
    { id: "off-gas", when: (L) => L.flags.offGas, score: (L) => 100 - (C(L).heating_pct.mains_gas || 0),
      h: "Cooking without mains gas",
      p: (L) => `Only ${C(L).heating_pct.mains_gas}% of households around ${L.name} heat with mains gas alone, so many kitchens here use induction, ceramic or LPG. An induction hob or a large range cooker usually needs its own high-rated circuit, which may mean consumer unit work. LPG hobs are installed and connected by a Gas Safe registered engineer. If an oil boiler sits in the kitchen, its flue clearances and service access must be kept.` },
    { id: "combi", when: (L) => L.flags.gasMain, score: (L) => (C(L).heating_pct.mains_gas || 0) / 3,
      h: "Boilers in kitchen units",
      p: () => `Many gas boilers sit in a kitchen wall cupboard. A new kitchen can box the boiler in neatly, but its flue, service clearances and pipework have to stay accessible; the manufacturer's installation instructions set the minimum gaps. Moving the boiler is possible but adds cost, so we price both options.` },
    shared.listed("removing walls, chimney breasts or original features, and a new extract vent through an external wall"),
    shared.flood("On ground floors, units on adjustable legs, moisture-resistant carcass materials and sockets set higher on the wall reduce the damage and cost if water ever gets in."),
    shared.older("A kitchen planned for later life uses drawers instead of low cupboards, a raised oven, good task lighting, lever taps and controls that are easy to read."),
    shared.privateLets("In let properties we specify hard-wearing doors, worktops and flooring. Landlords also need an annual gas safety check by a Gas Safe engineer (HSE guidance) where gas appliances are fitted, so we keep the documentation together."),
    shared.flats("Check the lease before moving the sink or any waste pipe, because shared stacks and the floor void may belong to the freeholder; we can talk to the managing agent for you."),
    { id: "engineered-joists", when: (L) => L.flags.newBuild, score: (L) => pct(L, "2000_on"),
      h: "Newer houses and open-plan rooms",
      p: (L) => `${pct(L, "2000_on")}% of homes around ${L.name} were built since 2000. Many newer houses have engineered timber joists, which can't be notched or drilled like solid timber, so new pipe and cable routes follow the manufacturer's rules. In open-plan rooms, quieter extraction and lighting zones matter more than in a closed kitchen.` },
    { id: "galley", when: (L) => L.flags.terraces, score: (L) => typ(L, "terraced"),
      h: "Making the most of a narrow kitchen",
      p: (L) => `${typ(L, "terraced")}% of homes here are terraced, and terraced kitchens are often long and narrow. Slimline appliances, handle-less doors, tall storage at the end of the run and good under-cabinet lighting make the most of the width. Moving the washing machine to another room frees a whole base unit.` },
    shared.rural("We plan unit deliveries, the worktop templating visit and waste collection so that nothing waits outside on the lane."),
  ],

  "bathroom-fitting": [
    { id: "design", core: true, h: "Layouts, suites and design options",
      p: () => `The main choices are bath, shower or both; a walk-in shower or an enclosure; and floor-standing or wall-hung fittings. Wall-hung toilets and basins make a small room feel larger and are easier to clean, but they need a strong frame and a boxed-in cistern. A shower bath suits rooms that are too small for both. We draw the layout around where the soil pipe can go, because that decides where the toilet can sit.` },
    { id: "waterproofing", core: true, h: "Waterproofing",
      p: () => `Tiles and grout are not waterproof on their own. Around showers and on wet-room floors we fit a tanking system (a membrane or liquid coating with sealed corners and pipe collars) before tiling, and use moisture-resistant boards rather than standard plasterboard. Most leaks we find in older bathrooms come from shower areas that were never tanked.` },
    { id: "waste", core: true, h: "Plumbing and waste routes",
      p: () => `Toilets need a short, direct connection to the soil stack. Showers and basins need waste pipes with a steady fall, which sets how low a shower tray can go. Before you choose a layout, we check pipe routes, water pressure and hot-water supply, so the shower you want will actually perform. A macerator can serve a toilet far from the stack, but it is a last resort.` },
    { id: "ventilation", core: true, h: "Ventilation",
      p: () => `A bathroom needs an extractor that meets Approved Document F; the guide figure is 15 litres per second. It should be ducted to the outside, not into the loft, and fitted with an overrun timer so it keeps running after you leave. Good extraction is the cheapest way to stop mould on ceilings and sealant.` },
    { id: "tiling", core: true, h: "Tiling options",
      p: () => `Porcelain is harder-wearing and less porous than ceramic, so it suits floors and showers. Large-format tiles need very flat walls and floors, so preparation takes longer. Natural stone needs sealing, and textured or matt floor tiles are less slippery when wet. Wall panels are a grout-free alternative to tiles in showers.` },
    { id: "ufh", when: () => true, score: () => 22,
      h: "Underfloor heating",
      p: () => `Electric underfloor heating mats sit under the tiles and suit most bathroom refits. Wet underfloor heating runs off the boiler and suits bigger rooms or a whole-floor renovation. Either way, the floor needs insulating underneath to work well, and a towel radiator is still useful for drying towels.` },
    shared.older("Level-access showers, a slightly raised toilet, lever taps and walls reinforced for grab rails cost little extra during a refit and avoid a second one later."),
    { id: "wetroom", when: (L) => L.flags.bungalows || L.flags.older || L.flags.detached, score: (L) => typ(L, "bungalow") + typ(L, "detached") / 3,
      h: "Wet rooms",
      p: () => `A wet room has a level floor that falls to a drain, with the whole floor and the walls around the shower waterproofed. On a timber floor this means a pre-formed tray former set between the joists; on concrete, the screed is laid to falls. Wet rooms suit rooms long enough to keep the toilet and towels out of the spray.` },
    { id: "ensuite", when: (L) => L.flags.detached || L.flags.semis || L.flags.spareRooms, score: (L) => typ(L, "detached") + (C(L).occupancy_pct.spare_2_plus || 0) / 2,
      h: "Adding an en-suite",
      p: () => `An en-suite usually takes part of a bedroom or a box room. The deciding factor is getting the toilet waste to the soil stack; if the stack is on the far side of the house, a shower room without a toilet is often simpler. Stud walls for an en-suite can be insulated for sound.` },
    { id: "timber-floors", when: (L) => L.flags.oldStock || L.flags.someOld || L.flags.interwar, score: (L) => pct(L, "pre_1919") + pct(L, "1919_1944"),
      h: "Timber floors under older bathrooms",
      p: (L) => `About ${pct(L, "pre_1919") + pct(L, "1919_1944")}% of homes around ${L.name} were built before 1945, mostly with timber floors upstairs. If yours is one of them, the boards under an old bathroom often have water damage. We lift and check them once the suite is out, replace damaged boards, and overboard with ply before tiling so the tiles don't crack.` },
    { id: "off-gas-shower", when: (L) => L.flags.offGas, score: (L) => 100 - (C(L).heating_pct.mains_gas || 0),
      h: "Showers in off-gas homes",
      p: (L) => `With only ${C(L).heating_pct.mains_gas}% of households around ${L.name} on mains gas, many bathrooms here get hot water from an oil boiler, a cylinder or electric heating. An electric shower needs its own high-rated circuit; a mixer shower needs enough stored hot water and pressure, so we check what your system can deliver before you choose.` },
    { id: "combi-flow", when: (L) => L.flags.gasMain, score: (L) => (C(L).heating_pct.mains_gas || 0) / 3,
      h: "Combi boilers and shower performance",
      p: () => `With a combi boiler, shower performance depends on your mains flow and the boiler's output. We measure the flow before you pick a large rainfall head or body jets, and suggest a fitting that works with your supply.` },
    shared.flats("Bathroom leaks in flats affect the home below, so tanking and pressure testing matter even more. Check the lease before moving the toilet or any waste."),
    shared.privateLets("For lettings, a sealed shower area, a ducted extractor on an overrun timer and wipe-clean surfaces cut condensation complaints and repairs. We can time the work between tenancies."),
    { id: "limescale", dupOf: ["chalk-bathroom"], when: (L) => L.flags.hard, score: () => 12,
      h: "Limescale",
      p: () => `Hull and the East Riding are supplied by Yorkshire Water, and limescale on glass, taps and shower heads is a common complaint here. Easy-clean glass coatings and good-quality cartridges help; some customers fit a water softener at the same time.` },
  ],

  "house-renovations": [
    { id: "scope", core: true, h: "What a full renovation covers",
      p: () => `A full renovation usually runs in this order: strip-out, repairs to the structure and any damp, first-fix electrics and plumbing, insulation, plastering, then kitchen, bathroom, joinery, flooring and decorating. Doing the trades in the right order is what keeps the job on time; plastering before the electrics are finished, for example, means chasing new plaster.` },
    { id: "survey", core: true, h: "Survey first, then quote",
      p: () => `We go through the whole house before pricing: walls and ceilings, floors, damp, the age of the wiring and heating, and anything that suggests structural movement. You get an itemised quote and a programme. Where we can't see something until it is opened up, the quote says so, and we agree any extra work with you before doing it.` },
    { id: "living-in", core: true, h: "Living in the house during work",
      p: () => `Many people stay at home during a renovation if one bathroom and a basic kitchen stay usable and the work is phased room by room. It takes longer than an empty-house renovation, so we plan the programme around how you want to live during it.` },
    { id: "breathable", when: (L) => L.flags.oldStock || L.flags.someOld, score: (L) => pct(L, "pre_1919") + 5,
      h: "Older solid-walled houses",
      p: (L) => `About ${pct(L, "pre_1919")}% of homes around ${L.name} are pre-1919. Solid walls in houses of that age need to dry out, so if yours is one, lime plaster and breathable paints are often better than gypsum and modern masonry paint. Internal wall insulation can be done, but it has to be designed to avoid trapping moisture.` },
    { id: "asbestos", when: (L) => L.flags.postwar || L.flags.interwar || L.flags.lateC20, score: (L) => pct(L, "1945_1972") + pct(L, "1919_1944") + pct(L, "1973_1999") / 2,
      h: "Asbestos in pre-2000 houses",
      p: () => `Asbestos was used in buildings until 1999: textured ceilings, floor tiles, some boards, soffits and pipe lagging. Before a strip-out of a pre-2000 house we recommend an asbestos survey, so materials that need specialist removal are found before work starts (${a(ASBESTOS, "HSE guidance")}).` },
    { id: "rewire", when: (L) => L.flags.interwar || L.flags.postwar, score: (L) => pct(L, "1919_1944") + pct(L, "1945_1972"),
      h: "Rewiring",
      p: () => `Many mid-century houses still have parts of their original wiring, old fuse boards or too few sockets. A rewire is easiest when floors and walls are open, so it is done at first fix, followed by testing and certification. A new consumer unit with RCD protection is usually part of it.` },
    { id: "off-gas-heating", when: (L) => L.flags.offGas, score: (L) => 100 - (C(L).heating_pct.mains_gas || 0),
      h: "Heating without mains gas",
      p: (L) => `Only ${C(L).heating_pct.mains_gas}% of households around ${L.name} heat with mains gas alone; oil, LPG and electric heating are common. A renovation is the time to replace an old oil boiler or prepare for a heat pump, which works best with good insulation and larger radiators.` },
    { id: "structure", when: (L) => L.flags.semis || L.flags.detached, score: (L) => typ(L, "semi") + typ(L, "detached"),
      h: "Changing the layout",
      p: () => `Removing walls between rooms is common in semi-detached and detached houses. Load-bearing walls need a structural engineer's design and building regulations approval; non-structural partitions don't, but we still check what is above them before they come out.` },
    { id: "party-wall", when: (L) => L.flags.terraces || L.flags.semis, score: (L) => typ(L, "terraced") + typ(L, "semi") / 2,
      h: "Shared walls",
      p: () => `In semi-detached and terraced houses, some work on or near the shared wall (cutting in a beam, for example) needs notice to the neighbour under the ${a(PARTY, "Party Wall etc. Act 1996")}. It is simplest to serve notice well before the start date.` },
    shared.privateLets("Landlords can combine a refurbishment with the five-yearly electrical safety check, the annual gas safety check where gas is fitted, and improvements towards the minimum energy rating for rented homes. We plan the work between tenancies."),
    shared.older("Adaptations such as a ground-floor shower room, wider doorways, handrails and better lighting are easiest to build into a wider renovation."),
    shared.flood("Flood-resilient choices on the ground floor (solid floors, raised sockets, water-resistant plaster and finishes) cost little extra during a renovation."),
    shared.listed("internal walls, windows, doors, staircases and original plaster"),
    { id: "vat", when: () => true, score: () => 8,
      h: "Empty homes and VAT",
      p: () => `If a home has been empty for two years or more, renovation work on it can qualify for the reduced 5% rate of VAT, subject to HMRC's conditions in VAT Notice 708. Check your eligibility before work starts.` },
  ],

  "damp-proofing": [
    { id: "survey", core: true, h: "What the damp survey involves",
      p: () => `Our damp survey costs £119, and the fee is deducted from the treatment if you go ahead. We take moisture readings inside, look at the outside of the building (ground levels, gutters, pointing, render, sills and air bricks), check the ventilation and heating, and give you a written report of the cause and what we recommend. Sometimes the fix is a gutter or an extractor fan, not damp proofing.` },
    { id: "types", core: true, h: "Rising damp, penetrating damp and condensation",
      p: () => `Rising damp comes up from the ground and shows as a tide mark low on the wall, often with salts. Penetrating damp comes through the wall or roof from a defect and appears after rain. Condensation forms on cold surfaces from moisture inside the house and causes black mould in corners and around windows. Each needs a different fix, which is why the cause comes first.` },
    { id: "replaster", core: true, h: "Repair, replastering and drying out",
      p: () => `Once the cause is fixed, salt-damaged plaster is removed and replaced with a suitable system, then left to dry before decorating. Our damp proofing work is backed by written guarantees of up to 30 years, and we explain what to expect while the wall dries.` },
    { id: "solid-walls", when: (L) => L.flags.oldStock || L.flags.someOld, score: (L) => pct(L, "pre_1919") + 10,
      h: "Solid walls and breathable repairs",
      p: (L) => `About ${pct(L, "pre_1919")}% of homes around ${L.name} were built before 1919, mostly with solid walls. Walls like that need to let moisture out; cement render, impermeable paint and raised ground levels stop them drying and are often mistaken for rising damp. If your home has solid walls, repairs usually use lime and other breathable materials.` },
    { id: "airbricks", when: (L) => L.flags.bungalows || L.flags.interwar || L.flags.oldStock, score: (L) => typ(L, "bungalow") + pct(L, "1919_1944"),
      h: "Ground levels, air bricks and suspended floors",
      p: () => `Timber ground floors need air moving underneath. Air bricks blocked by paths, soil or later extensions, and paths or patios built above the damp-proof course, are some of the most common causes of damp floors and musty smells that we find.` },
    { id: "condensation", when: (L) => L.flags.lateC20 || L.flags.newBuild || L.flags.postwar, score: (L) => pct(L, "1973_1999") + pct(L, "2000_on"),
      h: "Condensation in newer homes",
      p: (L) => `About ${pct(L, "1973_1999") + pct(L, "2000_on")}% of homes around ${L.name} were built since 1973. Well-sealed modern houses depend on ventilation working, so black mould and wet windows in them are usually condensation. The fix is airflow, extraction and steady heating, not chemical treatment.` },
    { id: "heating", when: (L) => L.flags.electricHeat || L.flags.noHeating || L.flags.offGas, score: (L) => (C(L).heating_pct.electric || 0) * 2 + (C(L).heating_pct.none || 0) * 5,
      h: "Heating and cold walls",
      p: (L) => `Around ${L.name}, ${C(L).heating_pct.electric}% of households use electric heating only and ${C(L).heating_pct.none}% have no central heating. Rooms that cool down between heating periods are more prone to condensation, so the survey looks at how your home is heated as well as how it is ventilated.` },
    { id: "cwi", when: (L) => L.flags.postwar || L.flags.lateC20, score: (L) => pct(L, "1945_1972") / 2,
      h: "Cavity wall insulation and damp",
      p: () => `Cavity wall insulation that was badly installed, or that has got wet through defects in exposed walls, can let damp across to the inside face. We check for it when damp appears on the inside of an insulated cavity wall.` },
    { id: "landlord", when: (L) => L.flags.privateLets, score: (L) => C(L).tenure_pct.private_rented + 15,
      h: "Landlords",
      p: (L) => `About ${C(L).tenure_pct.private_rented}% of households around ${L.name} rent privately. Our £99 landlord damp and mould report sets out the cause, the risk and the remedy, and our ${a("/guides/awaabs-law-private-landlords/", "guide to Awaab's Law")} explains where the law stands for private lets.` },
    { id: "social", when: (L) => L.flags.socialLets, score: (L) => C(L).tenure_pct.social_rented,
      h: "Council and housing association tenants",
      p: (L) => `About ${C(L).tenure_pct.social_rented}% of households around ${L.name} rent from the council or a housing association. If you are one of them, report damp and mould to your landlord, who is responsible for the repair; our surveys and treatment are for homeowners, buyers and private landlords.` },
    { id: "buying", when: () => true, score: () => 10,
      h: "Buying a house",
      p: () => `A mortgage valuation often just notes "damp readings". A pre-purchase damp survey before exchange gives you the cause and a costed fix to negotiate with.` },
    shared.flood("After any flood, walls and floors must dry out and be tested before replastering, and flood-resilient plaster systems are an option on ground floors."),
    { id: "chimney", when: (L) => L.flags.oldStock || L.flags.interwar, score: (L) => pct(L, "pre_1919") / 2 + pct(L, "1919_1944") / 2,
      h: "Chimney breasts",
      p: () => `Damp patches on chimney breasts are often rain getting in through an uncapped pot, failed flashing or salts in the old flue lining, not rising damp. A capped and ventilated chimney and a salt-resistant replaster usually solve it.` },
    shared.listed("the repair method, which should use breathable, like-for-like materials"),
  ],

  "garage-conversions": [
    { id: "what", core: true, h: "What a garage conversion involves",
      p: () => `The garage door is replaced with an insulated wall and window on suitable foundations. The floor is damp-proofed, insulated and usually raised to meet the house. Walls and ceiling are insulated and lined, and electrics, heating and ventilation go in before plastering and flooring. Building control inspects the work and issues a completion certificate.` },
    { id: "uses", core: true, h: "Design options",
      p: () => `Converted garages most often become a bedroom, home office, playroom, gym, snug or utility with a downstairs toilet. A bedroom needs a window big enough to escape through, or another safe route out, and ventilation; a room with plumbing needs a route to the drains. We design the layout around how you will use it.` },
    { id: "planning", core: true, h: "Planning and building regulations",
      p: () => `Converting an attached or integral garage is often permitted development where the outside change is limited to a matching wall and window. That only applies if the property's permitted development rights are intact. The conversion needs building regulations approval for the foundations, damp protection, insulation, ventilation, fire safety and electrics.` },
    { id: "estate", when: (L) => L.flags.newBuild, score: (L) => pct(L, "2000_on") + 20,
      h: "Newer estates and planning conditions",
      p: (L) => `${pct(L, "2000_on")}% of homes around ${L.name} were built since 2000. Some estate permissions include conditions that remove permitted development rights or require garages to stay available for parking. Your council's planning register shows the conditions on your house, and we check them before anything is designed.` },
    { id: "single-skin", when: (L) => L.flags.lateC20 || L.flags.postwar, score: (L) => pct(L, "1973_1999") + pct(L, "1945_1972") / 2,
      h: "Single-skin garage walls",
      p: () => `Many garages built from the 1950s to the 1990s have single-thickness brick walls. These need an insulated lining with moisture protection to meet building regulations, which takes a little floor space; we allow for it in the layout.` },
    { id: "ground-bedroom", when: (L) => L.flags.older || L.flags.bungalows, score: (L) => (C(L).aged_65_plus_pct || 0) + typ(L, "bungalow") / 2,
      h: "A ground-floor bedroom",
      p: (L) => `${C(L).aged_65_plus_pct}% of residents around ${L.name} are 65 or over. A garage converted into a ground-floor bedroom with a shower room alongside lets someone stay in the house when stairs become difficult.` },
    { id: "short-rooms", when: (L) => L.flags.shortRooms || L.flags.younger, score: (L) => (C(L).occupancy_pct.short_of_bedrooms || 0) * 5 + 10,
      h: "Adding space for a growing household",
      p: () => `Where a house has become too small, an integral or attached garage is often the least disruptive way to add a bedroom or playroom, without an extension or a move.` },
    { id: "office", when: (L) => L.flags.spareRooms, score: (L) => C(L).occupancy_pct.spare_2_plus || 0,
      h: "Offices, gyms and snugs",
      p: (L) => `${C(L).occupancy_pct.spare_2_plus}% of households around ${L.name} have two or more spare bedrooms by the census measure, so garages here more often become a home office, gym or snug than another bedroom.` },
    { id: "oil-tank", when: (L) => L.flags.oilHeat, score: (L) => C(L).heating_pct.oil || 0,
      h: "Oil tanks and heating",
      p: (L) => `${C(L).heating_pct.oil}% of homes around ${L.name} heat with oil. If your oil tank is near the garage, the new habitable room has to respect the tank's fire-separation distances. Heating can come off the oil system if the boiler has spare capacity, or be electric.` },
    { id: "parking", when: () => true, score: () => 6,
      h: "Parking",
      p: () => `Losing the garage puts cars on the drive or street. Check the driveway still takes the cars you need before you commit.` },
    shared.flood("In a flood zone, the new floor level and flood-resilient finishes become design points, and any planning application would need a flood risk assessment."),
    shared.listed("the new front wall and window"),
  ],

  "loft-conversions": [
    { id: "suitable", core: true, h: "Is your loft suitable?",
      p: () => `As a rough guide, you need about 2.2 metres from the top of the ceiling joists to the underside of the ridge for a comfortable room. The roof structure, and where the stairs can go without spoiling the floor below, matter just as much. We check all three on a free visit.` },
    { id: "types", core: true, h: "Types of loft conversion",
      p: () => `A rooflight conversion keeps the roof shape and adds windows in the slope; it is the simplest and often avoids planning permission. A rear dormer adds a box-shaped extension to the back slope for full headroom. A hip-to-gable conversion extends a sloping side roof up to a vertical wall. A mansard rebuilds the roof slope much steeper and usually needs planning permission.` },
    { id: "regs", core: true, h: "Stairs, fire safety and building regulations",
      p: () => `Converting a loft into a room needs building regulations approval. The main points are structure (new floor joists and often steels), a staircase with adequate headroom (loft stairs are allowed slightly less than other stairs), a protected escape route and interlinked smoke alarms, and insulation in the roof slopes and walls.` },
    { id: "pd", core: true, h: "Planning permission",
      p: () => `Many lofts are permitted development: up to 40 cubic metres of extra roof volume on a terraced house or 50 on a semi-detached or detached house, with no extension on the roof slope that faces the road at the front, materials similar to the house, and side windows obscure-glazed. Flats don't have these rights. The ${a(PD, "Planning Portal")} sets out the full conditions.` },
    { id: "trussed", when: (L) => L.flags.lateC20 || L.flags.newBuild, score: (L) => pct(L, "1973_1999") + pct(L, "2000_on"),
      h: "Trussed rafter roofs",
      p: (L) => `About ${pct(L, "1973_1999") + pct(L, "2000_on")}% of homes around ${L.name} were built since 1973, when trussed rafter roofs became common. Trussed roofs can be converted, but the trusses must be replaced or strengthened to an engineer's design; they can never simply be cut. That is often the biggest cost factor in newer houses.` },
    { id: "traditional", when: (L) => L.flags.oldStock || L.flags.interwar || L.flags.postwar, score: (L) => pct(L, "pre_1919") + pct(L, "1919_1944") + pct(L, "1945_1972") / 2,
      h: "Traditionally framed roofs",
      p: () => `Roofs built with rafters and purlins, common before the 1970s, usually convert well, but the existing ceiling joists are rarely strong enough to be a floor, so new joists go in alongside them. Older gable walls are checked before steels bear on them.` },
    { id: "hipped", when: (L) => L.flags.semis && L.flags.interwar, score: (L) => typ(L, "semi"),
      h: "Hipped roofs on semis",
      p: () => `Many inter-war semis have a hipped roof that slopes down at the side. A hip-to-gable conversion with a rear dormer usually adds the most usable space to these houses.` },
    { id: "conservation", when: (L) => L.flags.conservation, score: () => 45,
      h: "Conservation areas",
      p: (L) => `${L.caLead} Inside a conservation area, roof extensions such as dormers are not permitted development and need planning permission; rooflights close to the roof plane are treated more leniently. If your house is inside the boundary, a rooflight conversion may give enough space without a planning application.` },
    { id: "party", when: (L) => L.flags.terraces || L.flags.semis, score: (L) => typ(L, "terraced") + typ(L, "semi") / 2,
      h: "Party walls",
      p: () => `On semi-detached and terraced houses, steels usually bear on the shared wall, which needs notice to your neighbour under the ${a(PARTY, "Party Wall etc. Act 1996")} before work starts.` },
    { id: "bungalow", when: (L) => L.flags.bungalows, score: (L) => typ(L, "bungalow") + 5,
      h: "Bungalow lofts",
      p: (L) => `${typ(L, "bungalow")}% of homes here are bungalows. A bungalow loft can give one or two bedrooms, but the staircase takes floor space from the rooms below, so its position is the first design decision.` },
    { id: "bats", when: (L) => L.flags.rural || L.flags.oldStock, score: () => 12,
      h: "Bats",
      p: () => `Bats and their roosts are protected by law. Older and rural roofs are more likely to be used by bats; if there are signs of them, a bat survey is needed before work starts, and timing may be restricted.` },
    { id: "heat", when: (L) => L.flags.offGas || L.flags.gasMain, score: () => 10,
      h: "Heating the new room",
      p: (L) => L.flags.offGas ? `Off the gas grid, a loft room is heated by extending an oil system with spare capacity, or with electric heating; we size it at design stage.` : `With mains gas, the loft is usually heated by extending the existing system; a combi boiler may need upgrading if a loft bathroom is added.` },
    { id: "bedrooms", when: (L) => L.flags.shortRooms || L.flags.younger, score: (L) => (C(L).occupancy_pct.short_of_bedrooms || 0) * 5 + 8,
      h: "Adding a bedroom",
      p: () => `Where a house is short of bedrooms, a loft conversion is one of the few ways to add one without moving or losing garden. A shower room in the loft is possible if the waste can reach the soil stack.` },
    { id: "suite", when: (L) => L.flags.spareRooms, score: (L) => (C(L).occupancy_pct.spare_2_plus || 0) / 2,
      h: "A main bedroom suite or office",
      p: (L) => `${C(L).occupancy_pct.spare_2_plus}% of households around ${L.name} already have two or more spare bedrooms, so lofts here are often converted into a main bedroom with an en-suite, or a home office away from the rest of the house.` },
  ],

  orangeries: [
    { id: "what", core: true, h: "What makes an orangery",
      p: () => `An orangery has brick piers or walls, large windows and doors, and a mostly solid, insulated roof with a glazed lantern. It feels like part of the house: warmer in winter and cooler in summer than a conservatory, and it can be plastered, heated and lit like any other room.` },
    { id: "design", core: true, h: "Design options",
      p: () => `The main choices are the size and position of the lantern, bi-fold, sliding or French doors, the brick and window colour to match the house, a flat ceiling or a vaulted one, and the floor finish. A kitchen-diner orangery needs different heating, lighting and floor from a garden lounge.` },
    { id: "rules", core: true, h: "Planning and building regulations",
      p: () => `A rear orangery can be permitted development: generally up to 3 metres deep on an attached house or 4 metres on a detached house (more with prior approval), up to 4 metres high, with eaves no higher than 3 metres within 2 metres of a boundary, and materials similar in appearance. Because the roof is mostly solid, an orangery normally needs building regulations approval.` },
    { id: "drains", core: true, h: "Foundations and drains",
      p: () => `Rear extensions often sit over or near a drain. Building over or close to a public sewer needs the water company's agreement, and existing drains may need diverting. Foundations are designed to suit the ground and any nearby trees.` },
    { id: "conservation", when: (L) => L.flags.conservation || L.flags.listedAny, score: (L) => 35 + (L.heritage.listed_total || 0) / 4,
      h: "Conservation areas and listed buildings",
      p: (L) => `${L.caLead} Inside a conservation area, side extensions are not permitted development; an extension to a listed house needs listed building consent. Brick, mortar and joinery that match the house make approval easier.` },
    { id: "orientation", when: (L) => L.flags.detached, score: (L) => typ(L, "detached"),
      h: "Orientation and overheating",
      p: () => `A south-facing orangery gets hot in summer. Solar-control glass, opening vents in the lantern and the right door position keep it comfortable; a north-facing one benefits from a larger lantern.` },
    { id: "semi-boundary", when: (L) => L.flags.semis || L.flags.terraces, score: (L) => typ(L, "semi") + typ(L, "terraced") / 2,
      h: "Building next to a boundary",
      p: () => `On semi-detached and terraced houses, the orangery is usually close to the neighbour's boundary, so the 3-metre eaves limit within 2 metres of a boundary shapes the roof. Work on the boundary wall may need party wall notice.` },
    { id: "replace-conservatory", when: (L) => L.flags.lateC20, score: (L) => pct(L, "1973_1999"),
      h: "Replacing a conservatory",
      p: () => `Many houses already have a conservatory. Replacing it with an orangery on the same footprint is common, but the old base is often too shallow for brick piers and a solid roof, so we check it before planning to reuse it.` },
    { id: "bungalow", when: (L) => L.flags.bungalows, score: (L) => typ(L, "bungalow"),
      h: "Orangeries on bungalows",
      p: () => `On a bungalow, the orangery roof must sit below the existing eaves and gutter, which limits the internal ceiling height and the lantern's size.` },
    { id: "heating", when: (L) => L.flags.offGas, score: (L) => 100 - (C(L).heating_pct.mains_gas || 0),
      h: "Heating off the gas grid",
      p: (L) => `With only ${C(L).heating_pct.mains_gas}% of households around ${L.name} on mains gas, orangeries here are often heated with electric underfloor heating, or radiators from an oil system with spare capacity.` },
    shared.flood("If an extension needs a planning application in Flood Zone 2 or 3, it must come with a flood risk assessment; the Environment Agency's standing advice covers most householder work, with floor levels and flood-resilient construction as the main points."),
    { id: "estate", when: (L) => L.flags.newBuild, score: (L) => pct(L, "2000_on"),
      h: "Newer estates",
      p: () => `Some estate permissions remove permitted development rights, in which case an orangery needs a planning application. We check your property's planning history first.` },
    shared.older("A level threshold from the house, wide doors and good lighting make an orangery easy to use for years."),
  ],

  "conservatory-transformations": [
    { id: "roof", core: true, h: "Replacement roof options",
      p: () => `The usual options are a lightweight tiled roof, an insulated panel roof, or high-performance glass. Tiled and panel roofs can include rooflights or glazed panels to keep the room bright. The choice depends on the conservatory's shape and pitch, what the frames can carry, and how it should look from the garden.` },
    { id: "structure", core: true, h: "Checking the base and frames",
      p: () => `A solid roof is heavier than glass or polycarbonate. Before quoting we check the base, the dwarf walls and the frames; if the frames can't carry the new roof, a ring beam or a new structure is needed. Cracked dwarf walls or a shallow base are sorted first.` },
    { id: "regs", core: true, h: "Building regulations",
      p: () => `Fitting a solid roof normally means the room no longer counts as an exempt conservatory, so building regulations approval is needed: building control checks the structure, insulation and ventilation. Planning permission is not usually needed if the size and height don't change.` },
    { id: "inside", core: true, h: "Finishing the inside",
      p: () => `Walls and the ceiling are insulated and plasterboarded, the floor is improved if needed, and electrics and heating go in, so the room feels like part of the house.` },
    { id: "poly", when: (L) => L.flags.lateC20 || L.flags.newBuild, score: (L) => pct(L, "1973_1999") + pct(L, "2000_on"),
      h: "Ageing polycarbonate roofs",
      p: () => `Polycarbonate roofs from the 1990s and 2000s often discolour, leak at the ridge and are noisy in rain. At that stage a solid roof is often better value than a new polycarbonate one.` },
    { id: "bungalow", when: (L) => L.flags.bungalows, score: (L) => typ(L, "bungalow"),
      h: "Low-pitched bungalow conservatories",
      p: () => `Conservatories on bungalows often have low pitches set by the gutter line, which limits the roof systems that can be used. We match the system to the pitch rather than the other way round.` },
    { id: "boundary", when: (L) => L.flags.semis || L.flags.terraces, score: (L) => typ(L, "semi") + typ(L, "terraced"),
      h: "Close to the boundary",
      p: () => `On semis and terraces the conservatory often sits close to the boundary, so the roof and wall nearest the neighbour need suitable fire resistance under building regulations.` },
    { id: "heating", when: (L) => L.flags.offGas, score: (L) => 100 - (C(L).heating_pct.mains_gas || 0),
      h: "Heating the room",
      p: (L) => `Only ${C(L).heating_pct.mains_gas}% of households around ${L.name} use mains gas. Once insulated, a converted conservatory can take a radiator from an oil system with spare capacity, or electric heating.` },
    { id: "light", when: () => true, score: () => 8,
      h: "Keeping it bright",
      p: () => `On north-facing conservatories, rooflights or a glazed section in the new roof and light internal finishes stop the room feeling dark.` },
    shared.listed("changes to the roof and walls"),
    shared.older("A converted conservatory with a level threshold makes a comfortable ground-floor sitting room all year."),
  ],

  "garden-rooms": [
    { id: "uses", core: true, h: "Uses and design options",
      p: () => `Garden rooms are mostly used as offices, gyms, studios, hobby rooms or a quiet second living space. The design choices are size, roof shape, glazing, cladding (timber, composite or render) and the inside finish. A room used for work needs data cabling and good daylight; a gym needs a stronger floor.` },
    { id: "base", core: true, h: "Bases and construction",
      p: () => `The base can be a concrete slab, ground screws or a timber frame on piers, chosen to suit the ground and any trees. Above it, an insulated timber frame, roof and floor make the room usable all year, unlike an uninsulated summerhouse.` },
    { id: "power", core: true, h: "Power, lighting and heating",
      p: () => `Power runs from the house through a buried armoured cable to a small consumer unit in the garden room. The cable length affects size and cost. Electric heating or an air-to-air heat pump keeps the room warm. The electrical work is notifiable and is tested and certified.` },
    { id: "rules", core: true, h: "Planning and building regulations",
      p: () => `A garden room is often permitted development if it is not in front of the house, no more than 2.5 metres high within 2 metres of a boundary (up to 4 metres with a dual-pitched roof, or 3 metres otherwise, further away), and not used for sleeping. Building regulations don't usually apply under 15 square metres, or under 30 square metres if it is at least 1 metre from the boundary or built of mainly non-combustible materials.` },
    { id: "conservation", when: (L) => L.flags.conservation || L.flags.listedAny, score: (L) => 30 + (L.heritage.listed_total || 0) / 4,
      h: "Conservation areas and listed houses",
      p: (L) => `${L.caLead ? L.caLead + " " : ""}Inside a conservation area, an outbuilding between the side of the house and the boundary needs planning permission. Within the grounds of a listed building, outbuildings are not permitted development.` },
    { id: "trees", when: (L) => L.flags.rural || L.flags.oldStock, score: () => 14,
      h: "Trees and roots",
      p: () => `Near established trees, ground screws or piers disturb roots less than a concrete slab. If a tree is protected by a preservation order or stands in a conservation area, works affecting it may need the council's consent.` },
    { id: "access", when: (L) => L.flags.terraces, score: (L) => typ(L, "terraced"),
      h: "Narrow gardens and access",
      p: () => `In terraced houses, materials often have to come through the house or a shared passage. We use a system that arrives in panels small enough to carry, and protect the floors on the way.` },
    { id: "oil", when: (L) => L.flags.oilHeat, score: (L) => C(L).heating_pct.oil || 0,
      h: "Oil tanks",
      p: (L) => `${C(L).heating_pct.oil}% of homes around ${L.name} heat with oil. Tanks need clearances from buildings and boundaries, so the garden room's position is planned around the tank and its supply line.` },
    { id: "separation", when: (L) => L.flags.spareRooms, score: (L) => C(L).occupancy_pct.spare_2_plus || 0,
      h: "Separation rather than space",
      p: (L) => `${C(L).occupancy_pct.spare_2_plus}% of households around ${L.name} have two or more spare bedrooms, so a garden room here is usually wanted for separation (an office away from the house, a gym or a studio) rather than extra space.` },
    { id: "family", when: (L) => L.flags.younger || L.flags.shortRooms, score: () => 12,
      h: "Family use",
      p: () => `Playrooms, teenage dens and home gyms are common family uses. Toughened glazing, a durable floor and a lockable door make sense for these.` },
    { id: "wide-plots", when: (L) => L.flags.detached, score: (L) => typ(L, "detached") / 2,
      h: "Larger gardens",
      p: () => `With a larger garden, keeping the building at least 2 metres from every boundary allows a taller roof without planning permission, and room for a covered terrace.` },
    shared.flood("In a flood zone, raising the floor on screws or piers and using water-resistant finishes reduces the risk."),
  ],

  plastering: [
    { id: "skim", core: true, h: "Skimming, patching or replastering",
      p: () => `A skim coat (a thin finish over sound plaster or plasterboard) is the quickest way to a smooth surface. Patching repairs damaged areas and blends them in. Where plaster is blown, crumbling or salt-damaged, it comes off and the wall is replastered from the backing coat up.` },
    { id: "drying", core: true, h: "Drying and decorating",
      p: () => `New plaster has to dry evenly before decorating; painting too soon traps moisture and causes flaking. Once it is dry, a diluted mist coat goes on first. Skim coats dry much faster than full replastering, and temperature and ventilation make a big difference.` },
    { id: "cracks", core: true, h: "Cracks",
      p: () => `Fine cracks along plasterboard joints, around doors and at ceiling corners are usually movement and shrinkage, and taping and reskimming normally sorts them. Wide, stepped or recurring cracks can mean structural movement, and those are investigated first.` },
    { id: "lime", when: (L) => L.flags.oldStock || L.flags.someOld, score: (L) => pct(L, "pre_1919") + 10,
      h: "Lime plaster on solid walls",
      p: (L) => `About ${pct(L, "pre_1919")}% of homes around ${L.name} are pre-1919, built mostly with solid walls and lime plaster. If yours is one, lime lets the wall dry out; gypsum on a damp solid outside wall can blow and stain. We often recommend lime or a breathable system there.` },
    { id: "lath", when: (L) => L.flags.oldStock || L.flags.interwar, score: (L) => pct(L, "pre_1919") + pct(L, "1919_1944"),
      h: "Lath-and-plaster ceilings",
      p: () => `Lath-and-plaster ceilings, common before the 1940s, sag or crack as the plaster loses its grip on the laths. Depending on condition, the ceiling is either overboarded and skimmed or taken down and reboarded.` },
    { id: "artex", when: (L) => L.flags.postwar || L.flags.interwar, score: (L) => pct(L, "1945_1972") + pct(L, "1919_1944"),
      h: "Textured ceilings",
      p: () => `Textured coatings applied before 2000 can contain asbestos, so they are tested before being sanded or scraped. In most cases they can be skimmed over safely without disturbing them.` },
    { id: "dot-dab", when: (L) => L.flags.newBuild || L.flags.lateC20, score: (L) => pct(L, "2000_on") + pct(L, "1973_1999") / 2,
      h: "Dot-and-dab walls",
      p: () => `Newer houses are often dry-lined, with plasterboard stuck to the blockwork on dabs of adhesive. The boards are only fixed at intervals, so repairs and heavy fixings need care.` },
    { id: "after-damp", when: () => true, score: () => 15,
      h: "Replastering after damp",
      p: () => `Plaster damaged by damp holds salts that keep drawing moisture. After the cause is fixed, it is replaced with a salt-resistant or breathable system, not just a skim over the top (see ${a("/guides/why-damp-comes-back-after-replastering/", "why damp comes back after replastering")}).` },
    { id: "electric", when: (L) => L.flags.electricHeat || L.flags.offGas, score: (L) => (C(L).heating_pct.electric || 0) + 5,
      h: "Drying in cooler homes",
      p: () => `In homes with electric or intermittent heating, new plaster can dry slowly. Gentle background heat and ventilation help; drying it fast with heaters causes cracking.` },
    shared.privateLets("We patch and skim between tenancies so the redecoration can start straight away."),
    shared.listed("replacing historic lime plaster or lath, where like-for-like repair is usually expected"),
  ],

  "water-softeners": [
    { id: "hardness", core: true, h: "Testing your water",
      p: () => `Hardness varies by supply, so we test your water at the tap during a free home water assessment rather than quote a regional figure. Your water supplier also publishes hardness by postcode, which is a useful starting point. Your mains water is safe to drink; softening is about limescale, not safety.` },
    { id: "how", core: true, h: "How a softener works",
      p: () => `A base-exchange softener swaps the calcium and magnesium that cause limescale for sodium, using a resin that is regenerated with salt. It needs salt topping up, a drain for the regeneration water, and a position on the incoming main with a bypass valve.` },
    { id: "install", core: true, h: "Installation and the drinking tap",
      p: () => `We fit the softener on the incoming main with isolation and bypass valves, connect the drain and overflow, and keep an unsoftened tap for drinking and cooking. Softened water isn't recommended for making up baby formula. Fitting a water treatment unit can be notifiable to your water supplier under the Water Supply (Water Fittings) Regulations 1999, and we handle that.` },
    { id: "filtration", core: true, h: "Softening, filtration or both",
      p: () => `Softening deals with limescale. Filtration deals with taste, odour and chlorine; it can be a whole-house filter or a drinking-water filter under the sink. Our assessment tells you which you need. Our packages currently start from £1,795 installed (provisional launch prices), with the final price confirmed after the assessment.` },
    { id: "yorkshire", when: (L) => L.flags.hard, score: () => 30,
      h: "Water supply in Hull and the East Riding",
      p: () => `Hull and the East Riding are supplied by Yorkshire Water, whose website has a postcode hardness checker. Limescale on taps, screens and kettles is one of the most common reasons people here ask about softening.` },
    { id: "lincs", when: (L) => !L.flags.hard, score: () => 30,
      h: "Your water supplier",
      p: () => `Your water bill shows who supplies your water; most of northern Lincolnshire is supplied by Anglian Water, which publishes hardness by postcode.` },
    { id: "boilers", when: (L) => L.flags.gasMain || L.flags.newBuild || L.flags.lateC20, score: (L) => (C(L).heating_pct.mains_gas || 0) / 2,
      h: "Protecting boilers and cylinders",
      p: () => `Scale builds up on boiler heat exchangers and in hot-water cylinders, reducing efficiency. A softener protects combi boilers, system boilers and unvented cylinders, but has to be sized for the flow rate they need.` },
    { id: "oil", when: (L) => L.flags.offGas, score: (L) => 100 - (C(L).heating_pct.mains_gas || 0),
      h: "Off-gas homes",
      p: (L) => `Only ${C(L).heating_pct.mains_gas}% of households around ${L.name} use mains gas alone. Oil boilers, electric cylinders and immersion heaters scale up in hard water just as gas boilers do.` },
    { id: "space", when: (L) => L.flags.flats || L.flags.terraces, score: (L) => typ(L, "flat") + typ(L, "terraced") / 2,
      h: "Finding space",
      p: () => `In flats and terraces, space near the incoming main is often tight. Compact softeners fit under a sink, and block salt makes top-ups easier.` },
    shared.older("Block salt, which is easier to lift than bags of granules, and a unit positioned for easy access make top-ups simple."),
    shared.privateLets("In a let property, decide in advance who tops up the salt and arranges servicing, and put it in the tenancy information."),
  ],
};

// Why EYR and how quotes work: short, shared, marked as boilerplate.
export const WHY_EYR = [
  "One team runs the whole job, so you have one point of contact from the survey to handover.",
  "Free site visit and a written, itemised quote; anything found once work starts is shown to you and agreed before we do it.",
  "Based at HU13 0BG in Hessle. We reply within 3 hours during opening hours (Monday to Friday, 8am to 4:30pm).",
  "£2,000,000 public liability insurance. Damp proofing work is backed by written guarantees of up to 30 years.",
];

// Housing-era and home-type modules, built from each service's "homes"
// paragraphs: shown only where that kind of home is common locally, and
// worded so they don't assume the reader's house is one of them.
const HOMES_H = { oldStock: "Pre-1919 houses", interwar: "Inter-war houses", postwar: "Houses built 1945 to 1972", lateC20: "Houses built 1973 to 1999", newBuild: "Homes built since 2000", bungalows: "Bungalows", terraces: "Terraced houses", detached: "Detached houses", semis: "Semi-detached houses", flats: "Flats and maisonettes" };
const HOMES_SCORE = { oldStock: (L) => pct(L, "pre_1919"), interwar: (L) => pct(L, "1919_1944"), postwar: (L) => pct(L, "1945_1972"), lateC20: (L) => pct(L, "1973_1999"), newBuild: (L) => pct(L, "2000_on"), bungalows: (L) => typ(L, "bungalow"), terraces: (L) => typ(L, "terraced"), detached: (L) => typ(L, "detached"), semis: (L) => typ(L, "semi"), flats: (L) => typ(L, "flat") };
const HOMES_DUP = { oldStock: ["solid-walls", "breathable", "lime", "timber-floors", "traditional"], terraces: ["galley", "access", "party"], newBuild: ["engineered-joists", "estate", "trussed", "dot-dab"], bungalows: ["bungalow", "wetroom"], lateC20: ["single-skin", "replace-conservatory", "poly", "trussed", "condensation"], flats: ["flats", "space"], detached: ["orientation", "wide-plots"], postwar: ["artex", "rewire", "condensation", "single-skin"], interwar: ["rewire", "hipped", "lath"] };

function homesModules(svc, L) {
  if (!svc.homes || !L.housing) return [];
  const all = svc.homes({ ...L, __allHomes: true });
  return Object.entries(all).filter(([k]) => L.flags[k]).map(([k, text]) => ({
    id: `homes-${k}`, dupOf: HOMES_DUP[k] || [], h: `${HOMES_H[k]} and ${{ damp: "damp", plastering: "plastering", renovation: "renovation" }[svc.noun] || `your ${svc.noun}`}`,
    p: () => text,
    score: (LL) => HOMES_SCORE[k](LL) - 5,
  }));
}

// Practical local logistics that differ by council and type of place.
function localModules(svc, L) {
  const out = [];
  if (!L.flags.rural && ["house-renovations", "kitchen-fitting", "bathroom-fitting", "garage-conversions", "loft-conversions", "orangeries", "conservatory-transformations", "garden-rooms"].includes(svc.key))
    out.push({ id: "skip", h: "Skips and parking", score: () => 9, p: () => `A skip on your drive needs no permission, but a skip on the road needs a permit from ${L.council.name}, and parking can be tight on busier streets in ${L.name}. We arrange the permit and plan deliveries so vans aren't blocking neighbours.` });
  if (["garage-conversions", "loft-conversions", "orangeries", "conservatory-transformations", "house-renovations"].includes(svc.key))
    out.push({ id: "bc", h: "Building control", score: () => 7, p: () => `Building regulations approval for work in ${L.name} can come from ${L.council.name}'s building control service or a registered building control approver. We make the application and arrange the inspections, and you get the completion certificate at the end; keep it, because buyers' solicitors ask for it.` });
  return out;
}

// ---------------------------------------------------------------------------
// Ground and exposure (BGS Geology 50k sample; approximate distance to the
// North Sea coast and the Humber). Each module only for the services it
// affects.
// ---------------------------------------------------------------------------
export function groundClass(L) {
  const g = L.l.geology;
  if (!g) return null;
  const cat = (k) => {
    if (k === "None") return "surface";
    if (/peat/i.test(k)) return "peat";
    if (/blown sand|aeolian/i.test(k)) return "blownSand";
    if (/tidal|estuar|alluvi|marine|lacustrine|lake/i.test(k)) return "soft";
    if (/till|diamicton/i.test(k)) return "till";
    if (/sand and gravel|glaciofluvial|terrace|gravel|sand\b/i.test(k)) return "granular";
    if (/head/i.test(k)) return "head";
    return "other";
  };
  const counts = {};
  for (const [k, n] of Object.entries(g.superficial)) counts[cat(k)] = (counts[cat(k)] || 0) + n;
  const [main, n] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  const bed = Object.entries(g.bedrock).sort((a, b) => b[1] - a[1])[0][0];
  const form = Object.entries(g.bedrock_formation).sort((a, b) => b[1] - a[1])[0][0];
  return { main, n, points: g.points, counts, bed, form, soft: (counts.soft || 0) + (counts.peat || 0) };
}
const GROUND_NAME = { till: "glacial till (boulder clay)", soft: "soft alluvial or tidal-flat silts and clays", peat: "peat", granular: "sand and gravel", blownSand: "wind-blown sand", head: "head (mixed slope deposits)", surface: "no mapped superficial deposits, with bedrock at or near the surface" };
const groundLead = (L, G) => `British Geological Survey mapping shows ${GROUND_NAME[G.main] || "mixed deposits"} at ${G.n} of the ${G.points} points we sampled across ${L.name}${G.main === "surface" ? ` (${G.bed.toLowerCase()} of the ${G.form})` : `, over ${G.bed.toLowerCase()} bedrock`}. Ground varies over short distances, so trial holes or the building control inspection confirm what is under your house.`;
const FOUND = {
  till: "Clay-rich till can shrink in dry summers and swell when wet, especially near trees and hedges, so foundation depth is set by the soil and the distance to trees (NHBC Standards chapter 4.2 is the usual reference), and building control may ask for deeper foundations near trees.",
  soft: "Soft, compressible ground with water near the surface often needs deeper trench-fill foundations, a reinforced raft or piles, decided by an engineer after trial holes; water in the trenches is common.",
  peat: "Peat is highly compressible and usually means specialist foundations, often piles, designed by an engineer.",
  granular: "Sand and gravel generally gives good support and drains well, though trench sides can be unstable and need support while they are open.",
  blownSand: "Loose wind-blown sand drains well but trench sides collapse easily, and foundations are taken down to firmer ground.",
  head: "Head deposits are mixed and variable, so trial holes come first and foundation depth follows what they show.",
  surface: "Bedrock close to the surface usually gives firm support; where it is chalk, occasional soft pockets from dissolution show up when the trenches are dug.",
};
const SOAK = {
  till: "Clay ground drains slowly, so a soakaway may not work; rainwater from the new roof often has to go to the existing drains instead.",
  soft: "With water close to the surface, soakaways rarely work here, and rainwater usually goes to the existing drains.",
  peat: "Soakaways are unsuitable in peat; rainwater goes to the existing drains.",
  granular: "Sand and gravel usually drains well, so a soakaway is often possible.",
  blownSand: "Sandy ground usually drains well, so a soakaway is often possible.",
  head: "Drainage varies with the mix of the deposits, so the percolation test decides.",
  surface: "Chalk and other permeable rock usually drain well, so a soakaway is often possible.",
};
const GDAMP = {
  till: "Clay ground holds water, so after heavy rain it can sit against the base of walls. Keeping ground levels at least 150 mm below the damp-proof course and making sure gullies and drains run freely matters more here.",
  soft: "Where the water table is close to the surface, ground floors and any cellar are more exposed to ground moisture, and an intact damp-proof membrane and damp-proof course matter more.",
  peat: "Peaty ground stays wet, so ground floors and the base of walls are more exposed to moisture.",
  granular: "Free-draining ground means damp low on the walls is more often a bridged damp-proof course, a leak or condensation than ground water.",
  blownSand: "Free-draining sandy ground means damp low on the walls is more often a bridged damp-proof course or a leak than ground water.",
  head: "Mixed ground drains unevenly, so the survey checks levels and drainage around the whole house.",
  surface: "Free-draining chalk or rock means damp low on the walls is more often a bridged damp-proof course, a leak or condensation than ground water.",
};
function groundModules(svcKey, L) {
  const G = groundClass(L);
  const out = [];
  const ext = ["orangeries", "garden-rooms", "garage-conversions", "conservatory-transformations", "house-renovations"];
  if (G && FOUND[G.main] && ext.includes(svcKey))
    out.push({ id: "ground", h: "The ground under " + L.name, score: () => 34 + G.n * 2 + (G.main === "soft" || G.main === "peat" ? 20 : 0), p: () => `${groundLead(L, G)} ${FOUND[G.main]}` });
  if (G && SOAK[G.main] && ["orangeries", "garden-rooms", "conservatory-transformations", "house-renovations"].includes(svcKey))
    out.push({ id: "soakaway", h: "Rainwater and soakaways", score: () => 22 + G.n, p: () => `Rainwater from a new roof goes to a soakaway or the existing drains. A soakaway needs a percolation test first under Approved Document H, and is normally kept at least 5 metres from a building. ${SOAK[G.main]}` });
  if (G && GDAMP[G.main] && svcKey === "damp-proofing")
    out.push({ id: "ground-damp", h: "The ground and damp", score: () => 36 + G.n * 2, p: () => `${groundLead(L, G)} ${GDAMP[G.main]}` });
  if (G && svcKey === "water-softeners" && /chalk/i.test(G.bed))
    out.push({ id: "chalk-water", h: "Chalk and hard water", score: () => 40, p: () => `${L.name} sits on ${G.form} (chalk), according to British Geological Survey mapping. Groundwater from chalk is typically hard, and chalk aquifers supply much of the East Riding's water, which is why limescale is such a common complaint here.` });
  if (G && /chalk/i.test(G.bed) && svcKey === "kitchen-fitting")
    out.push({ id: "chalk-kitchen", h: "Hard water in the kitchen", score: () => 24 + G.n, p: () => `${L.name} sits on ${G.form} (chalk), according to British Geological Survey mapping, and water from chalk is typically hard. In a new kitchen that matters for taps, dishwashers and boiling-water taps: most boiling-water taps need a scale filter, and the dishwasher's built-in softener should be set for your water.` });
  if (G && /chalk/i.test(G.bed) && svcKey === "bathroom-fitting")
    out.push({ id: "chalk-bathroom", h: "Hard water in the bathroom", score: () => 24 + G.n, p: () => `${L.name} sits on ${G.form} (chalk), according to British Geological Survey mapping, and water from chalk is typically hard. Limescale builds quickly on glass screens, shower heads and thermostatic valves here, so easy-clean glass coatings, shower heads with rub-clean nozzles and access to the valve cartridges are worth choosing.` });
  const coast = L.l.coast_km, humber = L.l.humber_km;
  const exposed = coast != null && coast <= 6 ? `about ${coast < 1 ? "1" : Math.round(coast)} km from the North Sea coast` : humber != null && humber <= 2.5 ? `about ${humber < 1 ? "1" : Math.round(humber)} km from the Humber estuary` : null;
  const EXPO = {
    "damp-proofing": "Walls facing the prevailing weather take more wind-driven rain, so penetrating damp through pointing, render cracks, sills and window joints is more common here than inland.",
    "house-renovations": "Renders, pointing, window seals and external timber take more weather here, so a renovation is a good time to check the outside of the house as well as the inside.",
    orangeries: "Glazing seals, lantern flashings and external joinery need to be specified for the exposure, and stainless or suitably coated fixings last longer.",
    "conservatory-transformations": "The new roof's flashings and the junction with the house take more wind-driven rain here, so they are detailed for the exposure.",
    "garden-rooms": "Cladding, fixings and door seals take more weather here; stainless or suitably coated fixings and a well-sealed door make a difference.",
    "loft-conversions": "Rooflight and dormer flashings and roof coverings take more wind-driven rain here, so they are detailed for the exposure.",
  };
  if (exposed && EXPO[svcKey])
    out.push({ id: "exposure", h: "Wind and weather", score: () => 38 - Math.min(coast, humber) * 3, p: () => `${L.name} is ${exposed}, which means ${coast <= 6 ? "more wind-driven rain and salt in the air" : "more wind and wind-driven rain off the water"}. ${EXPO[svcKey]}` });
  return out;
}

export function pickGuide(svcKey, L, extra = 5, coreMax = 2, svc = null) {
  const mods = (GUIDES[svcKey] || []).concat(svc ? homesModules(svc, L).concat(localModules(svc, L)) : []).concat(groundModules(svcKey, L));
  // The first core modules only; the rest of the general guide lives on the
  // main service page, so local pages lead with what applies locally.
  const core = mods.filter((m) => m.core).slice(0, coreMax);
  const cond = mods.filter((m) => !m.core && (!m.when || m.when(L))).sort((x, y) => y.score(L) - x.score(L) || x.id.localeCompare(y.id));
  // Skip a housing module when a specific module already covers that topic.
  const ids = new Set(cond.map((m) => m.id));
  const picked = cond.filter((m) => !(m.dupOf || []).some((d) => ids.has(d)));
  return core.concat(picked.slice(0, extra)).map((m) => ({ id: m.id, h: m.h, p: m.p(L) }));
}
