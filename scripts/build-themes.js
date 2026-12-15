// Builds the UI5 theme library (theme/) with UI5 Tooling and puts what a browser loads into
// resources/, in the layout of UI5's own resources: a host serves it at the same /resources as
// OpenUI5 or SAPUI5 (sap/m/themes/abnamo_glass/library.css next to sap/m/themes/sap_horizon/), and an
// app selects the theme like any SAP theme, with data-sap-ui-theme or Theming.setTheme. No theme root.
// Per library and theme: library.css, library-RTL.css, library-parameters.json; the core theme also
// .theming, Lato and SAP's fonts (below). Runs before every `npm pack`/`npm publish` (prepack); resources/ is not committed.
import { spawnSync } from "node:child_process";
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, posix, relative, sep } from "node:path";
import { presets, ui5Themes } from "./tokens.js";

const root = join(import.meta.dirname, "..");
const ui5 = join(dirname(createRequire(join(root, "package.json")).resolve("@ui5/cli/package.json")), "bin/ui5.cjs");
const out = join(root, "resources");
// For UI5 Web Components (webComponentsThemes, below). One difference: the surfaces. In UI5 the theme's own CSS frosts them (a blur behind a translucent fill);
// web components take only parameters, and a translucent fill without the blur lets the page show through
// (a ui5-menu's sheet on a phone). So for them the surfaces are the glass's opaque sheet colour, as a UI5
// dialog has it full screen or without backdrop-filter.
const OPAQUE_SURFACES = ["sapGroup_ContentBackground", "sapTile_Background", "sapPageHeader_Background", "sapPageFooter_Background",
	"sapObjectHeader_Background"];
const temp = await mkdtemp(join(tmpdir(), "ui5-glass-theme-"));
try {
	const result = spawnSync(process.execPath, [ui5, "build", "--config", join(root, "theme/ui5.yaml"), "--dest", temp, "--clean-dest"],
		{ cwd: root, stdio: ["ignore", "ignore", "inherit"] });
	if (result.status) process.exit(result.status);
	await rm(out, { recursive: true, force: true });
	await cp(join(temp, "resources"), out, {
		recursive: true,
		filter: (src) => !/\.less$/.test(src) && !/\/themes\/[^/]+\/fonts\/fonts\.css$/.test(src)
	});
	await horizonFonts();
	await webComponentsThemes();
} finally {
	await rm(temp, { recursive: true, force: true });
}
// Horizon declares its fonts (the SAP icons, 72) next to its own CSS, so the compiled CSS points at
// ../sap_horizon/fonts/ and ../sap_horizon_dark/fonts/. A host's resources need not have sap_horizon_dark
// (@abnamo/openui5 has only sap_horizon), so the theme brings a copy (OpenUI5, Apache-2.0): into the core
// theme's fonts/, and every compiled CSS file (and the parameters) points there.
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

// UI5 Web Components load a custom theme from their theme root, in the layout UI Theme Designer exports:
// {themeRoot}UI5/Base/baseLib/<theme>/css_variables.css, all of the theme's parameters as CSS variables, with
// the theme's metadata (.sapThemeMetaData-Base-baseLib: its name, and the SAP theme it extends, whose component
// styles they use). Here the parameters are the core theme's own, resolved (library-parameters.json), and Lato;
// so with the theme root /resources/ (data-ui5-config: "themeRoot") a web component gets the same parameters as
// the UI5 controls. Parameters with a url() are left out: in a variable it would resolve against the page.
// The surfaces are opaque for them (OPAQUE_SURFACES, above).
async function webComponentsThemes() {
	for (const { id, extends: base_, preset, mode } of ui5Themes) {
		const core = posix.join("sap/ui/core/themes", id);
		const parameters = JSON.parse(await readFile(join(out, core, "library-parameters.json"), "utf8"));
		for (const name of OPAQUE_SURFACES) parameters[name] = presets[preset][mode].sheet;
		const variables = Object.entries(parameters)
			.filter(([name, value]) => /^[A-Za-z_][\w-]*$/.test(name) && typeof value === "string" && !value.includes("url("))
			.map(([name, value]) => `--${name}:${value};`).join("");
		const base = posix.join("UI5/Base/baseLib", id);
		const metadata = encodeURIComponent(JSON.stringify({ Path: `Base.baseLib.${id}.css_variables`,
			PathPattern: "/%frameworkId%/%libId%/%themeId%/%fileId%.css", Extends: [base_, "baseTheme"], Scopes: [], Engine: { Name: "theming-engine" } }));
		const fonts = (await readFile(join(root, "theme/src", core, "fonts.less"), "utf8"))
			.replace(/^\/\/.*$/gm, "")
			.replace(/url\(([^)]+)\)/g, (_, url) => `url(${posix.relative(base, posix.join(core, url))})`);
		await mkdir(join(out, base), { recursive: true });
		await writeFile(join(out, base, "css_variables.css"), `${fonts.trim()}\n.sapThemeMetaData-Base-baseLib{background-image:url('data:text/plain;utf-8,${metadata}')}\n:root{${variables}}\n`);
	}
}

console.log(`✓ resources/ (${ui5Themes.map((t) => t.id).join(", ")})`);
