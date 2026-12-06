import { chromium } from "@playwright/test";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
await page.goto("http://127.0.0.1:5174");
await page.waitForTimeout(3500);
console.log(
  "scene",
  await page.locator("#universe-scene").evaluate((e) => ({ ...e.dataset })),
);
await page.screenshot({ path: "qa/universe-desktop.png" });
await page.locator('[data-destination="saturn"]').click();
await page.waitForTimeout(4000);
await page.screenshot({ path: "qa/universe-saturn.png" });
await page.setViewportSize({ width: 390, height: 844 });
await page.goto("http://127.0.0.1:5174");
await page.waitForTimeout(2200);
await page.screenshot({ path: "qa/universe-mobile.png" });
await page
  .locator(".space-stage")
  .screenshot({ path: "qa/universe-mobile-stage.png" });
await page.setViewportSize({ width: 768, height: 1024 });
await page.goto("http://127.0.0.1:5174");
await page.waitForTimeout(2200);
await page.screenshot({ path: "qa/universe-tablet.png" });
await page.setViewportSize({ width: 390, height: 844 });
await page.goto("http://127.0.0.1:5174/liquid-death.html");
await page.waitForTimeout(1200);
await page.screenshot({ path: "qa/universe-case-mobile.png" });
console.log("errors", errors);
await browser.close();
