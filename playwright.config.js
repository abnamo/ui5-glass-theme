import { defineConfig, devices } from "@playwright/test";

const CI = !!process.env.CI;
export default defineConfig({
	testDir: "test",
	forbidOnly: CI,
	reporter: CI ? [["github"], ["list"]] : [["list"]],
	// one browser at a time: without a GPU, the blur-heavy glass pages cost Chromium most of the CPU, and a
	// WebKit next to it then renders almost no frames (measured on the oven: 1-3 frames in 3 s, at times none
	// in 8 s), so Playwright's stability check for a click never completes (ui5-playwright-gherkin#3)
	workers: 1,
	use: { baseURL: "http://localhost:4300/" },
	projects: [
		{ name: "chromium", use: { ...devices["Desktop Chrome"] } },
		{ name: "webkit", use: { ...devices["Desktop Safari"] } }
	],
	webServer: { command: "node test/serve.js 4300", url: "http://localhost:4300/test/page.html", reuseExistingServer: !CI }
});
