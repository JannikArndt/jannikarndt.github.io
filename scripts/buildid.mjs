// The build id: a hash over everything the image serves (public/, minus
// version.json itself) and the files the image is built from. A content hash,
// so a docs-only push changes nothing and /version.json proves exactly which
// build is live. `node scripts/buildid.mjs` prints it for the current public/.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
export const IMAGE_FILES = ["Dockerfile", "captain-definition", "nginx.conf"];

function walk(dir, out = []) {
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

export function buildId() {
  const hash = createHash("sha256");
  const files = [...IMAGE_FILES.map((f) => join(root, f)), ...walk(join(root, "public"))];
  for (const file of files) {
    const rel = relative(root, file);
    if (rel === join("public", "version.json")) continue;
    hash.update(rel).update("\0").update(readFileSync(file)).update("\0");
  }
  return hash.digest("hex").slice(0, 12);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(buildId());
