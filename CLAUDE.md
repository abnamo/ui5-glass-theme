# ui5-glass-theme

Open source (Apache-2.0): a glass look on top of SAP Horizon for OpenUI5/SAPUI5 and UI5 Web Components. CSS only, no build.

- Everything is scoped to `html[data-ui5-glass-theme]`; without the attribute nothing may apply (plain Horizon). High contrast (`data-ui5-glass-mode="hc"`) stays Horizon as SAP made it, except the font.
- Change colours through the `--glass-…` tokens; map them onto Horizon's `--sap…` parameters. Semantic colours (Information, Success, Warning, Error, charts) stay SAP's.
- No product names of ArchSoft in the CSS or JS (the README credits them). No "sap_" theme IDs, no SAP logos.
- `fonts/` is generated (`npm run fonts`) and committed.
- Tests run on the dev box: `DEV_IMAGE=mcr.microsoft.com/playwright:v1.65.2-noble dev run sh -c "npm ci && npx playwright test"`. `node test/shots.js --stdout` prints demo screenshots (needs SAP's CDN).
- CI publishes to npm on a push to main when the version in package.json isn't published yet.
