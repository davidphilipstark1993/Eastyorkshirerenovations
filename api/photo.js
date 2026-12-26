// Receives one photo for an enquiry that has just been sent. The token comes
// from /api/estimate, lasts an hour, and only allows slots 1 to 5 for that one
// enquiry. Photos can only be viewed by the owner, through /api/admin.
import { readRaw } from "./_lib/form.js";
import { verify, tooMany } from "./_lib/auth.js";
import { cleanJpeg } from "./_lib/jpeg.js";
import { putFile, storeReady, ConflictError } from "./_lib/store.js";
import { changeLead, LEAD_ID } from "./_lib/leads.js";
import { MAX_PHOTOS } from "./_lib/submit.js";

const MAX_BYTES = 4 * 1024 * 1024;

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const token = verify("photo", req.headers["x-upload-token"]);
  const slot = Number(req.headers["x-photo"]);
  if (!token || !LEAD_ID.test(token.id) || !storeReady()) return res.status(403).json({ error: "This upload link has expired." });
  if (!Number.isInteger(slot) || slot < 1 || slot > MAX_PHOTOS) return res.status(400).json({ error: `You can send up to ${MAX_PHOTOS} photos.` });
  if (tooMany(req, "photo", 40)) return res.status(429).json({ error: "Too many uploads. Please try again later." });
  if ((req.headers["content-type"] || "") !== "application/octet-stream") return res.status(415).json({ error: "Photos must be JPEG images." });

  try {
    const jpeg = cleanJpeg(await readRaw(req, MAX_BYTES));
    if (!jpeg) return res.status(400).json({ error: "That file isn't a photo we can read, or it's over 4MB." });
    const file = `${token.b}-${slot}.jpg`;
    await putFile(`photos/${token.id}/${file}`, jpeg.data, { create: true, contentType: "image/jpeg" });
    await changeLead(token.id, (l) => {
      l.photos.push({ file, bytes: jpeg.data.length, width: jpeg.width, height: jpeg.height, at: new Date().toISOString() });
      return l;
    });
    return res.status(200).json({ ok: true });
  } catch (e) {
    if (e instanceof ConflictError) return res.status(200).json({ ok: true }); // a retry of one we already have
    console.error("photo failed", e.message);
    return res.status(500).json({ error: "That photo didn't upload." });
  }
}
