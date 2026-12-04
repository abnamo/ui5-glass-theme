// Screenshots of the demo (OpenUI5 from SAP's CDN): blue, teal and plain Horizon, light and dark.
// node test/shots.js [--stdout]   writes docs/shots/*.png, or prints them as base64 between markers
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium, webkit } from "@playwright/test";

const stdout = process.argv.includes("--stdout");
const server = spawn(process.execPath, [join(import.meta.dirname, "serve.js"), "4301"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 800));
const out = join(import.meta.dirname, "..", "docs", "shots");
if (!stdout) await mkdir(out, { recursive: true });
try {
	for (const [engine, type] of [["chromium", chromium], ["webkit", webkit]]) {
		const browser = await type.launch();
		for (const scheme of ["light", "dark"]) {
			for (const glass of ["blue", "teal", "off"]) {
				if (engine === "webkit" && glass !== "teal") continue;
				const page = await browser.newPage({ viewport: { width: 1280, height: 760 }, colorScheme: scheme });
				await page.goto(`http://localhost:4301/demo/?glass=${glass}`);
				await page.getByText("Recent travels").waitFor({ timeout: 60_000 });
				await page.waitForTimeout(1500);
				const png = await page.screenshot();
				const name = `${engine}-${scheme}-${glass}`;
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
