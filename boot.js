/*! @abnamo/ui5-glass-theme | Apache-2.0 | https://github.com/abnamo/ui5-glass-theme */
// For the CSS layer (ui5-glass-theme.css): UI5 Web Components and pages that don't use the compiled UI5
// themes. A UI5 app with the compiled themes needs no script: it names abnamo_glass(_dark) like any SAP
// theme (data-sap-ui-theme) and switches with sap/ui/core/Theming.setTheme.
// Runs first, in <head>, before UI5 and before anything is drawn:
// - picks SAP Horizon for the system settings (light, dark, high contrast), which the CSS layer recolours,
//   and hands it to OpenUI5/SAPUI5 (window["sap-ui-config"]) and to UI5 Web Components
//   (script[data-ui5-config], when it is already in the page); high contrast is always sap_horizon_hcb
//   or sap_horizon_hcw, as SAP made them;
// - sets data-ui5-glass-mode ("light", "dark", "hc") on <html>;
// - tells UI5 not to draw its own scrollbars while the glass is on (the glass styles them, see
//   ui5-glass-theme.css).
// Nothing is stored. window.ui5GlassTheme.set("teal" | "blue" | null) turns the glass on or off at any
// time; remember the choice yourself if you offer a switch.
(function () {
	"use strict";
	var root = document.documentElement;
	var media = function (query) { return !!(window.matchMedia && window.matchMedia(query).matches); };
	var dark = media("(prefers-color-scheme: dark)");
	var contrast = media("(prefers-contrast: more)") || media("(forced-colors: active)");
	var mode = contrast ? "hc" : dark ? "dark" : "light";
	var horizon = contrast ? (dark ? "sap_horizon_hcb" : "sap_horizon_hcw") : dark ? "sap_horizon_dark" : "sap_horizon";
	root.setAttribute("data-ui5-glass-mode", mode);
	function get() { return root.getAttribute("data-ui5-glass-theme"); }

	// OpenUI5 / SAPUI5 read this when they start (unless the bootstrap tag names a theme itself)
	var config = window["sap-ui-config"] = window["sap-ui-config"] || {};
	if (!config.theme) config.theme = horizon;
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
	}

	window.ui5GlassTheme = { mode: mode, theme: horizon, get: get, set: set };
	set(get());
}());
