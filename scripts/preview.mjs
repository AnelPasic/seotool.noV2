import {
  cpSync,
  mkdtempSync,
  writeFileSync,
  renameSync,
  rmSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

import { readFileSync, globSync } from "node:fs";
const pages = globSync("src/content/pages/**/*.json")
  .map((file) => JSON.parse(readFileSync(file, "utf8")))
  .filter((page) => !["404", "tjeneste"].includes(page.slug));
// Keep starter examples and galleries out of the public search index.
const stage = mkdtempSync(resolve(".astro/landing-"));
for (const file of [
  ...pages.map((p) =>
    p.slug === "home" ? "index.html" : p.slug + "/index.html",
  ),
  "design-system",
  "images",
  "videos",
  "sitemap.xml",
  "_astro",
  "icon.svg",
  "logo.svg",
  "logo-light.svg",
]) {
  cpSync(resolve("dist", file), resolve(stage, file), { recursive: true });
}
writeFileSync(
  resolve(stage, "_headers"),
  "/*\n  X-Robots-Tag: noindex, nofollow\n",
);
writeFileSync(
  resolve(stage, "404.html"),
  '<!doctype html><html lang="nb"><title>404</title><body data-pagefind-ignore="all"><a href="/">SeoTool</a></body></html>',
);
execFileSync(
  process.execPath,
  ["node_modules/pagefind/lib/runner/bin.cjs", "--site", stage],
  { stdio: "inherit" },
);
rmSync("preview-dist", { recursive: true, force: true });
renameSync(stage, "preview-dist");
