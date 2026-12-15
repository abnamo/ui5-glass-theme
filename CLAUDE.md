# @abnamo/ui5-glass-theme

A glass look on top of SAP Horizon (Apache-2.0). Two parts:
- the compiled UI5 themes `abnamo_glass` / `abnamo_glass_dark`, which carry the whole look (parameters plus
  `extraCss` in scripts/generate.js), so an app needs no script or extra stylesheet. They ship as a theme
  library in `resources/`, served at the same `/resources/` as UI5: never through a theme root;
- the UI5 Web Components theme: `resources/UI5/Base/baseLib/<theme>/css_variables.css`, which they load from
  the theme root `/resources/` (their `data-ui5-config`);
- the CSS layer (`ui5-glass-theme.css`) for what variables can't say (the ground, the frost) and pages outside
  UI5. No JavaScript anywhere: system dark and high contrast come from media queries.

## Rules

- Colours live only in `scripts/tokens.js`. `npm run generate` writes them into the CSS layer and `theme/src/`
  (both committed). `npm run build:themes` compiles `resources/` (not committed; `npm test` builds it first).
- Set Theming Base Content parameters in `parameters.less`, never Horizon's CSS. Where Horizon derives a text
  colour with `contrast()` from a background we make transparent, set it explicitly.
- UI5 Tooling must not get framework libraries through package.json; `build-themes.js` copies Horizon's fonts.
- The CSS layer applies only under `html[data-ui5-glass-theme]`. High contrast stays Horizon except the font.
  Semantic colours stay SAP's.
- No `sap_` theme IDs, no SAP logos.
- `fonts/` is generated (`npm run fonts`) and committed.

```sh
oven run --brief npm test
```

CI deploys the demo to Pages and publishes to npm on a push to main when the version is new.
