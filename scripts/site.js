// The demo as a static site (GitHub Pages): site/ with the demo and what it loads, in the
// repository's own layout (the demo's paths are relative), and an index that opens the demo.
// site/resources/ is one UI5 resources root, as test/serve.js serves it: OpenUI5 (@abnamo/openui5), and
// the compiled themes over it. Needs resources/ (npm run build:themes) first.
import { existsSync } from "node:fs";
import { cp, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(import.meta.dirname, "..");
const out = join(root, "site");
const openui5 = join(dirname(fileURLToPath(import.meta.resolve("@abnamo/openui5/package.json"))), "resources");
if (!existsSync(join(root, "resources/sap"))) throw new Error("resources/ is missing: npm run build:themes first");
await rm(out, { recursive: true, force: true });
await cp(openui5, join(out, "resources"), { recursive: true });
for (const part of ["demo", "resources", "fonts", "ui5-glass-theme.css", "openui5.css", "boot.js", "LICENSE", "NOTICE"]) {
	await cp(join(root, part), join(out, part), { recursive: true });
}
await writeFile(join(out, "index.html"), `<!DOCTYPE html>
<meta charset="utf-8">
<title>@abnamo/ui5-glass-theme</title>
<meta http-equiv="refresh" content="0; url=demo/">
<a href="demo/">The demo</a>
`);
console.log("✓ site/ (the demo for GitHub Pages)");
