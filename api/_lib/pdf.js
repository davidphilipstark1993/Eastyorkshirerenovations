// Branded A4 PDFs for quotes (and invoices and contract summaries), drawn with
// pdf-lib (MIT licence, no external service). Uses the standard Helvetica
// fonts, so text is limited to the Windows-1252 character set; anything else
// is swapped for a close equivalent or dropped.
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { LOGO_JPG, LOGO_SIZE } from "./logo-data.js";

const BRAND = rgb(0.604, 0.361, 0.161); // #9a5c29, the site's accent
const INK = rgb(0.12, 0.14, 0.16);
const SOFT = rgb(0.35, 0.38, 0.4);
const LINE = rgb(0.86, 0.86, 0.84);
const A4 = [595.28, 841.89];
const M = 50; // margin

const CP1252 = new Set("€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ".split(""));
export function safe(s) {
  return String(s ?? "")
    .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\u2026/g, "...").replace(/[\u2010-\u2015]/g, "-")
    .replace(/\t/g, "  ").replace(/\r/g, "")
    .split("").filter((ch) => ch === "\n" || (ch >= " " && ch <= "~") || (ch >= "\u00A0" && ch <= "\u00FF") || CP1252.has(ch)).join("");
}

function wrap(textIn, font, size, width) {
  const out = [];
  for (const para of safe(textIn).split("\n")) {
    let lineNow = "";
    for (const word of para.split(/ +/)) {
      const tryLine = lineNow ? `${lineNow} ${word}` : word;
      if (font.widthOfTextAtSize(tryLine, size) <= width) { lineNow = tryLine; continue; }
      if (lineNow) out.push(lineNow);
      // A single word wider than the column is split.
      let w = word;
      while (font.widthOfTextAtSize(w, size) > width) {
        let cut = w.length;
        while (cut > 1 && font.widthOfTextAtSize(w.slice(0, cut), size) > width) cut--;
        out.push(w.slice(0, cut));
        w = w.slice(cut);
      }
      lineNow = w;
    }
    out.push(lineNow);
  }
  return out;
}

// doc: { heading, number, meta: [[label, value]], business, customer, items?, totals?, vatRate, vatNumber, sections: [{ heading, text }], footerNote }
export async function renderPdf(doc) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(safe(`${doc.heading} ${doc.number}`));
  pdf.setAuthor(safe(doc.business.name));
  pdf.setCreator(safe(doc.business.name));
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  let page, y;
  const W = A4[0] - 2 * M;
  const newPage = () => {
    page = pdf.addPage(A4);
    y = A4[1] - M;
    page.drawRectangle({ x: 0, y: A4[1] - 8, width: A4[0], height: 8, color: BRAND });
  };
  const need = (h) => { if (y - h < M + 30) { newPage(); y -= 10; } };
  const write = (s, { x = M, size = 10, f = font, color = INK, right = false } = {}) => {
    const t = safe(s);
    page.drawText(t, { x: right ? x - f.widthOfTextAtSize(t, size) : x, y, size, font: f, color });
  };
  const para = (s, { size = 10, f = font, color = INK, x = M, width = W, gap = 3 } = {}) => {
    for (const l of wrap(s, f, size, width)) { need(size + gap); write(l, { x, size, f, color }); y -= size + gap; }
  };

  newPage();
  // Header: logo and business on the left, document title on the right.
  const logo = await pdf.embedJpg(Buffer.from(LOGO_JPG, "base64"));
  const logoW = 92, logoH = (logoW * LOGO_SIZE[1]) / LOGO_SIZE[0];
  const top = y;
  page.drawImage(logo, { x: M, y: top + 14 - logoH, width: logoW, height: logoH });
  const tx = M + logoW + 14;
  write(doc.business.name, { x: tx, size: 16, f: bold, color: BRAND });
  write(doc.heading.toUpperCase(), { x: A4[0] - M, size: 16, f: bold, right: true });
  y -= 15;
  for (const l of [doc.business.legalName || null, doc.business.address, `${doc.business.phone}  ·  ${doc.business.email}`.replace("·", "-"), doc.business.website, doc.vatNumber ? `VAT registration no. ${doc.vatNumber}` : null].filter(Boolean)) { write(l, { x: tx, size: 9, color: SOFT }); y -= 12; }
  y = Math.min(y, top + 14 - logoH - 6);
  let my = A4[1] - M - 16;
  for (const [k, v] of doc.meta) {
    const yy = y; y = my;
    write(`${k}: `, { x: A4[0] - M - 150, size: 9.5, color: SOFT });
    write(v, { x: A4[0] - M, size: 9.5, f: bold, right: true });
    my -= 13; y = yy;
  }
  y = Math.min(y, my) - 14;
  page.drawLine({ start: { x: M, y }, end: { x: A4[0] - M, y }, thickness: 0.6, color: LINE });
  y -= 18;

  // Customer
  write(doc.customerLabel || "For", { size: 9, color: SOFT }); y -= 13;
  para(doc.customer.name, { f: bold, size: 11 });
  if (doc.customer.address) para(doc.customer.address, { size: 10 });
  if (doc.customer.postcode) para(doc.customer.postcode, { size: 10 });
  y -= 6;
  if (doc.title) { para(doc.title, { f: bold, size: 12 }); y -= 4; }

  // Line items
  if (doc.items) {
    const cols = { desc: M, qty: M + W * 0.6, unit: M + W * 0.68, price: M + W * 0.86, amount: A4[0] - M };
    need(30);
    y -= 6;
    page.drawRectangle({ x: M, y: y - 4, width: W, height: 18, color: rgb(0.96, 0.96, 0.95) });
    y += 2;
    write("Description", { x: cols.desc + 4, size: 9, f: bold });
    write("Qty", { x: cols.qty + 18, size: 9, f: bold, right: true });
    write("Unit", { x: cols.unit + 4, size: 9, f: bold });
    write("Price", { x: cols.price, size: 9, f: bold, right: true });
    write("Amount", { x: cols.amount - 4, size: 9, f: bold, right: true });
    y -= 20;
    for (const it of doc.items) {
      const lines = wrap(it.description, font, 9.5, W * 0.58 - 6);
      need(lines.length * 12.5 + 6);
      const top = y;
      write(it.qtyText, { x: cols.qty + 18, size: 9.5, right: true });
      write(it.unit, { x: cols.unit + 4, size: 9.5 });
      write(it.priceText, { x: cols.price, size: 9.5, right: true });
      write(it.amountText, { x: cols.amount - 4, size: 9.5, right: true });
      for (const l of lines) { write(l, { x: cols.desc + 4, size: 9.5 }); y -= 12.5; }
      // y is now one line below the row's last baseline: rule halfway between rows.
      y = Math.min(y, top - 12.5);
      page.drawLine({ start: { x: M, y: y + 6.5 }, end: { x: A4[0] - M, y: y + 6.5 }, thickness: 0.4, color: LINE });
      y -= 6;
    }
    y -= 6;
  }

  // Totals
  if (doc.totals) {
    need(doc.totals.length * 16 + 10);
    for (const [label, value, strong] of doc.totals) {
      write(label, { x: A4[0] - M - 160, size: strong ? 11 : 10, f: strong ? bold : font });
      write(value, { x: A4[0] - M - 4, size: strong ? 11 : 10, f: strong ? bold : font, right: true });
      y -= strong ? 18 : 15;
    }
    y -= 6;
  }

  for (const s of doc.sections || []) {
    if (!s.text) continue;
    need(40);
    y -= 6;
    write(s.heading, { size: 11, f: bold, color: BRAND }); y -= 15;
    para(s.text, { size: 9.5 });
  }

  // Footer on every page
  const pages = pdf.getPages();
  pages.forEach((p, i) => {
    const t = safe(`${doc.business.name}  -  ${doc.business.address}  -  Page ${i + 1} of ${pages.length}`);
    p.drawText(t, { x: (A4[0] - font.widthOfTextAtSize(t, 8)) / 2, y: 24, size: 8, font, color: SOFT });
    if (doc.footerNote) { const n = safe(doc.footerNote); p.drawText(n, { x: (A4[0] - font.widthOfTextAtSize(n, 7.5)) / 2, y: 34, size: 7.5, font, color: SOFT }); }
  });
  return Buffer.from(await pdf.save());
}
