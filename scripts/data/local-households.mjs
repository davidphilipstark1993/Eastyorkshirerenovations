// Census 2021 household notes for the hyperlocal pages.
//
// Each place carries `census` in scripts/data/locations.json (tenure, central
// heating fuel, share aged 65+, bedroom occupancy, summed over its LSOAs).
// These functions turn those figures into advice for one kind of work,
// comparing the place with its council's average. A note is only written
// when the figure is notable enough to change the advice, so two places
// with different households get genuinely different paragraphs.
//
// Facts used here are general and stable: Disabled Facilities Grants are
// run by local councils; private landlords must have electrics checked every
// five years and meet the minimum EPC rating; induction hobs need a suitably
// rated circuit; and so on. No prices or claims beyond what is published.

const a = (href, text) => `<a href="${href}">${text}</a>`;
const DFG = "https://www.gov.uk/disabled-facilities-grants";
const EICR = "https://www.gov.uk/government/publications/electrical-safety-standards-in-the-private-rented-sector-guidance-for-landlords-tenants-and-local-authorities";
const MEES = "https://www.gov.uk/guidance/domestic-private-rented-property-minimum-energy-efficiency-standard-landlord-guidance";

// "higher than", "close to" or "lower than" the council average.
function vs(v, avg, label) {
  if (avg == null || v == null) return "";
  const d = v - avg;
  const how = Math.abs(d) <= 2 ? "close to" : d > 0 ? "above" : "below";
  return ` (${how} the ${label} average of ${avg}%)`;
}

export function householdFlags(c) {
  if (!c) return {};
  const h = c.heating_pct, t = c.tenure_pct, o = c.occupancy_pct;
  return {
    offGas: h.mains_gas < 50,
    oilHeat: h.oil >= 15,
    bottledGas: h.bottled_gas >= 8,
    electricHeat: h.electric >= 12,
    noHeating: h.none >= 3,
    gasMain: h.mains_gas >= 80,
    privateLets: t.private_rented >= 20,
    socialLets: t.social_rented >= 20,
    ownerHeavy: t.owned >= 80,
    older: c.aged_65_plus_pct >= 30,
    younger: c.aged_65_plus_pct <= 16,
    spareRooms: o.spare_2_plus >= 50,
    shortRooms: o.short_of_bedrooms >= 3,
  };
}

// One sentence of the main household figures, with comparisons.
export function householdSummary(ctx) {
  const c = ctx.l.census, avg = ctx.censusAvg;
  if (!c) return "";
  const n = ctx.name;
  const where = c.level === "output areas" ? (c.areas === 1 ? `the census output area covering ${n}` : `the ${c.areas} census output areas covering ${n}`) : "the same statistical area";
  return `Census 2021 figures for ${where} (${c.households.toLocaleString("en-GB")} households): ${c.heating_pct.mains_gas}% heat their homes with mains gas only${vs(c.heating_pct.mains_gas, avg.mains_gas, ctx.councilShort)}, ${c.tenure_pct.owned}% are owner-occupied, ${c.tenure_pct.private_rented}% rent privately${vs(c.tenure_pct.private_rented, avg.private_rented, ctx.councilShort)}, and ${c.aged_65_plus_pct}% of residents are 65 or over${vs(c.aged_65_plus_pct, avg.aged_65_plus, ctx.councilShort)}${n ? "" : ""}.`;
}

const NOTES = {
  offGas: {
    _lead: (c, n) => `Only ${c.heating_pct.mains_gas}% of households around ${n} rely on mains gas alone; ${[c.heating_pct.oil ? `${c.heating_pct.oil}% use oil` : "", c.heating_pct.bottled_gas ? `${c.heating_pct.bottled_gas}% bottled or tank gas` : "", c.heating_pct.electric ? `${c.heating_pct.electric}% electric heating` : ""].filter(Boolean).join(", ")}.`,
    "kitchen-fitting": "Without mains gas, most new hobs here are induction, ceramic or LPG. An induction hob or range cooker needs its own suitably rated circuit, so we check the consumer unit and cable route before the kitchen is ordered. An oil boiler in the kitchen also has to keep its flue clearances and service access.",
    "bathroom-fitting": "Off the gas grid, hot water usually comes from an oil boiler, a cylinder or electric heating, which decides what kind of shower will work. An electric shower needs its own high-rated circuit; a mixer shower needs enough stored hot water and pressure, which we check before you choose.",
    "house-renovations": "A renovation in an off-gas home is the time to plan heating properly: replacing an old oil boiler, or preparing for a heat pump with better insulation and larger radiators, is far easier with floors and walls open.",
    "damp-proofing": "Homes heated by electric storage heaters, solid fuel or intermittent oil heating often have cooler rooms, which makes condensation more likely. The survey looks at how the house is heated as well as how it is ventilated.",
    "loft-conversions": "Heating a loft room in an off-gas house usually means checking the oil boiler has spare capacity for more radiators, or using electric heating in the loft; we size this at the design stage.",
    orangeries: "To heat an orangery off the gas grid, radiators can come off an oil system with spare capacity, or electric underfloor heating can go under the new floor.",
    "conservatory-transformations": "Once insulated, a converted conservatory can take a radiator from the oil system or electric heating; we check what your boiler can support.",
    "water-softeners": "Oil boilers and hot-water cylinders scale up in hard water just as gas ones do, so off-gas homes benefit from softening too.",
    hub: "Heating is the first thing to plan in renovations here: oil boilers, LPG tanks and electric heating each affect kitchen appliances, showers and any extension's heating.",
  },
  oilHeat: {
    "garage-conversions": (c) => `With ${c.heating_pct.oil}% of homes on oil, a converted garage is often heated by extending the oil system if the boiler has capacity, or with electric heating; where the oil tank sits near the garage, its fire-separation distances need checking.`,
    "garden-rooms": (c) => `With ${c.heating_pct.oil}% of homes on oil, check where the tank and its supply line run before choosing where the garden room goes; tanks need clearance from buildings and boundaries.`,
  },
  electricHeat: {
    "damp-proofing": (c) => `${c.heating_pct.electric}% of households use electric heating only. Storage heaters that run out of heat by evening are a common cause of cold walls and condensation; better controls and steady background heat help as much as extraction.`,
    plastering: (c) => `${c.heating_pct.electric}% of households use electric heating only, so new plaster can dry slowly in cool rooms; we advise on gentle background heat and ventilation while it dries.`,
  },
  gasMain: {
    "kitchen-fitting": (c) => `${c.heating_pct.mains_gas}% of households here are on mains gas, so a gas hob is a straightforward choice; moving one means a Gas Safe engineer reconnects it.`,
    "bathroom-fitting": (c) => `With ${c.heating_pct.mains_gas}% of homes on mains gas, many will have a combi boiler, so shower performance depends on mains flow; we test it before you choose a large shower head.`,
    "loft-conversions": (c) => `With ${c.heating_pct.mains_gas}% of homes on mains gas, a loft is usually heated by extending the existing system; a combi may need upgrading if a loft bathroom is added.`,
  },
  privateLets: {
    _lead: (c, n) => `${c.tenure_pct.private_rented}% of households around ${n} rent privately.`,
    "damp-proofing": `Landlords here are a large part of our damp work: our £99 landlord damp and mould report sets out cause, risk and the remedy, and our ${a("/guides/awaabs-law-private-landlords/", "guide to Awaab's Law")} covers where the law is heading for private lets.`,
    "house-renovations": `Refurbishing a let property is a good time to deal with the five-yearly ${a(EICR, "electrical safety check")} and the ${a(MEES, "minimum energy efficiency standard")} for rented homes; we plan turnarounds between tenancies to keep void periods short.`,
    "kitchen-fitting": "For let properties we can specify hard-wearing worktops, doors and flooring that stand up to tenancy changes, and keep the layout simple to clean and inspect.",
    "bathroom-fitting": "In rented homes, a sealed shower area, a properly ducted extractor fan on an overrun timer, and wipe-clean wall panels or tiles cut condensation complaints and repairs.",
    plastering: "We patch and skim between tenancies so redecoration can start straight away.",
    hub: "We work for private landlords as well as homeowners: damp and mould reports, repairs between tenancies and full refurbishments.",
  },
  socialLets: {
    _lead: (c, n) => `${c.tenure_pct.social_rented}% of households around ${n} rent from the council or a housing association.`,
    "damp-proofing": "If you rent from the council or a housing association, report damp and mould to your landlord, who is responsible for the repair. Our surveys and treatment are for homeowners, buyers and private landlords.",
    hub: "If you rent from the council or a housing association, repairs are your landlord's responsibility; our work is for homeowners and private landlords.",
  },
  older: {
    _lead: (c, n) => `${c.aged_65_plus_pct}% of people around ${n} are 65 or over.`,
    "bathroom-fitting": `Level-access showers, a raised toilet, lever taps and reinforced walls for grab rails are common requests. If someone in the home is disabled, a ${a(DFG, "Disabled Facilities Grant")} from the council may help with adaptations; the council assesses eligibility.`,
    "kitchen-fitting": "Kitchens planned for later life use drawers instead of low cupboards, a raised oven, good task lighting and controls that are easy to read and reach.",
    "house-renovations": `Adapting a home to stay in it longer (a ground-floor shower room, wider doorways, better lighting and handrails) is common work here; ask your council about a ${a(DFG, "Disabled Facilities Grant")} if someone in the home is disabled.`,
    "garage-conversions": "A garage converted into a ground-floor bedroom with a shower room alongside lets someone stay in the house when stairs become difficult.",
    "damp-proofing": "Cold, damp homes affect older people most, so the survey also notes what is making rooms cold, such as draughts and missing insulation, alongside the source of the damp.",
    hub: "Many projects here are about staying put comfortably: level-access bathrooms, ground-floor bedrooms and easier kitchens.",
  },
  younger: {
    _lead: (c, n) => `Only ${c.aged_65_plus_pct}% of people around ${n} are 65 or over, a younger profile than most of the area.`,
    "loft-conversions": "Loft conversions here are usually about growing families: an extra bedroom, or a bedroom with a shower room, without moving house.",
    "garage-conversions": "Garages here most often become playrooms, home offices or a utility and downstairs toilet for a busy family house.",
    hub: "Family projects are common here: extra bedrooms, playrooms, home offices and bigger kitchens.",
  },
  spareRooms: {
    _lead: (c, n) => `${c.occupancy_pct.spare_2_plus}% of households around ${n} have at least two more bedrooms than the census standard says they need.`,
    "loft-conversions": "Where bedrooms are not short, a loft is more often converted into a main bedroom suite, a home office or a hobby room than a box room.",
    "garden-rooms": "With spare bedrooms common, a garden room is usually wanted for separation (an office away from the house, a gym, a studio) rather than for space alone.",
    "garage-conversions": "With spare bedrooms common, garages here usually become a home office, gym, snug or utility rather than another bedroom.",
  },
  shortRooms: {
    _lead: (c, n) => `${c.occupancy_pct.short_of_bedrooms}% of households around ${n} have fewer bedrooms than the census standard for their household.`,
    "loft-conversions": "Where homes are short of bedrooms, a loft conversion is one of the few ways to add one without moving; a rooflight loft often fits within permitted development.",
    "garage-conversions": "An integral or attached garage is often the least disruptive way to add a bedroom where a house has become too small.",
    hub: "Adding bedrooms (loft and garage conversions) is a common request where houses are full.",
  },
};

const ORDER = ["offGas", "oilHeat", "electricHeat", "gasMain", "older", "younger", "privateLets", "socialLets", "spareRooms", "shortRooms"];

// Up to `max` paragraphs for a service (or "hub"), most specific first.
export function householdNotes(ctx, key, max = 3) {
  const c = ctx.l.census;
  if (!c) return [];
  const f = householdFlags(c);
  const out = [];
  for (const flag of ORDER) {
    if (!f[flag]) continue;
    const group = NOTES[flag];
    let text = group[key];
    if (!text) continue;
    if (typeof text === "function") text = text(c, ctx.name);
    const lead = group._lead ? group._lead(c, ctx.name) + " " : "";
    out.push(lead + text);
    if (out.length >= max) break;
  }
  return out;
}

// Two small tables of the household figures (heating and tenure/age/home type).
export function householdTables(ctx) {
  const c = ctx.l.census;
  if (!c) return "";
  const row = (k, v) => `            <tr><th scope="row">${k}</th><td>${v}%</td></tr>`;
  const h = c.heating_pct, t = c.tenure_pct, acc = c.accommodation_pct;
  const heat = [["Mains gas only", h.mains_gas], ["Oil only", h.oil], ["Tank or bottled gas only", h.bottled_gas], ["Electric only", h.electric], ["Two or more types", h.multiple], ["Includes renewables", h.renewable], ["No central heating", h.none]].filter(([, v]) => v);
  const who = [["Owner-occupied", t.owned], ["Rented privately", t.private_rented], ["Social rented", t.social_rented], ["Residents aged 65 or over", c.aged_65_plus_pct], ["Two or more spare bedrooms", c.occupancy_pct.spare_2_plus]].concat(acc ? [["Detached homes", acc.detached], ["Semi-detached homes", acc.semi], ["Terraced homes", acc.terraced], ["Flats", acc.flat]] : []).filter(([, v]) => v != null);
  return `        <div class="split">
          <div class="table-wrap"><table class="area-table"><caption>How homes are heated</caption><tbody>
${heat.map(([k, v]) => row(k, v)).join("\n")}
          </tbody></table></div>
          <div class="table-wrap"><table class="area-table"><caption>Households and homes</caption><tbody>
${who.map(([k, v]) => row(k, v)).join("\n")}
          </tbody></table></div>
        </div>
        <p class="facts-note">ONS Census 2021 (Nomis tables TS044, TS046, TS052, TS054, TS007A), ${c.level === "output areas" ? `${c.areas} output area${c.areas === 1 ? "" : "s"}` : "statistical area"}, ${c.households.toLocaleString("en-GB")} households.</p>`;
}
