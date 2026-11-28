// The ten damp guides. Each answers one question and opens with a
// two-sentence direct answer.
//
// Facts used here come from the damp pages: the £119 survey (deducted from
// treatment if the quote is accepted), the £99 landlord report, the 3-day
// pre-purchase report, the 5-day landlord inspection, and the guarantee
// periods in the hub's guarantee terms. Treatment prices and on-site job
// durations have NOT been supplied, so they are not stated.

export const DAMP_GUIDES = [
  {
    slug: "awaabs-law-private-landlords",
    published: "2026-11-02",
    title: "Awaab's Law and Private Landlords: Damp and Mould",
    description: "What Awaab's Law requires, where private landlords stand, and how to prepare: GOV.UK timescales, the consultation and written damp and mould records.",
    h1: "Awaab's Law and private landlords: what to know about damp and mould.",
    answer: "Awaab's Law already applies to social landlords in England, who must investigate significant damp and mould within 10 working days of being told. The government has committed to extending it to private rented tenancies through the Renters' Rights Act 2025 and is consulting on how, so private landlords should act on damp and mould reports promptly and keep written records now.",
    sections: [
      {
        h2: "What Awaab's Law requires today",
        html: `<p>Awaab&rsquo;s Law came into force for social landlords in England on 27 October 2025. According to <a href="https://www.gov.uk/government/news/millions-of-tenants-safe-from-black-mould-through-awaabs-law" rel="noopener">GOV.UK</a>, in this first phase landlords must:</p>
<ul>
<li>act on emergency health and safety hazards within 24 hours of them being reported;</li>
<li>investigate significant damp and mould within 10 working days of being notified, and make the home safe within five working days after that;</li>
<li>give tenants written findings within three working days of an inspection, and consider factors that could put tenants at risk, such as young children, disabilities and health conditions;</li>
<li>offer alternative accommodation if the home cannot be made safe in time.</li>
</ul>
<p>GOV.UK says landlords who do not comply can face court action, enforcement orders, compensation and legal costs.</p>`,
      },
      {
        h2: "Where private landlords stand",
        html: `<p>The government has said Awaab&rsquo;s Law will be extended to private rented tenancies as part of the Renters&rsquo; Rights Act 2025. GOV.UK is currently running a <a href="https://www.gov.uk/government/consultations/extending-awaabs-law-to-private-rented-tenancies-and-to-licences" rel="noopener">consultation on extending Awaab&rsquo;s Law to private rented tenancies and to licences</a>, which closes at 11:59pm on 18 December 2026. The consultation page does not set out the timescales or start date for private landlords, so we cannot tell you what they will be.</p>
<p>The rules above are therefore a guide to what private landlords may be asked to do, not a current legal requirement for them. Check GOV.UK for the latest position before you rely on any of it.</p>
<!-- TODO(David): check current status. Last checked against GOV.UK on 2 November 2026. Re-check the consultation outcome, phase two/three dates and private rented sector start date before each republish. -->`,
      },
      {
        h2: "What private landlords can do now",
        html: `<p>Whatever the final rules say, tenants already expect a quick response to damp and mould, and a landlord who can show what was found and what was done is in a much stronger position. Sensible steps are to:</p>
<ul>
<li>log the date every damp or mould report is received and the date you respond;</li>
<li>get the cause diagnosed rather than just cleaning the mould, since condensation, penetrating damp and rising damp need different fixes (see <a href="/guides/damp-or-condensation/">damp or condensation?</a>);</li>
<li>keep written evidence of the inspection and any repair.</li>
</ul>`,
      },
      {
        h2: "How we help landlords",
        html: `<p>Our <a href="/damp-proofing/landlord-damp-mould-reports/">landlord damp and mould reports</a> give you a written record of the cause and the recommended work. A report costs &pound;99 and we aim to inspect within 5 days of your request. If work is needed, we quote for treatment, replastering and making good.</p>`,
      },
    ],
    faqs: [
      { q: "Does Awaab's Law apply to private landlords yet?", a: "Not yet. It applies to social landlords in England from 27 October 2025. The government has committed to extending it to private rented tenancies and is consulting on how, with the consultation closing on 18 December 2026." },
      { q: "How quickly must social landlords deal with damp and mould?", a: "According to GOV.UK, significant damp and mould must be investigated within 10 working days of notification, and the home made safe within five working days after that." },
      { q: "How much is a landlord damp and mould report?", a: "£99, and we aim to inspect within 5 days of your request." },
    ],
    related: ["/damp-proofing/landlord-damp-mould-reports/", "/guides/damp-or-condensation/", "/guides/is-black-mould-always-condensation/"],
  },
  {
    slug: "how-to-tell-if-its-rising-damp",
    title: "How to Tell If It's Rising Damp | Hull & East Yorkshire",
    description: "The signs of genuine rising damp, the problems most often mistaken for it, and why a survey matters before anyone injects a damp-proof course.",
    h1: "How can you tell if it's rising damp?",
    answer: "Genuine rising damp shows as damp and staining low on ground-floor walls, usually below about a metre, often with a tide mark and white salt deposits, and it changes little with the weather. But leaks, high ground levels, failed pointing and condensation can all look similar, so the only reliable way to tell is a survey that checks the cause, not just the wall.",
    sections: [
      {
        h2: "The typical signs of rising damp",
        html: `<p>Rising damp is moisture from the ground drawn up through the bricks and mortar of a wall, where the damp-proof course has failed, been bridged or was never there. Because it comes from below, it has a recognisable pattern:</p>
<ul>
<li>Damp and staining that starts at floor level on ground-floor walls and rises to a fairly even height.</li>
<li>A &ldquo;tide mark&rdquo; where the damp stops, often with a brown or yellow line.</li>
<li>White, fluffy salt deposits on the plaster, and plaster that is blown, crumbling or hollow-sounding.</li>
<li>Paint or wallpaper lifting along the bottom of the wall.</li>
<li>Damp that is much the same summer and winter, wet weather or dry.</li>
</ul>`,
      },
      {
        h2: "What gets mistaken for rising damp",
        html: `<p>Rising damp is real, but it is also blamed for a lot of damp that comes from somewhere else. The most common look-alikes are:</p>
<ul>
<li><strong>Bridged damp-proof course.</strong> Soil, a flower bed, a path or a patio built up against the outside wall above the damp-proof course lets moisture straight past it. The damp-proof course may be fine; it just has a bridge over it.</li>
<li><strong>Leaks.</strong> A leaking downpipe, a blocked gully or a weeping pipe inside the wall can produce damp low down that looks very like rising damp.</li>
<li><strong>Penetrating damp.</strong> Rain getting in through failed pointing or cracked render. This is usually patchier and worse after rain.</li>
<li><strong>Condensation.</strong> Cold wall surfaces low down, especially behind furniture, can stay damp and grow mould from moisture in the air.</li>
</ul>
<p>Fixing any of these is usually cheaper than a new damp-proof course, and a new damp-proof course won&rsquo;t cure them.</p>`,
      },
      {
        h2: "Why a moisture meter on its own isn't enough",
        html: `<p>The meters used on most surveys measure electrical conductivity, not water directly. Salts in old plaster, foil-backed wallpaper and some paints all push the reading up, so a high number low on a wall doesn&rsquo;t prove rising damp. That is why many mortgage surveys say &ldquo;damp noted&rdquo; and recommend a specialist.</p>
<p>A proper diagnosis looks at the pattern of the damp, the condition of the outside of the building, the ground levels against the wall and the ventilation inside, as well as the readings. See <a href="/guides/what-does-a-damp-survey-include/">what a damp survey includes</a>.</p>`,
      },
      {
        h2: "What to do if you think you have rising damp",
        html: `<p>Before booking any treatment, check the outside of the wall: is the ground, path or patio within a couple of brick courses of the damp-proof course line? Are the gutters and downpipes on that wall sound? Those are worth putting right whatever the diagnosis.</p>
<p>Then get the cause confirmed. Our <a href="/damp-proofing/damp-surveys/">damp survey</a> costs &pound;119, and that is deducted from the cost of any treatment if you go ahead with our quote. If it is rising damp, <a href="/damp-proofing/rising-damp-treatment/">treatment</a> means a new chemical damp-proof course and salt-resistant replastering, which we carry out ourselves.</p>`,
      },
    ],
    faqs: [
      { q: "How high does rising damp go?", a: "It usually stays low on ground-floor walls, commonly below about a metre, because there is a limit to how far moisture can be drawn up through brick and mortar. Damp much higher than that usually has another cause." },
      { q: "Can rising damp affect upstairs rooms?", a: "No. Rising damp comes from the ground, so it affects ground-floor walls. Damp upstairs is almost always penetrating damp, a leak or condensation." },
      { q: "Is rising damp worse in winter?", a: "Not much. Rising damp changes little with the weather. Damp that is clearly worse in winter points to condensation, and damp that is worse after rain points to penetrating damp." },
    ],
    related: ["/damp-proofing/rising-damp-treatment/", "/guides/does-a-new-damp-proof-course-fix-rising-damp/", "/guides/damp-or-condensation/"],
  },

  {
    slug: "damp-or-condensation",
    title: "Damp or Condensation? How to Tell the Difference",
    description: "How to tell condensation from rising or penetrating damp, using where it appears, when it is worst and what it looks like.",
    h1: "Is it damp or condensation?",
    answer: "Condensation is moisture from inside the house settling on cold surfaces, so it shows up as streaming windows and black mould in corners, behind furniture and on outside walls, and it is worst in winter. Rising and penetrating damp come from outside the room, so they show as stains and tide marks, follow the ground or the weather, and often leave salts or damaged plaster.",
    sections: [
      {
        h2: "Where it appears",
        html: `<ul>
<li><strong>Condensation:</strong> windows and window reveals, the top corners of outside walls, behind wardrobes and beds pushed against outside walls, bathrooms and kitchens. Often in rooms with little air movement.</li>
<li><strong>Rising damp:</strong> the bottom of ground-floor walls, at a fairly even height.</li>
<li><strong>Penetrating damp:</strong> any height, usually in patches that line up with something outside, such as a downpipe, a cracked section of render or eroded pointing.</li>
</ul>`,
      },
      {
        h2: "When it is worst",
        html: `<p>Condensation is worst in cold weather, when walls and windows are coldest and windows are kept shut. It often gets better in summer. Penetrating damp gets worse after heavy or wind-driven rain. Rising damp changes little through the year.</p>`,
      },
      {
        h2: "What it looks like",
        html: `<p>Condensation produces water droplets and black mould spots on otherwise sound surfaces, without tide marks or salts. Rising and penetrating damp tend to leave brown staining, tide marks, white salt deposits, blown plaster and peeling paint.</p>
<p>Some homes have more than one at once: a wall made cold and damp by penetrating damp will also attract condensation and mould. That is why we look at the whole picture on a <a href="/damp-proofing/damp-surveys/">damp survey</a> rather than treating the first thing we find.</p>`,
      },
      {
        h2: "A simple check you can do yourself",
        html: `<p>Tape a square of kitchen foil, about 30cm across, tightly to the damp area and leave it for a day or two. If moisture forms on the room side of the foil, the water is coming from the air in the room: condensation. If the wall side is damp and the room side dry, the moisture is coming through the wall. It is a rough guide rather than a diagnosis, but it helps.</p>`,
      },
      {
        h2: "What fixes each one",
        html: `<p>Condensation is fixed by getting moist air out and keeping surfaces warmer: better extractor fans, trickle vents, sometimes a positive input ventilation unit. See <a href="/damp-proofing/condensation-control/">condensation control</a>. Penetrating damp is fixed by repairing whatever lets the rain in (<a href="/damp-proofing/penetrating-damp/">penetrating damp repairs</a>), and rising damp by a new damp-proof course and salt-resistant replastering (<a href="/damp-proofing/rising-damp-treatment/">rising damp treatment</a>).</p>`,
      },
    ],
    faqs: [
      { q: "Will a dehumidifier fix condensation?", a: "It helps in the short term by taking moisture out of the air, but it treats the symptom. Improving extraction and ventilation deals with the cause." },
      { q: "Can condensation cause a damp patch low on a wall?", a: "Yes. Cold areas behind furniture or low on outside walls can stay damp from condensation, which is one reason it is often mistaken for rising damp." },
      { q: "Is condensation the tenant's fault?", a: "Not necessarily. Everyday living produces moisture, and weak extraction, missing trickle vents and cold walls make condensation much worse. Those are building issues, not lifestyle." },
    ],
    related: ["/damp-proofing/condensation-control/", "/guides/is-black-mould-always-condensation/", "/guides/how-to-tell-if-its-rising-damp/", "/guides/damp-patches-on-internal-walls/"],
  },

  {
    slug: "damp-patches-on-internal-walls",
    title: "What Causes Damp Patches on Internal Walls?",
    description: "The usual causes of damp patches on internal walls, from leaking pipes and gutters to condensation and rising damp, and how to narrow them down.",
    h1: "What causes damp patches on internal walls?",
    answer: "The most common causes are water getting in from outside (a leaking gutter or downpipe, failed pointing or cracked render), a leaking pipe, condensation on a cold patch of wall, and, low down on ground-floor walls, rising or bridged damp. Where the patch is, its shape and whether it changes with the weather usually narrow it down, and a survey confirms it.",
    sections: [
      {
        h2: "Patches that line up with something outside",
        html: `<p>If a damp patch sits behind a downpipe, below a gutter joint, under a window sill or level with a section of eroded pointing or cracked render, it is very likely <a href="/damp-proofing/penetrating-damp/">penetrating damp</a>. These patches are usually worse after heavy or wind-driven rain and can appear at any height, including upstairs. Older solid-walled houses, which are common in Hull and the East Riding, are especially prone because there is no cavity to stop water tracking through.</p>`,
      },
      {
        h2: "Patches near pipes, bathrooms and kitchens",
        html: `<p>A patch that grows steadily, regardless of the weather, near a radiator pipe, a bathroom on the other side of the wall or a kitchen sink often points to a slow plumbing leak. These are worth finding quickly because the wall keeps getting wetter.</p>`,
      },
      {
        h2: "Patches in corners and behind furniture",
        html: `<p>Damp and mould in the top corners of outside walls, around window reveals or behind wardrobes and beds is usually condensation: moisture in the air settling on the coldest surfaces. It is typically worst in winter. See <a href="/guides/damp-or-condensation/">damp or condensation?</a></p>`,
      },
      {
        h2: "Patches low down on ground-floor walls",
        html: `<p>Damp along the bottom of ground-floor walls, with a tide mark and white salts, can be <a href="/guides/how-to-tell-if-its-rising-damp/">rising damp</a>, but check outside first: soil, paths or patios built up above the damp-proof course, or a rendered plinth bridging it, cause the same symptoms and are simpler to put right.</p>`,
      },
      {
        h2: "Patches in a chimney breast",
        html: `<p>Damp in a chimney breast can come from rain getting in at the top of an unused, capped-off or uncapped chimney, from failed flashing where the stack meets the roof, or from salts left in the brickwork by years of coal fires drawing moisture from the air. Each has a different fix, so it is worth diagnosing before replastering.</p>`,
      },
      {
        h2: "Finding the cause",
        html: `<p>Note where the patch is, whether it changes after rain or in cold weather, and whether anything on the outside of the wall lines up with it. Then get it checked: our <a href="/damp-proofing/damp-surveys/">damp survey</a> costs &pound;119, deducted from any treatment if you go ahead with our quote, and gives you a written report on the cause.</p>`,
      },
    ],
    faqs: [
      { q: "Should I paint over a damp patch?", a: "Not until the cause is fixed and the wall has dried. Paint over a damp patch usually blisters or stains through, and it hides the evidence needed to diagnose the problem." },
      { q: "Why has a damp patch appeared on a wall that was fine for years?", a: "Something has usually changed: a gutter has blocked or cracked, pointing has eroded, ground levels outside have been raised, or ventilation has been reduced, for example by new windows without trickle vents." },
      { q: "Can a damp patch dry out on its own?", a: "If the cause was a one-off, such as a leak that has been fixed, yes, though a thick wall can take months. If the cause is still there, it will keep coming back." },
    ],
    related: ["/damp-proofing/penetrating-damp/", "/guides/damp-or-condensation/", "/damp-proofing/damp-surveys/"],
  },

  {
    slug: "is-black-mould-always-condensation",
    title: "Is Black Mould Always Caused by Condensation?",
    description: "Most household black mould comes from condensation, but not all. How to tell when mould is a sign of a leak, penetrating damp or rising damp instead.",
    h1: "Is black mould always caused by condensation?",
    answer: "No. Most black mould in homes does come from condensation, but mould grows wherever a surface stays damp, so penetrating damp, leaks and rising damp can cause it too. If mould keeps coming back in the same place, or appears alongside staining, tide marks or crumbling plaster, there is probably more going on than condensation.",
    sections: [
      {
        h2: "Why condensation is the usual culprit",
        html: `<p>Mould needs moisture, and the commonest source is the air inside the house: cooking, washing, showering, drying clothes and breathing all add moisture, which settles on the coldest surfaces. That is why condensation mould appears in the top corners of outside walls, around windows, behind furniture and in bathrooms, and why it is worst in winter.</p>`,
      },
      {
        h2: "When the mould points to something else",
        html: `<ul>
<li><strong>It sits in one patch</strong> that lines up with a downpipe, gutter, window sill or damaged render outside: likely penetrating damp.</li>
<li><strong>It is low on a ground-floor wall</strong> with a tide mark and salts: possibly rising or bridged damp.</li>
<li><strong>It appears near pipework</strong> or a bathroom on the other side of the wall and keeps spreading: possibly a leak.</li>
<li><strong>It is worse after rain</strong> than in cold, dry weather: rain is getting in.</li>
</ul>
<p>A wall that is damp for any of these reasons is also colder, so it attracts condensation too. Treating only the condensation then gives a partial fix at best.</p>`,
      },
      {
        h2: "Why mould comes back after cleaning",
        html: `<p>Cleaning and treating the surface kills the mould you can see, but if the wall stays damp, new mould grows. Painting over mould without treating it usually lets it grow back through. A lasting fix means dealing with the moisture first, then <a href="/damp-proofing/mould-treatment/">treating the mould</a>, replacing any damaged plaster or sealant and redecorating.</p>`,
      },
      {
        h2: "Getting it diagnosed",
        html: `<p>If mould keeps returning, a <a href="/damp-proofing/damp-surveys/">damp survey</a> will tell you whether it is condensation, another type of damp or both. It costs &pound;119, deducted from any treatment if you go ahead with our quote. For landlords, our <a href="/damp-proofing/landlord-damp-mould-reports/">damp and mould reports</a> cost &pound;99.</p>`,
      },
    ],
    faqs: [
      { q: "Is black mould dangerous?", a: "Mould can affect health, particularly for people with asthma, allergies or other breathing problems, and for babies and older people. It is worth dealing with promptly rather than living with it." },
      { q: "Will mould-resistant paint stop mould?", a: "It helps on surfaces prone to condensation once the cause has been dealt with, but it won't stop mould on a wall that stays damp." },
      { q: "How long does mould take to come back?", a: "If the cause is still there, often within weeks, especially in winter." },
    ],
    related: ["/damp-proofing/mould-treatment/", "/damp-proofing/condensation-control/", "/guides/damp-or-condensation/"],
  },

  {
    slug: "damp-survey-cost-hull",
    title: "How Much Does a Damp Survey Cost in Hull?",
    description: "Our damp survey costs £119 in Hull, East Yorkshire and North Lincolnshire, deducted from treatment if you go ahead. What's included and what other surveys cost.",
    h1: "How much does a damp survey cost in Hull?",
    answer: "Our damp survey costs £119 across Hull, East Yorkshire and North Lincolnshire, and the £119 is deducted from the cost of any treatment if you accept our quote. A pre-purchase damp survey is also £119, on the same terms, and a landlord damp and mould report is £99.",
    sections: [
      {
        h2: "What you get for £119",
        html: `<ul>
<li>Moisture readings across the affected walls and nearby unaffected areas.</li>
<li>A look at the pattern of the damp inside.</li>
<li>An outside inspection: gutters, downpipes, pointing, render, sills, the damp-proof course line and ground levels.</li>
<li>A check on ventilation, extraction and heating.</li>
<li>A written report: what we found, what is causing it, photos, and what we recommend, in order of priority, including simple fixes you can do yourself.</li>
<li>A quote for any work you would like us to do, including replastering and making good.</li>
</ul>
<p>More detail: <a href="/guides/what-does-a-damp-survey-include/">what a damp survey includes</a>.</p>`,
      },
      {
        h2: "How the £119 is deducted",
        html: `<p>If the survey shows treatment is needed and you accept our quote, the &pound;119 comes off the cost of the work. If the fix is something simple you can sort yourself, or no treatment is needed, you have paid &pound;119 for the answer and nothing more.</p>`,
      },
      {
        h2: "Other surveys and reports",
        html: `<ul>
<li><strong><a href="/damp-proofing/pre-purchase-damp-survey/">Pre-purchase damp survey</a>:</strong> &pound;119, with the written report within 3 days. If you buy the property and go ahead with our quote, the &pound;119 is deducted from the work.</li>
<li><strong><a href="/damp-proofing/landlord-damp-mould-reports/">Landlord damp and mould report</a>:</strong> &pound;99. We aim to inspect within 5 days of your request.</li>
</ul>`,
      },
      {
        h2: "Free surveys and why we charge",
        html: `<p>Some firms offer free damp surveys and recover the cost through the treatment they recommend. We would rather charge a fair fee for an honest diagnosis, so there is no pressure to find a problem that needs treating. Because the fee is deducted if you go ahead, it costs you nothing extra when work is needed.</p>`,
      },
      {
        h2: "Areas covered",
        html: `<p>The same price applies across Hull, Hessle, Cottingham, Beverley, Bridlington, Driffield, Goole, Scunthorpe, Grimsby, Brigg and Barton-upon-Humber. See our pages on damp surveys in <a href="/damp-proofing/hull/">Hull</a>, <a href="/damp-proofing/beverley/">Beverley</a>, <a href="/damp-proofing/scunthorpe/">Scunthorpe</a> and <a href="/damp-proofing/grimsby/">Grimsby</a>.</p>`,
      },
    ],
    faqs: [
      { q: "Is the £119 refundable if I don't go ahead?", a: "No. The fee pays for the survey and written report. It is deducted from the cost of treatment only if you accept our quote." },
      { q: "Is VAT included?", a: "Yes. The £119 damp survey and the £99 landlord report are both total prices, including VAT." },
      { q: "How quickly can you survey?", a: "Get in touch and we will give you the next available date. Pre-purchase surveys are prioritised so the report is with you within 3 days." },
    ],
    related: ["/damp-proofing/damp-surveys/", "/damp-proofing/book-a-survey/", "/guides/what-does-a-damp-survey-include/", "/guides/damp-proofing-cost-hull/"],
  },

  {
    slug: "damp-proofing-cost-hull",
    title: "How Much Does Damp Proofing Cost in Hull?",
    description: "What affects the cost of damp proofing in Hull and East Yorkshire, why the cause matters more than the treatment, and how to get a firm price.",
    h1: "How much does damp proofing cost in Hull?",
    answer: "It depends almost entirely on the cause: clearing a gutter or lowering a path costs far less than a new damp-proof course with replastering, and many damp problems turn out to need the cheaper fix. We give a written quote after a £119 survey, and the £119 is deducted from the cost if you go ahead.",
    sections: [
      {
        h2: "Why there is no single price",
        html: `<p>&ldquo;Damp proofing&rdquo; covers very different jobs. Penetrating damp might need a downpipe replaced or a wall repointed. Condensation might need an extractor fan or trickle vents. Rising damp needs a chemical damp-proof course injected along the wall, the contaminated plaster hacked off and salt-resistant replastering. A cellar needs tanking or a membrane system. The price follows the cause, which is why we survey first.</p>`,
      },
      {
        h2: "What affects the cost of rising damp treatment",
        html: `<ul>
<li>The length of wall that needs a new damp-proof course.</li>
<li>Wall thickness and construction.</li>
<li>How high the plaster needs to come off, and how much replastering follows.</li>
<li>Making good around sockets, radiators and fittings, and whether you want us to decorate.</li>
<li>Access: furniture and fitted units along the wall.</li>
</ul>`,
      },
      {
        h2: "What affects the cost of other treatments",
        html: `<ul>
<li><strong>Penetrating damp:</strong> the repair itself (repointing, render repairs, gutter and downpipe work), scaffolding or access, and any replastering inside.</li>
<li><strong>Condensation:</strong> which ventilation the house actually needs, from a single extractor fan to a positive input ventilation unit, and the making good around it.</li>
<li><strong>Cellar tanking:</strong> the size of the cellar, how wet it is and whether a membrane system with a sump pump is needed.</li>
</ul>`,
      },
      {
        h2: "Hidden costs to ask about",
        html: `<p>Ask whether a quote includes replastering, making good and decorating, or only the treatment. Damp work that leaves bare walls means paying a separate plasterer and decorator afterwards. Our quotes cover the whole job, because we do that work ourselves.</p>`,
      },
      {
        h2: "Guarantees",
        html: `<p>Our damp-proof course injection is guaranteed for 30 years and the replastering done with it for 10 years. Tanking and membrane systems and water-repellent treatments carry 10 years, and penetrating damp repairs, condensation installations and mould treatment 2 years. See the <a href="/damp-proofing/#guarantee">full guarantee terms</a>.</p>`,
      },
    ],
    faqs: [
      { q: "Can you give me a price over the phone?", a: "Not for treatment, because the price depends on the cause, and that needs a survey. We can confirm the survey price (£119) straight away." },
      { q: "Is damp proofing cheaper if I do the plastering myself?", a: "The treatment price is separate from the replastering in our quote, so we can price either way, but salt-resistant replastering has to be done properly for the treatment to work." },
      { q: "Do I get the £119 back if I go ahead?", a: "Yes. If you accept our quote for treatment, the £119 survey fee is deducted from the cost of the work." },
    ],
    related: ["/guides/damp-survey-cost-hull/", "/damp-proofing/rising-damp-treatment/", "/damp-proofing/book-a-survey/"],
  },

  {
    slug: "what-does-a-damp-survey-include",
    title: "What Does a Damp Survey Include? | Hull & East Yorkshire",
    description: "What happens on a damp survey, what the written report covers and how the cause of damp is diagnosed rather than guessed.",
    h1: "What does a damp survey include?",
    answer: "A proper damp survey covers moisture readings, the pattern of the damp inside, an inspection of the outside of the building, and a check on ventilation and heating, to find the cause rather than just confirm there is damp. You then get a written report setting out what we found, what is causing it and what we recommend, with a quote for any work.",
    sections: [
      {
        h2: "Inside the house",
        html: `<ul>
<li><strong>Moisture readings</strong> across the affected walls and nearby dry areas, to see how far the damp goes and how it changes with height.</li>
<li><strong>The pattern of the damp:</strong> where it sits, its shape, tide marks, salts, and whether it follows a pipe, a window or a corner.</li>
<li><strong>Ventilation and heating:</strong> extractor fans, trickle vents and how the rooms are used, because condensation is one of the commonest causes of damp and mould.</li>
</ul>`,
      },
      {
        h2: "Outside the house",
        html: `<p>Many damp problems start outside. We check gutters and downpipes, pointing and render, window sills, the position of the damp-proof course and the ground levels against the walls, looking for anything that lets water in or bridges the damp-proof course.</p>`,
      },
      {
        h2: "Talking to you",
        html: `<p>We ask when the damp appears, whether it is worse after rain or in winter, how long it has been there and what work has been done on the house before. That history often narrows the cause down quickly.</p>`,
      },
      {
        h2: "The written report",
        html: `<ul>
<li>Where we found damp, and the readings we took.</li>
<li>What we believe is causing it, and why.</li>
<li>Photos of the affected areas and any defects outside.</li>
<li>What we recommend, in order of priority, including simple fixes you can do yourself.</li>
<li>A quote for any work you would like us to carry out, including replastering and making good.</li>
</ul>`,
      },
      {
        h2: "Cost",
        html: `<p>A damp survey costs &pound;119, deducted from any treatment if you accept our quote. <a href="/damp-proofing/book-a-survey/">Book a damp survey</a>.</p>`,
      },
    ],
    faqs: [
      { q: "Do I need to be at home for the survey?", a: "Yes, or someone who can let us in and tell us about the house. For pre-purchase surveys we arrange access through the estate agent." },
      { q: "Should I redecorate before the survey?", a: "No. Painting over damp hides the evidence we need. Clear furniture away from the affected walls if you can." },
      { q: "Is a damp survey the same as a mortgage survey?", a: "No. Mortgage valuations and general home surveys cover the whole property and often just note damp. A damp survey looks specifically at the cause." },
    ],
    related: ["/damp-proofing/damp-surveys/", "/guides/damp-survey-cost-hull/", "/guides/how-to-tell-if-its-rising-damp/", "/guides/buying-a-house-with-damp/"],
  },

  {
    slug: "buying-a-house-with-damp",
    title: "Should I Buy a House With Damp? | Hull & East Yorkshire",
    description: "What “damp noted” on a mortgage survey means, how to find out what the damp really is before you commit, and how to use a damp report in negotiations.",
    h1: "Should I buy a house with damp?",
    answer: "Often yes, because many damp problems have simple causes and straightforward fixes, but you should find out what is causing it and what it will cost before you commit. A pre-purchase damp survey gives you a written report within 3 days, with a quote you can take to the seller or your lender.",
    sections: [
      {
        h2: "What “damp noted” on a mortgage survey means",
        html: `<p>Mortgage valuations and general home surveys cover the whole property in limited time. If a moisture meter reads high, the standard response is to note damp and recommend a specialist. It tells you there may be a problem, not what it is or how serious. Moisture meters can also read high on salts or foil-backed wallpaper when the wall is dry.</p>`,
      },
      {
        h2: "Questions to answer before you buy",
        html: `<ul>
<li>What is causing the damp: rising damp, penetrating damp, condensation, a leak or a combination?</li>
<li>Is it active, or historic damage from a problem that has been fixed?</li>
<li>What work will put it right, and what will it cost?</li>
<li>Is there an existing damp-proof course guarantee, and does it pass to you?</li>
</ul>`,
      },
      {
        h2: "Getting a pre-purchase damp survey",
        html: `<p>Our <a href="/damp-proofing/pre-purchase-damp-survey/">pre-purchase damp survey</a> is the same inspection as a standard damp survey, focused on the areas flagged in your survey. Because you don&rsquo;t own the property yet, we arrange access through the estate agent, and we can&rsquo;t move heavy furniture, lift floor coverings or open up walls; the report is clear about anything we couldn&rsquo;t see.</p>
<p>It costs &pound;119 and the written report is with you within 3 days. If you buy the property and go ahead with our quote, the &pound;119 is deducted from the work.</p>`,
      },
      {
        h2: "Using the report",
        html: `<p>The report includes a quote for putting the damp right. Many buyers share it with the seller or estate agent to negotiate on price, or with their lender if the lender has asked for a specialist report. How you use it is up to you.</p>`,
      },
      {
        h2: "When to think twice",
        html: `<p>Damp is rarely a reason on its own to walk away, but be cautious if the report finds damp over a large area with more than one cause, structural problems alongside it, or a cellar that floods. In those cases, get the full cost in writing before you exchange.</p>`,
      },
    ],
    faqs: [
      { q: "Will damp stop me getting a mortgage?", a: "Usually not, but some lenders ask for a specialist damp report before going ahead, and occasionally hold back part of the loan until work is done." },
      { q: "Does an existing damp-proof course guarantee transfer to me?", a: "It depends on the company that issued it and its terms. Ask the seller for the paperwork; our own guarantees pass to the new owner at no charge." },
      { q: "Do I need the seller's permission for a damp survey?", a: "Yes. We arrange access through the estate agent, who will check with the seller." },
    ],
    related: ["/damp-proofing/pre-purchase-damp-survey/", "/guides/what-does-a-damp-survey-include/", "/guides/how-to-tell-if-its-rising-damp/"],
  },

  {
    slug: "how-long-does-damp-proofing-take",
    title: "How Long Does Damp Proofing Take? | Survey to Decorating",
    description: "How long each stage of damp proofing takes, from survey and report to treatment, replastering, drying and decorating, and why walls take months to dry fully.",
    h1: "How long does damp proofing take?",
    answer: "The treatment itself is usually the quickest part; the time goes on replastering and on letting the wall dry, and a solid wall that has been damp for years can take several months to dry out fully. You don't need to wait that long to use the room, but there are limits on how soon you can decorate.",
    sections: [
      {
        h2: "Survey and report",
        html: `<p>The survey is a single visit. For pre-purchase surveys, the written report is with you within 3 days. For landlords, we aim to inspect within 5 days of your request. Once you have the report and quote, we agree a start date with you.</p>`,
      },
      {
        h2: "Treatment and replastering",
        html: `<p>How long the work takes on site depends on the cause and how much wall is involved. For rising damp, the plaster is hacked off, the new damp-proof course is injected and the wall is replastered with a salt-resistant plaster, then skimmed. Penetrating damp repairs depend on the repair and the weather. We give you a timescale for your job with the quote.</p>`,
      },
      {
        h2: "Drying the plaster",
        html: `<p>Fresh plaster typically needs at least a week to dry per coat before painting. The biggest factor is the room itself: the warmer it is, the faster plaster and walls dry, so a heated room in summer dries much quicker than a cold one in winter. Ventilation and the number of coats matter too. Keep the room heated and ventilated to help it along.</p>`,
      },
      {
        h2: "Drying the wall",
        html: `<p>A solid wall that has been damp for years takes far longer to dry out fully than the plaster on its surface: often several months, depending on its thickness, the time of year and how well the room is heated and ventilated. That is normal, and it is why the decorating advice below matters.</p>`,
      },
      {
        h2: "Decorating",
        html: `<p>Once the new plaster has dried you can decorate with a breathable, water-based emulsion. Hold off on vinyl wallpaper, oil-based paints and heavy furniture tight against the wall until the wall has fully dried, so the remaining moisture can escape. We will give you specific advice for your job.</p>`,
      },
    ],
    faqs: [
      { q: "Can I stay in the house during damp proofing?", a: "Usually, yes. We work room by room, protect floors and belongings, and keep the rest of the house usable." },
      { q: "Why do the walls still look damp after treatment?", a: "Surface staining and some moisture can remain while the wall dries out. If damp is still spreading after the drying period, get in touch so we can check it under the guarantee." },
      { q: "Can I put wallpaper up straight away?", a: "Not vinyl or heavy papers. Use a breathable emulsion until the wall behind has fully dried." },
    ],
    related: ["/damp-proofing/rising-damp-treatment/", "/guides/damp-proofing-cost-hull/", "/plastering.html"],
  },

  {
    slug: "does-a-new-damp-proof-course-fix-rising-damp",
    title: "Does a New Damp-Proof Course Always Fix Rising Damp?",
    description: "Why a new damp-proof course sometimes fails to cure damp, and what has to be done alongside it: bridging, replastering, salts and the real cause.",
    h1: "Does a new damp-proof course always fix rising damp?",
    answer: "Only if the damp really is rising damp, and only if the other parts of the job are done too: any bridging removed, the salt-contaminated plaster replaced with salt-resistant plaster, and the wall given time to dry. When a new damp-proof course 'fails', the usual reason is that the damp had another cause all along.",
    sections: [
      {
        h2: "When the diagnosis was wrong",
        html: `<p>The most common reason a new damp-proof course doesn&rsquo;t cure a damp wall is that the damp was never rising damp. A leaking downpipe, failed pointing, a bridged damp-proof course or condensation will carry on whatever is injected into the wall. That is why we diagnose first: see <a href="/guides/how-to-tell-if-its-rising-damp/">how to tell if it&rsquo;s rising damp</a>.</p>`,
      },
      {
        h2: "When the wall is still bridged",
        html: `<p>If soil, a path, a patio or a rendered plinth sits above the new damp-proof course outside, moisture goes around it. Ground levels need to sit comfortably below the damp-proof course, and render should stop above it, or the treatment can&rsquo;t work.</p>`,
      },
      {
        h2: "When the old plaster is left on",
        html: `<p>Years of rising damp leave salts in the plaster, and those salts draw moisture from the air. If the old plaster stays, the wall stays damp and stained even though the new damp-proof course is working. The contaminated plaster has to be hacked off, typically to around a metre high or further where the damp or salts go higher, and replaced with a salt-resistant plaster system.</p>`,
      },
      {
        h2: "When it hasn't had time to dry",
        html: `<p>A thick solid wall can take several months to dry out after treatment. Decorating with vinyl wallpaper or oil-based paint too early traps the moisture and makes it look as if the treatment has failed. See <a href="/guides/how-long-does-damp-proofing-take/">how long damp proofing takes</a>.</p>`,
      },
      {
        h2: "How we do it",
        html: `<p>We confirm rising damp on a <a href="/damp-proofing/damp-surveys/">survey</a> first. Where it is confirmed, we inject a new chemical damp-proof course, hack off and replaster with salt-resistant plaster, and make good and decorate ourselves. The damp-proof course is guaranteed for 30 years and the replastering for 10 years. <a href="/damp-proofing/rising-damp-treatment/">More about rising damp treatment</a>.</p>`,
      },
    ],
    faqs: [
      { q: "Can a damp-proof course be injected without replastering?", a: "It can be injected, but without removing salt-contaminated plaster the wall usually stays damp and stained, so we don't recommend it." },
      { q: "My house already has a damp-proof course. Why is it damp?", a: "It may be bridged, damaged, or the damp may have another cause entirely. A survey will tell you which." },
      { q: "Does the guarantee cover damp from other causes?", a: "No. A rising damp guarantee covers failure of the damp-proof course we installed, not condensation, leaks or later bridging." },
    ],
    related: ["/damp-proofing/rising-damp-treatment/", "/guides/how-to-tell-if-its-rising-damp/", "/damp-proofing/#guarantee"],
  },

  // ---- Added 28 Nov 2026 (Phase 4). Sources: GOV.UK damp and mould guidance
  // (updated 1 April 2026) and East Riding of Yorkshire Council's advice for
  // council tenants, both quoted only where checked verbatim.
  {
    slug: "why-damp-comes-back-after-replastering",
    published: "2026-11-28",
    title: "Why Does Damp Come Back After Replastering?",
    description: "Why damp patches reappear on new plaster: the cause was never fixed, salts in the wall, the wrong plaster, or plastering before the wall dried. And how to stop it.",
    h1: "Why does damp come back after replastering?",
    answer: "Usually for one of four reasons: the source of the water was never fixed, salts left in the wall have come through the new plaster, a standard gypsum plaster was used on a wall that needed a salt-resistant one, or the wall was plastered before it had dried. Fresh plaster hides damp for a while but does not stop it.",
    sections: [
      {
        h2: "The cause of the damp was never fixed",
        html: `<p>Plaster is a finish, not a barrier. If water is still getting into the wall from a leaking gutter or downpipe, eroded pointing, cracked render, a plumbing leak or ground levels built up above the damp-proof course, new plaster will get wet in the same place as the old plaster did, usually within months. This is the most common reason we see. The fix is outside or behind the wall, and replastering only comes after it.</p>`,
      },
      {
        h2: "Salts in the wall have come through",
        html: `<p>When water evaporates from brick and plaster it leaves dissolved salts behind. Some of these salts, typically from ground water in walls that have had <a href="/guides/how-to-tell-if-its-rising-damp/">rising damp</a>, or from years of coal fires in a <a href="/guides/damp-chimney-breast/">chimney breast</a>, draw moisture out of the air. So a wall can look damp, especially in humid weather, even after the original water source has stopped. If salt-contaminated plaster is left on, or salts are still in the brickwork, they move into the new plaster and the patch returns, often with a white or brown stain. See <a href="/guides/white-salts-on-walls/">why there are white salts on your walls</a>.</p>`,
      },
      {
        h2: "The wrong plaster was used",
        html: `<p>Standard gypsum plaster is fine on dry walls but is not suited to a wall that has been damp or is carrying salts: it takes up moisture and can soften, stain and break down. After damp treatment we hack off the contaminated plaster and replaster with a salt-resistant plaster system designed for walls recovering from damp, as described on our <a href="/damp-proofing/rising-damp-treatment/">rising damp treatment</a> page. On older solid walls, what goes on the outside matters too: cement render and non-breathable paints can trap moisture in the wall.</p>`,
      },
      {
        h2: "The wall was plastered before it dried",
        html: `<p>A solid wall that has been wet for years holds a lot of water. Once the source is fixed it dries slowly, often over several months depending on its thickness, the time of year and how well the room is heated and ventilated. Plastering and decorating too early can trap that moisture, and the finish then blisters or stains. Our guide to <a href="/guides/how-long-does-damp-proofing-take/">how long damp proofing takes</a> covers the drying stage.</p>`,
      },
      {
        h2: "It was condensation all along",
        html: `<p>New plaster does not make a wall any warmer. If the damp is actually condensation, typically mould in the corners of outside walls, around windows or behind furniture, it will come back on new plaster just as it did on the old. That needs better ventilation and steadier heating, not plastering. See <a href="/guides/damp-or-condensation/">damp or condensation?</a></p>`,
      },
      {
        h2: "What to do now",
        html: `<p>Don&rsquo;t replaster again until the cause is known. Note where the patch is, whether it changes after rain or in cold, humid weather, and whether anything outside lines up with it. Our <a href="/damp-proofing/damp-surveys/">damp survey</a> costs &pound;119, is deducted from any treatment if you go ahead with our quote, and gives you a written report on the cause. Because we also carry out the treatment, we tell you that upfront: the survey is our diagnosis, not an independent one.</p>`,
      },
    ],
    faqs: [
      { q: "Should I hack off plaster on a damp wall?", a: "Only once the cause is known. Removing plaster exposes the wall and helps it dry, but if the water is still getting in, replastering will fail again. Where salts are present, the contaminated plaster does need to come off before replastering." },
      { q: "Will waterproof paint or a sealer stop it coming back?", a: "Usually not. It hides the symptom and can trap moisture in the wall, which pushes the damp sideways or upwards and makes the cause harder to diagnose later." },
      { q: "How long should I wait before decorating new plaster after damp treatment?", a: "Follow the plaster manufacturer's guidance for the system used, and don't seal the wall with vinyl paper or non-breathable paint while it is still drying out. A thick solid wall can take several months to dry fully." },
    ],
    related: ["/damp-proofing/rising-damp-treatment/", "/guides/white-salts-on-walls/", "/guides/how-long-does-damp-proofing-take/", "/damp-proofing/damp-surveys/"],
  },

  {
    slug: "white-salts-on-walls",
    published: "2026-11-28",
    title: "Why Are There White Salts on My Walls?",
    description: "What the white powder or crystals on walls are, when it's harmless efflorescence and when it points to rising damp, penetrating damp or a chimney problem.",
    h1: "Why are there white salts on my walls?",
    answer: "White powdery or crystalline deposits are salts left behind as water evaporates from brick, mortar or plaster, so they show that water is moving through the wall. On new brickwork outside it is usually efflorescence that fades as the wall dries. On inside walls, especially in a band near the floor or on a chimney breast, it points to a damp problem worth diagnosing.",
    sections: [
      {
        h2: "What the white deposit is",
        html: `<p>Brick, mortar, plaster and the ground all contain soluble salts. When water passes through a wall it dissolves them, and when it evaporates at the surface the salts are left behind as a white fluffy, powdery or crystalline layer. Salts don&rsquo;t grow like mould and won&rsquo;t wipe away permanently: if the wall stays wet, they come back.</p>`,
      },
      {
        h2: "On new or outside brickwork: efflorescence",
        html: `<p>White bloom on new brickwork, a new wall or fresh pointing is called efflorescence. It is common while the masonry dries out after construction or a wet spell and usually fades over time as rain washes it off. If it keeps appearing in the same place years later, water is getting into that part of the wall, for example from a leaking gutter, a missing coping or a defective sill.</p>`,
      },
      {
        h2: "In a band low on ground-floor walls",
        html: `<p>Salts in a band up to about a metre high, often with a tide mark, blown plaster and peeling paint, are a classic sign of <a href="/guides/how-to-tell-if-its-rising-damp/">rising damp</a>, or of something bridging the damp-proof course, such as a path, patio or flower bed built up against the wall. Check the outside first: the bridging causes are simpler to fix.</p>`,
      },
      {
        h2: "On a chimney breast",
        html: `<p>Salts and brown or yellow staining on a chimney breast usually come from the flue: rain getting in at the top, or salts left in the brickwork by years of coal fires that keep drawing moisture from the air. See <a href="/guides/damp-chimney-breast/">what causes damp on a chimney breast</a>.</p>`,
      },
      {
        h2: "In patches higher up the wall",
        html: `<p>Salts in a patch at any height, especially upstairs or below a window, usually mean <a href="/damp-proofing/penetrating-damp/">penetrating damp</a>: rain getting through the wall from outside. The patch is often worse after heavy or wind-driven rain.</p>`,
      },
      {
        h2: "What to do about it",
        html: `<p>Brush salts off with a dry brush and vacuum them up. Don&rsquo;t wash them off with water, which dissolves them back into the wall, and don&rsquo;t paint over them with a sealer, which traps the moisture. Then find out where the water is coming from. Salts also matter for the repair: plaster contaminated with them has to come off and be replaced with a salt-resistant system, or <a href="/guides/why-damp-comes-back-after-replastering/">damp comes back after replastering</a>. Our <a href="/damp-proofing/damp-surveys/">&pound;119 damp survey</a> identifies the cause and gives you a written report.</p>`,
      },
    ],
    faqs: [
      { q: "Are white salts on walls harmful?", a: "The salts themselves aren't usually a health concern, but they show the wall is wet, and damp walls can lead to mould, decay in timber and damaged plaster and decoration." },
      { q: "Is it salts or white mould?", a: "Salts are crystalline or powdery and sit on the surface of masonry or plaster; mould tends to be fuzzy, often grey, green or black, and grows on organic surfaces such as paint, wallpaper, fabric and timber. If you're not sure, a survey will tell them apart." },
      { q: "Will efflorescence on new brickwork go away?", a: "Usually, yes, as the new masonry dries and rain washes the surface. If it keeps returning in one spot, look for a water leak into that part of the wall." },
    ],
    related: ["/guides/how-to-tell-if-its-rising-damp/", "/guides/damp-chimney-breast/", "/damp-proofing/rising-damp-treatment/", "/damp-proofing/damp-surveys/"],
  },

  {
    slug: "damp-chimney-breast",
    published: "2026-11-28",
    title: "What Causes Damp on a Chimney Breast? | Causes and Fixes",
    description: "Why chimney breasts get damp and stained: rain into the stack, failed flashing, unventilated capped flues and salts from old coal fires. How to tell them apart.",
    h1: "What causes damp on a chimney breast?",
    answer: "The usual causes are rain getting into the chimney stack or flue (failed flashing, porous brickwork or pointing, or an open pot), a disused chimney that has been capped and blocked with no ventilation, and salts left in the brickwork by years of coal fires, which draw moisture from the air. Often it is a combination, so it pays to diagnose before replastering.",
    sections: [
      {
        h2: "Rain getting into the stack",
        html: `<p>A chimney stack is exposed on every side. Water can get in through an open pot on a disused flue, through eroded mortar or porous bricks in the stack, or where the flashing that seals the stack to the roof has cracked or slipped. Damp from these routes tends to be worse after heavy or wind-driven rain, and often shows in the loft or on the upstairs chimney breast first. Because roof-level repairs need safe access, they are a job for a roofer.</p>`,
      },
      {
        h2: "A capped chimney with no ventilation",
        html: `<p>A disused flue still needs air moving through it. If the pot has been sealed and the fireplace blocked up with no vent, moisture inside the flue, whether from rain, the brickwork or the house, can&rsquo;t escape, and the chimney breast stays damp. The usual fix is a ventilated cap or cowl at the top and a vent in the chimney breast at the bottom. East Riding of Yorkshire Council&rsquo;s <a href="https://www.eastriding.gov.uk/url/advice-for-council-tenants/" rel="noopener">condensation advice</a> also tells residents not to block airbricks, vents or chimneys.</p>`,
      },
      {
        h2: "Salts from years of coal fires",
        html: `<p>Burning coal and wood leaves deposits in the flue that soak into the brickwork over decades. Some of these salts draw moisture from the air, so the chimney breast can show damp patches, brown or yellow staining and blown plaster that come and go with the weather, even when no rain is getting in. The fix is to remove the contaminated plaster and replaster with a salt-resistant system once the stack is watertight and ventilated. See <a href="/guides/white-salts-on-walls/">white salts on walls</a>.</p>`,
      },
      {
        h2: "A flue still in use",
        html: `<p>If the chimney serves a working fire or appliance and the breast is damp or stained, have the flue checked before anything else. For a gas appliance, that means a Gas Safe registered engineer.</p>`,
      },
      {
        h2: "Telling the causes apart",
        html: `<ul>
  <li><strong>Worse after rain, or visible in the loft:</strong> water getting in at roof level.</li>
  <li><strong>Worse in humid weather, with staining:</strong> salts in the brickwork.</li>
  <li><strong>Pot sealed and fireplace blocked with no vent:</strong> trapped moisture.</li>
</ul>
<p>Our <a href="/damp-proofing/damp-surveys/">damp survey</a> checks the chimney breast, the stack from the ground and the loft where it&rsquo;s accessible, and tells you which applies. It costs &pound;119 and is deducted from any treatment if you go ahead with our quote. Related: <a href="/guides/damp-patches-on-internal-walls/">damp patches on internal walls</a>.</p>`,
      },
    ],
    faqs: [
      { q: "Can I just replaster a damp chimney breast?", a: "Not on its own. If rain is still getting in, or the flue is sealed with no ventilation, or salts are left in the brickwork, the new plaster will stain and go damp again." },
      { q: "Should a disused chimney be capped?", a: "Capping stops rain getting in, but the flue should still be ventilated: a ventilated cap or cowl at the top and a vent at the bottom of the chimney breast keep air moving through it." },
      { q: "Why is my chimney breast damp upstairs but not downstairs?", a: "Damp that is worse higher up, or in the loft, usually points to water getting in at roof level: the flashing, the stack brickwork or an open pot." },
    ],
    related: ["/damp-proofing/penetrating-damp/", "/guides/white-salts-on-walls/", "/guides/damp-patches-on-internal-walls/", "/damp-proofing/damp-surveys/"],
  },

  {
    slug: "mould-behind-wardrobes",
    published: "2026-11-28",
    title: "How to Stop Mould Behind Wardrobes and Furniture",
    description: "Why mould grows behind wardrobes and sofas on outside walls, how to stop it coming back, and when it's a sign of damp rather than condensation.",
    h1: "How do you stop mould behind wardrobes?",
    answer: "Mould behind a wardrobe is almost always condensation: the outside wall behind it is cold, the air trapped there can't move, and moisture settles and feeds mould. Pull the wardrobe away from the wall, move it to an internal wall if you can, don't overfill it, keep the room steadily heated and ventilated, and then clean the mould. If it keeps coming back, or it's on an internal wall, get the wall checked.",
    sections: [
      {
        h2: "Why it happens",
        html: `<p>Outside walls are the coldest surfaces in a room, and corners and solid walls in older houses are colder still. A wardrobe or sofa pushed against an outside wall stops warm air reaching it and traps still, moist air in the gap, so water condenses on the wall and mould grows where you can&rsquo;t see it. It is usually worst in winter and in bedrooms, where we breathe out moisture all night with the door shut.</p>`,
      },
      {
        h2: "How to stop it",
        html: `<ul>
  <li><strong>Let air reach the wall.</strong> East Riding of Yorkshire Council&rsquo;s <a href="https://www.eastriding.gov.uk/url/advice-for-council-tenants/" rel="noopener">advice</a> is to &ldquo;keep furniture away from walls, especially outside walls, so air can move&rdquo; and &ldquo;don&rsquo;t overfill cupboards and wardrobes&rdquo;. Pulling a wardrobe a few centimetres off the wall makes a difference; moving it to an internal wall is better.</li>
  <li><strong>Keep the room steadily warm.</strong> The same advice recommends low background heat through the day rather than short bursts, because warm air holds more moisture.</li>
  <li><strong>Get moisture out.</strong> Open a window slightly during the day if it&rsquo;s safe to, keep trickle vents open, use the extractor fan when cooking and showering, and dry clothes outside or in a vented or condensing dryer rather than on radiators.</li>
</ul>`,
      },
      {
        h2: "Cleaning the mould",
        html: `<p>Once the cause is dealt with, clean the wall with a mould remover, following the product instructions and keeping the room ventilated, and let it dry before putting furniture back. Cleaning on its own won&rsquo;t solve it: as the <a href="https://www.gov.uk/government/publications/damp-and-mould-understanding-and-addressing-the-health-risks-for-rented-housing-providers/understanding-and-addressing-the-health-risks-of-damp-and-mould-in-the-home--2" rel="noopener">government&rsquo;s damp and mould guidance</a> puts it, &ldquo;simply removing surface mould will not prevent the damp and mould from reappearing.&rdquo;</p>`,
      },
      {
        h2: "When it isn't condensation",
        html: `<p>Look more closely if the mould is on an internal wall, if there&rsquo;s a tide mark or white salts, if the patch is worse after rain, or if it comes back quickly even with the furniture moved. Those point to <a href="/damp-proofing/penetrating-damp/">penetrating damp</a>, a leak or <a href="/guides/how-to-tell-if-its-rising-damp/">rising damp</a> instead. See <a href="/guides/is-black-mould-always-condensation/">is black mould always condensation?</a></p>`,
      },
      {
        h2: "If the whole house is affected",
        html: `<p>Mould in several rooms, streaming windows every morning and musty smells usually mean the house isn&rsquo;t ventilated well enough for how it&rsquo;s used. Our <a href="/damp-proofing/condensation-control/">condensation control</a> work includes extractor fans and positive input ventilation (PIV) units, sized to the house. If you rent, your landlord is responsible for damp and mould caused by the building; see our guide to <a href="/guides/awaabs-law-private-landlords/">Awaab&rsquo;s Law</a>.</p>`,
      },
    ],
    faqs: [
      { q: "How far should a wardrobe be from the wall?", a: "There's no official figure. Even a few centimetres lets some air move; the further the better, and an internal wall is best for large furniture." },
      { q: "Will a dehumidifier stop mould behind furniture?", a: "It can help by lowering the moisture in the air, but it won't warm the wall or move air behind the wardrobe, so moving the furniture and ventilating still matter." },
      { q: "Is mould behind a wardrobe a sign of rising damp?", a: "Not usually. Mould in that position is most often condensation. Rising damp tends to show as a tide mark, salts and damaged plaster low on ground-floor walls." },
    ],
    related: ["/damp-proofing/condensation-control/", "/damp-proofing/mould-treatment/", "/guides/is-black-mould-always-condensation/", "/guides/damp-or-condensation/"],
  },
];
