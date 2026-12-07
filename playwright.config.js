import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  timeout: 45000,
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL:
      process.env.PORTFOLIO_TEST_URL || "http://127.0.0.1:4178/portfolio/",
    viewport: { width: 1440, height: 1000 },
    headless: true,
  },
  webServer: process.env.PORTFOLIO_TEST_URL
    ? undefined
    : {
        command: "node qa/serve.mjs",
        url: "http://127.0.0.1:4178/portfolio/",
        reuseExistingServer: false,
      },
  reporter: "list",
});
