# @abnamo/ui5-glass-theme

A glass look on top of SAP Horizon (Apache-2.0). Two parts:
- the compiled UI5 themes `abnamo_glass` / `abnamo_glass_dark`, which carry the whole look (parameters plus
  `extraCss` in scripts/generate.js), so an app needs no script or extra stylesheet;
- the CSS layer (`ui5-glass-theme.css`, optional `boot.js`) for UI5 Web Components and pages outside UI5.

## Rules

- Colours live only in `scripts/tokens.js`. `npm run generate` writes them into the CSS layer and `theme/src/`
  (both committed). `npm run build:themes` compiles `themes/UI5/` (not committed).
- Set Theming Base Content parameters in `parameters.less`, never Horizon's CSS. Where Horizon derives a text
  colour with `contrast()` from a background we make transparent, set it explicitly.
- UI5 Tooling must not get framework libraries through package.json; `build-themes.js` copies Horizon's fonts.
- The CSS layer applies only under `html[data-ui5-glass-theme]`. High contrast stays Horizon except the font.
  Semantic colours stay SAP's.
- No `sap_` theme IDs, no SAP logos.
- `fonts/` is generated (`npm run fonts`) and committed.

```sh
oven run -- sh -c "npm ci && npm run build:themes && npx playwright test"
```

CI deploys the demo to Pages and publishes to npm on a push to main when the version is new.
