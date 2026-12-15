// UI5 Web Components with the glass as a custom theme (test/webcomponents.html): the theme and its theme root
// come from their own configuration, and they load the theme's CSS variables from the package's resources/.
import { test, expect } from "@playwright/test";

async function open(page, query = "") {
	const logged = [];
	page.on("console", (m) => { if (["error", "warning"].includes(m.type())) logged.push(`${m.type()}: ${m.text()}`); });
	page.on("pageerror", (e) => logged.push(`pageerror: ${e.message}`));
	await page.goto(`/test/webcomponents.html${query}`);
	const theme = await page.evaluate(() => window.themeLoaded);
	const state = await page.evaluate(() => {
		const root = getComputedStyle(document.documentElement);
		const button = document.querySelector("#accept");   // ui5-button paints itself (:host), not its inner button
		return {
			css: [...document.querySelectorAll("link[sap-ui-webcomponents-theme]")].map((l) => new URL(l.href).pathname),
			brand: root.getPropertyValue("--sapBrandColor").trim(),
			button: getComputedStyle(button).backgroundColor,
			font: getComputedStyle(button).fontFamily
		};
	});
	return { theme, logged, ...state };
}

test("abnamo_glass: the component takes the glass's parameters, from /resources/UI5/Base/baseLib/", async ({ page }) => {
	const s = await open(page);
	expect(s.theme).toBe("abnamo_glass");
	expect(s.css).toEqual(["/resources/UI5/Base/baseLib/abnamo_glass/css_variables.css"]);
	expect(s.brand).toBe("#0e8f86");
	expect(s.button).toBe("rgb(14, 143, 134)");   // sapButton_Emphasized_Background
	expect(s.font).toContain("Lato");
	expect(s.logged).toEqual([]);
});

// a popover (and a dialog, a menu's sheet on a phone) frosted as the glass draws UI5's: a nearly opaque fill
// under a strong blur (webcomponents.js, inside the component)
const sheet = (page) => page.evaluate(() => new Promise((done) => {
	const popover = document.querySelector("#sheet");
	popover.addEventListener("open", () => {
		const css = getComputedStyle(popover);
		done({ bg: css.backgroundColor, blur: css.backdropFilter && css.backdropFilter !== "none" ? css.backdropFilter : css.webkitBackdropFilter });
	}, { once: true });
	popover.open = true;
}));
test("a popover is frosted, light and dark", async ({ page }) => {
	await open(page);
	expect(await sheet(page)).toEqual({ bg: "rgba(255, 255, 255, 0.86)", blur: "blur(40px) saturate(1.8)" });
	await open(page, "?sap-ui-theme=abnamo_glass_dark@/resources/");
	expect(await sheet(page)).toEqual({ bg: "rgba(26, 33, 42, 0.9)", blur: "blur(40px) saturate(1.8)" });
});

test("abnamo_glass_dark from UI5's URL parameter", async ({ page }) => {
	const s = await open(page, "?sap-ui-theme=abnamo_glass_dark@/resources/");
	expect(s.theme).toBe("abnamo_glass_dark");
	expect(s.css).toEqual(["/resources/UI5/Base/baseLib/abnamo_glass_dark/css_variables.css"]);
	expect(s.brand).toBe("#2bc3b6");
	expect(s.button).toBe("rgb(43, 195, 182)");
	expect(s.logged).toEqual([]);
});
