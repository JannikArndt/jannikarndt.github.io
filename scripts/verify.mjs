// What CI runs before a deploy: build the site with the pinned Hugo into
// public/, stamp public/version.json with the build id, check the result.
// Last line: VERIFY: PASS / VERIFY: FAIL (<step>).
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildId } from "./buildid.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const fail = (step, why) => {
  console.error(why);
  console.log(`VERIFY: FAIL (${step})`);
  process.exit(1);
};

const [major] = process.versions.node.split(".").map(Number);
if (major < 24) fail("node", `Node ${process.versions.node}: this repo's scripts need Node 24 or newer.`);

try {
  execFileSync("sh", [join(root, "scripts/install-hugo.sh")], { stdio: "inherit" });
} catch {
  fail("hugo", "Could not install the pinned Hugo (scripts/install-hugo.sh).");
}

if (!existsSync(join(root, "themes/PaperMod/theme.toml")) && !existsSync(join(root, "themes/PaperMod/layouts"))) {
  fail("theme", "The theme submodule is missing: git submodule update --init --recursive");
}

rmSync(join(root, "public"), { recursive: true, force: true });
try {
  execFileSync(join(root, ".bin/hugo"), ["--minify", "--gc"], { cwd: root, stdio: ["ignore", "ignore", "inherit"] });
} catch {
  fail("build", "hugo --minify failed.");
}

for (const file of ["index.html", "404.html", "sitemap.xml", "index.xml", "quinn_digging.mp4", "cv.pdf"]) {
  if (!existsSync(join(root, "public", file))) fail("output", `public/${file} is missing from the build.`);
}
const home = readFileSync(join(root, "public/index.html"), "utf8");
if (!home.includes("https://www.jannikarndt.de/")) fail("output", "public/index.html does not carry the base URL.");

const build = buildId();
writeFileSync(join(root, "public/version.json"), JSON.stringify({ build }) + "\n");
console.log(`build ${build}`);
console.log("VERIFY: PASS");
