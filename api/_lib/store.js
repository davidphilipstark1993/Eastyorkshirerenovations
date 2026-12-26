// Private storage for enquiries and their photos.
//
// Production uses the private Vercel Blob store connected to this project
// (BLOB_READ_WRITE_TOKEN). Nothing in it has a public address: every read goes
// through a function that checks who is asking. Tests and local development
// use a folder instead (EYR_STORE_DIR). With neither, storeReady() is false
// and the forms still work by email alone.
import { promises as fs, readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import path from "path";
import { createHash } from "crypto";

export class ConflictError extends Error {}

// Blob compresses replies over about 1KB and marks their etag as weak
// (W/"..."), but only accepts the plain form when writing.
export const plainEtag = (etag) => (etag || "").replace(/^W\//, "");

const etagOf = (buf) => createHash("sha256").update(buf).digest("hex");

function folderStore(root) {
  const at = (p) => {
    const full = path.resolve(root, p);
    if (!full.startsWith(path.resolve(root) + path.sep)) throw new Error("bad path");
    return full;
  };
  const read = async (p) => {
    try {
      return await fs.readFile(at(p));
    } catch (e) {
      if (e.code === "ENOENT") return null;
      throw e;
    }
  };
  return {
    async get(p) {
      const body = await read(p);
      return body && { body, etag: etagOf(body) };
    },
    async put(p, body, { etag, create } = {}) {
      // Synchronous, so checking and writing can't be interrupted.
      const old = existsSync(at(p)) ? readFileSync(at(p)) : null;
      if (create && old) throw new ConflictError(p);
      if (etag && (!old || etagOf(old) !== etag)) throw new ConflictError(p);
      mkdirSync(path.dirname(at(p)), { recursive: true });
      writeFileSync(at(p), body);
    },
    async list(prefix) {
      const dir = at(prefix);
      const names = await fs.readdir(dir, { recursive: true, withFileTypes: true }).catch(() => []);
      const files = names.filter((n) => n.isFile());
      return Promise.all(files.map(async (n) => {
        const full = path.join(n.parentPath || n.path, n.name);
        return { pathname: path.relative(root, full), etag: etagOf(await fs.readFile(full)) };
      }));
    },
    async del(paths) {
      await Promise.all(paths.map((p) => fs.rm(at(p), { force: true })));
    },
  };
}

function blobStore() {
  const lib = import("@vercel/blob");
  return {
    async get(p) {
      const { get } = await lib;
      const r = await get(p, { access: "private", useCache: false });
      if (!r || r.statusCode !== 200) return null;
      return { body: Buffer.from(await new Response(r.stream).arrayBuffer()), etag: plainEtag(r.blob.etag) };
    },
    async put(p, body, { etag, create, contentType = "application/json" } = {}) {
      const { put, head, BlobPreconditionFailedError, BlobNotFoundError } = await lib;
      try {
        await put(p, body, {
          access: "private",
          contentType,
          addRandomSuffix: false,
          cacheControlMaxAge: 60,
          ...(etag ? { ifMatch: etag } : { allowOverwrite: !create }),
        });
      } catch (e) {
        if (e instanceof BlobPreconditionFailedError) throw new ConflictError(p);
        if (create) {
          // "already exists" has no error class of its own: check for it.
          const there = await head(p).catch((h) => { if (h instanceof BlobNotFoundError) return null; throw e; });
          if (there) throw new ConflictError(p);
        }
        throw e;
      }
    },
    async list(prefix) {
      const { list } = await lib;
      const out = [];
      let cursor;
      do {
        const page = await list({ prefix, cursor, limit: 1000 });
        out.push(...page.blobs.map((b) => ({ pathname: b.pathname, etag: plainEtag(b.etag) })));
        cursor = page.hasMore ? page.cursor : null;
      } while (cursor);
      return out;
    },
    async del(paths) {
      const { del } = await lib;
      if (paths.length) await del(paths);
    },
  };
}

let driver;
function store() {
  if (process.env.EYR_STORE_DIR) return folderStore(process.env.EYR_STORE_DIR);
  if (!process.env.BLOB_READ_WRITE_TOKEN) throw new Error("No enquiry store configured");
  return (driver ||= blobStore());
}

export const storeReady = () => Boolean(process.env.EYR_STORE_DIR || process.env.BLOB_READ_WRITE_TOKEN);
export const getFile = (p) => store().get(p);
export const putFile = (p, body, opts) => store().put(p, body, opts);
export const listFiles = (prefix) => store().list(prefix);
export const deleteFiles = (paths) => store().del(paths);

export async function readJson(p) {
  const f = await getFile(p);
  return f && { data: JSON.parse(f.body.toString("utf8")), etag: f.etag };
}
export const writeJson = (p, data, opts) => putFile(p, JSON.stringify(data), opts);

// Read, change, write back; tries again if someone else saved in between.
export async function updateJson(p, change, fallback) {
  for (let i = 0; i < 4; i++) {
    const cur = await readJson(p);
    if (!cur && fallback === undefined) return null;
    const next = await change(cur ? cur.data : structuredClone(fallback));
    if (next === undefined) return cur ? cur.data : null;
    try {
      await writeJson(p, next, cur ? { etag: cur.etag } : { create: true });
      return next;
    } catch (e) {
      if (!(e instanceof ConflictError)) throw e;
    }
  }
  throw new ConflictError(p);
}
