import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("universe renders, all five destinations travel and return", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("./");
  await expect(page.locator("#universe-scene")).toHaveAttribute(
    "data-ready",
    "true",
  );
  await expect(page.locator("canvas")).toBeVisible();
  for (const [planet, title, href] of [
    ["earth", "Marketing", "liquid-death.html"],
    ["mars", "Creative", "liquid-death.html#creative"],
    ["saturn", "Analytics", "liquid-death.html#search"],
    ["moon", "About me", "#about"],
    ["forge", "Game design", "prototype-3.html"],
  ]) {
    await page.locator(`[data-destination="${planet}"]`).click();
    await expect(page.locator("#preview-title")).toHaveText(title);
    await expect(page.locator("#preview-link")).toHaveAttribute("href", href);
    await expect(
      page.locator(`[data-destination="${planet}"]`),
    ).toHaveAttribute("aria-current", "location");
    await expect(page.locator("#universe-scene")).toHaveAttribute(
      "data-travel",
      "idle",
    );
    await page.screenshot({ path: `qa/${planet}-tested.png` });
    await page.keyboard.press("Escape");
    await expect(page.locator("#destination-preview")).toBeHidden();
  }
  expect(errors).toEqual([]);
});
test("motion preferences and keyboard navigation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await expect(page.locator("#motion-toggle")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.locator('[data-destination="earth"]').focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#return-universe")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-destination="earth"]')).toBeFocused();
  await page.locator("#motion-toggle").click();
  await expect(page.locator("#motion-toggle")).toHaveText("Pause motion");
});
test("case study preserves all 15 academic index entries and source files", async ({
  page,
  request,
}) => {
  await page.goto("liquid-death.html");
  await page.locator(".toc summary").click();
  const index = page.locator(".toc-index a");
  await expect(index).toHaveCount(16);
  for (const a of await index.all()) {
    const href = await a.getAttribute("href");
    await expect(page.locator(href)).toHaveCount(1);
  }
  for (const path of [
    "assets/social-plan.docx",
    "assets/social-plan.pptx",
    "assets/blog.pdf",
    "assets/copywriting.pdf",
    "assets/resume.pdf",
    "assets/original-pitch.pdf",
    "assets/earlier-carousel.pdf",
    "assets/earlier-caption.pdf",
  ])
    expect((await request.get(path)).status()).toBe(200);
  await expect(page.locator("#overview")).toContainText(
    "not a released or approved",
  );
  await expect(page.locator("#search")).toContainText(
    "not independently verified",
  );
  await expect(page.locator("#deliverables")).toContainText(
    "separate Liquid Death copywriting exercise",
  );
});
test("all journey stages and twelve calendar entries work", async ({
  page,
}) => {
  await page.goto("liquid-death.html");
  for (const b of await page.locator("#journey-tabs button").all()) {
    await b.click();
    await expect(b).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#journey-detail article")).toHaveCount(3);
  }
  for (const b of await page.locator("#week-tabs button").all()) {
    await b.click();
    await expect(b).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#calendar-content tbody tr")).toHaveCount(3);
  }
  await expect(page.locator("#calendar-content")).toContainText("Concept only");
});
test("carousel and blog reader support arrows, Escape and focus restoration", async ({
  page,
}) => {
  await page.goto("liquid-death.html");
  await page
    .getByRole("button", { name: "Read carousel frame 1", exact: true })
    .click();
  await expect(page.locator("#lightbox")).toBeVisible();
  await expect(page.locator("#reader-count")).toHaveText("1 / 5");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#reader-count")).toHaveText("2 / 5");
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Read carousel frame 1", exact: true }),
  ).toBeFocused();
  await page
    .getByRole("button", { name: "Read blog page 1", exact: true })
    .click();
  await page.getByRole("button", { name: "Next page", exact: true }).click();
  await expect(page.locator("#reader-count")).toHaveText("2 / 4");
  await page.getByRole("button", { name: "Close reader", exact: true }).click();
  await expect(page.locator("#lightbox")).toBeHidden();
});
test("mobile pages fit the viewport and touch destinations remain accessible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  await page.locator('[data-destination="mars"]').click();
  await expect(page.locator("#preview-title")).toHaveText("Creative");
  await page.locator("#return-universe").click();
  for (const path of [
    "./",
    "liquid-death.html",
    "prototype-3.html",
    "credits.html",
  ]) {
    await page.goto(path);
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `qa/mobile-${path === "./" ? "home" : path.split(".")[0]}.png`,
      fullPage: true,
    });
  }
  await page.goto("liquid-death.html");
  await page.locator(".toc summary").click();
  await expect(page.locator(".toc-index")).toBeVisible();
  await page.locator('.toc-index a[href="#calendar"]').click();
  await expect(page.locator(".toc details")).not.toHaveAttribute("open", "");
});
test("no WebGL still offers all destination content", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith("webgl")
        ? null
        : original.call(this, type, ...args);
    };
  });
  await page.goto("./");
  await expect(page.locator("#universe-scene")).toHaveClass(/scene-fallback/);
  await page.locator('[data-destination="saturn"]').click();
  await expect(page.locator("#preview-title")).toHaveText("Analytics");
});
test("no JavaScript keeps conventional navigation and original deliverables", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(baseURL);
  await expect(
    page.getByRole("heading", { name: "A world of possibility." }),
  ).toBeVisible();
  await page.locator('[data-destination="earth"]').click();
  await expect(page).toHaveURL(/liquid-death/);
  await expect(page.locator("#overview")).toContainText("Company mission");
  await expect(
    page.getByRole("link", {
      name: "View all original carousel frames in the presentation",
    }),
  ).toBeVisible();
  await context.close();
});
test("accessible home, destination, case and reader have no serious violations", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of [
    "./",
    "liquid-death.html",
    "prototype-3.html",
    "credits.html",
  ]) {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      results.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.map((n) => n.target),
      })),
    ).toEqual([]);
  }
  await page.goto("./");
  await page.locator('[data-destination="earth"]').click();
  expect(
    (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze())
      .violations,
  ).toEqual([]);
  await page.goto("liquid-death.html");
  await page
    .getByRole("button", { name: "Read blog page 1", exact: true })
    .click();
  expect(
    (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze())
      .violations,
  ).toEqual([]);
});
test("all local links, image resources and page anchors resolve under a repository base path", async ({
  page,
  request,
}) => {
  const paths = new Set();
  for (const route of [
    "./",
    "liquid-death.html",
    "prototype-3.html",
    "credits.html",
  ]) {
    await page.goto(route);
    for (const item of await page
      .locator("a[href],img[src]")
      .evaluateAll((els) =>
        els.map((e) => ({ url: e.href || e.src, tag: e.tagName })),
      )) {
      const url = new URL(item.url);
      if (url.origin !== new URL(page.url()).origin) continue;
      if (url.hash && url.pathname === new URL(page.url()).pathname) {
        expect(
          await page
            .locator(`[id="${decodeURIComponent(url.hash.slice(1))}"]`)
            .count(),
          item.url,
        ).toBe(1);
      }
      paths.add(url.pathname);
    }
  }
  for (const path of paths)
    expect((await request.get(path)).status(), path).toBe(200);
});

test("all five planets coexist and spatial labels navigate by keyboard", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await expect(page.locator("#universe-scene")).toHaveAttribute(
    "data-world-count",
    "5",
  );
  const overview = await page
    .locator("#universe-scene")
    .getAttribute("data-camera");
  for (const key of ["earth", "moon", "mars", "saturn", "forge"])
    await expect(page.locator(`[data-planet="${key}"]`)).toBeVisible();
  await page.locator('[data-planet="mars"]').focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#preview-title")).toHaveText("Creative");
  await expect(page.locator("#universe-scene")).not.toHaveAttribute(
    "data-camera",
    overview,
  );
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-destination="mars"]')).toBeFocused();
  await expect(page.locator("#universe-scene")).toHaveAttribute(
    "data-world-count",
    "5",
  );
});

test("camera travels through intermediate poses and pause settles motion", async ({
  page,
}) => {
  await page.goto("./");
  const host = page.locator("#universe-scene");
  await expect(host).toHaveAttribute("data-ready", "true");
  const start = await host.getAttribute("data-camera");
  await page.locator('[data-destination="saturn"]').click();
  await expect(host).toHaveAttribute("data-travel", "moving");
  await page.waitForTimeout(650);
  const middle = await host.getAttribute("data-camera");
  expect(middle).not.toBe(start);
  await page.locator("#motion-toggle").click();
  await expect(host).toHaveAttribute("data-travel", "idle");
  const end = await host.getAttribute("data-camera");
  expect(end).not.toBe(middle);
  await page.waitForTimeout(200);
  const frames = await host.getAttribute("data-frames");
  await page.waitForTimeout(300);
  await expect(host).toHaveAttribute("data-frames", frames);
});

test("current resume is a local downloadable PDF and no publicly accessible editable copy", async ({
  page,
  request,
}) => {
  await page.goto("./");
  const response = await request.get("assets/AJ-Hill-Resume.pdf");
  expect(response.status()).toBe(200);
  expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download resume PDF" }).click();
  expect((await download).suggestedFilename()).toBe("AJ-Hill-Resume.pdf");
  await expect(page.locator('a[href$="AJ-Hill-Resume.docx"]')).toHaveCount(0);
  expect((await request.get("assets/AJ-Hill-Resume.docx")).status()).toBe(404);
});

test("project entry and universe return retain the selected discipline", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await expect(page.locator("#universe-scene")).toHaveAttribute(
    "data-ready",
    "true",
  );
  await page.locator('[data-destination="mars"]').click();
  await page.locator("#preview-link").click();
  await expect(page).toHaveURL(/liquid-death.html#creative$/);
  await page.locator("footer a").click();
  await expect(page).toHaveURL(/destination=mars/);
  await expect(page.locator("#preview-title")).toHaveText("Creative");
});

test("phone and tablet separate text from the scene and expose all destinations", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1024, height: 768 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("./");
    await expect(page.locator("#universe-scene")).toHaveAttribute(
      "data-ready",
      "true",
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if (viewport.width <= 1100) {
      const copy = await page.locator(".hero-copy").boundingBox(),
        stage = await page.locator(".space-stage").boundingBox();
      expect(copy.y + copy.height).toBeLessThanOrEqual(stage.y + 1);
    }
    await page.screenshot({
      path: `qa/enhanced-${viewport.width}-home.png`,
      fullPage: true,
    });
    await page.goto("liquid-death.html");
    if (viewport.width === 390) {
      const image = await page.locator(".hero-art").boundingBox();
      expect(image.y).toBeLessThan(560);
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({ path: `qa/enhanced-${viewport.width}-case.png` });
  }
});

test("pointer selection on a planet and rapid destination changes remain usable", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.locator("#universe-scene")).toHaveAttribute(
    "data-ready",
    "true",
  );
  const marker = await page.locator('[data-planet="earth"]').boundingBox();
  // The Earth label is immediately below its projected limb in the overview.
  await page.mouse.click(marker.x + marker.width / 2, marker.y - 100);
  await expect(page.locator("#preview-title")).toHaveText("Marketing");
  await page.locator('[data-destination="mars"]').click();
  await page.locator('[data-destination="saturn"]').click();
  await expect(page.locator("#preview-title")).toHaveText("Analytics");
  await expect(page.locator("#universe-scene")).toHaveAttribute(
    "data-travel",
    "idle",
  );
  await page.keyboard.press("Escape");
  await expect(page.locator("#destination-preview")).toBeHidden();
});

test("renderer rests offscreen and context loss retains usable navigation", async ({
  page,
}) => {
  await page.goto("./");
  const host = page.locator("#universe-scene");
  await expect(host).toHaveAttribute("data-ready", "true");
  await page.locator("#about").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const frames = await host.getAttribute("data-frames");
  await page.waitForTimeout(300);
  await expect(host).toHaveAttribute("data-frames", frames);
  await page.locator("#universe").scrollIntoViewIfNeeded();
  await host.evaluate((e) =>
    e
      .querySelector("canvas")
      .dispatchEvent(new Event("webglcontextlost", { cancelable: true })),
  );
  await expect(host).toHaveClass(/scene-fallback/);
  await page.locator('[data-destination="moon"]').click();
  await expect(page.locator("#preview-title")).toHaveText("About me");
});

test("all public pages request exclusion from search results", async ({
  page,
}) => {
  for (const path of [
    "./",
    "liquid-death.html",
    "prototype-3.html",
    "credits.html",
  ]) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, nofollow, noarchive",
    );
  }
});

test("case headings fit when condensed fonts are unavailable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("liquid-death.html");
  await page.addStyleTag({
    content:
      ".case h1, .case h2, .case h3 { font-family: Arial, sans-serif !important; }",
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("Forge opens its own case study and returns to the same destination", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await expect(page.locator('[data-planet="forge"]')).toBeVisible();
  const forgeMarker = await page.locator('[data-planet="forge"]').boundingBox();
  await page.mouse.click(
    forgeMarker.x + forgeMarker.width / 2,
    forgeMarker.y - 35,
  );
  await expect(page.locator("#preview-title")).toHaveText("Game design");
  await page.keyboard.press("Escape");
  await page.locator('[data-planet="forge"]').click();
  await expect(page.locator("#preview-title")).toHaveText("Game design");
  await page.locator("#preview-link").click();
  await expect(page).toHaveURL(/prototype-3\.html$/);
  await expect(
    page.getByRole("heading", { name: "Spooky Road Racers" }),
  ).toBeVisible();
  await expect(page.locator("#project-overview")).toContainText("AJ Hill");
  await page.getByRole("link", { name: "Return to the universe" }).click();
  await expect(page.locator("#preview-title")).toHaveText("Game design");
  await expect(page.locator("#universe-scene")).toHaveAttribute(
    "data-view",
    "forge",
  );
});

test("Prototype 3 content, responsive layout, print control and static fallback", async ({
  page,
  browser,
  baseURL,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("prototype-3.html");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    for (const id of [
      "project-overview",
      "design-challenge",
      "design-process",
      "playtesting",
      "final-outcome",
      "reflection",
    ]) {
      await expect(page.locator(`#${id}`)).toBeVisible();
    }
  }
  await page.evaluate(() => {
    window.print = () => {
      document.body.dataset.printInvoked = "true";
    };
  });
  await page.getByRole("button", { name: "Print / save PDF" }).click();
  await expect(page.locator("body")).toHaveAttribute(
    "data-print-invoked",
    "true",
  );
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".project-index")).toBeHidden();
  await expect(page.locator(".hero-image img")).toBeVisible();
  const context = await browser.newContext({ javaScriptEnabled: false });
  const staticPage = await context.newPage();
  await staticPage.goto(new URL("prototype-3.html", baseURL).href);
  await expect(staticPage.locator("#reflection .case-copy")).not.toBeEmpty();
  await expect(staticPage.locator("main")).not.toContainText("Placeholder");
  await expect(staticPage.locator(".iteration")).toHaveCount(2);
  await context.close();
});

test("overview planet labels remain separate and accessible across screen sizes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("./");
    await expect(page.locator("#universe-scene")).toHaveAttribute(
      "data-world-count",
      "5",
    );
    const markers = page.locator("[data-planet]");
    const boxes = [];
    for (const marker of await markers.all()) {
      await expect(marker).toBeVisible();
      boxes.push(await marker.boundingBox());
    }
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i],
          b = boxes[j];
        expect(
          a.x + a.width <= b.x ||
            b.x + b.width <= a.x ||
            a.y + a.height <= b.y ||
            b.y + b.height <= a.y,
        ).toBe(true);
      }
  }
});

test("game photographs load and link to their original files", async ({
  page,
}) => {
  await page.goto("prototype-3.html");
  const photos = page.locator(".artifact-image");
  await expect(photos).toHaveCount(10);
  await expect(page.locator(".image-placeholder")).toHaveCount(0);
  for (const link of await photos.all()) {
    const img = link.locator("img");
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0))
      .toBe(true);
    const original = await page.request.get(await link.getAttribute("href"));
    expect(original.ok()).toBe(true);
    expect(original.headers()["content-type"]).toContain("image/");
    await expect(link).toHaveAttribute("target", "_blank");
  }
  const popupPromise = page.waitForEvent("popup");
  await photos.first().click();
  const popup = await popupPromise;
  await popup.waitForLoadState();
  expect(popup.url()).toContain("board-after.jpg");
  await popup.close();
});
