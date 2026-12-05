// The colours of the theme, in one place. `npm run generate` writes them into
// - ui5-glass-theme.css (the --glass-… tokens of the CSS layer), and
// - theme/src/ (the UI5 theme library: abnamo_glass and abnamo_glass_dark, LESS parameters on top of
//   SAP Horizon, compiled by UI5 Tooling).
// Each preset lists only what differs from blue light (the default); dark builds on light. Presets
// differ in colour only: shapes, glass, blur and font are the same in all of them.

export const presets = {
	blue: {
		light: {
			accent: "#0a6ed1", accentHover: "#0858ab", accentActive: "#064586", accentText: "#0058b8", onAccent: "#fff",
			ground: "#eef2f7", ambient1: "#7cc4ff", ambient2: "#b9a6ff", ambient3: "#7ff0d4", ambientStrength: ".75",
			surface: "rgba(255, 255, 255, .7)", surfaceStrong: "rgba(255, 255, 255, .92)",
			// dialogs and popovers: nearly opaque under a strong blur, so text reads over anything;
			// the scrim dims (and slightly blurs) the page behind a modal dialog
			overlay: "rgba(255, 255, 255, .86)", scrim: "rgba(20, 40, 70, .18)",
			sheet: "#fff", // a full-screen dialog (a phone's select list): opaque, nothing behind it to see
			edge: "rgba(255, 255, 255, .8)", sheen: "rgba(255, 255, 255, .95)",
			shadow: "0 1px 2px rgba(20, 40, 70, .06), 0 8px 32px rgba(20, 40, 70, .10)",
			shadowHover: "0 2px 4px rgba(20, 40, 70, .08), 0 18px 48px rgba(20, 40, 70, .16)",
			scrollbar: "rgba(20, 40, 70, .28)"
		},
		dark: {
			accent: "#1a8cff", accentHover: "#3d9eff", accentActive: "#5cb0ff", accentText: "#6bc0ff",
			ground: "#0b1016", ambient1: "#0b5cad", ambient2: "#4b2fa6", ambient3: "#087a64", ambientStrength: ".6",
			surface: "rgba(28, 36, 46, .55)", surfaceStrong: "rgba(24, 31, 40, .82)",
			overlay: "rgba(26, 33, 42, .9)", scrim: "rgba(0, 0, 0, .45)", sheet: "#1d232a",
			edge: "rgba(255, 255, 255, .09)", sheen: "rgba(255, 255, 255, .14)",
			shadow: "0 1px 2px rgba(0, 0, 0, .3), 0 8px 32px rgba(0, 0, 0, .35)",
			shadowHover: "0 2px 4px rgba(0, 0, 0, .35), 0 18px 48px rgba(0, 0, 0, .5)",
			scrollbar: "rgba(255, 255, 255, .24)"
		}
	},
	teal: {
		light: {
			accent: "#0e8f86", accentHover: "#0b7770", accentActive: "#085f59", accentText: "#0a6f68", // 5.6:1 on white
			ground: "#f5fbfa", ambient1: "#9be8dc", ambient2: "#bfe3ff", ambient3: "#e3f7c8", ambientStrength: ".6",
			scrollbar: "rgba(10, 60, 56, .28)"
		},
		dark: {
			accent: "#2bc3b6", accentHover: "#4fd3c8", accentActive: "#74e0d7", accentText: "#6fdfd4", ground: "#0a1314",
			ambient1: "#0d6b63", ambient2: "#1d4f7a", ambient3: "#3d6b1f", ambientStrength: ".5",
			onAccent: "#04211e" // the bright teal takes dark text (white on it would be 2.4:1)
		}
	}
};

/** The full token set of a preset and mode: blue light, then the preset's light, then (dark) blue dark and the preset's dark. */
export function tokens(preset, mode) {
	const light = { ...presets.blue.light, ...presets[preset].light };
	return mode === "dark" ? { ...light, ...presets.blue.dark, ...presets[preset].dark } : light;
}

/** The compiled UI5 themes: id, preset, mode, and the SAP theme each extends. */
export const ui5Themes = [
	{ id: "abnamo_glass", preset: "teal", mode: "light", extends: "sap_horizon" },
	{ id: "abnamo_glass_dark", preset: "teal", mode: "dark", extends: "sap_horizon_dark" },
	{ id: "abnamo_glass_blue", preset: "blue", mode: "light", extends: "sap_horizon" },
	{ id: "abnamo_glass_blue_dark", preset: "blue", mode: "dark", extends: "sap_horizon_dark" }
];

export const font = `"Lato", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`;
