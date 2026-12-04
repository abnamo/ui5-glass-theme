import { defineConfig, devices } from "@playwright/test";

const CI = !!process.env.CI;
export default defineConfig({
	testDir: "test",
	forbidOnly: CI,
	reporter: CI ? [["github"], ["list"]] : [["list"]],
	use: { baseURL: "http://localhost:4300/" },
	projects: [
		{ name: "chromium", use: { ...devices["Desktop Chrome"] } },
		{ name: "webkit", use: { ...devices["Desktop Safari"] } }
	],
	webServer: { command: "node test/serve.js 4300", url: "http://localhost:4300/test/page.html", reuseExistingServer: !CI }
});
