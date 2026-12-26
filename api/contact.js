import { line, text } from "./_lib/form.js";
import { handleForm } from "./_lib/submit.js";
import { guessService, SERVICES } from "./_lib/services.js";

export default (req, res) =>
  handleForm(req, res, {
    form: "quote",
    page: "/contact.html",
    hash: "#quote-form",
    read(body) {
      const input = {
        name: line(body.name, 100),
        phone: line(body.phone, 30),
        email: line(body.email, 254),
        postcode: line(body.postcode, 12),
        message: text(body.message),
        area: line(body.pageArea, 80),
        service: guessService(line(body.pageService, 80), line(body.landingPage, 200)),
      };
      if (!input.name || !input.phone || !input.email || !input.postcode || !input.message) return { error: "Please fill in every box." };
      return { ...input, subject: input.service === "other" ? "general enquiry" : SERVICES[input.service].label };
    },
  });
