// The compiled themes in OpenUI5 itself: the demo (OpenUI5 from SAP's CDN, the themes from
// themes/UI5/, built by `npm run build:themes`). Needs the network.
import { test, expect } from "@playwright/test";

const ui5 = (page, fn) => page.evaluate(fn);
async function open(page, query = "") {
	await page.goto(`/demo/${query}`);
	await page.getByText("Recent travels").waitFor({ timeout: 60_000 });
}
// once UI5 has applied the theme (Theming's "applied" event, which fires at once when it already is)
const state = (page) => ui5(page, () => new Promise((done) => sap.ui.require(["sap/ui/core/Theming", "sap/ui/core/theming/Parameters"], (Theming, Parameters) => {
	const applied = () => {
		Theming.detachApplied(applied);
		done({ theme: Theming.getTheme(), brand: Parameters.get({ name: "sapBrandColor" }),
			text: Parameters.get({ name: ["sapTitleColor", "sapTextColor", "sapGroup_TitleTextColor", "sapList_TextColor", "sapTile_TitleTextColor"] }),
			css: [...document.querySelectorAll("link[id^='sap-ui-theme-']")].map((l) => new URL(l.href).pathname) });
	};
	Theming.attachApplied(applied);
})));

// over the glass the titles keep Horizon's own text colours (not the contrast colour for a dark background)
const readable = (text) => {
	expect(text.sapGroup_TitleTextColor).toBe(text.sapTitleColor);
	expect(text.sapTile_TitleTextColor).toBe(text.sapTitleColor);
	expect(text.sapList_TextColor).toBe(text.sapTextColor);
};

// the SAP icons come from the theme's own fonts/ (Horizon's, copied by the build), not from a missing ../sap_horizon/
const icons = (page) => page.evaluate(async () => {
	await document.fonts.ready;
	const faces = [...document.fonts].filter((f) => f.family.replace(/["']/g, "") === "SAP-icons");
	await Promise.allSettled(faces.map((f) => f.load()));
	return faces.map((f) => f.status);
});

test("teal is abnamo_glass: UI5's own theme, its parameters teal, its CSS from the theme root", async ({ page }) => {
	await open(page, "?glass=teal");
	const s = await state(page);
	expect(s.theme).toBe("abnamo_glass");
	expect(s.brand).toBe("#0e8f86");
	readable(s.text);
	expect(await icons(page)).toContain("loaded");
	expect(s.css.some((p) => p.endsWith("/themes/UI5/sap/m/themes/abnamo_glass/library.css"))).toBe(true);
	expect(await page.locator("body").evaluate((b) => getComputedStyle(b).fontFamily)).toContain("Lato");
});

test("segmented buttons: the selected one a soft tint, the focus frame a pill like the button", async ({ page }) => {
	await open(page, "?glass=teal");
	await page.getByText("Teal", { exact: true }).click();   // already selected: focus only
	const inner = page.locator(".sapMSegBBtnSel .sapMSegBBtnInner").first();
	const look = await inner.evaluate((e) => ({ bg: getComputedStyle(e).backgroundColor, border: getComputedStyle(e).borderTopColor,
		focus: getComputedStyle(e, "::after").borderTopLeftRadius, focused: e.closest(".sapMSegBBtn") === document.activeElement }));
	expect(look.focused).toBe(true);
	expect(look.focus).toBe("999px");
	expect(look.border).toBe("rgba(0, 0, 0, 0)");   // no outline of its own: the fill shows through
	expect(look.bg).not.toBe("rgb(14, 143, 134)");   // not the full accent
});

test("the switch goes through Theming.setTheme: off is sap_horizon, on again abnamo_glass", async ({ page }) => {
	test.setTimeout(90_000);   // Horizon's CSS comes from the CDN, library by library
	await open(page, "?glass=teal");
	await page.getByText("SAP Horizon", { exact: true }).click();
	await expect.poll(async () => (await state(page)).theme).toBe("sap_horizon");
	expect((await state(page)).brand).toBe("#0070f2");
	await page.getByText("Teal", { exact: true }).click();
	await expect.poll(async () => (await state(page)).theme).toBe("abnamo_glass");
});

test.describe("dark", () => {
	test.use({ colorScheme: "dark" });
	test("abnamo_glass_dark", async ({ page }) => {
		await open(page, "?glass=teal");
		const s = await state(page);
		expect(s.theme).toBe("abnamo_glass_dark");
		expect(s.brand).toBe("#2bc3b6");
		readable(s.text);
		expect(await icons(page)).toContain("loaded");
	});
});
