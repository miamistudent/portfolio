import { chromium } from "@playwright/test";
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  reducedMotion: "reduce",
});
for (const [label, width, height] of [
  ["desktop", 1440, 1000],
  ["mobile", 390, 844],
]) {
  await page.setViewportSize({ width, height });
  await page.goto("http://127.0.0.1:5174");
  await page.waitForFunction(
    () => document.querySelector("#universe-scene")?.dataset.frames > 0,
  );
  await page.addStyleTag({
    content:
      ".hero-copy,.scene-vignette,.planet-markers,.universe-bottom,.scene-controls,.nav,.stage-caption{visibility:hidden!important}",
  });
  await page
    .locator("#universe-scene")
    .screenshot({ path: `qa/universe-fallback-${label}.png` });
}
await browser.close();
