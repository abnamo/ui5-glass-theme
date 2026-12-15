/*! @abnamo/ui5-glass-theme | Apache-2.0 | https://github.com/abnamo/ui5-glass-theme */
// The frost for UI5 Web Components: their popovers and dialogs (a ui5-menu's, a ui5-input's suggestions, a
// ui5-select's list, also full screen on a phone) as the glass draws UI5's, a nearly opaque fill under a strong
// blur. Parameters can't carry a blur, and the page's CSS doesn't reach inside the components, so this adds it
// with their own API for custom styles (addCustomCSS). Colour and blur come from the glass theme's variables
// (resources/UI5/Base/baseLib/<theme>/css_variables.css); with any other theme they are missing and the
// components look as SAP made them.
//
//   import "@abnamo/ui5-glass-theme/webcomponents.js";   (once, next to the components)
import { addCustomCSS } from "@ui5/webcomponents-base/dist/Theming.js";

const frost = `:host {
	background: var(--glass-overlay, var(--sapGroup_ContentBackground));
	-webkit-backdrop-filter: blur(var(--glass-overlay-blur, 0px)) saturate(180%);
	backdrop-filter: blur(var(--glass-overlay-blur, 0px)) saturate(180%);
}`;
for (const tag of ["ui5-popover", "ui5-responsive-popover", "ui5-dialog"]) addCustomCSS(tag, frost);
