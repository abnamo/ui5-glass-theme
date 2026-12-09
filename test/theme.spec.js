// The theme on a page without UI5: Horizon's parameters stand in (test/page.html), so what is
// checked is what this package does to them.
import { test, expect } from "@playwright/test";

const css = (page, selector, property) => page.locator(selector).evaluate((el, p) => getComputedStyle(el).getPropertyValue(p).trim(), property);
const html = (page, property) => css(page, "html", property);
async function open(page, preset) {
	await page.goto("/test/page.html");
	if (preset) await page.evaluate((p) => window.ui5GlassTheme.set(p), preset);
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
	await page.evaluate(() => window.ui5GlassTheme.set("whatever"));
	expect(await html(page, "--glass-accent")).toBe("#0a6ed1");
});

test("the switch: off again restores Horizon and its scrollbars", async ({ page }) => {
	await open(page, "teal");
	expect(await page.evaluate(() => document.documentElement.className)).toContain("ui5-content-native-scrollbars");
	expect(await html(page, "scrollbar-color")).toBe("rgba(10, 60, 56, 0.28) rgba(0, 0, 0, 0)");
	await page.evaluate(() => window.ui5GlassTheme.set(null));
	expect(await page.evaluate(() => window.ui5GlassTheme.get())).toBeNull();
	expect(await html(page, "--sapBrandColor")).toBe("#0070f2");
	expect(await html(page, "scrollbar-color")).toBe("rgb(123, 145, 168) rgb(255, 255, 255)");
});

test.describe("dark", () => {
	test.use({ colorScheme: "dark" });
	test("boot.js picks sap_horizon_dark for UI5 and the dark tokens", async ({ page }) => {
		await open(page, "teal");
		expect(await page.evaluate(() => [window.ui5GlassTheme.mode, window["sap-ui-config"].theme])).toEqual(["dark", "sap_horizon_dark"]);
		expect(await html(page, "--glass-accent")).toBe("#2bc3b6");
		expect(await html(page, "--glass-on-accent")).toBe("#04211e");
	});
	test("without boot.js the system setting still applies", async ({ page }) => {
		await page.route("**/boot.js", (route) => route.fulfill({ body: "", contentType: "text/javascript" }));
		await page.goto("/test/page.html");
		await page.evaluate(() => document.documentElement.setAttribute("data-ui5-glass-theme", "blue"));
		expect(await html(page, "--glass-accent")).toBe("#1a8cff");
	});
});

test.describe("high contrast", () => {
	test.use({ contrast: "more" });
	test("Horizon as SAP made it: no accent, no ground fields, Lato stays", async ({ page }) => {
		await open(page, "teal");
		expect(await page.evaluate(() => [window.ui5GlassTheme.mode, window["sap-ui-config"].theme])).toEqual(["hc", "sap_horizon_hcw"]);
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

test.describe("boot.js with the compiled themes (data-ui5-glass-theme-root)", () => {
	const config = (page) => page.evaluate(() => ({ theme: window["sap-ui-config"].theme, roots: window["sap-ui-config"].themeRoots, api: window.ui5GlassTheme.theme }));
	test("teal: UI5 starts with abnamo_glass, from the theme root", async ({ page }) => {
		await page.goto("/test/page-compiled.html");
		const c = await config(page);
		expect(c.theme).toBe("abnamo_glass");
		expect(c.roots).toEqual({ abnamo_glass: "/themes/UI5/", abnamo_glass_dark: "/themes/UI5/",
			abnamo_glass_blue: "/themes/UI5/", abnamo_glass_blue_dark: "/themes/UI5/" });
	});
	test("blue: abnamo_glass_blue; off: Horizon", async ({ page }) => {
		await page.goto("/test/page-compiled.html");
		await page.evaluate(() => window.ui5GlassTheme.set("blue"));
		expect((await config(page)).api).toBe("abnamo_glass_blue");
		await page.evaluate(() => window.ui5GlassTheme.set("teal"));
		expect((await config(page)).api).toBe("abnamo_glass");
		await page.evaluate(() => window.ui5GlassTheme.set(null));
		expect((await config(page)).api).toBe("sap_horizon");
	});
	test.describe("dark", () => {
		test.use({ colorScheme: "dark" });
		test("abnamo_glass_dark", async ({ page }) => {
			await page.goto("/test/page-compiled.html");
			expect((await config(page)).theme).toBe("abnamo_glass_dark");
		});
	});
	test.describe("high contrast", () => {
		test.use({ contrast: "more" });
		test("SAP's own high-contrast theme", async ({ page }) => {
			await page.goto("/test/page-compiled.html");
			expect((await config(page)).theme).toBe("sap_horizon_hcw");
		});
	});
});
