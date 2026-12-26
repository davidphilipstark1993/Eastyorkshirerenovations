// The "price, scope and local pages" block shown on each main service page,
// and the page we want to rank for each local search.
//
// Prices: only figures already published on the site. `own: true` means it is
// EYR's own price; otherwise it is general UK guidance and says so.
// `check` lists things that vary from job to job, so the page tells people to
// look for them in the written quote instead of promising either way.
// `projects` is a case study category; `jobs` picks case studies by name.
// `local` is the preferred landing page for each place: one address per
// service and place, chosen from Search Console (see docs/GROK-HANDOVER.md).
export const OFFERS = {
  "damp-proofing/index.html": {
    service: "damp-survey",
    price: "Damp survey &pound;119. Landlord damp and mould report &pound;99.", own: true,
    priceNote: "The &pound;119 survey fee is deducted from the cost of treatment if you go ahead with our quote. Treatment is priced after the survey, because the price depends on the cause.",
    check: ["Replastering and redecorating after treatment", "Outside repairs such as gutters, pointing and ground levels", "Fans or other ventilation", "Moving radiators, kitchen units or fitted furniture"],
    projects: "damp-proofing",
    local: [["Damp proofing in Hull", "/damp-proofing/hull/"], ["Damp proofing in Beverley", "/damp-proofing/beverley/"], ["Damp proofing in Scunthorpe", "/damp-proofing/scunthorpe/"], ["Damp proofing in Grimsby", "/damp-proofing/grimsby/"]],
  },
  "garage-conversions/index.html": {
    service: "garage-conversion",
    price: "UK guide: roughly &pound;6,000&ndash;&pound;12,000 for a basic conversion, more with new windows, heating or an en-suite.",
    priceNote: "One of ours, a storage garage in Beverley made into a year-round room, fell in the &pound;8,000&ndash;&pound;12,000 band and took 10 working days.",
    check: ["Building control and any planning fees", "Structural design, if a wall or opening needs it", "Raising the floor to the level of the house", "Heating, and any plumbing for an en-suite"],
    projects: "garage-conversions",
    local: [["Garage conversions in Hull", "/garage-conversions/hull/"], ["Garage conversions in Beverley", "/areas/beverley/garage-conversions/"], ["Garage conversions in Goole", "/garage-conversions/goole/"]],
  },
  "conservatory-transformations/index.html": {
    service: "conservatory-transformation",
    price: "UK guide: roughly &pound;5,000&ndash;&pound;12,000 for a new insulated roof, and &pound;12,000&ndash;&pound;25,000 for a fuller transformation.",
    priceNote: "The existing frame, walls and foundations decide a lot, so photos help us tell you early which route is realistic.",
    check: ["Building control fees", "Checks on whether the frame can carry a heavier roof", "New windows or doors", "Flooring, heating and electrics"],
    projects: "conservatory-transformations",
    local: [["Conservatory transformations in Hull", "/conservatory-transformations/hull/"], ["Conservatory transformations in Goole", "/areas/goole/conservatory-transformations/"]],
  },
  "bathroom-installs.html": {
    service: "bathroom",
    price: "Our typical full bathroom comes to around &pound;6,000.", own: true,
    priceNote: "Room size, the suite and tiles you choose, and what we find behind the old tiles all change the figure.",
    check: ["The suite, tiles and flooring themselves", "Moving the toilet, bath or shower to a new position", "Repairs to rotten floors or damp walls found once the room is stripped", "A new extractor fan or shower circuit"],
    projects: "bathrooms",
    local: [["Bathrooms in Beverley", "/areas/beverley/bathroom-fitting/"], ["Bathrooms in Goole", "/areas/goole/bathroom-fitting/"], ["Bathrooms in Scunthorpe", "/areas/scunthorpe/bathroom-fitting/"], ["Bathrooms in Grimsby", "/areas/grimsby/bathroom-fitting/"]],
  },
  "kitchen-installs.html": {
    service: "kitchen",
    price: "On average, a kitchen we supply and fit comes to around &pound;8,500.", own: true,
    priceNote: "The size of the room, changes to the layout, and the units, worktops and appliances you choose all move that figure.",
    check: ["Units, worktops and appliances, if you are buying your own", "Gas work, which a Gas Safe registered engineer must do", "Removing or altering walls", "Flooring and decorating"],
    projects: "kitchens",
    local: [["Kitchens in Beverley", "/areas/beverley/kitchen-fitting/"], ["Kitchens in Goole", "/areas/goole/kitchen-fitting/"]],
  },
  "orangeries/index.html": {
    service: "orangery",
    price: "UK guide: roughly &pound;25,000&ndash;&pound;40,000 for a smaller orangery and &pound;40,000&ndash;&pound;70,000 for a mid-size one.",
    priceNote: "See <a href=\"/guides/orangery-cost-build-time-and-planning/\">what an orangery costs and why</a>.",
    check: ["Drawings, structural design and engineer&rsquo;s fees", "Planning and building control fees", "Moving drains, or difficult ground", "Flooring, heating and decorating inside"],
    projects: "orangeries",
    local: [["Orangeries in Beverley", "/orangeries/beverley/"], ["Orangeries in Hull", "/orangeries/hull/"], ["Orangeries in Pocklington", "/areas/pocklington/orangeries/"]],
  },
  "water-treatment.html": {
    service: "water-treatment",
    price: "Launch prices run from &pound;1,795 to &pound;4,495, depending on the package.", own: true,
    priceNote: "The home water assessment is free, and we confirm the price after it.",
    check: ["A new drain connection or outside overflow", "Changes to old pipework or the stop tap", "A separate unsoftened tap for drinking water", "Salt, filters and servicing after installation"],
    projects: null,
    local: [],
  },
  "full-house-renovations.html": {
    service: "house-renovation",
    price: "Priced after a visit.", own: true,
    priceNote: "Every house is different, so we don&rsquo;t publish a typical figure. A budget and a few photos are enough for a first conversation.",
    check: ["Structural design and building control fees", "Kitchens, bathroom suites and flooring you choose yourself", "An allowance for problems found once floors and plaster come up", "Skips, scaffolding and storage"],
    projects: "full-house-renovations",
    local: [["House renovations in Hessle", "/areas/hessle/house-renovations/"], ["House renovations in Goole", "/areas/goole/house-renovations/"]],
  },
  "loft-conversions/index.html": {
    service: "loft-conversion",
    price: "Priced after a visit.", own: true,
    priceNote: "The headroom, the type of roof and where the stairs can go decide the cost.",
    check: ["Structural design and building control fees", "Planning, if a dormer needs it", "Fire doors and alarms on the floors below", "An en-suite and its drainage"],
    jobs: ["loft-room-renovation", "rear-dormer-loft-conversion"],
    local: [["Loft conversions in Grimsby", "/areas/grimsby/loft-conversions/"], ["Loft conversions in Scunthorpe", "/areas/scunthorpe/loft-conversions/"], ["Loft conversions in Brigg", "/areas/brigg/loft-conversions/"], ["Loft, garage and conservatory conversions in Pocklington", "/areas/pocklington/loft-conversions/"]],
  },
  "plastering.html": {
    service: "plastering",
    price: "Priced after we&rsquo;ve seen the room, or photos of it.", own: true,
    priceNote: "Tell us the room size and whether it&rsquo;s walls, ceiling or both.",
    check: ["Taking off old plaster and disposing of it", "Finding and fixing the cause of any damp first", "Moving radiators and sockets", "Mist coat and decorating"],
    projects: null,
    local: [["Plastering in Anlaby", "/areas/anlaby/plastering/"], ["Plastering in Hessle", "/areas/hessle/plastering/"]],
  },
};
