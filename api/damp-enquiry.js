import { line, text } from "./_lib/form.js";
import { handleForm } from "./_lib/submit.js";

// Values match the <select name="service"> options on /damp-proofing/book-a-survey/.
const DAMP = {
  "damp-surveys": ["Damp survey", "damp-survey"],
  "pre-purchase-damp-survey": ["Pre-purchase damp survey", "pre-purchase-damp-survey"],
  "landlord-damp-mould-reports": ["Landlord damp & mould report", "landlord-damp-report"],
  "rising-damp-treatment": ["Rising damp treatment", "damp-proofing"],
  "penetrating-damp": ["Penetrating damp repairs", "damp-proofing"],
  "condensation-control": ["Condensation control", "damp-proofing"],
  "mould-treatment": ["Mould treatment", "damp-proofing"],
  "cellar-tanking": ["Cellar tanking", "damp-proofing"],
  "not-sure": ["Not sure - needs advice", "damp-proofing"],
};
const SLOTS = ["Morning", "Afternoon", "Either"];

export default (req, res) =>
  handleForm(req, res, {
    form: "damp",
    page: "/damp-proofing/book-a-survey/",
    hash: "#damp-enquiry-form",
    read(body) {
      const [label, service] = Object.hasOwn(DAMP, body.service) ? DAMP[body.service] : [];
      const input = {
        name: line(body.name, 100),
        phone: line(body.phone, 30),
        email: line(body.email, 254),
        postcode: line(body.postcode, 12),
        message: text(body.message),
        area: line(body.pageArea, 80),
        service,
      };
      if (!input.name || !input.phone || !input.email || !input.postcode || !service) return { error: "Please fill in your details and choose a service." };
      const date = /^\d{4}-\d{2}-\d{2}$/.test(body.preferredDate || "") ? body.preferredDate : "";
      return {
        ...input,
        subject: label,
        appointmentRequested: service !== "damp-proofing",
        details: {
          "Asked for": label,
          Customer: line(body.customerType, 60),
          "Preferred day": date,
          "Preferred time": SLOTS.includes(body.preferredTime) ? body.preferredTime : "",
        },
      };
    },
  });
