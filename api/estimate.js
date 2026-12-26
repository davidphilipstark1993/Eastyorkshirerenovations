// The quick estimate form at /free-estimate/. Photos are sent afterwards, one
// at a time, to /api/photo using the short-lived token returned here.
import { line, text } from "./_lib/form.js";
import { handleForm } from "./_lib/submit.js";
import { SERVICES, BUDGETS, TIMESCALES, isService, isBudget, isTimescale, isContactMethod } from "./_lib/services.js";

export default (req, res) =>
  handleForm(req, res, {
    form: "estimate",
    page: "/free-estimate/",
    hash: "#estimate-form",
    read(body) {
      const input = {
        name: line(body.name, 100),
        phone: line(body.phone, 30),
        email: line(body.email, 254),
        postcode: line(body.postcode, 12),
        message: text(body.message),
        area: line(body.pageArea, 80),
        service: body.service,
        budget: body.budget,
        contactMethod: isContactMethod(body.contactMethod) ? body.contactMethod : "",
      };
      if (!isService(input.service)) return { error: "Please choose the type of work." };
      if (!input.name || !input.postcode || !input.message) return { error: "Please add your name, postcode and a short description." };
      if (!input.phone && !input.email) return { error: "Please give us a phone number or an email address." };
      if (input.contactMethod === "email" && !input.email) return { error: "Please add your email address so we can reply by email." };
      if (["phone", "whatsapp"].includes(input.contactMethod) && !input.phone) return { error: "Please add your phone number so we can reply that way." };
      return {
        ...input,
        subject: `${SERVICES[input.service].label} estimate`,
        details: {
          Budget: isBudget(body.budget) ? BUDGETS[body.budget].label : "Not given",
          "When to start": isTimescale(body.timescale) ? TIMESCALES[body.timescale] : "Not given",
        },
      };
    },
  });
