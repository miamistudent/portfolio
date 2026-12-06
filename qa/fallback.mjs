import { chromium } from "@playwright/test";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
await page.goto("http://127.0.0.1:5174");
await page.waitForTimeout(2500);
await page.addStyleTag({
  content:
    ".hero > :not(#universe-scene), .nav {visibility:hidden!important} #universe-scene{visibility:visible!important}",
});
await page
  .locator("#universe-scene")
  .screenshot({ path: "qa/earth-render.png" });
await browser.close();
