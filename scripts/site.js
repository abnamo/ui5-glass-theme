// The demo as a static site (GitHub Pages): site/ with the demo and what it loads, in the
// repository's own layout (the demo's paths are relative), and an index that opens the demo.
// Needs themes/ (npm run build:themes) first.
import { existsSync } from "node:fs";
import { cp, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const out = join(root, "site");
if (!existsSync(join(root, "themes/UI5"))) throw new Error("themes/UI5/ is missing: npm run build:themes first");
await rm(out, { recursive: true, force: true });
for (const part of ["demo", "themes", "fonts", "ui5-glass-theme.css", "openui5.css", "boot.js", "LICENSE", "NOTICE"]) {
	await cp(join(root, part), join(out, part), { recursive: true });
}
await writeFile(join(out, "index.html"), `<!DOCTYPE html>
<meta charset="utf-8">
<title>@abnamo/ui5-glass-theme</title>
<meta http-equiv="refresh" content="0; url=demo/">
<a href="demo/">The demo</a>
`);
console.log("✓ site/ (the demo for GitHub Pages)");
