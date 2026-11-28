// Serves phones a resized photo instead of the full 1600px original.
//
//   node scripts/responsive-images.mjs
//
// For every local .jpg <img> wider than 900px it:
//  - creates name-800.jpg and name-1200.jpg next to the original (macOS
//    `sips`, only when missing, and only kept when at least 30% smaller;
//    elsewhere, images without variants are skipped);
//  - adds srcset/sizes to the <img>, so screens under 900px wide pick a
//    resized JPEG;
//  - limits any WebP <source> in the same <picture> to screens 900px and
//    wider, so desktops keep the WebP as before.
// Safe to re-run. Runs in build-all.mjs after fix-image-sizes.mjs.
import { readFileSync, writeFileSync, existsSync, statSync, rmSync } from "fs";
import { execFileSync } from "child_process";
import { htmlFiles } from "./sync-layout.mjs";

const WIDTHS = [800, 1200];
const MIN_WIDTH = 900;
const SIZES = "(max-width: 899px) 100vw, 50vw";
const SKIP = /\/assets\/img\/(og|icons)\/|logo/;

let hasSips = true;
try {
  execFileSync("which", ["sips"], { stdio: "ignore" });
} catch {
  hasSips = false;
}

const variant = (src, w) => src.replace(/\.jpe?g$/i, `-${w}.jpg`);

// A variant is only kept if it is at least 30% smaller than the original
// (some originals are already well compressed, and resizing gains nothing).
const MAX_RATIO = 0.7;
const QUALITY = "60";

function ensureVariants(src, width) {
  const out = [];
  const original = statSync(`.${src}`).size;
  for (const w of WIDTHS) {
    if (w >= width) continue;
    const v = variant(src, w);
    const file = `.${v}`;
    if (!existsSync(file)) {
      if (!hasSips) continue;
      execFileSync("sips", ["--resampleWidth", String(w), "-s", "format", "jpeg", "-s", "formatOptions", QUALITY, `.${src}`, "--out", file], { stdio: "ignore" });
      if (statSync(file).size > original * MAX_RATIO) {
        rmSync(file);
        continue;
      }
    }
    out.push(`${v} ${w}w`);
  }
  return out.length ? out : null;
}

let pages = 0;
let images = 0;
let webpImages = 0;
for (const f of htmlFiles(".")) {
  const before = readFileSync(f, "utf8");
  let html = before.replace(/<img\b[^>]*>/g, (tag) => {
    if (/\bsrcset=/.test(tag)) return tag;
    const src = (tag.match(/\bsrc="([^"]+)"/) || [])[1];
    const width = Number((tag.match(/\bwidth="(\d+)"/) || [])[1]);
    if (!src || !src.startsWith("/assets/img/") || !/\.jpe?g$/i.test(src) || SKIP.test(src)) return tag;
    if (!width || width <= MIN_WIDTH || !existsSync(`.${src}`)) return tag;
    const set = ensureVariants(src, width);
    if (!set) return tag;
    images++;
    return tag.replace(/\bsrc="[^"]+"/, (m) => `${m} srcset="${[...set, `${src} ${width}w`].join(", ")}" sizes="${SIZES}"`);
  });
  // Keep WebP sources for desktop only, where an <img> now has a srcset.
  html = html.replace(/<picture>[\s\S]*?<\/picture>/g, (pic) =>
    /<img\b[^>]*\bsrcset=/.test(pic)
      ? pic.replace(/<source (?![^>]*\b(?:media|sizes)=)([^>]*type="image\/webp"[^>]*)>/g, `<source media="(min-width: ${MIN_WIDTH}px)" $1>`)
      : pic
  );
  // WebP (added 28 Nov 2026): wrap a local JPEG <img> that is not already in
  // a <picture> as <picture class="pic"><source type="image/webp" ...><img>,
  // but only when a .webp exists for the src and every srcset candidate.
  // picture.pic is display:contents in styles.css, so layout is unchanged.
  // WebP files are made by the Chrome-based encoder described in
  // docs/seo/SEO-CHANGELOG.md; images without them stay JPEG-only.
  html = html.split(/(<picture\b[\s\S]*?<\/picture>)/).map((part) => {
    if (part.startsWith("<picture")) {
      // Older hand-made <picture>: its WebP <source> is desktop-only (see
      // above), so phones got the JPEG srcset. Add a WebP copy of that srcset
      // after the existing sources, so desktop keeps its source and phones
      // get the WebP variants.
      if (/class="pic"/.test(part) || /<source\b[^>]*\bsizes=/.test(part)) return part;
      const img = (part.match(/<img\b[^>]*>/) || [])[0];
      const srcset = img && (img.match(/\bsrcset="([^"]+)"/) || [])[1];
      const sizes = img && (img.match(/\bsizes="([^"]+)"/) || [])[1];
      if (!srcset || !sizes) return part;
      const webp = srcset.split(",").map((c) => c.trim().split(/\s+/)).map(([u, d]) => [u.replace(/\.jpe?g$/i, ".webp"), d]);
      if (!webp.every(([u]) => /\.webp$/.test(u) && existsSync(`.${u}`))) return part;
      webpImages++;
      return part.replace(/(\s*)<img\b/, (m, ws) => `${ws}<source type="image/webp" srcset="${webp.map(([u, d]) => `${u} ${d}`).join(", ")}" sizes="${sizes}">${ws}<img`);
    }
    return part.replace(/<img\b[^>]*>/g, (tag) => {
      const src = (tag.match(/\bsrc="([^"]+)"/) || [])[1];
      if (!src || !src.startsWith("/assets/img/") || !/\.jpe?g$/i.test(src) || /\/assets\/img\/(og|icons)\//.test(src)) return tag;
      const srcset = (tag.match(/\bsrcset="([^"]+)"/) || [])[1];
      const sizes = (tag.match(/\bsizes="([^"]+)"/) || [])[1];
      const cands = srcset ? srcset.split(",").map((c) => c.trim().split(/\s+/)) : [[src]];
      const webp = cands.map(([u, d]) => [u.replace(/\.jpe?g$/i, ".webp"), d]);
      if (!webp.every(([u]) => existsSync(`.${u}`))) return tag;
      webpImages++;
      const set = webp.map(([u, d]) => (d ? `${u} ${d}` : u)).join(", ");
      return `<picture class="pic"><source type="image/webp" srcset="${set}"${sizes ? ` sizes="${sizes}"` : ""}>${tag}</picture>`;
    });
  }).join("");
  if (html !== before) {
    writeFileSync(f, html);
    pages++;
  }
}
console.log(`responsive images: ${images} images on ${pages} pages, ${webpImages} WebP-wrapped`);
