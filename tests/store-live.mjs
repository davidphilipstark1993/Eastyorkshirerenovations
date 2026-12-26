// Checks the real Vercel Blob store, which behaves differently from the folder
// the other tests use. Writes and removes one made-up file under selftest/.
// Run it after touching api/_lib/store.js or updating @vercel/blob, from a
// folder linked to the Vercel project:
//
//   vercel env run -e production -- sh -c 'unset VERCEL_OIDC_TOKEN BLOB_STORE_ID; node <repo>/tests/store-live.mjs'
import assert from "node:assert/strict";
delete process.env.EYR_STORE_DIR;
const { writeJson, updateJson, readJson, listFiles, deleteFiles, ConflictError } = await import("../api/_lib/store.js");
const p = `selftest/${Date.now()}.json`;
try {
  // One record under and one well over the size at which replies are compressed.
  for (const size of [100, 6000]) {
    await writeJson(p, { n: 0, pad: "x".repeat(size) }, size === 100 ? { create: true } : {});
    for (let i = 0; i < 3; i++) await updateJson(p, (d) => ({ ...d, n: d.n + 1 }));
    await Promise.all([1, 2].map(() => updateJson(p, (d) => ({ ...d, n: d.n + 1 }))));
    const { data, etag } = await readJson(p);
    assert.equal(data.n, 5);
    assert.equal((await listFiles("selftest/")).find((f) => f.pathname === p).etag, etag);
  }
  await assert.rejects(writeJson(p, {}, { create: true }), ConflictError);
  await assert.rejects(writeJson(p, {}, { etag: '"old"' }), ConflictError);
  console.log("Blob store: all checks passed");
} finally {
  await deleteFiles([p]);
}
