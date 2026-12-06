import { chromium } from "@playwright/test";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
await page.goto("http://127.0.0.1:5174/liquid-death.html");
await page.locator("#deliverables").scrollIntoViewIfNeeded();
await page.waitForTimeout(1200);
console.log(
  await page
    .locator(
      "#carousel-gallery, #carousel-gallery button, #carousel-gallery img",
    )
    .evaluateAll((els) =>
      els.map((e) => ({
        tag: e.tagName,
        rect: JSON.stringify(e.getBoundingClientRect()),
        complete: e.complete,
        src: e.src,
        display: getComputedStyle(e).display,
      })),
    ),
);
await page.screenshot({ path: "qa/debug-gallery.png" });
try {
  await page
    .getByRole("button", { name: "Read carousel frame 1", exact: true })
    .click({ timeout: 5000 });
  console.log("clicked");
} catch (e) {
  console.log(e.message);
}
await browser.close();
