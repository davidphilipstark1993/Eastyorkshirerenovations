import { mkdirSync, writeFileSync, existsSync } from "fs";
import { page, heroTextOnly, quoteCallout, itemListData } from "./lib/layout.mjs";
import { SITE } from "./lib/constants.mjs";
import { writeProjectPage } from "./lib/project-template.mjs";
import { CATEGORIES, projects as allProjects } from "./data/projects.mjs";

// Entries with draft: true are templates waiting for real job details; they
// are never built, linked, listed or put in the sitemap.
const projects = allProjects.filter((p) => !p.draft);

const PRIORITY_CATEGORIES = ["orangeries", "conservatory-transformations", "garden-rooms", "garage-conversions", "outdoor-kitchens"];
const OTHER_CATEGORIES = Object.keys(CATEGORIES).filter((c) => !PRIORITY_CATEGORIES.includes(c));

// Intro for /projects/: names only the categories that actually have a
// published project, so it can never claim work we haven't shown.
function projectsIntro() {
  const lower = (slug) => CATEGORIES[slug].label.replace(/ Installs$/, "s").toLowerCase();
  const list = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}` : xs[0]);
  const withWork = Object.keys(CATEGORIES).filter((c) => projects.some((p) => p.category === c));
  const without = Object.keys(CATEGORIES).filter((c) => !withWork.includes(c));
  return `Real jobs we&rsquo;ve completed, with our own photos. So far that&rsquo;s ${list(withWork.map(lower))}.` +
    (without.length ? ` ${list(without.map(lower)).replace(/^./, (m) => m.toUpperCase())} are added here as real projects are finished; concept images are never shown as completed work.` : "");
}

// Distinct, genuine copy per priority category for while its project library
// is still empty — explains what will be published and why, rather than a
// generic "coming soon" notice repeated five times with the name swapped.
const EMPTY_CATEGORY_COPY = {
  "orangeries": {
    intro: "We haven't finished an orangery yet that we can publish photos and details of &mdash; when we do, this page will show the brickwork, roof lantern and glazing choices for that specific project, not a stock photo.",
    whatToExpect: [
      "Real before, during and after photos, including the roof lantern and glazing once fitted",
      "The brick and roof specification actually used, and why",
      "Genuine timescale and any planning/building regulations position confirmed for that property",
    ],
    guides: [
      { label: "How much does an orangery cost?", href: "/guides/orangery-cost-build-time-and-planning/#how-much-does-an-orangery-cost" },
      { label: "Orangery ideas: what to use the extra space for", href: "/guides/orangery-design-roofs-and-comparisons/#orangery-ideas" },
    ],
  },
  "conservatory-transformations": {
    intro: "We haven't published a full conservatory transformation case study yet. Once one's finished, this page will show the actual roof, wall and floor work carried out, and what the room's used for afterwards.",
    whatToExpect: [
      "Before photos of the conservatory as it was, not a generic stock image",
      "What was upgraded &mdash; roof, insulation, heating, flooring &mdash; and why",
      "How the finished room is actually used day to day",
    ],
    guides: [
      { label: "Conservatory transformation cost", href: "/guides/conservatory-transformation-cost-and-regulations/#conservatory-transformation-cost" },
      { label: "Insulated conservatory roof", href: "/guides/conservatory-transformation-cost-and-regulations/#insulated-conservatory-roof" },
    ],
  },
  "garden-rooms": {
    intro: "We haven't finished a garden room project we can publish photos of yet. When we have, this page will show the real foundations, insulation and finish for that build &mdash; office, gym, bar or studio.",
    whatToExpect: [
      "Real photos from foundation stage through to the finished interior",
      "The insulation, heating and electrics specification used",
      "What the room's actually being used for once handed over",
    ],
    guides: [
      { label: "How much does a garden room cost?", href: "/guides/garden-room-cost-planning-and-regulations/#garden-room-cost" },
      { label: "Garden office design ideas", href: "/guides/garden-room-ideas/#garden-office-ideas" },
    ],
  },
  "garage-conversions": {
    intro: "We haven't published a garage conversion case study yet. Once one's complete, this page will show the real before-and-after &mdash; including the insulation and damp-proofing work that doesn't show in a finished photo.",
    whatToExpect: [
      "Before photos of the garage as it was used previously",
      "The insulation, damp-proofing and flooring work carried out",
      "The finished room, and what it's used for",
    ],
    guides: [
      { label: "Garage conversion cost", href: "/guides/garage-conversion-cost-planning-and-regulations/#garage-conversion-cost" },
      { label: "Garage to bedroom conversions", href: "/garage-conversions/garage-to-bedroom/" },
    ],
  },
  "outdoor-kitchens": {
    intro: "We haven't finished an outdoor kitchen build we can publish yet. When we have, this page will show the real worktop, storage and cover choices for that garden, not a supplier's stock photo.",
    whatToExpect: [
      "Real photos of the finished build in its garden setting",
      "The worktop, storage and BBQ/appliance choices used",
      "Whether it's covered, and how it's held up through a UK winter",
    ],
    guides: [
      { label: "Outdoor kitchen ideas for UK gardens", href: "/guides/planning-an-outdoor-kitchen/#outdoor-kitchen-ideas" },
      { label: "Covered outdoor kitchens", href: "/outdoor-kitchens/covered-outdoor-kitchens/" },
    ],
  },
};

// Share images: real job photos only. Categories with no real photos yet
// (orangeries, conservatories, garden rooms, outdoor kitchens) have none.
const SHARE_IMAGES = {
  bathrooms: "/assets/img/og/bathroom-installs.jpg",
  kitchens: "/assets/img/og/kitchen-installs.jpg",
  "full-house-renovations": "/assets/img/og/full-house-renovations.jpg",
  "garage-conversions": "/assets/img/og/garage-conversions.jpg",
};

const projectPhoto = (p) => p.heroImage || p.images.after[0] || p.images.during[0] || p.images.before[0];

function projectCard(p, text = "workCompleted") {
  const img = projectPhoto(p);
  const picture = img
    ? `<picture>${existsSync(`.${img.src}.webp`) ? `<source srcset="${img.src}.webp" type="image/webp">` : ""}<img src="${img.src}.jpg" width="600" height="400" alt="${img.alt}" loading="lazy"></picture>`
    : "";
  return `          <article class="card case-study">
            ${picture}
            <h3><a href="/projects/${p.category}/${p.slug}/">${p.title}</a></h3>
${p.location ? `            <p><strong>Location:</strong> ${p.location}</p>\n` : ""}            <p>${text === "summary" ? p.summary : `<strong>Scope:</strong> ${p[text]}`}</p>
          </article>`;
}

function writeCategoryPage(categorySlug) {
  const category = CATEGORIES[categorySlug];
  const categoryProjects = projects.filter((p) => p.category === categorySlug);
  const canonical = `${SITE}/projects/${categorySlug}/`;

  let mainSection;
  if (categoryProjects.length > 0) {
    mainSection = `    <section class="section">
      <div class="container">
        <p class="kicker">Completed projects</p>
        <h2 class="section-title">${category.label} we've completed.</h2>
        <div class="cards">
${categoryProjects.map((p) => projectCard(p)).join("\n")}
        </div>
      </div>
    </section>
`;
  } else {
    const copy = EMPTY_CATEGORY_COPY[categorySlug];
    mainSection = `    <section class="section">
      <div class="container">
        <p class="kicker">Project library</p>
        <h2 class="section-title">${category.label} case studies.</h2>
        <p>${copy.intro}</p>
        <h3>What a published case study here will include</h3>
        <ul>
          ${copy.whatToExpect.map((i) => `<li>${i}</li>`).join("\n          ")}
        </ul>
        <p>In the meantime, see genuine completed kitchen, bathroom and refurbishment work on our <a href="/work.html">recent work page</a>, or read: ${copy.guides.map((g) => `<a href="${g.href}">${g.label}</a>`).join(", ")}.</p>
      </div>
    </section>
`;
  }

  const body = `${heroTextOnly({
    kicker: "Projects",
    h1: `${category.label} projects.`,
    intro: categoryProjects.length > 0
      ? `Real ${category.label.toLowerCase()} projects we've completed in Hull${categoryProjects.some((p) => /Lincolnshire/.test(p.location || "")) ? ", East Yorkshire and Lincolnshire" : " and East Yorkshire"}.`
      : `We only publish real completed projects here &mdash; no stock photos or invented case studies.`,
    secondaryCta: { label: `About our ${category.label.toLowerCase()} service`, href: category.serviceHref },
  })}
${mainSection}
    <section class="section">
      <div class="container split">
        <div>
          <p class="kicker">Get in touch</p>
          <h2 class="section-title">Thinking about a similar project?</h2>
          <p>Send us a few details about your property and what you're looking for, and we'll arrange a site visit.</p>
        </div>
        ${quoteCallout({
          heading: "Local renovation specialists",
          body: "Call <a href=\"tel:+447498951487\" data-contact=\"phone\">07498 951487</a> or email <a href=\"mailto:info@eastyorkshirerenovation.com\">info@eastyorkshirerenovation.com</a> for a fast response.",
        })}
      </div>
    </section>
`;

  mkdirSync(`projects/${categorySlug}`, { recursive: true });
  writeFileSync(
    `projects/${categorySlug}/index.html`,
    page({
      title: `${category.label} Projects in East Yorkshire | EYR`,
      description: categoryProjects.length > 0
        ? `${category.label} projects by East Yorkshire Renovation: photos and notes from real jobs in Hull, Beverley, Hessle and East Yorkshire.`
        : `${category.label} case studies from East Yorkshire Renovation will appear here once a real project is finished and photographed.`,
      canonical,
      // A category with no finished project has nothing to rank for, so keep
      // it out of the index (and the sitemap) until its first case study.
      noindex: categoryProjects.length === 0,
      ogImage: SHARE_IMAGES[categorySlug],
      body,
      breadcrumbs: [
        { name: "Home", item: `${SITE}/` },
        { name: "Projects", item: `${SITE}/projects/` },
        { name: category.label },
      ],
    })
  );
  console.log(`wrote projects/${categorySlug}/index.html`);
}

function writeHub() {
  // Every card here has a real job photo. Case studies still waiting for
  // photos are linked by name underneath instead of getting an empty card.
  const withPhotos = projects.filter(projectPhoto);
  const withoutPhotos = projects.filter((p) => !projectPhoto(p));
  const cards = withPhotos.map((p) => projectCard(p, "summary")).join("\n");
  const typeLinks = [...PRIORITY_CATEGORIES, ...OTHER_CATEGORIES].map((slug) => {
    const count = projects.filter((p) => p.category === slug).length;
    return `<li><a href="/projects/${slug}/">${CATEGORIES[slug].label}</a>${count ? ` (${count})` : ""}</li>`;
  }).join("\n          ");

  const body = `${heroTextOnly({
    kicker: "Projects",
    h1: "Project case studies from Hull &amp; East Yorkshire.",
    intro: projectsIntro(),
    secondaryCta: { label: "View Our Recent Work", href: "/work.html" },
  })}
    <section class="section">
      <div class="container">
        <p class="kicker">Our case studies</p>
        <h2 class="section-title">Real jobs, with photos from each one.</h2>
        <div class="cards">
${cards}
        </div>${withoutPhotos.length ? `
        <h3>Written up, photos to follow</h3>
        <ul>
          ${withoutPhotos.map((p) => `<li><a href="/projects/${p.category}/${p.slug}/">${p.title}</a></li>`).join("\n          ")}
        </ul>` : ""}
      </div>
    </section>

    <section class="section">
      <div class="container">
        <p class="kicker">By type</p>
        <h2 class="section-title">Browse by project type.</h2>
        <ul>
          ${typeLinks}
        </ul>
        <p>You can also see our <a href="/work.html">recent work</a> page.</p>
      </div>
    </section>

    <section class="section">
      <div class="container split">
        <div>
          <p class="kicker">Get in touch</p>
          <h2 class="section-title">Ready to start your own project?</h2>
          <p>Send us a few details about your property and what you're looking for, and we'll arrange a site visit to talk through scope, timelines and pricing.</p>
        </div>
        ${quoteCallout({
          heading: "Local renovation specialists",
          body: "Call <a href=\"tel:+447498951487\" data-contact=\"phone\">07498 951487</a> or email <a href=\"mailto:info@eastyorkshirerenovation.com\">info@eastyorkshirerenovation.com</a> for a fast response.",
        })}
      </div>
    </section>
`;

  mkdirSync("projects", { recursive: true });
  writeFileSync(
    "projects/index.html",
    page({
      title: "Renovation Projects & Case Studies in East Yorkshire | EYR",
      description: "Completed renovation projects in Hull and East Yorkshire, with our own photos: bathrooms in Hull, Hessle and Howden, a Cottingham kitchen and a loft conversion.",
      canonical: `${SITE}/projects/`,
      ogImage: "/assets/img/og/work.jpg",
      body,
      breadcrumbs: [
        { name: "Home", item: `${SITE}/` },
        { name: "Projects" },
      ],
      extraLd: [itemListData(withPhotos.map((p) => ({ name: p.title, url: `${SITE}/projects/${p.category}/${p.slug}/` })))],
    })
  );
  console.log("wrote projects/index.html");
}

for (const p of projects) writeProjectPage(p);
for (const slug of [...PRIORITY_CATEGORIES, ...OTHER_CATEGORIES]) writeCategoryPage(slug);
writeHub();
