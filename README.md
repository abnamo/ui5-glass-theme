# @abnamo/ui5-glass-theme

A glass theme for **SAPUI5 / OpenUI5** apps and **UI5 Web Components**: frosted surfaces over a soft coloured ground, built on SAP Horizon. Light, dark and high contrast, switchable at runtime.

![Teal, light](docs/light-teal.png)

| Blue, dark | Plain SAP Horizon (switched off) |
|---|---|
| ![Blue, dark](docs/dark-blue.png) | ![SAP Horizon](docs/horizon.png) |

## What's in it

**The UI5 themes `abnamo_glass` and `abnamo_glass_dark`**, built the way SAP builds custom themes:
- A theme library for UI5 Tooling (`theme/`). Per library, a `library.source.less` imports SAP Horizon's and sets the parameters of SAP's Theming Base Content again (brand colour, buttons, links, fields, radii, surfaces, font). Everything Horizon derives from them follows.
- `abnamo_glass` extends `sap_horizon`, and `abnamo_glass_dark` extends `sap_horizon_dark`.
- Compiled into `themes/UI5/`: `library.css`, `library-RTL.css` and `library-parameters.json` for 11 libraries (sap.m, sap.f, sap.ui.core, sap.ui.layout, sap.ui.table, sap.uxap, sap.ui.mdc and more).
- UI5 loads them from a theme root like any SAP theme. `Theming.setTheme`, `Parameters.get` and the theme parameters in your own CSS all work.

**The CSS layer `ui5-glass-theme.css`**: the same look as CSS variables over Horizon (`--sapBrandColor`, …).
- It adds what a UI5 theme can't: the coloured ground behind the page, frosted glass (`backdrop-filter`) on headers, panels and tiles, and calm scrollbars.
- It is also how **UI5 Web Components** get the look, since they take their theme from CSS variables.

Use both in an OpenUI5/SAPUI5 app; `boot.js` connects them.

- **Light, dark and high contrast** follow the system settings. High contrast is SAP's own `sap_horizon_hcb`/`hcw`, untouched.
- **"Reduce transparency" and "reduce motion"** in the system settings turn the glass and the drifting ground off.
- **Scrollbars:** UI5 replaces the thin overlay scrollbars of macOS, Safari and Chromium with a classic grey bar. With the theme on, you get the system's own again.
- **Lato** is the theme's font (SIL Open Font License), as 72 is Horizon's.

## Use it

```sh
npm install @abnamo/ui5-glass-theme
```

Serve the package's files with your app (below as `ui5-glass-theme/`), then in `<head>`, before UI5:

```html
<html data-ui5-glass-theme="teal" data-ui5-glass-theme-root="ui5-glass-theme/themes/UI5/">
<head>
  <link rel="stylesheet" href="ui5-glass-theme/fonts/fonts.css">
  <link rel="stylesheet" href="ui5-glass-theme/ui5-glass-theme.css">
  <link rel="stylesheet" href="ui5-glass-theme/openui5.css">   <!-- OpenUI5/SAPUI5 apps -->
  <script src="ui5-glass-theme/boot.js"></script>
  <script id="sap-ui-bootstrap" src="resources/sap-ui-core.js" …></script>   <!-- without data-sap-ui-theme -->
```

`boot.js` picks the theme for the system settings and hands it to UI5 (`window["sap-ui-config"]`: `theme` and `themeRoots`):

| `data-ui5-glass-theme` | Light | Dark | High contrast |
|---|---|---|---|
| `teal` | `abnamo_glass` | `abnamo_glass_dark` | `sap_horizon_hcw` / `hcb` |
| `blue` (CSS layer only) | `sap_horizon` | `sap_horizon_dark` | `sap_horizon_hcw` / `hcb` |
| none | `sap_horizon` | `sap_horizon_dark` | `sap_horizon_hcw` / `hcb` |

Without `data-ui5-glass-theme-root`, `teal` is Horizon recoloured by the CSS layer alone. UI5 Web Components get the Horizon theme through their `script[data-ui5-config]` when it comes before `boot.js`, and the CSS layer recolours it.

### The themes alone, the SAP way

The compiled themes work without the CSS layer, in any UI5 app, like a theme from SAP's Theme Designer:

```html
<script id="sap-ui-bootstrap" src="resources/sap-ui-core.js"
  data-sap-ui-theme="abnamo_glass"
  data-sap-ui-theme-roots='{"abnamo_glass": "/ui5-glass-theme/themes/UI5/", "abnamo_glass_dark": "/ui5-glass-theme/themes/UI5/"}'>
</script>
```

Or for a running app, in the URL: `?sap-theme=abnamo_glass@/ui5-glass-theme/themes` (UI5 adds `UI5/` itself). Or copy `themes/UI5/sap/` into your app's `resources/`, and no theme root is needed. Without the CSS layer you get the colours, shapes and font, but no ground and no frosted glass.

### A switch

```js
ui5GlassTheme.set("teal");   // on (or "blue")
ui5GlassTheme.set(null);     // off: plain SAP Horizon
ui5GlassTheme.get();         // "teal" | "blue" | null
ui5GlassTheme.theme;         // the UI5 theme in use, e.g. "abnamo_glass"
```

When UI5 is already running, `set` switches through UI5's own `Theming.setTheme`. Nothing is stored. To remember the user's choice, keep it yourself (`localStorage`) and apply it before `boot.js`:

```html
<script>document.documentElement.dataset.ui5GlassTheme = localStorage.glass ?? "teal";</script>
```

### Your own colours

**CSS layer only:** override the tokens. Everything else is derived from them.

```css
html[data-ui5-glass-theme="brand"] {
  --glass-accent: #8a3ffc; --glass-accent-hover: #7432e0; --glass-accent-active: #5f27bd;
  --glass-accent-text: #6929c4; --glass-ground: #f7f5fc;
  --glass-ambient-1: #d4bbff; --glass-ambient-2: #bae6ff; --glass-ambient-3: #ffd6e8;
}
html[data-ui5-glass-theme="brand"][data-ui5-glass-mode="dark"] { --glass-accent: #a56eff; /* … */ }
```

**Your own compiled theme:** fork the repo and change the colours in `scripts/tokens.js` (one place for both the CSS layer and the UI5 themes) and the theme IDs in `ui5Themes`. Then:

```sh
npm run generate       # writes the tokens into ui5-glass-theme.css and the LESS sources into theme/src/
npm run build:themes   # UI5 Tooling compiles them into themes/UI5/
```

Your own elements get the material with `class="ui5-glass"` (or `ui5-glass-strong` for bars and popovers).

| File | For |
|---|---|
| `themes/UI5/` | The compiled UI5 themes `abnamo_glass` and `abnamo_glass_dark`: a theme root |
| `theme/` | Their sources: a UI5 Tooling theme library (`ui5.yaml`, `src/`) |
| `ui5-glass-theme.css` | The CSS layer: tokens, Horizon parameters, ground, scrollbars, `.ui5-glass` |
| `openui5.css` | OpenUI5/SAPUI5 (sap.m, sap.f): page headers, panels, tiles and cards as glass |
| `boot.js` | Light, dark or high contrast for UI5, the theme roots, and the switch |
| `fonts/` | Lato, regular, italic and bold, Latin and Latin Extended |

## Browser support

The latest Chrome, Edge, Safari and Firefox. The glass needs `backdrop-filter`; where it is missing, the surfaces become nearly opaque instead. Tested with OpenUI5 1.154 and UI5 Web Components 2.

## Demo

**Live: [abnamo.github.io/ui5-glass-theme](https://abnamo.github.io/ui5-glass-theme/)** (`?glass=blue` or `?glass=off` in the address; your system's dark mode applies). Locally:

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
