// Writes what comes from scripts/tokens.js (run `npm run generate` after changing it; the output is
// committed):
// - ui5-glass-theme.css: the --glass-… tokens, between the "generated" markers;
// - theme/src/: the UI5 theme library, the way SAP's Theme Designer and UI5 Tooling build custom
//   themes: per library a library.source.less that imports Horizon's and sets the parameters of
//   SAP's Theming Base Content again (LESS takes the last definition, so everything Horizon derives
//   from them follows), a .theming file per theme, and Lato as the theme's font.
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { font, presets, tokens, ui5Themes } from "./tokens.js";

const root = join(import.meta.dirname, "..");

// ---------- the CSS layer's tokens ----------
const name = (key) => `--glass-${key.replace(/([A-Z])/g, "-$1").replace(/(\d)/, "-$1").toLowerCase()}`;
const block = (selector, values, indent = "") =>
	`${indent}${selector} {\n${Object.entries(values).map(([k, v]) => `${indent}\t${name(k)}: ${v};`).join("\n")}\n${indent}}`;
const css = [
	"/* generated from scripts/tokens.js (npm run generate) */",
	"/* light: blue, the default, and teal */",
	block("html[data-ui5-glass-theme]", presets.blue.light),
	block('html[data-ui5-glass-theme="teal"]', presets.teal.light),
	"/* dark: the system setting, unless the app sets data-ui5-glass-mode */",
	"@media (prefers-color-scheme: dark) {",
	block("html[data-ui5-glass-theme]:not([data-ui5-glass-mode])", presets.blue.dark, "\t"),
	block('html[data-ui5-glass-theme="teal"]:not([data-ui5-glass-mode])', presets.teal.dark, "\t"),
	"}",
	block('html[data-ui5-glass-theme][data-ui5-glass-mode="dark"]', presets.blue.dark),
	block('html[data-ui5-glass-theme="teal"][data-ui5-glass-mode="dark"]', presets.teal.dark),
	"/* end of generated */"
].join("\n");
const cssFile = join(root, "ui5-glass-theme.css");
const current = await readFile(cssFile, "utf8");
const from = current.indexOf("/* generated from scripts/tokens.js");
const to = current.indexOf("/* end of generated */") + "/* end of generated */".length;
if (from < 0 || to < from) throw new Error("ui5-glass-theme.css: the generated markers are missing");
await writeFile(cssFile, current.slice(0, from) + css + current.slice(to));

// ---------- the UI5 theme library ----------
// The libraries with a theme: OpenUI5's that Horizon themes (not the deprecated or design-time ones)
export const libraries = ["sap.ui.core", "sap.m", "sap.f", "sap.tnt", "sap.ui.layout", "sap.ui.unified", "sap.ui.table",
	"sap.uxap", "sap.ui.codeeditor", "sap.ui.integration", "sap.ui.mdc"];
const header = `/*!
 * @abnamo/ui5-glass-theme | Apache-2.0 | https://github.com/abnamo/ui5-glass-theme
 * Built on SAP Horizon (OpenUI5, (c) SAP SE or an SAP affiliate company, Apache-2.0).
 * Generated from scripts/tokens.js (npm run generate).
 */`;

/** The parameters of SAP's Theming Base Content that the theme sets, from a token set. */
function parameters(t, mode) {
	return {
		// quick theming: what the Theme Designer's first page sets; Horizon derives the rest from these
		sapBrandColor: t.accent,
		sapHighlightColor: t.accentText,
		sapSelectedColor: t.accent,
		sapLinkColor: t.accentText,
		sapBackgroundColor: t.ground,
		sapShell_Background: t.ground,
		sapFontFamily: font,
		sapFontHeaderFamily: font,
		sapFontLightFamily: font,
		sapFontBoldFamily: `"Lato-Bold", ${font}`,
		sapFontSemiboldFamily: `"Lato-Bold", ${font}`,
		sapFontSemiboldDuplexFamily: `"Lato-Bold", ${font}`,
		sapFontBlackFamily: `"Lato-Bold", ${font}`,
		// the accent on buttons, links, tabs, selections, fields
		sapContent_FocusColor: t.accent,
		sapButton_Emphasized_Background: t.accent,
		sapButton_Emphasized_BorderColor: t.accent,
		sapButton_Emphasized_TextColor: t.onAccent,
		sapButton_Emphasized_Hover_Background: t.accentHover,
		sapButton_Emphasized_Hover_BorderColor: t.accentHover,
		sapButton_Emphasized_Hover_TextColor: t.onAccent,
		sapButton_Emphasized_Active_Background: t.accentActive,
		sapButton_Emphasized_Active_BorderColor: t.accentActive,
		sapButton_Emphasized_Active_TextColor: t.onAccent,
		sapButton_TextColor: t.accentText,
		sapButton_IconColor: t.accentText,
		sapButton_Hover_TextColor: t.accentText,
		sapButton_Active_TextColor: t.accentText,
		sapButton_Active_BorderColor: t.accent,
		sapButton_Lite_TextColor: t.accentText,
		sapButton_Lite_Hover_TextColor: t.accentText,
		sapButton_Lite_Active_BorderColor: t.accent,
		sapButton_Neutral_TextColor: t.accentText,
		sapButton_Neutral_Hover_TextColor: t.accentText,
		sapButton_Neutral_Active_TextColor: t.accentText,
		sapButton_Neutral_Active_BorderColor: t.accent,
		sapButton_Selected_TextColor: t.accentText,
		sapButton_Handle_Selected_TextColor: t.accentText,
		sapButton_Track_Selected_Background: t.accent,
		sapButton_Track_Selected_BorderColor: t.accent,
		sapContent_Selected_TextColor: t.accentText,
		sapContent_Selected_ForegroundColor: t.accentText,
		sapContent_Selected_MeasureIndicatorColor: t.accent,
		sapContent_BusyColor: t.accent,
		sapContent_DragAndDropActiveColor: t.accent,
		sapLink_Hover_Color: t.accentText,
		sapLink_Active_Color: t.accentText,
		sapLink_Visited_Color: t.accentText,
		sapTab_ForegroundColor: t.accentText,
		sapTab_IconColor: t.accentText,
		sapTab_Selected_TextColor: t.accentText,
		sapTab_Selected_Background: t.accent,
		sapField_Hover_BorderColor: t.accent,
		sapField_Active_BorderColor: t.accent,
		sapList_SelectionBorderColor: t.accent,
		sapSlider_Selected_Background: t.accent,
		sapSlider_Selected_BorderColor: t.accent,
		sapSlider_Active_HandleBorderColor: t.accent,
		sapShell_Navigation_SelectedColor: t.accent,
		sapShell_Navigation_Selected_TextColor: t.accentText,
		sapShell_Navigation_Active_TextColor: t.accentText,
		sapScrollBar_SymbolColor: t.accentText,
		sapShell_Active_TextColor: t.accentText,
		sapShell_Selected_TextColor: t.accentText,
		sapShell_HeroBanner_Background: t.accent,
		// tints of the accent where Horizon has fixed light blues (LESS mix(), as Horizon derives its own)
		...(() => {
			const tint = (weight) => mode === "dark" ? `mix(${t.accent}, ${t.ground}, ${weight + 12}%)` : `mix(${t.accent}, #fff, ${weight}%)`;
			return {
				sapButton_Neutral_Background: tint(10),
				sapButton_Neutral_Hover_Background: tint(17),
				sapButton_Neutral_BorderColor: tint(30),
				sapButton_Neutral_Hover_BorderColor: tint(30),
				// selected (segmented and toggle buttons): a soft tint without an outline of its own, where
				// Horizon has lighten(…, 54) / darken(…, 52) of the brand colour (loud mint, near black in teal)
				sapButton_Selected_Background: tint(17),
				sapButton_Selected_BorderColor: "transparent",   // the fill shows through, in every state
				sapButton_Selected_Hover_Background: tint(24),
				sapButton_Selected_Hover_BorderColor: "transparent",
				sapList_SelectionBackgroundColor: tint(8)   // its hover Horizon derives
			};
		})(),
		// shapes: pill buttons, rounder fields and cards
		sapButton_BorderCornerRadius: "999px",
		sapField_BorderCornerRadius: ".75rem",
		sapElement_BorderCornerRadius: ".75rem",
		sapTile_BorderCornerRadius: "1.25rem",
		sapPopover_BorderCornerRadius: "1.25rem",
		// surfaces: page headers, panels and tiles a little translucent over the ground; fields stay
		// opaque, dialogs and popovers get a nearly opaque frost of their own (extraCss, sap.m)
		sapPageHeader_Background: t.surfaceStrong,
		sapPageFooter_Background: t.surfaceStrong,
		sapObjectHeader_Background: t.surfaceStrong,
		sapGroup_ContentBackground: t.surface,
		sapTile_Background: t.surface,
		sapToolbar_Background: "transparent",
		sapList_Background: "transparent",
		sapList_HeaderBackground: "transparent",
		sapGroup_TitleBackground: "transparent",
		// Horizon picks these text colours with contrast(<background>): over a transparent or
		// translucent background that would be the light text, so name the colours Horizon uses on
		// its own opaque backgrounds
		sapGroup_TitleTextColor: "@sapTitleColor",
		sapList_HeaderTextColor: "@sapTitleColor",
		sapList_TextColor: "@sapTextColor",
		sapPageHeader_TextColor: "@sapTextColor",
		sapPageFooter_TextColor: "@sapTextColor",
		sapObjectHeader_Title_TextColor: "@sapTitleColor",
		sapObjectHeader_Subtitle_TextColor: "@sapContent_LabelColor",
		sapTile_TitleTextColor: "@sapTitleColor",
		sapTile_TextColor: "@sapContent_LabelColor",
		// scrollbars: a soft thumb on no track
		sapScrollBar_FaceColor: t.scrollbar,
		sapScrollBar_TrackColor: "transparent",
		sapScrollBar_BorderColor: "transparent"
	};
}

// Custom CSS on top (as in a Theme Designer theme): the glass itself, and what Horizon hard-codes
// where its parameters don't reach. It is part of the compiled theme, so the theme alone is the
// whole look: no extra stylesheet, no JavaScript (a launchpad loads nothing else).
function extraCss(library, t, mode) {
	const dark = mode === "dark";
	const opaque = dark ? "#1d232a" : "#fff";
	if (library === "sap.ui.core") return `
// ---------- the glass ----------
// After Horizon's own :root parameters (each library's CSS has them, hence the specificity)
html:root:root:root {
	--glass-ground: ${t.ground};
	--glass-surface: ${t.surface};
	--glass-surface-strong: ${t.surfaceStrong};
	--glass-overlay: ${t.overlay};
	--glass-scrim: ${t.scrim};
	--glass-edge: ${t.edge};
	--glass-sheen: ${t.sheen};
	--glass-shadow: ${t.shadow};
	--glass-blur: 24px;
	--glass-overlay-blur: 40px;
	--glass-radius: 1.25rem;
	// the page's own backgrounds transparent, so the ground shows through (the LESS parameters keep
	// the ground colour, which Horizon derives other colours from)
	--sapBackgroundColor: transparent;
	--sapShellColor: transparent;
	--sapShell_Background: transparent;
	background-color: ${t.ground};
}
// scrollbars: a thin, soft thumb on no track, the same on every system setting (ui5-glass-theme.css
// says why; ::-webkit-scrollbar is Safari's, which otherwise draws its classic bar)
html:root:root:root, html:root:root:root * { scrollbar-width: thin; scrollbar-color: ${t.scrollbar} transparent; }
html:root:root:root::-webkit-scrollbar, html:root:root:root *::-webkit-scrollbar { -webkit-appearance: none; width: 10px; height: 10px; background: transparent; }
html:root:root:root::-webkit-scrollbar-track, html:root:root:root *::-webkit-scrollbar-track,
html:root:root:root::-webkit-scrollbar-corner, html:root:root:root *::-webkit-scrollbar-corner { -webkit-appearance: none; background: transparent; }
html:root:root:root::-webkit-scrollbar-thumb, html:root:root:root *::-webkit-scrollbar-thumb {
	background: ${t.scrollbar}; border: 3px solid transparent; background-clip: content-box; border-radius: 999px;
}
html .sapUiBody, html .sapUiGlobalBackgroundColor, html .sapMShellGlobalInnerBackground { background-color: transparent; }

// the ground: soft colour fields the glass picks up, drifting slowly
html .sapUiBody::before {
	content: ""; position: fixed; inset: -20vmax; z-index: -1; pointer-events: none;
	background:
		radial-gradient(32vmax 32vmax at 22% 28%, ${t.ambient1}, transparent 70%),
		radial-gradient(30vmax 30vmax at 78% 26%, ${t.ambient2}, transparent 70%),
		radial-gradient(36vmax 36vmax at 62% 74%, ${t.ambient3}, transparent 70%);
	opacity: ${t.ambientStrength}; filter: blur(64px);
	animation: abnamoGlassDrift 60s ease-in-out infinite alternate;
}
@keyframes abnamoGlassDrift {
	to { transform: translate3d(3vmax, -2vmax, 0) rotate(8deg) scale(1.05); }
}

// the system settings: no motion. Reduce transparency is not followed: the look is the same always.
@media (prefers-reduced-motion: reduce) {
	html .sapUiBody::before { animation: none; }
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
	html:root:root:root {
		--sapPageHeader_Background: ${opaque}; --sapPageFooter_Background: ${opaque};
		--sapGroup_ContentBackground: ${opaque}; --sapTile_Background: ${opaque};
	}
}
`;
	if (library === "sap.m") return `
// ---------- the frost: page header and footer, panels, tiles, cards ----------
html .sapMPageHeader, html .sapMPageFooter, html .sapMPanel, html .sapMGT, html .sapFCard {
	-webkit-backdrop-filter: blur(var(--glass-blur)) saturate(170%);
	backdrop-filter: blur(var(--glass-blur)) saturate(170%);
}
html .sapMPanel, html .sapMGT, html .sapFCard {
	border: 1px solid var(--glass-edge);
	border-radius: var(--glass-radius);
	box-shadow: inset 0 1px 0 var(--glass-sheen), var(--glass-shadow);
	overflow: hidden;
}
html .sapMPageHeader { box-shadow: 0 1px 0 var(--glass-edge); }

// ---------- dialogs and popovers: frosted sheets ----------
// Horizon paints them with sapGroup_ContentBackground, which the glass makes translucent for panels;
// they get their own, nearly opaque fill under a strong blur, so their text reads over anything.
// This includes the controls' own (a Select's or ComboBox's list, full screen on a phone).
html .sapMDialog:not(.sapMActionSheetDialog):not(.sapMBusyDialog-Light), html .sapMPopover {
	background: var(--glass-overlay);
	-webkit-backdrop-filter: blur(var(--glass-overlay-blur)) saturate(180%);
	backdrop-filter: blur(var(--glass-overlay-blur)) saturate(180%);
}
// full screen (a phone's select list, stretched dialogs): opaque, as iOS draws its sheets
html .sapMDialog.sapMDialogStretched:not(.sapMActionSheetDialog):not(.sapMBusyDialog-Light) {
	background: ${t.sheet}; -webkit-backdrop-filter: none; backdrop-filter: none;
}
html .sapMDialog:not(.sapMActionSheetDialog):not(.sapMBusyDialog-Light) > .sapMDialogSection,
html .sapMPopover .sapMPopoverCont { background: transparent; }
html .sapMDialog .sapMPageBgStandard, html .sapMPopover .sapMPageBgStandard { background-color: transparent; }
html .sapMDialog.sapMActionSheetDialog > .sapMDialogSection { background-color: var(--glass-overlay); }
html .sapMPopoverArr::after { background-color: var(--glass-overlay); }
// behind a modal dialog: the page dimmed and slightly blurred (Horizon: black at 20 % opacity,
// which would also fade a blur, hence the colour carries the dimming)
html .sapUiBLy {
	background-color: var(--glass-scrim);
	opacity: 1;
	-webkit-backdrop-filter: blur(6px);
	backdrop-filter: blur(6px);
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
	html .sapMDialog:not(.sapMActionSheetDialog):not(.sapMBusyDialog-Light), html .sapMPopover { background: ${opaque}; }
}

// ---------- segmented buttons, the way Apple draws them ----------
// a quiet track, and the selected segment a raised thumb on it: no outlines, no accent fill
// (Horizon's rules carry up to eight classes, hence !important)
.sapMSegB .sapMSegBBtn .sapMSegBBtnInnerWrapper {
	border-color: transparent !important;
	background-color: ${dark ? "rgba(118, 118, 128, .24)" : "rgba(118, 118, 128, .12)"} !important;
	padding: 2px 0;
}
.sapMSegB .sapMSegBBtn:first-child .sapMSegBBtnInnerWrapper { padding-left: 2px; }
.sapMSegB .sapMSegBBtn.sapMSegBtnLastVisibleButton .sapMSegBBtnInnerWrapper { padding-right: 2px; }
.sapMSegB .sapMSegBBtn .sapMSegBBtnInner {
	border-color: transparent !important;
	border-radius: @sapButton_Segment_BorderCornerRadius !important;
	background: transparent !important;
	color: @sapTextColor !important;
	height: 2rem; line-height: 2rem;
	transition: background-color .2s, box-shadow .2s;
}
.sapMSegB .sapMSegBBtn .sapMSegBBtnInner .sapUiIcon { color: @sapTextColor !important; line-height: 2rem; }
html.sap-desktop .sapMSegB .sapMSegBBtnFocusable:not(.sapMSegBBtnSel):hover .sapMSegBBtnInner {
	background: ${dark ? "rgba(255, 255, 255, .06)" : "rgba(118, 118, 128, .1)"} !important;
}
.sapMSegB .sapMSegBBtn.sapMSegBBtnSel .sapMSegBBtnInner {
	background: ${dark ? "rgba(255, 255, 255, .2)" : "#fff"} !important;
	box-shadow: ${dark ? "0 3px 8px rgba(0, 0, 0, .3)" : "0 3px 8px rgba(0, 0, 0, .12), 0 3px 1px rgba(0, 0, 0, .04)"};
}
// focus: a soft halo around the segment, as macOS draws it, instead of Horizon's solid 2px frame
// (its ::after). Not after a mouse click: UI5 focuses the segment by script on mousedown (so
// :focus-visible matches too) and marks that focus with sapMBtnFocusFromTouch.
.sapMSegBBtnFocusable .sapMSegBBtnInner::after { display: none !important; }
.sapMSegBContentFit .sapMSegBBtn { overflow: visible; }   // room for the halo (the label keeps its own ellipsis)
.sapMSegB .sapMSegBBtnFocusable:focus:not(.sapMBtnFocusFromTouch) .sapMSegBBtnInner {
	box-shadow: 0 0 0 3px fade(@sapContent_FocusColor, 45%) !important;
}
.sapMSegB .sapMSegBBtnFocusable.sapMSegBBtnSel:focus:not(.sapMBtnFocusFromTouch) .sapMSegBBtnInner {
	box-shadow: 0 0 0 3px fade(@sapContent_FocusColor, 45%), ${dark ? "0 3px 8px rgba(0, 0, 0, .3)" : "0 3px 8px rgba(0, 0, 0, .12)"} !important;
}
`;
	if (library === "sap.tnt") return `
// ---------- the side navigation (a ToolPage's aside): a glass pane of its own ----------
// Its background is the list's, which the glass makes transparent (lists sit on a pane); the side
// navigation is the pane, so it gets the frost of the panels, with the glass edge on its side
html .sapTntSideNavigation {
	background: var(--glass-surface);
	-webkit-backdrop-filter: blur(var(--glass-blur)) saturate(170%);
	backdrop-filter: blur(var(--glass-blur)) saturate(170%);
	border-right-color: var(--glass-edge);
}
`;
	return "";
}

const up = (library) => "../".repeat(library.split(".").length + 2); // from <lib>/themes/<theme>/ to the resources root
const fontsCss = await readFile(join(root, "fonts/fonts.css"), "utf8");
const src = join(root, "theme/src");
await rm(src, { recursive: true, force: true });
for (const theme of ui5Themes) {
	const t = tokens(theme.preset, theme.mode);
	for (const library of libraries) {
		const dir = join(src, ...library.split("."), "themes", theme.id);
		await mkdir(dir, { recursive: true });
		const params = `${up(library)}sap/ui/core/themes/${theme.id}/parameters.less`;
		await writeFile(join(dir, "library.source.less"), `${header}

@import "../${theme.extends}/library.source.less";
@import "${library === "sap.ui.core" ? "parameters.less" : params}";
${library === "sap.ui.core" ? '@import "fonts.less";\n' : ""}${extraCss(library, t, theme.mode)}`);
	}
	const core = join(src, "sap/ui/core/themes", theme.id);
	await writeFile(join(core, ".theming"), `${JSON.stringify({ sEntity: "Theme", sId: theme.id, oExtends: theme.extends, sVendor: "Abnamo" }, null, 2)}\n`);
	await writeFile(join(core, "parameters.less"), `${header}

// The ${theme.preset} preset, ${theme.mode}: parameters of SAP's Theming Base Content
${Object.entries(parameters(t, theme.mode)).map(([k, v]) => `@${k}: ${v};`).join("\n")}
`);
	// Lato, as Horizon has its 72 font: in the core theme, the files next to the first theme's CSS
	const fontDir = ui5Themes[0].id === theme.id ? "fonts/" : `../${ui5Themes[0].id}/fonts/`;
	await writeFile(join(core, "fonts.less"), `${header}

// Lato by Łukasz Dziedzic, SIL Open Font License 1.1 (fonts/OFL.txt)
${fontsCss.replace(/^\/\*[^]*?\*\/\n/, "").replaceAll("url(./", `url(${fontDir}`)}`);
	if (fontDir === "fonts/") await cp(join(root, "fonts"), join(core, "fonts"), { recursive: true, filter: (f) => !f.endsWith("fonts.css") });
}
console.log(`generated: ui5-glass-theme.css tokens; theme/src/ (${ui5Themes.map((t) => t.id).join(", ")} for ${libraries.length} libraries)`);
