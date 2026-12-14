// Extra, hand-written local sections for service-location pages that have
// shown real search demand in Search Console. The figures are kept out of
// this repo because it is public. This is the "add something real
// and specific" route described in MAINTENANCE.md: the quality gate and its
// limits are unchanged, and these pages still have to pass it.
//
// Key: "<place slug>|<service key>". Rules:
//  - housing, conservation-area, listed-building and flood figures come from
//    scripts/data/locations.json (VOA, Historic England, Environment Agency);
//  - project facts come from scripts/data/projects.mjs (owner-confirmed jobs);
//  - no prices beyond those already published, and never imply a job was done
//    in a place where it wasn't.
export const PRIORITY_CONTENT = {
  "beverley|garage-conversions": {
    kicker: "Beverley garages",
    h2: "What we learned converting a garage in Beverley.",
    blocks: [
      { h: "The job: a storage garage made into a year-round room", p: "The owners of a Beverley house had a garage used for storage and wanted a warm room without paying for an extension. We took the garage door out, built a new front wall with a window, and insulated the floor, walls and ceiling. Then came studwork, electrics, plasterboard, plaster, flooring and decorating. It took 10 working days and fell in the £8,000&ndash;£12,000 band. <a href=\"/projects/garage-conversions/beverley-garage-conversion/\">Read the full Beverley case study</a>." },
      { h: "What we found once the garage was stripped", p: "The slab was uneven, the insulation already there wasn't enough, and the room needed more moisture protection than anyone could see beforehand. All three are normal in a garage, because it was built to keep a car dry rather than to keep people warm. We agreed the extra work with the owners before carrying on." },
      { h: "Estates built since the 1970s: read the original planning permission", p: "Around 59% of homes in Beverley date from 1973 or later, and those estates are where built-in garages are most common. Some were approved with a condition that the garage stays available for parking, or with permitted development rights removed. Where that applies, the conversion needs the council's consent even though the house gets no bigger. The decision notice is usually on East Riding of Yorkshire Council's planning portal, so look it up before paying for drawings." },
      { h: "Near the Minster and the older streets", p: "Beverley has two conservation areas, the town centre one designated in 1969 and Grosvenor Place in 1994, and 462 listed buildings. If a garage belongs to a listed house, altering it may need listed building consent. In a conservation area, brick, pointing and window proportions on the new front wall deserve more care, because the old door opening is usually what people see from the road." },
      { h: "Where will the car go?", p: "Check you can still park off the road once the garage has gone, particularly on streets with residents' permits. If the drive is short, keeping the front metre or two of the garage as a bike and bin store, with a smaller room behind, is sometimes the better answer." },
    ],
    faqs: [
      { q: "How much did your Beverley garage conversion cost?", a: "That job fell in the £8,000&ndash;£12,000 band and took 10 working days. It is one real example rather than a fixed price: the floor, the insulation needed, and whether you want plumbing all change the figure, so we quote after seeing the garage." },
    ],
  },
  "scunthorpe|loft-conversions": {
    kicker: "Scunthorpe roofs",
    h2: "Dormer, hip-to-gable or rooflight: what suits a Scunthorpe house?",
    blocks: [
      { h: "Semis with hipped roofs", p: "Nearly half the homes in Scunthorpe (47%) are semi-detached, and about half were built between 1919 and 1972. Many semis of that age have a hipped roof, sloping in at the side as well as front and back, which steals headroom exactly where the stairs want to go. Building the side up into a gable, often with a rear dormer, is the usual way to win that space back. If the ridge is high enough, rooflights alone keep the job simpler." },
      { h: "How much extra roof you can add without planning permission", p: "Permitted development normally allows up to 50 cubic metres of added roof space on a semi or detached house and 40 on a terrace, counting anything earlier owners added. A dormer can't go on the roof slope facing the road, and the materials should look similar to the existing house. Flats and maisonettes don't have these rights." },
      { h: "Old Crosby and New Frodingham", p: "Scunthorpe's two conservation areas are Old Crosby (designated 1976) and New Frodingham (1986). Inside either of them a dormer or hip-to-gable extension needs a planning application to North Lincolnshire Council. Elsewhere in the town it often doesn't." },
      { h: "A loft as a study or home office", p: "People searching for an attic conversion or a home study conversion usually need less than a full bedroom suite: good light, a proper stair, sockets, data cabling and enough insulation to sit still in January. Leaving out the en-suite saves pipework and a soil connection. The stairs, the floor strength and the fire precautions stay the same, because it is still a habitable room under building regulations." },
      { h: "Going from two storeys to three", p: "Adding a room above a two-storey house changes the fire escape rules. The staircase normally has to be a protected route down to an outside door, which means fire doors to the rooms that open on to it and linked smoke alarms. It affects rooms you weren't planning to touch, so ask for it to be itemised in any quote you compare." },
    ],
    faqs: [
      { q: "What is the difference between an attic conversion, a loft extension and a dormer?", a: "Attic conversion and loft conversion mean the same thing: making the roof space into a room. A loft extension makes the roof itself bigger, and a dormer is the most common way of doing that, with upright walls and a window built out from the slope." },
    ],
  },
  "brigg|loft-conversions": {
    kicker: "Brigg homes",
    h2: "Bungalows, market-town houses and newer estates in Brigg.",
    blocks: [
      { h: "Converting the loft of a bungalow", p: "More than one in five homes in Brigg (22%) is a bungalow. A bungalow loft can be generous because the roof covers the whole footprint, but the stairs have to come out of a hall, a bedroom or part of the living room, so we settle that first. The ceiling joists were only ever meant to hold up a ceiling, so a new floor structure goes in alongside them, and the walls and footings below are checked by the engineer for the extra load." },
      { h: "Escape windows matter more than fire doors here", p: "Turning a bungalow into a house with one upper floor is treated differently from adding a third storey. First-floor rooms can normally rely on an escape window of the right size and height, along with linked smoke alarms, instead of a fully enclosed staircase." },
      { h: "Around the Market Place", p: "Brigg has one conservation area, designated in 1971, and 74 listed buildings. Inside the area a dormer needs planning permission from North Lincolnshire Council. Altering the roof timbers of a listed building needs listed building consent, and some older roofs are better left as they are." },
      { h: "A quiet room to work in", p: "Home studies and offices are a common reason to look upwards. Put the desk under a north-facing rooflight if the layout allows, since glare and summer heat are the two complaints people have about loft offices. Blinds, insulation between and under the rafters, and a window that opens for through-draught deal with most of the rest." },
      { h: "When a loft isn't the answer", p: "If there is less than about 2.2 metres under the ridge, raising a roof costs far more than converting one. A <a href=\"/garage-conversions/\">garage conversion</a> or a <a href=\"/garden-rooms/\">garden room</a> may give you the same floor area for less disruption, and we would rather say so at the first visit." },
    ],
    faqs: [
      { q: "Can you convert the loft of a bungalow in Brigg?", a: "Often, yes. It depends on the height under the ridge, where a staircase can land without spoiling the ground floor, and whether the structure below can take the load. We check the first two on a free visit and arrange an engineer for the third." },
    ],
  },
  "pocklington|loft-conversions": {
    kicker: "Choosing a conversion",
    h2: "Loft, garage or conservatory: which conversion fits a Pocklington home?",
    blocks: [
      { h: "Most Pocklington roofs are modern, and that changes the job", p: "About 71% of homes here were built in 1973 or later, and 38% since 2000. Those roofs are nearly always factory-made trusses, with a web of thin timbers across the middle of the loft. Opening that up means an engineer's design, new beams to carry the roof, and a new floor, all put in before any truss is cut. It can be done well, but it is why a newer house can cost more to convert than an older one with an open roof." },
      { h: "Compare it with the garage first", p: "Detached houses make up 35% of the town, and many have a garage that has never held a car. The floor, walls and roof are already there, there's no new staircase, and work stays out of the main house. As a guide, our <a href=\"/projects/garage-conversions/beverley-garage-conversion/\">Beverley garage conversion</a> took 10 working days. See <a href=\"/garage-conversions/\">how garage conversions work</a>." },
      { h: "Or use the conservatory you already have", p: "If what you need is a sitting room or playroom on the ground floor, insulating an existing conservatory may do it. We cover that separately on our page about <a href=\"/areas/pocklington/conservatory-transformations/\">conservatory transformations in Pocklington</a>." },
      { h: "Check the estate's planning conditions", p: "On newer developments the council sometimes removed permitted development rights when it approved the houses. If it did, a dormer that would be automatic elsewhere needs an application. Covenants in the deeds can also require the developer's consent. Both are quick to check, and better found before the design than after it." },
      { h: "Conservation areas in and around the town", p: "Pocklington's conservation area dates from 1974, and there are others at Barmby Moor and Allerthorpe. Within them, dormers need planning permission from East Riding of Yorkshire Council. Rooflights that sit close to the slope are usually simpler." },
    ],
    faqs: [
      { q: "Do you do other conversions in Pocklington as well as lofts?", a: "Yes. We also convert garages and transform conservatories. Tell us what you need the room for and roughly how your house is laid out, and we'll say which is likely to give you the most for the money." },
    ],
  },
  "grimsby|loft-conversions": {
    kicker: "Grimsby terraces",
    h2: "Attic rooms and dormers in Grimsby's terraced streets.",
    blocks: [
      { h: "Terraces: plenty of height, not much width", p: "Terraced houses are the most common type in Grimsby (32% of homes), and 22% of the town's housing was built before 1919. Older terraces often have a steep roof with open rafters, which is a good start. The limit is width: between two party walls there may be only one sensible place for the stairs, usually directly above the existing flight." },
      { h: "Already have an attic room?", p: "Some older houses came with a boarded attic reached by a steep stair. That doesn't make it a bedroom by today's rules. Bringing one up to standard normally means insulating the slopes, checking the floor, sorting the stair and handrail, and adding fire doors and alarms. It is less work than starting from bare joists, but it still needs building regulations approval." },
      { h: "Rear dormers on a terrace", p: "Permitted development normally allows up to 40 cubic metres of extra roof space on a terraced house, at the back rather than facing the road. Both neighbours usually need notice under the Party Wall etc. Act, because the new beams bear on the shared walls on each side." },
      { h: "Flats and converted houses", p: "Flats make up another 22% of homes here. They don't have permitted development rights, so a loft extension needs planning permission, and the roof space may belong to the freeholder. Check your lease before spending money on drawings." },
    ],
    faqs: [],
  },
  "goole|orangeries": {
    kicker: "Goole plots",
    h2: "Fitting an orangery to a Goole house and garden.",
    blocks: [
      { h: "Terraced houses and back yards", p: "Over a third of homes in Goole (36%) are terraced, and 28% of the town was built before 1919. Behind those houses there is often a narrow yard with a drain running across it. A small orangery that squares off the side return next to the kitchen usually gains more than a deep one that uses up the whole yard. If the footings come within three metres of the drain, the sewer company may need to agree to the work." },
      { h: "Flood zones: paperwork as well as design", p: "Eight of the nine points we sampled in Goole fall in Flood Zone 3. Where an orangery needs a planning application, the council will expect a short flood risk assessment with it. The usual approach for a house extension is to set the new floor no lower than the existing one, keep sockets and boilers high, and choose floor finishes that can be dried out." },
      { h: "Light in a north-facing yard", p: "The roof lantern does most of the work where neighbouring walls block the sides. Placing it towards the house, rather than in the centre of the new roof, brings daylight back into the kitchen behind, which is the room that loses it when you build across the back window." },
    ],
    faqs: [],
  },
  "anlaby|plastering": {
    kicker: "Plastering in Anlaby homes",
    h2: "Skims, artex and replastering: what Anlaby houses tend to need.",
    blocks: [
      { h: "Post-war houses: textured ceilings", p: "About 38% of homes in Anlaby were built between 1945 and 1972, and textured ceilings from later redecorating are common in houses of that age. Textured coatings applied before 2000 can contain asbestos, so one should be tested before it is scraped, sanded or drilled. If it is sound, boarding or skimming over it without disturbing it is often the safer route." },
      { h: "Newer homes: cracks at the joints", p: "Another 27% of homes were built since 2000. Straight, fine cracks along plasterboard joints are normally drying and settlement, and taping and skimming deals with them. Cracks that are wider than a few millimetres, run diagonally from windows or keep reopening should be looked at before anyone plasters over them." },
      { h: "One room or the whole house", p: "We take on single ceilings as well as full replasters. Combining rooms in one visit usually works out better than separate call-outs, because the sheeting, mixing and clean-up are only done once. Anlaby is about six minutes from our base in Hessle, so a look at the job is easy to arrange." },
    ],
    faqs: [],
  },
};
