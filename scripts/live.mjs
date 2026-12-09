// Is the build in public/ the one www.jannikarndt.de serves? Run verify first
// (it builds public/). --wait polls up to 10 minutes; --url points elsewhere.
// Last line: LIVE: <build> / NOT LIVE: want <a>, <url> serves <b>.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const wait = args.includes("--wait");
const urlArg = args.indexOf("--url");
const base = (urlArg >= 0 ? args[urlArg + 1] : "https://www.jannikarndt.de").replace(/\/$/, "");
let want;
try {
  want = JSON.parse(readFileSync(fileURLToPath(new URL("../public/version.json", import.meta.url)), "utf8")).build;
} catch {
  console.log("NOT LIVE: no local build (run node scripts/verify.mjs first)");
  process.exit(1);
}

async function served() {
  try {
    const res = await fetch(`${base}/version.json?t=${Date.now()}`, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return `HTTP ${res.status}`;
    return (await res.json()).build ?? "none";
  } catch (err) {
    return `error ${err.cause?.code ?? err.name}`;
  }
}

const deadline = Date.now() + 10 * 60 * 1000;
for (;;) {
  const got = await served();
  if (got === want) {
    console.log(`LIVE: ${want}`);
    process.exit(0);
  }
  if (!wait || Date.now() > deadline) {
    console.log(`NOT LIVE: want ${want}, ${base} serves ${got}`);
    process.exit(1);
  }
  await new Promise((r) => setTimeout(r, 10_000));
}
