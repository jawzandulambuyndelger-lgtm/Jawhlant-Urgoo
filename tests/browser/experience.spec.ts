import { test, expect } from "@playwright/test";
test("connected building, floor, apartment, interior and pricing journey", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "mn");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "шинэ өргөө",
  );
  await page.screenshot({
    scale: "css",
    path: `test-results/${testInfo.project.name}-home.png`,
    fullPage: false,
    animations: "disabled",
  });
  await page.locator("#explore").scrollIntoViewIfNeeded();
  await expect(
    page.locator('[data-testid="building-scene"] canvas'),
  ).toBeVisible({ timeout: 30000 });
  // Camera preset and zoom must change the actual rendered geometry.
  const canvas = page.locator('[data-testid="building-scene"] canvas');
  await expect(page.locator(".scene-block.active")).toContainText("Б блок");
  const before = await canvas.screenshot({ scale: "css" });
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("3D canvas has no visible bounds");
  const start = {
    x: bounds.x + bounds.width * 0.6,
    y: bounds.y + bounds.height * 0.55,
  };
  const end = {
    x: bounds.x + bounds.width * 0.4,
    y: bounds.y + bounds.height * 0.45,
  };
  if (testInfo.project.name === "mobile") {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [start],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [end],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await cdp.detach();
  } else {
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(end.x, end.y, { steps: 8 });
    await page.mouse.up();
  }
  expect(before.equals(await canvas.screenshot({ scale: "css" }))).toBe(false);
  await expect(page.getByTestId("building-scene")).toHaveAttribute(
    "data-mode",
    "site",
  );
  await page.getByRole("button", { name: "Дээрээс", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Дээрээс", exact: true }),
  ).toHaveClass("active");
  const after = await canvas.screenshot({ scale: "css" });
  expect(before.equals(after)).toBe(false);
  await page.locator(".scene-layout").screenshot({
    scale: "css",
    path: `test-results/${testInfo.project.name}-building.png`,
    animations: "disabled",
  });
  await page.getByRole("button", { name: "Томруулах", exact: true }).click();
  await page
    .getByRole("button", { name: "Анхны байрлал", exact: true })
    .click();
  await page.getByRole("button", { name: "02 Автомашины зогсоол" }).click();
  await expect(page.locator(".hotspot-info")).toContainText("концепц");
  await page
    .getByRole("button", { name: "15-р давхар сонгох", exact: true })
    .click();
  await expect(page.getByLabel("План харах давхар")).toHaveValue("15");
  await page.getByLabel("План харах давхар").selectOption("4");
  await expect(
    page.getByRole("heading", { name: "4-р давхрын байрууд" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "A1 байрны дэлгэрэнгүй", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog")).toContainText("61.75");
  await page.getByRole("tab", { name: "3D загвар", exact: true }).click();
  await expect(page.locator(".apartment-view canvas")).toBeVisible();
  await page
    .locator(".apartment-view")
    .screenshot({ path: `test-results/${testInfo.project.name}-interior.png` });
  await expect(page.getByRole("tab", { name: "Өрөө үзэх" })).toHaveCount(0);
  await page.getByRole("button", { name: "Интерьер томруулах" }).click();
  await page.getByRole("button", { name: "Байрны ерөнхий харагдац" }).click();
  await page.getByRole("button", { name: "Байрны дэлгэрэнгүйг хаах" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.locator("#calculator").scrollIntoViewIfNeeded();
  await page.getByLabel("Нийт талбай", { exact: true }).selectOption("61.75");
  await page.getByRole("button", { name: "100%", exact: true }).click();
  await expect(page.getByTestId("total-price")).toHaveText("247,000,000 ₮");
  await expect(page.getByTestId("remaining")).toHaveText("0 ₮");
  await page.getByLabel("Нийт талбай", { exact: true }).selectOption("43.43");
  await page.getByRole("button", { name: "80%", exact: true }).click();
  await expect(page.getByTestId("total-price")).toHaveText("178,063,000 ₮");
  await expect(page.getByTestId("down-payment")).toHaveText("142,450,400 ₮");
  // The shared SVG also provides keyboard apartment selection.
  await page.locator("#apartments").scrollIntoViewIfNeeded();
  const b1 = page
    .locator('.master-plan-wrap svg [role="button"]')
    .filter({ has: page.locator("title", { hasText: "B1" }) });
  await b1.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toContainText("43.43");
  await page.getByRole("button", { name: "Байрны дэлгэрэнгүйг хаах" }).click();
  await page
    .locator(".block-tabs button")
    .filter({ hasText: "А блок" })
    .click();
  await page
    .getByRole("button", { name: "A2 байрны дэлгэрэнгүй", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toContainText(
    "А блокийн захиалга дууссан",
  );
  await expect(
    page.getByRole("button", { name: "Үнийн тооцоо хийх", exact: true }),
  ).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  expect(errors).toEqual([]);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);
});
test("source imagery, mobile navigation, nearby filters and direct contacts", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  if (testInfo.project.name === "mobile") {
    await page.getByRole("button", { name: "Цэс нээх" }).click();
    await page
      .locator("#mobile-nav")
      .getByRole("link", { name: /Байршил/ })
      .click();
    await expect(page.locator("#mobile-nav")).toHaveCount(0);
  }
  await page.locator("#location").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Худалдаа", exact: true }).click();
  await expect(page.locator(".nearby-list li")).toHaveCount(2);
  await expect(page.locator(".nearby-list")).toContainText("Kaidu Mall");
  await page.locator("#apartments").scrollIntoViewIfNeeded();
  for (const code of ["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4"]) {
    await page
      .getByRole("button", { name: `${code} байрны дэлгэрэнгүй`, exact: true })
      .click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.locator(".apartment-render")).toBeVisible();
    await expect
      .poll(
        async () =>
          await page
            .locator(".apartment-render")
            .evaluate(
              (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
            ),
      )
      .toBe(true);
    await page
      .getByRole("button", { name: "Байрны дэлгэрэнгүйг хаах" })
      .click();
  }
  await expect(page.locator(".phone-list a")).toHaveCount(5);
  await expect(page.locator("form")).toHaveCount(0);
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  await page.screenshot({
    scale: "css",
    path: `test-results/${testInfo.project.name}-full.png`,
    fullPage: true,
    animations: "disabled",
  });
  expect(
    await page.evaluate(() =>
      [...document.images]
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.src),
    ),
  ).toEqual([]);
});

test("WebGL fallback preserves the apartment and price journey", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: Parameters<typeof original>
    ) {
      if (String(args[0]).includes("webgl")) return null;
      return original.apply(this, args);
    } as typeof original;
  });
  await page.goto("/");
  await page.locator("#explore").scrollIntoViewIfNeeded();
  await expect(page.locator(".scene-fallback")).toBeVisible({ timeout: 30000 });
  await expect(page.locator(".fallback-image")).toBeVisible();
  await page
    .getByRole("button", { name: "9-р давхар сонгох", exact: true })
    .click();
  await page
    .getByRole("button", { name: "B3 байрны дэлгэрэнгүй", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toContainText("43.43");
  await page.getByRole("button", { name: "Байрны дэлгэрэнгүйг хаах" }).click();
  await page.locator("#calculator").scrollIntoViewIfNeeded();
  await page.getByLabel("Нийт талбай", { exact: true }).selectOption("43.43");
  await expect(page.getByTestId("total-price")).toHaveText("186,749,000 ₮");
});
