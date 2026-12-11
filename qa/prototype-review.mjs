import { chromium } from "@playwright/test";
const base = process.argv[2] || "http://127.0.0.1:4178/portfolio/";
const browser = await chromium.launch();
const page = await browser.newPage({ reducedMotion: "reduce" });
const issues = [];
page.on("pageerror", (e) => issues.push(e.message));
page.on("response", (r) => {
  if (r.status() >= 400) issues.push(`${r.status()} ${r.url()}`);
});
for (const [name, width, height] of [
  ["desktop", 1440, 1000],
  ["tablet", 768, 1024],
  ["mobile", 390, 844],
]) {
  await page.setViewportSize({ width, height });
  await page.goto(base);
  await page.waitForFunction(
    () => Number(document.querySelector("#universe-scene")?.dataset.frames) > 0,
  );
  console.log(
    name,
    await page.locator("[data-planet]").evaluateAll((es) =>
      es.map((e) => ({
        key: e.dataset.planet,
        hidden: e.hidden,
        rect: e.getBoundingClientRect().toJSON(),
      })),
    ),
  );
  await page.screenshot({ path: `qa/prototype-${name}-home.png` });
  await page
    .locator(".space-stage")
    .screenshot({ path: `qa/prototype-${name}-stage.png` });
  await page.goto(new URL("prototype-3.html", base).href);
  await page.screenshot({ path: `qa/prototype-${name}-case-viewport.png` });
  for (const photo of await page.locator(".artifact-image img").all()) {
    await photo.scrollIntoViewIfNeeded();
    await photo.evaluate((img) => img.decode());
  }
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({
    path: `qa/prototype-${name}-case.png`,
    fullPage: true,
  });
  console.log(
    name,
    "overflow",
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
  );
}
await page.pdf({
  path: "/tmp/prototype-3-print.pdf",
  preferCSSPageSize: true,
  printBackground: true,
});
console.log({ issues });
await browser.close();
