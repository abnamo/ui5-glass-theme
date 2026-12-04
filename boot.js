/*! ui5-glass-theme | Apache-2.0 | https://github.com/bkrrrr/ui5-glass-theme */
// Runs first, in <head>, before UI5 and before anything is drawn:
// - picks the Horizon theme that matches the system settings (light, dark, high contrast) and
//   hands it to OpenUI5 (window["sap-ui-config"]) and to UI5 Web Components (script[data-ui5-config],
//   when it is already in the page);
// - sets data-ui5-glass-mode ("light", "dark", "hc") on <html>;
// - keeps the system's own scrollbars while the glass is on.
// Nothing is stored. window.ui5GlassTheme.set("teal" | "blue" | null) turns the glass on or off at
// any time; remember the choice yourself if you offer a switch.
(function () {
	"use strict";
	var root = document.documentElement;
	var media = function (query) { return !!(window.matchMedia && window.matchMedia(query).matches); };
	var dark = media("(prefers-color-scheme: dark)");
	var contrast = media("(prefers-contrast: more)") || media("(forced-colors: active)");
	var mode = contrast ? "hc" : dark ? "dark" : "light";
	var theme = contrast ? (dark ? "sap_horizon_hcb" : "sap_horizon_hcw") : dark ? "sap_horizon_dark" : "sap_horizon";
	root.setAttribute("data-ui5-glass-mode", mode);

	// OpenUI5 / SAPUI5 read this when they start (unless the bootstrap tag names a theme itself)
	var config = window["sap-ui-config"] = window["sap-ui-config"] || {};
	if (!config.theme) config.theme = theme;
	// UI5 Web Components: their configuration script, if it comes before this one
	var webComponents = document.querySelector("script[data-ui5-config]");
	if (webComponents) {
		var settings = JSON.parse(webComponents.textContent || "{}");
		settings.theme = theme;
		webComponents.textContent = JSON.stringify(settings);
	}

	var NATIVE_SCROLLBARS = ["sapUiNativeScrollbars", "ui5-content-native-scrollbars"];
	function set(preset) {
		if (preset) root.setAttribute("data-ui5-glass-theme", preset);
		else root.removeAttribute("data-ui5-glass-theme");
		for (var i = 0; i < NATIVE_SCROLLBARS.length; i++) root.classList.toggle(NATIVE_SCROLLBARS[i], !!preset);
	}
	function get() { return root.getAttribute("data-ui5-glass-theme"); }
	set(get());

	window.ui5GlassTheme = { mode: mode, theme: theme, get: get, set: set };
}());
