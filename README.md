# @abnamo/ui5-glass-theme

A glass theme for **SAPUI5 / OpenUI5**: frosted surfaces over a soft coloured ground, built on SAP Horizon. UI5 themes in two colours, compiled the way SAP builds custom themes: `abnamo_glass` and `abnamo_glass_dark` in teal, `abnamo_glass_blue` and `abnamo_glass_blue_dark` in blue.

**Live demo: [abnamo.github.io/ui5-glass-theme](https://abnamo.github.io/ui5-glass-theme/)** (your system's dark mode applies).

## What's in it

- **`resources/`**: the compiled themes for 11 libraries (sap.m, sap.f, sap.ui.core, sap.ui.layout, sap.ui.table, sap.uxap, sap.ui.mdc and more), in the layout of UI5's own resources: `sap/m/themes/abnamo_glass/library.css` next to where SAP's `sap/m/themes/sap_horizon/` is. Per library and theme `library.css`, `library-RTL.css`, `library-parameters.json`, and the fonts. UI5 loads them like any SAP theme, so `Theming.setTheme`, `Parameters.get` and theme parameters in your own CSS all work.
- **How they are built:** the light themes extend `sap_horizon`, the dark ones `sap_horizon_dark`. Per library, a `library.source.less` imports Horizon's and sets the parameters of SAP's Theming Base Content again (brand colour, buttons, links, fields, radii, surfaces, font), so everything Horizon derives from them follows. On top comes custom CSS, as in a Theme Designer theme, for what parameters can't say:
  - the coloured ground behind the page;
  - frosted glass (`backdrop-filter`) on page headers, panels, tiles and cards;
  - segmented buttons drawn the way Apple draws them;
  - a thin, soft scrollbar instead of UI5's grey bar, the same whatever "show scroll bars" says.
- **System settings:** "reduce motion" turns the drifting ground off. "Reduce transparency" is not followed, so the branding looks the same on every system. High contrast stays SAP's own `sap_horizon_hcb` and `sap_horizon_hcw`.
- **Lato** is the theme's font (SIL Open Font License), as 72 is Horizon's.
- **Colours:** the brand goes into the accent (buttons, links, selection, focus). Semantic colours (error, warning, success) and chart colours stay SAP's.

## Use it
**NPM: [link](https://www.npmjs.com/package/@abnamo/ui5-glass-theme)**
```sh
npm install @abnamo/ui5-glass-theme
```

### In a UI5 app

The themes are a theme library like SAP's own. Serve the package's `resources/` at the same `/resources/` as OpenUI5 or SAPUI5 (both folders under one URL: a request the theme doesn't have goes to UI5's), and name the theme:

```html
<script id="sap-ui-bootstrap" src="resources/sap-ui-core.js"
  data-sap-ui-theme="abnamo_glass">
</script>
```

No theme root, no stylesheet, no script: `?sap-ui-theme=abnamo_glass_dark` in the URL works as for any SAP theme. Switch at runtime with UI5's own API, for example to follow the system's dark mode:

```js
sap.ui.require(["sap/ui/core/Theming"], (Theming) => {
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const apply = () => Theming.setTheme(dark.matches ? "abnamo_glass_dark" : "abnamo_glass");
  apply();
  dark.addEventListener("change", apply);
});
```

For blue, the same with `abnamo_glass_blue` and `abnamo_glass_blue_dark`.

Why not a theme root (`data-sap-ui-theme-roots`)? UI5 treats a custom theme with a theme root as one from a theming service and logs "UI5 theming lifecycle requires valid version information when a theming service is active" on every start, before its version information has loaded.

### With UI5 Web Components

UI5 Web Components load a custom theme themselves, in the format UI Theme Designer exports. The package has one per theme in `resources/UI5/Base/baseLib/<theme>/css_variables.css`, with the same parameters as the UI5 themes. Name the theme and its theme root in their configuration:

```html
<script data-ui5-config type="application/json">{ "theme": "abnamo_glass", "themeRoot": "/resources/" }</script>
```

or in the URL, `?sap-ui-theme=abnamo_glass_dark@/resources/`. At runtime: `setTheme` from `@ui5/webcomponents-base/dist/config/Theme.js`. The components take their own styles from the SAP theme the glass extends (`sap_horizon`, `sap_horizon_dark`), so import their theme assets as for any theme but `sap_horizon`: `import "@ui5/webcomponents/dist/Assets.js"` (or `Assets-fetch.js` without a bundler). A theme root on another origin also needs `<meta name="sap-allowed-theme-origins" content="https://…">`. Parameters can't carry a blur: for the frost of their popovers and dialogs (a menu, a select's list, the suggestions), import `@abnamo/ui5-glass-theme/webcomponents.js` once next to the components; it adds it inside them with their API for custom styles (`addCustomCSS`). For the coloured ground behind the page, add the CSS layer (below).

### In a launchpad

A launchpad's own resources can't be extended, so there a custom theme comes from the platform's theming service, as SAP intends for custom themes: deploy the package's `resources/` where the launchpad can reach it, for example as a static app, and make the themes available in your platform's theme settings with that URL as the theme root. Each user can then pick light or dark like any SAP theme.

So far the themes have been tested in standalone UI5 apps, not yet in an SAP launchpad. Reports are welcome.

### Your own colours

Fork the repo and change the colours in `scripts/tokens.js`, and the theme IDs in `ui5Themes`. Then:

```sh
npm run generate       # the LESS sources into theme/src/
npm run build:themes   # UI5 Tooling compiles them into resources/
```

## For pages outside UI5: the CSS layer

What parameters can't express (the coloured ground behind the page, the frost on surfaces), and the look on plain web pages, comes as a stylesheet over Horizon. A UI5 app with the compiled theme doesn't need this. No script: the system's dark mode and high contrast apply through media queries.

| File | For |
|---|---|
| `ui5-glass-theme.css` | The look as CSS: it sets Horizon's `--sap…` parameters and adds the ground, the glass material (`class="ui5-glass"` for panels, `"ui5-glass-overlay"` for your own menus and popovers) and the scrollbars. On with `<html data-ui5-glass-theme="teal">` (or `"blue"`); without the attribute nothing applies. |
| `fonts/fonts.css` | Lato |
| `openui5.css` | Only for a UI5 app that uses the CSS layer instead of the compiled theme |

`class="sapUiNativeScrollbars ui5-content-native-scrollbars"` on `<html>` turns UI5's own scrollbars off, so the glass draws them. To force light or dark regardless of the system, add `data-ui5-glass-mode="light"` or `"dark"`.

```html
<html data-ui5-glass-theme="teal" class="sapUiNativeScrollbars ui5-content-native-scrollbars">
<head>
  <link rel="stylesheet" href="ui5-glass-theme/fonts/fonts.css">
  <link rel="stylesheet" href="ui5-glass-theme/ui5-glass-theme.css">
```

Your own colours on the CSS layer: override the tokens.

```css
html[data-ui5-glass-theme="brand"] {
  --glass-accent: #8a3ffc; --glass-accent-hover: #7432e0; --glass-accent-active: #5f27bd;
  --glass-accent-text: #6929c4; --glass-ground: #f7f5fc;
  --glass-ambient-1: #d4bbff; --glass-ambient-2: #bae6ff; --glass-ambient-3: #ffd6e8;
}
```

## Run the demo locally

```sh
npm run build:themes
npm run demo   # http://localhost:4300/demo/  (OpenUI5 from @abnamo/openui5, the themes in the same /resources/)
```

## Who makes it

[Abnamo](https://abnamo.de) runs acceptance tests for SAP Fiori apps in your CI, and wears this theme. It's made by [ArchSoft](https://archsoft.de), an SAP consultancy. Issues and pull requests are welcome.

## License

Apache-2.0 (LICENSE). Lato: SIL Open Font License 1.1 (`fonts/OFL.txt`).

The compiled themes in `resources/` contain SAP Horizon's CSS and fonts (72, SAP icons) from OpenUI5, (c) SAP SE or an SAP affiliate company, Apache-2.0. See NOTICE.

SAP, SAPUI5 and SAP Fiori are trademarks or registered trademarks of SAP SE in Germany and other countries. OpenUI5 and UI5 Web Components are open source under the Apache License 2.0. This project is independent and is not affiliated with, endorsed by or a partner of SAP SE.
