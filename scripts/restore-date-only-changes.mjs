// Puts back any page whose only change is its date (or blank space).
//
// Generators stamp today's date (dateModified, "updated" lines) on every page
// they write, so a full build used to touch about 450 files that hadn't
// changed. That made <lastmod> and dateModified untrue, and tempted people to
// skip the sitemap step, which left it stale. Google only trusts lastmod when
// it is accurate. This runs in build-all.mjs just before build-sitemap.mjs.
//
//   node scripts/restore-date-only-changes.mjs
import { readFileSync, existsSync } from "fs";
import { execFileSync } from "child_process";

const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 28 });
const DATES = /\b20\d\d-\d\d-\d\d\b|\b\d{1,2} (January|February|March|April|May|June|July|August|September|October|November|December) 20\d\d\b/g;
const norm = (t) => t.replace(DATES, "DATE").replace(/\s+/g, " ");
const changed = git("diff", "--name-only", "--diff-filter=M", "HEAD").split("\n").filter((f) => /\.(html|md|json)$/.test(f) && existsSync(f));
const restore = changed.filter((f) => norm(git("show", `HEAD:${f}`)) === norm(readFileSync(f, "utf8")));
for (let i = 0; i < restore.length; i += 200) git("checkout", "HEAD", "--", ...restore.slice(i, i + 200));
console.log(`date-only changes put back: ${restore.length} files; ${changed.length - restore.length} really changed`);
