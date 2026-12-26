const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".nav-links");

if (toggle && nav) {
  const setOpen = (open) => {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      setOpen(false);
      toggle.focus();
    }
  });
}

// --- Enquiry forms ----------------------------------------------------------
// Links to the forms say which service and place the visitor was reading about
// after the "#", e.g. /free-estimate/#estimate-form?service=bathroom&area=Goole
// (older links used the query string, which still works). They fill in the
// form and arrive with the enquiry. Nothing personal is involved.
(function () {
  const forms = document.querySelectorAll('form[action^="/api/"]');
  if (!forms.length) return;

  function applyLink() {
    const [target, hashQuery = ""] = location.hash.slice(1).split("?");
    const query = new URLSearchParams(location.search);
    const fromHash = new URLSearchParams(hashQuery);
    const get = (k) => (fromHash.get(k) || query.get(k) || "").slice(0, 80);
    const service = get("service");
    const area = get("area");
    if (hashQuery) document.getElementById(target)?.scrollIntoView();
    if (!service && !area) return;
    forms.forEach((form) => {
      [["pageService", service], ["pageArea", area]].forEach(([name, value]) => {
        if (!value) return;
        let input = form.querySelector(`input[name="${name}"]`);
        if (!input) {
          input = document.createElement("input");
          input.type = "hidden";
          input.name = name;
          form.appendChild(input);
        }
        input.value = value;
      });
      const select = form.querySelector('select[name="service"]');
      if (select && service && [...select.options].some((o) => o.value === service)) {
        select.value = service;
        select.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
  }
  applyLink();
  window.addEventListener("hashchange", applyLink);

  function say(form, kind, text) {
    let box = form.querySelector(".form-status");
    if (!box) {
      box = document.createElement("div");
      box.className = "form-status form-message";
      box.tabIndex = -1;
      form.querySelector('button[type="submit"]').before(box);
    }
    box.setAttribute("role", kind === "bad" ? "alert" : "status");
    box.classList.toggle("form-bad", kind === "bad");
    box.textContent = text;
    if (kind === "bad") box.focus();
  }

  // Back from a successful send. consent.js counts the enquiry from ?submitted=1.
  const params = new URLSearchParams(location.search);
  const success = document.getElementById("form-success");
  if (success && params.get("submitted") === "1") {
    let sent = {};
    try {
      sent = JSON.parse(sessionStorage.getItem("eyr-sent")) || {};
      sessionStorage.removeItem("eyr-sent");
    } catch (e) { /* the plain message is enough */ }
    if (sent.reference) success.append(` Your reference is ${sent.reference}.`);
    if (sent.missed) success.append(` ${sent.missed} of your photos didn't upload. You can send them on WhatsApp to 07498 951487.`);
    success.hidden = false;
    success.style.display = "block";
    success.focus({ preventScroll: true });
    // Once more after loading, or the browser jumps on to the form named in the address.
    const show = () => success.scrollIntoView({ block: "center", behavior: "instant" });
    show();
    if (document.readyState !== "complete") window.addEventListener("load", () => setTimeout(show, 50), { once: true });
  }
  if (params.get("problem") === "1") say(forms[0], "bad", "Sorry, that didn't send. Please check the form and try again, or call 07498 951487.");

  // Send without leaving the page, so nothing typed is lost if it fails.
  // Without JavaScript the form still posts normally.
  forms.forEach((form) => {
    let busy = false;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (busy) return;
      const button = form.querySelector('button[type="submit"]');
      const label = button.textContent;
      busy = true;
      button.disabled = true;
      button.textContent = "Sending…";
      const photos = form.eyrPhotos;
      if (photos) await photos.ready();
      const data = new URLSearchParams(new FormData(form));
      if (photos) data.set("photoCount", String(photos.count()));
      try {
        const res = await fetch(form.action, { method: "POST", body: data, headers: { Accept: "application/json" } });
        const reply = await res.json().catch(() => ({}));
        if (!res.ok || !reply.ok) throw new Error(reply.error || "");
        let missed = photos ? photos.count() : 0;
        if (missed && reply.upload) missed = await photos.send(reply.upload, (n, all) => say(form, "good", `Your enquiry is in. Uploading photo ${n} of ${all}…`));
        try {
          sessionStorage.setItem("eyr-sent", JSON.stringify({ reference: reply.reference, missed }));
        } catch (err) { /* private browsing */ }
        location.assign(reply.next);
      } catch (err) {
        say(form, "bad", (err instanceof TypeError ? "" : err.message) || "Sorry, that didn't send. Please try again, or call or WhatsApp 07498 951487.");
        busy = false;
        button.disabled = false;
        button.textContent = label;
      }
    });
  });
})();
