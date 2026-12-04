# @abnamo/ui5-glass-theme

Open source (Apache-2.0): a glass look on top of SAP Horizon for OpenUI5/SAPUI5 and UI5 Web Components. Two parts: the compiled UI5 themes `abnamo_glass` / `abnamo_glass_dark` (a UI5 Tooling theme library, the SAP way), which carry the whole look themselves (parameters plus custom CSS from `extraCss` in scripts/generate.js), so an app or launchpad needs no script and no extra stylesheet; and the CSS layer (`ui5-glass-theme.css`, optional `boot.js`) for UI5 Web Components and pages outside UI5.

- Colours live in `scripts/tokens.js` only. `npm run generate` writes them into `ui5-glass-theme.css` (between the "generated" markers) and `theme/src/` (both committed). `npm run build:themes` compiles `themes/UI5/` (not committed; built in CI and by `prepack`).
- The theme sources set parameters of SAP's Theming Base Content in `parameters.less`, never Horizon's CSS. Text colours that Horizon derives with `contrast()` from a background we make transparent must be set explicitly (else light text on light glass).
- Horizon's fonts (icons, 72) are copied into the theme by `build-themes.js`; UI5 Tooling must not get framework libraries through package.json.
- Everything in the CSS layer is scoped to `html[data-ui5-glass-theme]`; without the attribute nothing may apply (plain Horizon). High contrast (`data-ui5-glass-mode="hc"`) stays Horizon as SAP made it, except the font.
- Semantic colours (Information, Success, Warning, Error, charts) stay SAP's.
- No "sap_" theme IDs, no SAP logos. The theme IDs carry `abnamo_` on purpose.
- `fonts/` is generated (`npm run fonts`) and committed.
- Tests run on the dev box: `DEV_IMAGE=mcr.microsoft.com/playwright:v1.65.2-noble dev run sh -c "npm ci && npm run build:themes && npx playwright test"`. `node test/shots.js --stdout` prints demo screenshots (needs SAP's CDN).
- CI publishes to npm on a push to main when the version in package.json isn't published yet.
