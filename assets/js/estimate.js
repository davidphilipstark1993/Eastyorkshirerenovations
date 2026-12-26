// Photos on the estimate form. Each one is redrawn smaller in the browser and
// saved as a JPEG, which makes it quick to send and drops the location data
// phones add. They're sent after the enquiry itself, so a slow connection
// can't lose it.
(function () {
  "use strict";
  const form = document.getElementById("estimate-form");
  const box = form && form.querySelector(".photo-picker");
  if (!box || !window.createImageBitmap || !window.fetch) return; // form works without photos
  box.hidden = false;

  const MAX = 5;
  const SIDE = 1800;
  const input = box.querySelector("input");
  const list = box.querySelector(".photo-list");
  const note = box.querySelector("[data-photo-note]");
  const PHOTO_JOBS = { "garage-conversion": "Three to five photos of the garage: the front, inside walls, floor and roof.", "conservatory-transformation": "Three to five photos of the conservatory: outside, the roof from inside, and where it joins the house." };
  let photos = []; // { blob, url }
  let preparing = Promise.resolve(); // Send waits for this

  const select = form.querySelector('select[name="service"]');
  const updateNote = () => { note.textContent = PHOTO_JOBS[select.value] || "Photos help us give a better first answer."; };
  select.addEventListener("change", updateNote);
  updateNote();

  // Ask for whichever contact detail matches the way they want a reply.
  const method = form.querySelector('select[name="contactMethod"]');
  const updateRequired = () => {
    form.elements.email.required = method.value === "email";
    form.elements.phone.required = method.value !== "email";
  };
  method.addEventListener("change", updateRequired);
  updateRequired();

  async function shrink(file) {
    const image = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, SIDE / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    const blob = await new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.82));
    if (!blob || blob.size > 4 * 1024 * 1024) throw new Error("too big");
    return blob;
  }

  function draw(message) {
    list.replaceChildren(...photos.map((p, i) => {
      const li = document.createElement("li");
      const img = document.createElement("img");
      img.src = p.url;
      img.alt = `Photo ${i + 1}`;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", `Remove photo ${i + 1}`);
      remove.addEventListener("click", () => {
        URL.revokeObjectURL(p.url);
        photos = photos.filter((x) => x !== p);
        draw();
        input.focus();
      });
      li.append(img, remove);
      return li;
    }));
    if (message) {
      const li = document.createElement("li");
      li.className = "photo-message";
      li.textContent = message;
      list.append(li);
    }
  }

  input.addEventListener("change", () => {
    const chosen = [...input.files];
    input.value = "";
    preparing = preparing.then(() => add(chosen));
  });

  async function add(chosen) {
    draw("Preparing your photos…");
    const problems = [];
    for (const file of chosen) {
      if (photos.length >= MAX) { problems.push(`You can send up to ${MAX} photos.`); break; }
      if (!file.type.startsWith("image/") || file.size > 40 * 1024 * 1024) { problems.push(`${file.name} isn't a photo we can use.`); continue; }
      try {
        const blob = await shrink(file);
        if (photos.length < MAX) photos.push({ blob, url: URL.createObjectURL(blob) });
      } catch (e) {
        problems.push(`${file.name} couldn't be read. Try a JPEG or PNG.`);
      }
    }
    draw(problems.join(" "));
  }

  form.eyrPhotos = {
    ready: () => preparing,
    count: () => photos.length,
    // Returns how many didn't get through.
    async send(token, progress) {
      let missed = 0;
      for (let i = 0; i < photos.length; i++) {
        progress(i + 1, photos.length);
        let ok = false;
        for (let attempt = 0; attempt < 2 && !ok; attempt++) {
          try {
            const r = await fetch("/api/photo", { method: "POST", body: photos[i].blob, headers: { "Content-Type": "application/octet-stream", "X-Upload-Token": token, "X-Photo": String(i + 1) } });
            ok = r.ok;
          } catch (e) { /* try once more */ }
        }
        if (!ok) missed++;
      }
      return missed;
    },
  };
})();
