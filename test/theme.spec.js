// The theme on a page without UI5: Horizon's parameters stand in (test/page.html), so what is
// checked is what this package does to them.
import { test, expect } from "@playwright/test";

const css = (page, selector, property) => page.locator(selector).evaluate((el, p) => getComputedStyle(el).getPropertyValue(p).trim(), property);
const html = (page, property) => css(page, "html", property);
// the glass on, as a page writes it in its markup: the attribute, and UI5's own scrollbars off
const glass = (page, preset) => page.evaluate((p) => {
	const root = document.documentElement;
	if (p) root.setAttribute("data-ui5-glass-theme", p);
	else root.removeAttribute("data-ui5-glass-theme");
	for (const c of ["sapUiNativeScrollbars", "ui5-content-native-scrollbars"]) root.classList.toggle(c, !!p);
}, preset);
async function open(page, preset) {
	await page.goto("/test/page.html");
	if (preset) await glass(page, preset);
}

test("off: without the attribute, Horizon stays as it is", async ({ page }) => {
	await open(page);
	expect(await html(page, "--sapBrandColor")).toBe("#0070f2");
	expect(await css(page, "body", "background-color")).toBe("rgb(245, 246, 247)");
	expect(await html(page, "scrollbar-color")).toBe("rgb(123, 145, 168) rgb(255, 255, 255)");
	expect(await css(page, "#card", "backdrop-filter")).toBe("none");
});

test("blue: the accent reaches Horizon, the page is transparent over the ground", async ({ page }) => {
	await open(page, "blue");
	expect(await html(page, "--sapBrandColor")).toBe("#0a6ed1");
	expect(await css(page, "body", "background-color")).toBe("rgba(0, 0, 0, 0)");
	expect(await html(page, "background-color")).toBe("rgb(238, 242, 247)");
	expect(await css(page, "#card", "backdrop-filter")).toContain("blur(24px)");
	expect(await css(page, "#header", "--sapPageHeader_Background")).not.toBe("#fff");
});

test("teal: its own accent; an unknown name means blue", async ({ page }) => {
	await open(page, "teal");
	expect(await html(page, "--glass-accent")).toBe("#0e8f86");
	await glass(page, "whatever");
	expect(await html(page, "--glass-accent")).toBe("#0a6ed1");
});

test("the switch: off again restores Horizon and its scrollbars", async ({ page }) => {
	await open(page, "teal");
	expect(await page.evaluate(() => document.documentElement.className)).toContain("ui5-content-native-scrollbars");
	expect(await html(page, "scrollbar-color")).toBe("rgba(10, 60, 56, 0.28) rgba(0, 0, 0, 0)");
	await glass(page, null);
	expect(await html(page, "--sapBrandColor")).toBe("#0070f2");
	expect(await html(page, "scrollbar-color")).toBe("rgb(123, 145, 168) rgb(255, 255, 255)");
});

test("a menu or popover of your own: ui5-glass-overlay, the popovers' frost", async ({ page }) => {
	await open(page, "teal");
	expect(await css(page, "#overlay", "background-color")).toBe("rgba(255, 255, 255, 0.86)");
	expect(await css(page, "#overlay", "backdrop-filter")).toBe("blur(40px) saturate(1.8)");
});

test.describe("dark", () => {
	test.use({ colorScheme: "dark" });
	test("the system setting gives the dark tokens, no script needed", async ({ page }) => {
		await open(page, "teal");
		expect(await html(page, "--glass-accent")).toBe("#2bc3b6");
		expect(await html(page, "--glass-on-accent")).toBe("#04211e");
		await glass(page, "blue");
		expect(await html(page, "--glass-accent")).toBe("#1a8cff");
	});
	test("an app can still force light with data-ui5-glass-mode", async ({ page }) => {
		await open(page, "teal");
		await page.evaluate(() => document.documentElement.setAttribute("data-ui5-glass-mode", "light"));
		expect(await html(page, "--glass-accent")).toBe("#0e8f86");
	});
});

test.describe("high contrast", () => {
	test.use({ contrast: "more" });
	test("Horizon as SAP made it: no accent, no ground fields, Lato stays", async ({ page }) => {
		await open(page, "teal");   // the system's high contrast, no script: the glass is off
		expect(await html(page, "--sapBrandColor")).toBe("#0070f2");
		expect(await css(page, "body", "background-color")).toBe("rgb(245, 246, 247)");
		expect(await html(page, "--sapFontFamily")).toContain("Lato");
	});
});

test("Lato is there, regular and bold", async ({ page }) => {
	await open(page, "blue");
	await page.evaluate(() => document.fonts.load("16px Lato").then(() => document.fonts.load("16px Lato-Bold")));
	expect(await page.evaluate(() => [document.fonts.check("16px Lato"), document.fonts.check("16px Lato-Bold")])).toEqual([true, true]);
});
