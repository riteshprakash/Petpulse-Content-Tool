import { defineConfig, devices } from "@playwright/test";

// Walkthrough runs live in their own folder and output directory, so they never
// delete the attachments of the main E2E run (Playwright clears outputDir per run).
export default defineConfig({
  testDir: "./walkthrough",
  outputDir: "./test-results-walkthrough",
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: "json",
  use: {
    baseURL: "http://localhost:3000",
    viewport: { width: 1280, height: 900 },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
