// Main loft conversions service page: /loft-conversions/
//
//   node scripts/build-loft-conversions.mjs
//
// Loft conversions are part of EYR's renovation work (see the loft room case
// study and the full house renovations page). This page states what we do and
// the rules that apply; it makes no claim about numbers of lofts completed,
// prices or accreditations.
import { writeFileSync, mkdirSync } from "fs";
import { SITE } from "./lib/constants.mjs";
import { PHONE, WHATSAPP } from "./data/business.mjs";
import { page, faqList, stepsList } from "./lib/layout.mjs";

const canonical = `${SITE}/loft-conversions/`;
const title = "Loft Conversions in Hull & East Yorkshire | EYR";
const description = "Loft conversions in Hull, Hessle, Beverley and East Yorkshire: rooflight and dormer lofts, stairs, insulation and finishing, with building regulations arranged.";

const faqs = [
  { q: "Do I need planning permission for a loft conversion?", a: "Many loft conversions are permitted development: the extra roof volume must stay within 40 cubic metres on a terraced house or 50 cubic metres on a semi-detached or detached house, dormers cannot face the road at the front, and materials must look similar. Those rights do not cover dormers on houses in a conservation area, or flats. We check your address first." },
  { q: "Does a loft conversion need building regulations approval?", a: "Always. Building control checks the structure, fire safety (a protected escape route and interlinked smoke alarms), the stairs, insulation and electrics, and issues a completion certificate at the end." },
  { q: "Is my loft high enough to convert?", a: "As a rough guide, you need about 2.2 metres or more from the top of the ceiling joists to the underside of the ridge. Lower lofts can sometimes work with a dormer or by lowering ceilings below, at extra cost." },
  { q: "Can a loft with trussed rafters be converted?", a: "Yes, but the trusses have to be replaced or strengthened to an engineer's design. Trussed roofs are common in houses built from the 1970s onwards." },
  { q: "Will I need a party wall agreement?", a: "If you have a semi-detached or terraced house and steels or new joists go into the shared wall, the Party Wall etc. Act 1996 means you must give your neighbours notice before work starts." },
];

const body = `    <section class="hero">
      <div class="container hero-grid">
        <div>
          <p class="kicker">Loft conversions</p>
          <h1>Loft conversions in Hull &amp; East Yorkshire.</h1>
          <p>Rooflight conversions within the existing roof, and dormer lofts where you need more headroom: structure, stairs, insulation, electrics, plastering and finishing by one team, with the structural design and building regulations application arranged for you.</p>
          <p class="contact-phone">Call <a href="tel:${PHONE.tel}" data-contact="phone">${PHONE.display}</a> or <a href="${WHATSAPP}" data-contact="whatsapp">send photos of your loft on WhatsApp</a></p>
          <div class="button-group">
            <a class="btn primary" href="/contact.html?service=Loft%20conversion#quote-form">Request a loft conversion visit</a>
            <a class="btn secondary" href="/projects/full-house-renovations/loft-room-renovation/">See a loft conversion</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <p class="kicker">What we do</p>
        <h2 class="section-title">From an empty loft to a finished room.</h2>
        <p>A loft conversion turns roof space into a bedroom, office or playroom without using any of your garden. Most of the work is the same whatever the style: a new floor strong enough for a room (the existing ceiling joists rarely are), a staircase that meets building regulations, insulation in the roof slopes and walls, fire-safety measures for the escape route, and then electrics, heating, plastering and joinery.</p>
        <p>The choice between styles comes down to headroom and planning. A <strong>rooflight conversion</strong> keeps the roof shape and adds windows in the roof slope; it is the simplest option and often does not need planning permission. A <strong>rear dormer</strong> adds a box-shaped extension to the back roof slope, giving full headroom across more of the floor. On hipped roofs, a <strong>hip-to-gable</strong> conversion extends the sloping side up to a vertical gable wall.</p>
        <p>We also refurbish and finish existing loft rooms: insulation upgrades, replastering, new stairs, storage in the eaves and decorating. Our <a href="/projects/full-house-renovations/loft-room-renovation/">loft conversion case study</a> shows an open loft in Luddington turned into two bedrooms and a shower room, and our <a href="/projects/full-house-renovations/rear-dormer-loft-conversion/">North Cave dormer case study</a> shows a dormer added to a terraced house, with a new bedroom and shower room.</p>
      </div>
    </section>

    <section class="section" id="gallery">
      <div class="container">
        <p class="kicker">Gallery</p>
        <h2 class="section-title">Loft and dormer work we've done.</h2>
        <div class="gallery gallery-large">
          <figure class="photo-slot">
            <picture class="pic"><source type="image/webp" srcset="/assets/img/project/loft-rear-dormer-tiled.webp"><img src="/assets/img/project/loft-rear-dormer-tiled.jpg" width="850" height="1062" alt="Rear dormer clad in red tiles on a terraced house with a pantile roof" loading="lazy"></picture>
            <figcaption>Rear dormer clad in red tiles</figcaption>
          </figure>
          <figure class="photo-slot">
            <picture class="pic"><source type="image/webp" srcset="/assets/img/project/loft-roof-windows-800.webp 800w, /assets/img/project/loft-roof-windows.webp 1200w" sizes="(max-width: 767px) 100vw, 370px"><img src="/assets/img/project/loft-roof-windows.jpg" srcset="/assets/img/project/loft-roof-windows-800.jpg 800w, /assets/img/project/loft-roof-windows.jpg 1200w" sizes="(max-width: 767px) 100vw, 370px" width="1200" height="1600" alt="Two roof windows fitted in a dark tiled roof on a brick house" loading="lazy"></picture>
            <figcaption>Roof windows in a tiled roof</figcaption>
          </figure>
          <figure class="photo-slot">
            <picture class="pic"><source type="image/webp" srcset="/assets/img/project/loft-shower-room-plastered-800.webp 800w, /assets/img/project/loft-shower-room-plastered.webp 1200w" sizes="(max-width: 767px) 100vw, 370px"><img src="/assets/img/project/loft-shower-room-plastered.jpg" srcset="/assets/img/project/loft-shower-room-plastered-800.jpg 800w, /assets/img/project/loft-shower-room-plastered.jpg 1200w" sizes="(max-width: 767px) 100vw, 370px" width="1200" height="1600" alt="Loft shower room at the plastered stage with a roof window and shower tray" loading="lazy"></picture>
            <figcaption>Loft shower room, plastered and ready to fit out</figcaption>
          </figure>
        </div>
      </div>
    </section>
    <section class="section">
      <div class="container split">
        <div>
          <p class="kicker">What's included</p>
          <h2 class="section-title">What a loft conversion covers.</h2>
          <ul class="tick-list">
            <li>Feasibility visit: headroom, roof structure and stair position</li>
            <li>Drawings, structural calculations and the building regulations application</li>
            <li>Planning application or lawful development certificate if needed</li>
            <li>Party wall notices where the work affects a shared wall</li>
            <li>New floor joists, steels and roof alterations</li>
            <li>Rooflights or a dormer</li>
            <li>Staircase, fire doors and interlinked smoke alarms</li>
            <li>Insulation, electrics, heating and optional en-suite</li>
            <li>Plastering, joinery, eaves storage, flooring and decorating</li>
          </ul>
        </div>
        <div class="callout">
          <h3>Is your loft suitable?</h3>
          <p>Measure from the top of the ceiling joists to the underside of the ridge. About 2.2 metres or more is a good sign. Send us the measurement and a few photos and we will tell you honestly whether a conversion is worth pursuing.</p>
          <p><a class="btn" href="/contact.html?service=Loft%20conversion#quote-form">Ask about your loft</a></p>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <p class="kicker">Rules</p>
        <h2 class="section-title">Planning permission and building regulations.</h2>
        <p>Under permitted development, a loft conversion can add up to 40 cubic metres of roof volume on a terraced house or 50 cubic metres on a semi-detached or detached house. The extension cannot go beyond the plane of the existing roof slope facing the road, cannot be higher than the existing roof, must use materials similar in appearance to the house, and cannot include verandas or balconies. Side-facing windows must be obscure-glazed and fixed below 1.7 metres. These rights do not apply to dormers on houses in conservation areas, or to flats and maisonettes. The <a href="https://www.planningportal.co.uk/permission/common-projects">Planning Portal</a> sets out the full conditions.</p>
        <p>Building regulations approval is always needed. The main parts are structure (Approved Document A), fire safety (B), insulation (L), stairs (K) and electrics (P). Loft stairs can have slightly reduced headroom compared with other stairs, which often makes the difference between a workable layout and an unworkable one. Bats are a protected species; if they use your roof, a survey may be needed before work starts (<a href="https://www.gov.uk/guidance/bats-protection-surveys-and-licences">government guidance</a>).</p>
        <p>Local rules vary by street: see our <a href="/areas.html">area pages</a> for conservation areas and listed buildings in each town and village, and the local loft conversion pages listed below.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <p class="kicker">How it works</p>
        <h2 class="section-title">How a loft conversion runs.</h2>
${stepsList([
  { title: "Feasibility visit", body: "We measure, check the roof structure and where stairs can go, and talk through what you want the room for." },
  { title: "Design and approvals", body: "Drawings and structural calculations, building regulations application, and planning or a lawful development certificate where needed. Party wall notices go out if they apply." },
  { title: "Structure", body: "New floor joists and steels, then roof alterations, rooflights or the dormer, weathertight as quickly as possible." },
  { title: "Stairs and first fix", body: "The staircase is installed, then electrics, heating and any plumbing, with fire-safety measures." },
  { title: "Insulation and plastering", body: "Insulation to current standards, plasterboard and plaster." },
  { title: "Finishing and sign-off", body: "Joinery, eaves storage, flooring and decorating, then building control's completion certificate." },
])}      </div>
    </section>

    <section class="section">
      <div class="container">
        <p class="kicker">Cost</p>
        <h2 class="section-title">What affects the cost of a loft conversion.</h2>
        <p>We don't publish a typical loft price, because it varies more than most jobs. The main factors are the roof structure (traditional rafters are simpler than trussed rafters), whether a dormer is needed, the staircase position, whether you want a bathroom up there, and the finish. Once the design and structural calculations are done we give a fixed, itemised written quote.</p>
        <p>Related reading: <a href="/guides/planning-a-full-house-renovation/">planning a full house renovation</a> and our <a href="/full-house-renovations.html">full house renovations</a> page.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <p class="kicker">Frequently asked questions</p>
        <h2 class="section-title">Loft conversion FAQs.</h2>
${faqList(faqs)}      </div>
    </section>
`;

mkdirSync("loft-conversions", { recursive: true });
writeFileSync(
  "loft-conversions/index.html",
  page({
    title,
    description,
    canonical,
    ogImage: "/assets/img/og/index.jpg",
    body,
    breadcrumbs: [{ name: "Home", item: `${SITE}/` }, { name: "Services", item: `${SITE}/services.html` }, { name: "Loft conversions" }],
    faq: faqs,
    service: { name: "Loft conversions", description },
  })
);
console.log("loft-conversions/index.html written");
