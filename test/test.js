// Playwright's test; its pages are counted by `npm run coverage`
import { test as base } from "@playwright/test";
import { saveCounts, startCounting } from "ui5-playwright-gherkin/coverage";

export const test = base.extend({
	page: async ({ page }, use) => {
		await startCounting(page);
		await use(page);
		await saveCounts(page);
	}
});
export { expect } from "@playwright/test";
