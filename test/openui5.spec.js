// The compiled themes in OpenUI5 itself: the demo, a plain UI5 app with nothing but the theme. One
// resources root, as a host serves it (test/serve.js): OpenUI5 from @abnamo/openui5 and the themes from
// resources/ (`npm run build:themes`). No theme root, no CDN.
import { test, expect, devices } from "@playwright/test";

const ui5 = (page, fn) => page.evaluate(fn);
async function open(page, query = "") {
	await page.goto(`/demo/${query}`);
	await page.getByText("Recent travels").waitFor({ timeout: 60_000 });
	await page.evaluate(() => document.fonts.ready);   // UI5 sizes a segmented button by its text, again once the font is there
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

// what the page looks like, from the theme alone
const look = (page) => page.evaluate(() => {
	const css = (e, pseudo) => getComputedStyle(e, pseudo);
	return { html: css(document.documentElement).backgroundColor, body: css(document.body).backgroundColor,
		ground: css(document.body, "::before").backgroundImage, scrollbars: css(document.documentElement).scrollbarColor,
		panel: css(document.querySelector(".sapMPanel")).backdropFilter };
});

test("abnamo_glass: UI5's own theme, its parameters teal, its CSS from the resources next to OpenUI5's", async ({ page }) => {
	await open(page);
	const s = await state(page);
	expect(s.theme).toBe("abnamo_glass");
	expect(s.brand).toBe("#0e8f86");
	readable(s.text);
	expect(await icons(page)).toContain("loaded");
	expect(s.css.some((p) => p === "/resources/sap/m/themes/abnamo_glass/library.css")).toBe(true);
	expect(await page.locator("body").evaluate((b) => getComputedStyle(b).fontFamily)).toContain("Lato");
});

// a library theme without a theme root: UI5 neither asks for a theming service's version information
// ("UI5 theming lifecycle requires valid version information…", sap.ui.core.theming.ThemeManager) nor
// falls back to Horizon ("Custom theme … could not be loaded … Falling back to its base theme"). Only
// what concerns the theme: OpenUI5's own unrelated messages (ResizeHandler's unload listener, which
// Chromium's permissions policy reports as an error) are not this test's subject.
test("UI5 applies the theme without a theming error or a fallback", async ({ page }) => {
	const logged = [];
	page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && /them(e|ing)/i.test(m.text())) logged.push(`${m.type()}: ${m.text()}`); });
	page.on("pageerror", (e) => logged.push(`pageerror: ${e.message}`));
	await open(page);
	expect((await state(page)).theme).toBe("abnamo_glass");
	expect(logged).toEqual([]);
});

test("the theme alone is the whole look: ground, frost and scrollbars, without any other stylesheet or script", async ({ page }) => {
	await open(page);
	expect(await page.locator("link[rel=stylesheet]:not([id^='sap-ui-theme-']), script[src*='ui5-glass-theme']").count()).toBe(0);
	const l = await look(page);
	expect(l.html).toBe("rgb(245, 251, 250)");   // the ground
	expect(l.body).toBe("rgba(0, 0, 0, 0)");
	expect(l.ground).toContain("radial-gradient");
	expect(l.panel).toContain("blur");
	expect(l.scrollbars).toBe("rgba(10, 60, 56, 0.28) rgba(0, 0, 0, 0)");   // the glass thumb on no track, on every system
});

test("segmented buttons the way Apple draws them: a raised thumb, no outline, a focus halo only from the keyboard", async ({ page }) => {
	await open(page);
	await page.getByText("Teal", { exact: true }).click();   // already selected: focus only
	const thumb = page.locator(".sapMSegBBtnSel .sapMSegBBtnInner").first();
	// the click's transitions (hover, press) ended: the values at rest, not halfway
	await thumb.evaluate((e) => Promise.all(e.closest(".sapMSegB").getAnimations({ subtree: true }).map((a) => a.finished)));
	const selected = await thumb.evaluate((e) => ({
		bg: getComputedStyle(e).backgroundColor, border: getComputedStyle(e).borderTopColor, shadow: getComputedStyle(e).boxShadow,
		frame: getComputedStyle(e, "::after").display, focused: e.closest(".sapMSegBBtn") === document.activeElement }));
	const halo = "0px 0px 0px 3px";
	expect(selected.focused).toBe(true);
	expect(selected.frame).toBe("none");   // never Horizon's solid frame
	expect(selected.shadow).not.toContain(halo);   // and no focus halo after a click
	expect(selected.shadow).toContain("0px 3px 8px");   // the thumb's own shadow
	expect(selected.border).toBe("rgba(0, 0, 0, 0)");
	expect(selected.bg).toBe("rgb(255, 255, 255)");
	for (const label of await page.locator(".sapMSegBBtnInner").all()) {   // every label in full
		expect(await label.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
	}
	await page.keyboard.press("ArrowRight");   // from the keyboard: the halo (it fades in, .2s)
	// read at rest, its fade-in ended: while a transition runs, WebKit's getComputedStyle keeps returning its first
	// frame until a rendering update drops the finished transition, which a headless page may never get
	expect(await page.locator(".sapMSegBBtn:focus .sapMSegBBtnInner").evaluate((e) => {
		e.style.transition = "none";
		return getComputedStyle(e).boxShadow;
	})).toContain(halo);
});

test("the switch goes through Theming.setTheme: to sap_horizon, the glass gone; back to abnamo_glass", async ({ page }) => {
	await open(page);
	await page.getByText("SAP Horizon", { exact: true }).click();
	await expect.poll(async () => (await state(page)).theme).toBe("sap_horizon");
	expect((await state(page)).brand).toBe("#0070f2");
	const plain = await look(page);
	expect(plain.ground).toBe("none");
	expect(plain.panel).toBe("none");
	await page.getByText("Teal", { exact: true }).click();
	await expect.poll(async () => (await state(page)).theme).toBe("abnamo_glass");
});

// everything but colour, of the controls on the demo page
const shape = (page) => page.evaluate(() => {
	const colour = /color|background|shadow|fill|stroke|caret|outline|border-(top|right|bottom|left)-color|accent|column-rule|text-decoration/i;
	const out = {};
	for (const selector of [".sapUiBody", ".sapMPageHeader", ".sapMPanel", ".sapMLabel", ".sapMInputBaseContentWrapper", ".sapMBtnInner", ".sapMBtnInner.sapMBtnEmphasized",
		".sapMSLITitle", ".sapMGT", ".sapMSegBBtn:last-child .sapMSegBBtnInner", ".sapMSwitch", ".sapMCb", ".sapMMsgStrip"]) {
		const element = document.querySelector(selector);
		if (!element) continue;
		out[`${selector} (there)`] = "yes";
		const css = getComputedStyle(element);
		for (const p of css) if (!colour.test(p) && !p.startsWith("--") && !/transition|animation|cursor/.test(p)) out[`${selector} ${p}`] = css.getPropertyValue(p);
		out[`${selector} backdrop-filter`] = css.backdropFilter;
		out[`${selector} box-shadow geometry`] = css.boxShadow.replace(/rgba?\([^)]*\)/g, "");
	}
	return out;
});

test("blue is abnamo_glass_blue: identical to teal but for the colours", async ({ page }) => {
	await open(page);
	const teal = await shape(page);
	await open(page, "?sap-ui-theme=abnamo_glass_blue");   // UI5's own URL parameter
	const s = await state(page);
	expect(s.theme).toBe("abnamo_glass_blue");
	expect(s.brand).toBe("#0a6ed1");
	readable(s.text);
	const blue = await shape(page);
	expect(Object.keys(teal).filter((k) => k.endsWith("(there)")).length).toBeGreaterThanOrEqual(10);
	const differences = Object.keys(teal).filter((k) => teal[k] !== blue[k]).map((k) => `${k}: ${teal[k]} | ${blue[k]}`);
	expect(differences).toEqual([]);
});

test("the CSS layer on SAP Horizon has the compiled theme's font: Lato, also where Horizon writes \"72\" as a fixed value", async ({ page }) => {
	const fonts = () => page.evaluate(() => ["body", ".sapMLabel", ".sapMSLITitle", ".sapMTitle", ".sapMBtnContent"]
		.map((s) => getComputedStyle(document.querySelector(s)).fontFamily.split(",")[0].replace(/["']/g, "")));
	await open(page);
	await state(page);   // the theme's CSS applied: before it, a button keeps the browser's own font (Arial)
	const compiled = await fonts();
	await open(page, "?sap-ui-theme=sap_horizon");   // sap_horizon, and the CSS layer on top
	expect((await state(page)).theme).toBe("sap_horizon");   // Horizon's CSS applied, as above
	await page.evaluate(async () => {
		for (const href of ["../fonts/fonts.css", "../ui5-glass-theme.css", "../openui5.css"]) {
			const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href });
			document.head.append(link);
			await new Promise((r) => { link.onload = r; });
		}
		document.documentElement.setAttribute("data-ui5-glass-theme", "teal");
	});
	expect(await fonts()).toEqual(compiled);
	expect(compiled[0]).toBe("Lato");
});

// dialogs and popovers (the controls' own too): a nearly opaque fill of their own under a strong blur,
// not the panels' translucent one; behind a modal dialog the page dimmed and blurred
const sheet = (page, selector) => page.locator(selector).first().evaluate((e) => {
	const css = (x) => getComputedStyle(x);
	const blur = (x) => css(x).backdropFilter && css(x).backdropFilter !== "none" ? css(x).backdropFilter : css(x).webkitBackdropFilter;
	const section = e.querySelector(":scope > .sapMDialogSection, .sapMPopoverCont");
	const layer = [...document.querySelectorAll(".sapUiBLy")].find((l) => css(l).visibility !== "hidden" && css(l).display !== "none");
	return { bg: css(e).backgroundColor, blur: blur(e), section: section && css(section).backgroundColor,
		layer: layer ? { bg: css(layer).backgroundColor, blur: blur(layer), opacity: css(layer).opacity } : null };
});
const alpha = (colour) => Number(colour.match(/^rgba\(.*,\s*([\d.]+)\)$/)?.[1] ?? 1);
const frosted = (s) => {
	expect(alpha(s.bg)).toBeGreaterThanOrEqual(.85);
	expect(s.blur).toContain("blur(40px)");
	expect(s.section).toBe("rgba(0, 0, 0, 0)");   // the sheet's own fill, not a second translucent one on top
};
const openDialog = (page) => page.evaluate(() => new Promise((done) => sap.ui.require(["sap/m/Dialog", "sap/m/Text"], (Dialog, Text) =>
	new Dialog({ title: "Accept travel", content: new Text({ text: "Accept the travel to Warsaw?" }).addStyleClass("sapUiSmallMargin"), afterOpen: done }).open())));

test("a dialog is a frosted sheet, nearly opaque, over the page dimmed and blurred", async ({ page }) => {
	await open(page);
	await openDialog(page);
	const s = await sheet(page, ".sapMDialog");
	frosted(s);
	expect(s.layer.opacity).toBe("1");   // the colour dims, so the blur isn't faded with it
	expect(s.layer.blur).toContain("blur");
	expect(alpha(s.layer.bg)).toBeGreaterThan(0);
});

test("a select's list is the same frost (a popover on a desktop)", async ({ page }) => {
	await open(page);
	await page.locator(".sapMSlt").first().click();
	await page.locator(".sapMSltPicker").first().waitFor();
	frosted(await sheet(page, ".sapMSltPicker"));
});

test("the CSS layer on SAP Horizon frosts dialogs the same way", async ({ page }) => {
	await open(page, "?sap-ui-theme=sap_horizon");
	await page.evaluate(async () => {
		for (const href of ["../ui5-glass-theme.css", "../openui5.css"]) {
			const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href });
			document.head.append(link);
			await new Promise((r) => { link.onload = r; });
		}
		document.documentElement.setAttribute("data-ui5-glass-theme", "teal");
	});
	await openDialog(page);
	const s = await sheet(page, ".sapMDialog");
	frosted(s);
	expect(s.layer.blur).toContain("blur");
});

test.describe("on a phone", () => {
	const { defaultBrowserType, ...phone } = devices["iPhone 13"];
	test.use(phone);
	test("a select's list, full screen, is an opaque sheet", async ({ page }) => {
		await open(page);
		await page.locator(".sapMSlt").first().tap();
		await page.locator(".sapMDialog.sapMSltPicker").waitFor();
		const s = await sheet(page, ".sapMDialog.sapMSltPicker");
		expect(s.bg).toBe("rgb(255, 255, 255)");   // full screen: opaque, as iOS draws its sheets
		expect(s.section).toBe("rgba(0, 0, 0, 0)");
	});
});

test.describe("dark", () => {
	test.use({ colorScheme: "dark" });
	test("abnamo_glass_dark", async ({ page }) => {
		await open(page);
		const s = await state(page);
		expect(s.theme).toBe("abnamo_glass_dark");
		expect(s.brand).toBe("#2bc3b6");
		readable(s.text);
		expect(await icons(page)).toContain("loaded");
		expect((await look(page)).html).toBe("rgb(10, 19, 20)");
	});
	test("a dialog in dark: the same frost", async ({ page }) => {
		await open(page);
		await openDialog(page);
		frosted(await sheet(page, ".sapMDialog"));
	});
});

// a ToolPage's side navigation is a pane of its own: its background is the list's (transparent on the glass, where
// lists sit on a pane), so the theme gives it the panels' frost; without it the page shows through unblurred
test("the side navigation (sap.tnt) is a frosted pane, light and dark", async ({ page }) => {
	const side = () => page.evaluate(() => new Promise((done) => sap.ui.require(["sap/tnt/SideNavigation", "sap/tnt/NavigationList",
		"sap/tnt/NavigationListItem", "sap/ui/core/Theming"], (SideNavigation, NavigationList, NavigationListItem, Theming) => {
		const nav = new SideNavigation({ item: new NavigationList({ items: [new NavigationListItem({ text: "Feature files" })] }) });
		nav.addEventDelegate({ onAfterRendering() {
			const read = () => {
				Theming.detachApplied(read);
				const css = getComputedStyle(nav.getDomRef());
				done({ bg: css.backgroundColor, blur: css.backdropFilter || css.webkitBackdropFilter });
			};
			Theming.attachApplied(read);   // also once sap.tnt's CSS is in (the library loads with the control)
		} });
		nav.placeAt(document.body);
	})));
	await open(page);
	expect(await side()).toEqual({ bg: "rgba(255, 255, 255, 0.7)", blur: "blur(24px) saturate(1.7)" });
	await page.emulateMedia({ colorScheme: "dark" });   // the demo follows the system (abnamo_glass_dark)
	await open(page);
	expect(await side()).toEqual({ bg: "rgba(28, 36, 46, 0.55)", blur: "blur(24px) saturate(1.7)" });
});
