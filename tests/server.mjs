// A small stand-in for Vercel: serves the static files and runs api/*.js.
// Used by the tests and for looking at the site locally:
//   EYR_STORE_DIR=/tmp/eyr CRM_SECRET=<32+ characters> node tests/server.mjs 4000
import http from "http";
import { readFile, stat } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain", ".ico": "image/x-icon", ".mp4": "video/mp4", ".webmanifest": "application/json" };
const ROUTES = new Set(["contact", "damp-enquiry", "water-assessment", "estimate", "photo", "admin", "report", "daily", "doc"]);

export function startServer(port = 0) {
  const server = http.createServer(async (req, res) => {
    res.status = (c) => { res.statusCode = c; return res; };
    res.json = (o) => { res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(o)); return res; };
    res.send = (b) => { res.end(b); return res; };
    const { pathname } = new URL(req.url, "http://x");
    try {
      const api = pathname.match(/^\/api\/([a-z-]+)$/);
      if (api && ROUTES.has(api[1])) return await (await import(`../api/${api[1]}.js`)).default(req, res);
      let file = path.join(ROOT, path.normalize(decodeURIComponent(pathname)));
      if (!file.startsWith(ROOT)) return res.status(403).end();
      if ((await stat(file).catch(() => null))?.isDirectory()) file = path.join(file, "index.html");
      res.setHeader("Content-Type", TYPES[path.extname(file)] || "application/octet-stream");
      res.end(await readFile(file));
    } catch (e) {
      res.statusCode = e.code === "ENOENT" ? 404 : 500;
      res.end(e.code === "ENOENT" ? "Not found" : String(e.stack));
    }
  });
  return new Promise((ok) => server.listen(port, "127.0.0.1", () => ok({ server, url: `http://127.0.0.1:${server.address().port}` })));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log((await startServer(Number(process.argv[2]) || 4000)).url);
