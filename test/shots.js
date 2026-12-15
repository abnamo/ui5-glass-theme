// Screenshots of the demo (OpenUI5 from @abnamo/openui5, test/serve.js): the glass theme and plain Horizon, light and dark.
// node test/shots.js [--stdout] [--dialogs]   writes docs/shots/*.png, or prints them as base64 between
// markers; --dialogs: a dialog, and a select's list on a phone, instead of the page
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium, webkit } from "@playwright/test";

const stdout = process.argv.includes("--stdout");
const dialogs = process.argv.includes("--dialogs");
const server = spawn(process.execPath, [join(import.meta.dirname, "serve.js"), "4301"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 800));
const out = join(import.meta.dirname, "..", "docs", "shots");
if (!stdout) await mkdir(out, { recursive: true });
try {
	for (const [engine, type] of [["chromium", chromium], ["webkit", webkit]]) {
		const browser = await type.launch();
		for (const scheme of ["light", "dark"]) {
			for (const glass of ["on", "off"]) {
				if (engine === "webkit" && glass !== "on") continue;
				const phone = dialogs && engine === "webkit";
				const page = await browser.newPage(phone
					? { viewport: { width: 390, height: 664 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: scheme,
						userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1" }
					: { viewport: { width: 1280, height: 760 }, colorScheme: scheme });
				await page.goto(`http://localhost:4301/demo/${glass === "off" ? "?sap-ui-theme=sap_horizon" : ""}`);
				await page.getByText("Recent travels").waitFor({ timeout: 60_000 });
				if (phone) await page.locator(".sapMSlt").first().tap();
				else if (dialogs) await page.evaluate(() => sap.ui.require(["sap/m/Dialog", "sap/m/Text", "sap/m/Button"], (Dialog, Text, Button) =>
					new Dialog({ title: "Accept travel", content: new Text({ text: "Accept the travel to Warsaw? The traveller gets a mail." }).addStyleClass("sapUiSmallMargin"),
						beginButton: new Button({ text: "Accept", type: "Emphasized" }), endButton: new Button({ text: "Cancel" }) }).open()));
				await page.waitForTimeout(1500);
				const png = await page.screenshot();
				const name = `${engine}-${scheme}-${glass}${dialogs ? (phone ? "-phone-select" : "-dialog") : ""}`;
				if (stdout) console.log(`=====PNG ${name}\n${png.toString("base64")}\n=====END`);
				else await writeFile(join(out, `${name}.png`), png);
				await page.close();
			}
		}
		await browser.close();
	}
} finally {
	server.kill();
}
