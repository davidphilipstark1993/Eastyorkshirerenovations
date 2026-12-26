// Builds /free-estimate/, the quick estimate form with optional photos.
// Options come from api/_lib/services.js so the form and the server agree.
import { mkdirSync, writeFileSync } from "fs";
import { page, faqList } from "./lib/layout.mjs";
import { SITE } from "./lib/constants.mjs";
import { phoneLink } from "./lib/site.mjs";
import { WHATSAPP } from "./data/business.mjs";
import { SERVICES, BUDGETS, TIMESCALES, CONTACT_METHODS } from "../api/_lib/services.js";

const esc = (t) => t.replace(/&/g, "&amp;").replace(/£/g, "&pound;");
const options = (o) => Object.entries(o).map(([k, v]) => `<option value="${k}">${esc(typeof v === "string" ? v : v.label)}</option>`).join("");
const { "damp-survey": a, "pre-purchase-damp-survey": b, "landlord-damp-report": c, ...rest } = SERVICES;
void [a, b, c]; // surveys have a fixed price and their own form

const faqs = [
  { q: "Is the estimate free?", a: "Yes. There&rsquo;s no charge for the initial view or the price range, and no obligation to go further." },
  { q: "Is it a quotation?", a: "No. It&rsquo;s an early view from your description and photos, looked at by a person. We can&rsquo;t judge structure, damp or hidden pipework from a photo, so the price is only confirmed in a written quote after a site visit." },
  { q: "What should I photograph?", a: "For a garage: the front with the door, each inside wall, the floor and the ceiling or roof. For a conservatory: the outside, the roof from inside, the walls and frames, and where it joins the house. Stand back far enough to get a whole wall in." },
  { q: "Will you send a design?", a: "Sometimes we include a concept image to help you picture the room. It may be AI-generated, it&rsquo;s always labelled as an illustration, and it isn&rsquo;t a drawing to build from." },
  { q: "What happens to my photos?", a: "They&rsquo;re stored privately and only we can see them. Location data is removed before they&rsquo;re saved, and we never publish them without asking you. If the job doesn&rsquo;t go ahead we delete them 12 months after we were last in touch, or sooner if you ask." },
];

const body = `    <section class="hero landing-hero">
      <div class="container estimate-grid">
        <div>
          <p class="kicker">Free estimate</p>
          <h1>Tell us about the job. Get a first idea of the price.</h1>
          <p>Send a short description and, if you can, a few photos. A person here looks at them and replies with an initial view and an estimated price range, free of charge.</p>
          <ul class="tick-list">
            <li>For garage and conservatory conversions, three to five photos are enough to start</li>
            <li>It&rsquo;s an estimate. We confirm the price in writing after a site visit</li>
            <li>Your photos stay private</li>
          </ul>
          <p class="contact-phone">Rather talk? Call ${phoneLink()} or <a href="${WHATSAPP}" data-contact="whatsapp">WhatsApp us</a>. You can also use our <a href="/contact.html">short contact form</a>.</p>
          <p>Damp or mould? <a href="/damp-proofing/book-a-survey/">Book a &pound;119 damp survey</a>, or a &pound;99 landlord report, instead.</p>
        </div>
        <div class="card landing-form">
          <h2>Your project</h2>
          <!-- site:reply-time -->
<!-- /site:reply-time -->
          <form id="estimate-form" action="/api/estimate" method="post">
            <div class="hp-field" aria-hidden="true"><label>Leave this field empty<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
            <div id="form-success" class="form-message form-good" role="status" tabindex="-1" hidden>Thank you, we&rsquo;ve got your enquiry. We&rsquo;ll look at it and reply with an initial view.</div>
            <label>
              What work do you need?
              <select name="service" required><option value="">Please select</option>${options(rest)}</select>
            </label>
            <label>
              Describe the project
              <textarea name="message" maxlength="3000" rows="4" required placeholder="What&rsquo;s there now, and what you&rsquo;d like it to become"></textarea>
            </label>
            <div class="photo-picker" hidden>
              <label for="estimate-photos">Photos (optional, up to 5)</label>
              <p class="form-note" id="photo-help" data-photo-note>Photos help us give a better first answer.</p>
              <input type="file" id="estimate-photos" accept="image/*" multiple aria-describedby="photo-help">
              <ul class="photo-list" aria-live="polite"></ul>
            </div>
            <div class="form-grid">
              <label>
                Rough budget
                <select name="budget" required><option value="">Please select</option>${options(BUDGETS)}</select>
              </label>
              <label>
                When would you like it done?
                <select name="timescale" required><option value="">Please select</option>${options(TIMESCALES)}</select>
              </label>
              <label>
                Name
                <input type="text" name="name" autocomplete="name" maxlength="100" required>
              </label>
              <label>
                Property postcode
                <input type="text" name="postcode" autocomplete="postal-code" autocapitalize="characters" maxlength="12" required>
              </label>
              <label>
                How should we reply?
                <select name="contactMethod" required>${options(CONTACT_METHODS)}</select>
              </label>
              <label>
                Phone
                <input type="tel" name="phone" autocomplete="tel" maxlength="30">
              </label>
              <label>
                Email
                <input type="email" name="email" autocomplete="email" maxlength="254">
              </label>
            </div>
            <p class="form-note">We need a phone number or an email address, whichever suits you.</p>
            <button type="submit">Send for a free estimate</button>
            <!-- site:form-privacy -->
<!-- /site:form-privacy -->
          </form>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <p class="kicker">What happens next</p>
        <h2 class="section-title">From first message to a firm price.</h2>
        <ol class="steps">
          <li><strong>You send the details</strong><p>It takes a few minutes. You get an email with a reference if you gave us an address.</p></li>
          <li><strong>We look at it</strong><p>A person reads it and goes through the photos. If something&rsquo;s missing we ask.</p></li>
          <li><strong>You get an initial view</strong><p>What looks possible, what we&rsquo;d want to check, and an estimated price range.</p></li>
          <li><strong>Site visit and written quote</strong><p>If you want to go ahead, we visit, check the structure and services, and confirm the price in writing.</p></li>
        </ol>
      </div>
    </section>
<!-- site:reviews -->
<!-- /site:reviews -->

    <section class="section">
      <div class="container">
        <p class="kicker">Questions</p>
        <h2 class="section-title">About the estimate.</h2>
${faqList(faqs)}
        <p>Want an idea first? See <a href="/guides/garage-conversion-cost-planning-and-regulations/">garage conversion costs</a>, <a href="/guides/kitchen-and-bathroom-renovation-costs/">kitchen and bathroom costs</a> and <a href="/guides/orangery-cost-build-time-and-planning/">orangery costs</a>, or look at <a href="/projects/">jobs we&rsquo;ve done</a>.</p>
      </div>
    </section>
`;

mkdirSync("free-estimate", { recursive: true });
writeFileSync("free-estimate/index.html", page({
  title: "Free Estimate From Photos | Hull & East Yorkshire",
  description: "Send a few photos of your garage, conservatory or room and get a free initial view and estimated price range from a Hessle renovation firm.",
  canonical: `${SITE}/free-estimate/`,
  body,
  breadcrumbs: [{ name: "Home", item: `${SITE}/` }, { name: "Free estimate" }],
  faq: faqs.map((f) => ({ q: f.q, a: f.a.replace(/&rsquo;/g, "'") })),
}).replace('<script src="/assets/js/main.js" defer></script>', '<script src="/assets/js/main.js" defer></script>\n  <script src="/assets/js/estimate.js" defer></script>'));
console.log("wrote free-estimate/index.html");
