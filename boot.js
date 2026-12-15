/*! @abnamo/ui5-glass-theme | Apache-2.0 | https://github.com/abnamo/ui5-glass-theme */
// Runs first, in <head>, before UI5 and before anything is drawn:
// - picks the UI5 theme for the system settings (light, dark, high contrast) and the glass, and
//   hands it to OpenUI5/SAPUI5 (window["sap-ui-config"]) and to UI5 Web Components
//   (script[data-ui5-config], when it is already in the page):
//     with the compiled themes (<html data-ui5-glass-theme-root>): "teal" abnamo_glass(_dark),
//       "blue" abnamo_glass_blue(_dark), UI5 themes in their own right;
//     otherwise: sap_horizon or sap_horizon_dark, and the CSS layer recolours it;
//     high contrast: always sap_horizon_hcb or sap_horizon_hcw, as SAP made them;
// - sets data-ui5-glass-mode ("light", "dark", "hc") on <html>;
// - tells UI5 not to draw its own scrollbars while the glass is on (the glass styles them, see
//   ui5-glass-theme.css).
// Nothing is stored. window.ui5GlassTheme.set("teal" | "blue" | null) turns the glass on or off at
// any time, through UI5's own Theming.setTheme where a compiled theme applies; remember the choice
// yourself if you offer a switch.
(function () {
	"use strict";
	var root = document.documentElement;
	var media = function (query) { return !!(window.matchMedia && window.matchMedia(query).matches); };
	var dark = media("(prefers-color-scheme: dark)");
	var contrast = media("(prefers-contrast: more)") || media("(forced-colors: active)");
	var mode = contrast ? "hc" : dark ? "dark" : "light";
	var horizon = contrast ? (dark ? "sap_horizon_hcb" : "sap_horizon_hcw") : dark ? "sap_horizon_dark" : "sap_horizon";
	root.setAttribute("data-ui5-glass-mode", mode);

	// the compiled themes: where they are (a theme root; "" = the app's own resources/)
	var themeRoot = root.getAttribute("data-ui5-glass-theme-root");
	var COMPILED = { teal: "abnamo_glass", blue: "abnamo_glass_blue" };
	function ui5Theme(preset) {
		var compiled = themeRoot !== null && !contrast && COMPILED[preset];
		return compiled ? compiled + (dark ? "_dark" : "") : horizon;
	}
	function get() { return root.getAttribute("data-ui5-glass-theme"); }
	var theme = ui5Theme(get());

	// OpenUI5 / SAPUI5 read this when they start (unless the bootstrap tag names a theme itself)
	var config = window["sap-ui-config"] = window["sap-ui-config"] || {};
	// UI5 starts with the standard theme when the glass is a compiled theme with a theme root: UI5 logs an error
	// when such a theme is applied before its version info (sap-ui-version.json) has loaded. ui5GlassStart (below)
	// applies the glass once the version info is there.
	var startup = themeRoot !== null && theme !== horizon ? horizon : theme;
	if (!config.theme) config.theme = startup;
	if (themeRoot) {
		config.themeRoots = config.themeRoots || {};
		for (var preset in COMPILED) {
			config.themeRoots[COMPILED[preset]] = themeRoot;
			config.themeRoots[COMPILED[preset] + "_dark"] = themeRoot;
		}
	}
	// UI5 Web Components: their configuration script, if it comes before this one. They take the
	// Horizon theme; the CSS layer recolours it (SAP's documented way for web components).
	var webComponents = document.querySelector("script[data-ui5-config]");
	if (webComponents) {
		var settings = JSON.parse(webComponents.textContent || "{}");
		settings.theme = horizon;
		webComponents.textContent = JSON.stringify(settings);
	}

	var NATIVE_SCROLLBARS = ["sapUiNativeScrollbars", "ui5-content-native-scrollbars"];
	function set(preset) {
		if (preset) root.setAttribute("data-ui5-glass-theme", preset);
		else root.removeAttribute("data-ui5-glass-theme");
		for (var i = 0; i < NATIVE_SCROLLBARS.length; i++) root.classList.toggle(NATIVE_SCROLLBARS[i], !!preset);
		var next = ui5Theme(preset);
		if (next !== api.theme) {
			api.theme = next;
			// UI5 already running: switch through its public Theming API
			var sap = window.sap;
			if (sap && sap.ui && sap.ui.require) sap.ui.require(["sap/ui/core/Theming"], function (Theming) { Theming.setTheme(next); });
		}
	}

	var api = window.ui5GlassTheme = { mode: mode, theme: theme, get: get, set: set };
	set(get());

	/**
	 * The app's on-init function (data-sap-ui-on-init="ui5GlassStart", in place of ComponentSupport): applies the
	 * glass once UI5's version info has loaded, then runs ComponentSupport as the app would have.
	 */
	window.ui5GlassStart = function () {
		var sap = window.sap;
		sap.ui.require(["sap/ui/VersionInfo", "sap/ui/core/Theming"], function (VersionInfo, Theming) {
			VersionInfo.load().then(function () {
				if (api.theme !== startup) Theming.setTheme(api.theme);
				sap.ui.require(["sap/ui/core/ComponentSupport"]);
			});
		});
	};
}());
