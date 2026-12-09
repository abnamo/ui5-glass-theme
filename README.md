# @abnamo/ui5-glass-theme

A glass theme for **SAPUI5 / OpenUI5**: frosted surfaces over a soft coloured ground, built on SAP Horizon. UI5 themes in two colours, compiled the way SAP builds custom themes: `abnamo_glass` and `abnamo_glass_dark` in teal, `abnamo_glass_blue` and `abnamo_glass_blue_dark` in blue. Teal and blue differ in colour only. An app or a launchpad needs nothing but the theme: no script, no extra stylesheet.

![abnamo_glass](docs/light.png)

| abnamo_glass_dark | abnamo_glass_blue | The same app in SAP Horizon, for comparison |
|---|---|---|
| ![abnamo_glass_dark](docs/dark.png) | ![abnamo_glass_blue](docs/blue.png) | ![sap_horizon](docs/horizon.png) |

**Live demo: [abnamo.github.io/ui5-glass-theme](https://abnamo.github.io/ui5-glass-theme/)** (your system's dark mode applies).

## What's in it

- **`themes/UI5/`**: the compiled themes for 11 libraries (sap.m, sap.f, sap.ui.core, sap.ui.layout, sap.ui.table, sap.uxap, sap.ui.mdc and more): `library.css`, `library-RTL.css`, `library-parameters.json`, and the fonts. UI5 loads them like any SAP theme, so `Theming.setTheme`, `Parameters.get` and theme parameters in your own CSS all work.
- **How they are built:** the light themes extend `sap_horizon`, the dark ones `sap_horizon_dark`. Per library, a `library.source.less` imports Horizon's and sets the parameters of SAP's Theming Base Content again (brand colour, buttons, links, fields, radii, surfaces, font), so everything Horizon derives from them follows. On top comes custom CSS, as in a Theme Designer theme, for what parameters can't say:
  - the coloured ground behind the page;
  - frosted glass (`backdrop-filter`) on page headers, panels, tiles and cards;
  - segmented buttons drawn the way Apple draws them;
  - a thin, soft scrollbar instead of UI5's grey bar, the same whatever "show scroll bars" says.
- **System settings:** "reduce motion" turns the drifting ground off. "Reduce transparency" is not followed, so the branding looks the same on every system. High contrast stays SAP's own `sap_horizon_hcb` and `sap_horizon_hcw`.
- **Lato** is the theme's font (SIL Open Font License), as 72 is Horizon's.
- **Colours:** the brand goes into the accent (buttons, links, selection, focus). Semantic colours (error, warning, success) and chart colours stay SAP's.

## Use it

```sh
npm install @abnamo/ui5-glass-theme
```

Serve `themes/UI5/` from the package at some URL; below that's `/ui5-glass-theme/themes/UI5/`.

### In a UI5 app

```html
<script id="sap-ui-bootstrap" src="resources/sap-ui-core.js"
  data-sap-ui-theme="abnamo_glass"
  data-sap-ui-theme-roots='{"abnamo_glass": "/ui5-glass-theme/themes/UI5/", "abnamo_glass_dark": "/ui5-glass-theme/themes/UI5/"}'>
</script>
```

For blue, the same with `abnamo_glass_blue` and `abnamo_glass_blue_dark`.

Or copy `themes/UI5/sap/` into your app's `resources/`; then no theme root is needed.

### In a launchpad

The launchpad loads the theme the same way. You don't add code to it, only a theme root:

- **To try it**, add `?sap-theme=abnamo_glass@/ui5-glass-theme/themes` to the launchpad's URL. UI5 adds `UI5/` itself.
- **For your users**, deploy `themes/UI5/` where the launchpad can reach it, for example as a static app. Then make the themes available in your platform's theme settings, with that URL as the theme root. Each user can then pick light or dark like any SAP theme.

So far the themes have been tested in standalone UI5 apps, not yet in an SAP launchpad. Reports are welcome.

### Your own colours

Fork the repo and change the colours in `scripts/tokens.js`, and the theme IDs in `ui5Themes`. Then:

```sh
npm run generate       # the LESS sources into theme/src/
npm run build:themes   # UI5 Tooling compiles them into themes/UI5/
```

## For pages outside UI5: the CSS layer

UI5 Web Components and plain web pages can't load a compiled UI5 theme. For them, the package has the same look as CSS variables over Horizon. A UI5 app doesn't need this.

| File | For |
|---|---|
| `ui5-glass-theme.css` | The look as CSS: it sets Horizon's `--sap…` parameters and adds the ground, the glass material (`class="ui5-glass"`) and the scrollbars. On with `<html data-ui5-glass-theme="teal">` (or `"blue"`); without the attribute nothing applies. |
| `fonts/fonts.css` | Lato |
| `openui5.css` | Only for a UI5 app that uses the CSS layer instead of the compiled theme |
| `boot.js` | Optional, for a standalone page: picks light, dark or high contrast from the system settings before UI5 starts, and offers a switch (`ui5GlassTheme.set("teal" \| null)`). It stores nothing. |

```html
<html data-ui5-glass-theme="teal">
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

## Browser support

The latest Chrome, Edge, Safari and Firefox. The glass needs `backdrop-filter`; where it is missing, the surfaces become opaque instead. Tested with OpenUI5 1.154 and UI5 Web Components 2.

## Run the demo locally

```sh
npm run build:themes
npm run demo   # http://localhost:4300/demo/  (OpenUI5 from SAP's CDN)
```

## Who makes it

[Abnamo](https://abnamo.de) runs acceptance tests for SAP Fiori apps in your CI, and wears this theme. It's made by [ArchSoft](https://archsoft.de), an SAP consultancy. Issues and pull requests are welcome.

## License

Apache-2.0 (LICENSE). Lato: SIL Open Font License 1.1 (`fonts/OFL.txt`).

The compiled themes in `themes/UI5/` contain SAP Horizon's CSS and fonts (72, SAP icons) from OpenUI5, (c) SAP SE or an SAP affiliate company, Apache-2.0. See NOTICE.

SAP, SAPUI5 and SAP Fiori are trademarks or registered trademarks of SAP SE in Germany and other countries. OpenUI5 and UI5 Web Components are open source under the Apache License 2.0. This project is independent and is not affiliated with, endorsed by or a partner of SAP SE.
