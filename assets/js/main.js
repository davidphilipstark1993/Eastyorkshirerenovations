const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".nav-links");

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    nav.classList.toggle("open");
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
  });
}


const formSuccess = document.getElementById("form-success");
if (formSuccess && window.location.search.includes("submitted=1")) {
  formSuccess.style.display = "block";
}

// Damp enquiry form: preselect the service from ?service=<slug>, set by the
// "Book a damp survey" buttons on each damp proofing page.
const dampService = document.querySelector('#damp-enquiry-form select[name="service"]');
if (dampService) {
  const requested = new URLSearchParams(window.location.search).get("service");
  if (requested && dampService.querySelector(`option[value="${CSS.escape(requested)}"]`)) {
    dampService.value = requested;
  }
}

// Local service pages link to the enquiry forms with ?service=...&area=...
// so the enquiry arrives labelled with what the visitor was looking at.
// Both go into hidden fields (shown in the notification email); an empty
// message box is also started for them. Nothing personal is involved.
(function () {
  const params = new URLSearchParams(window.location.search);
  const service = (params.get("service") || "").slice(0, 80);
  const area = (params.get("area") || "").slice(0, 80);
  if (!service && !area) return;
  document.querySelectorAll('form[action^="/api/"]').forEach((form) => {
    [["pageService", service], ["pageArea", area]].forEach(([name, value]) => {
      if (!value || form.querySelector(`input[name="${name}"]`)) return;
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = value;
      form.appendChild(input);
    });
    const message = form.querySelector('textarea[name="message"]');
    if (message && !message.value) {
      const label = /^[a-z-]+$/.test(service) ? service.replace(/-/g, " ") : service;
      message.value = `${label || "Enquiry"}${area ? ` in ${area}` : ""}: `;
    }
  });
})();
