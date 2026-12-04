// Builds the UI5 theme library (theme/) with UI5 Tooling and puts what a browser loads into
// themes/UI5/ – SAP's layout for a theme root:
//   theme roots:  data-sap-ui-theme-roots='{"abnamo_glass": "<url>/themes/UI5/", ...}'
//   or the URL:   ?sap-theme=abnamo_glass@<url>/themes   (UI5 appends "UI5/" itself)
// Per library and theme: library.css, library-RTL.css, library-parameters.json; the core theme also
// .theming, Lato and SAP's fonts (below). Runs before every `npm pack`/`npm publish` (prepack); themes/ is not committed.
import { spawnSync } from "node:child_process";
import { cp, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, relative, sep } from "node:path";
import { ui5Themes } from "./tokens.js";

const root = join(import.meta.dirname, "..");
const ui5 = join(dirname(createRequire(join(root, "package.json")).resolve("@ui5/cli/package.json")), "bin/ui5.cjs");
const out = join(root, "themes/UI5");
const temp = await mkdtemp(join(tmpdir(), "ui5-glass-theme-"));
try {
	const result = spawnSync(process.execPath, [ui5, "build", "--config", join(root, "theme/ui5.yaml"), "--dest", temp, "--clean-dest"],
		{ cwd: root, stdio: ["ignore", "ignore", "inherit"] });
	if (result.status) process.exit(result.status);
	await rm(join(root, "themes"), { recursive: true, force: true });
	await cp(join(temp, "resources"), out, {
		recursive: true,
		filter: (src) => !/\.less$/.test(src) && !/\/themes\/[^/]+\/fonts\/fonts\.css$/.test(src)
	});
	await horizonFonts();
	await cp(join(root, "LICENSE"), join(root, "themes/LICENSE"));
	await cp(join(root, "NOTICE"), join(root, "themes/NOTICE"));
} finally {
	await rm(temp, { recursive: true, force: true });
}
// Horizon declares its fonts (the SAP icons, 72) next to its own CSS, so the compiled CSS points at
// ../sap_horizon/fonts/ and ../sap_horizon_dark/fonts/, which a separate theme root doesn't have.
// Like SAP's own derived themes, the theme brings a copy (OpenUI5, Apache-2.0): into the core theme's
// fonts/, and every compiled CSS file (and the parameters) points there.
async function horizonFonts() {
	// where UI5 Tooling keeps Horizon (the version theme/ui5.yaml names), from its own project graph
	const { graphFromPackageDependencies } = await import("@ui5/project/graph");
	const graph = await graphFromPackageDependencies({ cwd: root, rootConfigPath: "theme/ui5.yaml" });
	const pkg = graph.getProject("themelib_sap_horizon").getRootPath();
	const fontsDir = join(out, "sap/ui/core/themes", ui5Themes[0].id, "fonts");
	await cp(join(pkg, "src/sap/ui/core/themes/sap_horizon/fonts"), fontsDir, { recursive: true });
	const ids = new Set(ui5Themes.map((t) => t.id));
	for (const file of await readdir(out, { recursive: true })) {
		const parts = file.split(sep);
		if (!/(\.css|-parameters\.json)$/.test(file) || !ids.has(parts.at(-2))) continue;
		const to = relative(join(out, dirname(file)), fontsDir).split(sep).join("/") + "/";
		const css = await readFile(join(out, file), "utf8");
		const fixed = css.replace(/\.\.\/sap_horizon(?:_dark)?\/fonts\//g, to)
			.replace(/\.\.%2Fsap_horizon(?:_dark)?%2Ffonts%2F/g, encodeURIComponent(to));
		if (fixed !== css) await writeFile(join(out, file), fixed);
	}
}

console.log(`✓ themes/UI5/ (${ui5Themes.map((t) => t.id).join(", ")})`);
