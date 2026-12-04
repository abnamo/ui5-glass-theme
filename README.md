# ui5-glass-theme

A glass theme for **SAPUI5 / OpenUI5** apps and **UI5 Web Components**: frosted surfaces over a soft coloured ground, built on SAP Horizon. Just CSS, switchable at runtime, with no theme build and no Theme Designer.

![Teal, light](docs/light-teal.png)

| Blue, dark | Plain SAP Horizon (switched off) |
|---|---|
| ![Blue, dark](docs/dark-blue.png) | ![SAP Horizon](docs/horizon.png) |

## How it works

SAP Horizon reads its colours, radii and fonts from CSS variables (`--sapBrandColor`, `--sapButton_Emphasized_Background`, …), the same parameters SAP's Theme Designer writes. This package sets some of them from a handful of tokens (`--glass-accent`, `--glass-ground`, `--glass-surface`, …), puts a soft coloured ground behind the page, and makes the page's own backgrounds transparent, so panels, tiles and headers become frosted glass over it.

Your controls stay the standard ones. Turn the theme off and it is plain Horizon again.

- **Light, dark and high contrast** follow the system settings. In high contrast, Horizon stays exactly as SAP made it.
- **"Reduce transparency" and "reduce motion"** in the system settings turn the glass and the drifting ground off.
- **Scrollbars:** UI5 replaces the thin overlay scrollbars of macOS, Safari and Chromium with a classic grey bar. With the theme on, you get the system's own again.
- **Lato** is included (SIL Open Font License), with its bold under the separate family name Horizon expects.

## Use it

```sh
npm install ui5-glass-theme
```

Serve the package's files with your app, then in `<head>`, before UI5:

```html
<html data-ui5-glass-theme="teal">   <!-- or "blue"; no attribute = plain Horizon -->
<head>
  <link rel="stylesheet" href="ui5-glass-theme/fonts/fonts.css">
  <link rel="stylesheet" href="ui5-glass-theme/ui5-glass-theme.css">
  <link rel="stylesheet" href="ui5-glass-theme/openui5.css">   <!-- OpenUI5/SAPUI5 apps only -->
  <script src="ui5-glass-theme/boot.js"></script>
  <script id="sap-ui-bootstrap" src="resources/sap-ui-core.js" …></script>   <!-- without data-sap-ui-theme -->
```

`boot.js` picks the Horizon theme for the system settings (`sap_horizon`, `sap_horizon_dark`, `sap_horizon_hcb` or `sap_horizon_hcw`):
- It hands the theme to OpenUI5 through `window["sap-ui-config"]`, and to UI5 Web Components through their `script[data-ui5-config]` when that comes before it.
- It sets `data-ui5-glass-mode` on `<html>`.

Without `boot.js`, the CSS still follows the system's dark setting.

| File | For |
|---|---|
| `ui5-glass-theme.css` | Everything: tokens, Horizon parameters, ground, scrollbars, the `.ui5-glass` class for your own elements |
| `openui5.css` | OpenUI5/SAPUI5 (sap.m, sap.f): page headers, panels, tiles and cards as glass |
| `boot.js` | Light, dark or high contrast for UI5, and the switch |
| `fonts/` | Lato, regular, italic and bold, Latin and Latin Extended |

### A switch

```js
ui5GlassTheme.set("teal");   // on (or "blue")
ui5GlassTheme.set(null);     // off: plain SAP Horizon
ui5GlassTheme.get();         // "teal" | "blue" | null
```

Nothing is stored. To remember the user's choice, keep it yourself (`localStorage`) and apply it before UI5 starts:

```html
<script>document.documentElement.dataset.ui5GlassTheme = localStorage.glass ?? "teal";</script>
```

### Your own colours

Override the tokens. Everything else is derived from them:

```css
html[data-ui5-glass-theme="brand"] {
  --glass-accent: #8a3ffc; --glass-accent-hover: #7432e0; --glass-accent-active: #5f27bd;
  --glass-accent-text: #6929c4; --glass-ground: #f7f5fc;
  --glass-ambient-1: #d4bbff; --glass-ambient-2: #bae6ff; --glass-ambient-3: #ffd6e8;
}
html[data-ui5-glass-theme="brand"][data-ui5-glass-mode="dark"] { --glass-accent: #a56eff; /* … */ }
```

Your own elements get the material with `class="ui5-glass"` (or `ui5-glass-strong` for bars and popovers).

## Browser support

The latest Chrome, Edge, Safari and Firefox. The glass needs `backdrop-filter`; where it is missing, the surfaces become nearly opaque instead. Tested with OpenUI5 1.154 and UI5 Web Components 2.

## Demo

```sh
npm run demo   # http://localhost:4300/demo/  (OpenUI5 from SAP's CDN)
```

## Who makes it

[ArchSoft](https://archsoft.de), an SAP consultancy. The theme dresses [Abnamo](https://abnamo.de), which runs acceptance tests for SAP Fiori apps in your CI. Issues and pull requests are welcome.

## License

Apache-2.0 (LICENSE). Lato: SIL Open Font License 1.1 (`fonts/OFL.txt`).

SAP, SAPUI5 and SAP Fiori are trademarks or registered trademarks of SAP SE in Germany and other countries. OpenUI5 and UI5 Web Components are open source under the Apache License 2.0. This project is independent and is not affiliated with, endorsed by or a partner of SAP SE.
