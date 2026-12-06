import { readFile, writeFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
const assets = (await readdir("dist/assets"))
  .filter((name) => /\.(js|css)$/.test(name))
  .map((name) => `/assets/${name}`);
const source = await readFile("dist/sw.js", "utf8");
const id = createHash("sha256")
  .update(source + assets.join(","))
  .digest("hex")
  .slice(0, 12);
await writeFile(
  "dist/sw.js",
  source
    .replace("__BUILD_ID__", id)
    .replace(
      "const APP_ASSETS = [];",
      `const APP_ASSETS = ${JSON.stringify(assets)};`,
    ),
);
