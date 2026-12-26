import { line, text } from "./_lib/form.js";
import { handleForm } from "./_lib/submit.js";

export default (req, res) =>
  handleForm(req, res, {
    form: "water",
    page: "/water-treatment.html",
    hash: "#water-assessment-form",
    read(body) {
      const input = {
        name: line(body.name, 100),
        phone: line(body.phone, 30),
        email: line(body.email, 254),
        postcode: line(body.postcode, 12),
        message: text(body.message),
        area: line(body.pageArea, 80),
        service: "water-treatment",
      };
      const details = {
        Property: line(body.propertyType, 60),
        Household: line(body.householdSize, 40),
        "Interested in": line(body.reason, 120),
        "Preferred contact": line(body.preferredContact, 60),
        Bathrooms: line(body.bathrooms, 40),
        Package: line(body.packageInterest, 80),
      };
      if (!input.name || !input.phone || !input.email || !input.postcode || !details.Property || !details.Household || !details["Interested in"] || !details["Preferred contact"])
        return { error: "Please fill in the required boxes." };
      return { ...input, details, appointmentRequested: true, subject: "Water assessment" };
    },
  });
