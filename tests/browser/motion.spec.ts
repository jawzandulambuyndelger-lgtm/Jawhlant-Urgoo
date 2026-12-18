import { test, expect } from "@playwright/test";
declare global {
  interface Window {
    motionLayoutShift: number;
  }
}

test("every section reveals, reduced motion stays readable, and responsive changes do not hide controls", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    Object.assign(window, { motionLayoutShift: 0 });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
        };
        if (!shift.hadRecentInput)
          (
            window as Window & { motionLayoutShift: number }
          ).motionLayoutShift += shift.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto("/");
  await expect(page.locator("body")).toHaveAttribute(
    "data-motion-system",
    "full",
  );
  await expect
    .poll(() =>
      page
        .locator(".hero-line")
        .first()
        .evaluate((element) => getComputedStyle(element).opacity),
    )
    .toBe("1");
  const sections = page.locator("main > section, .footer");
  expect(await sections.count()).toBe(10);
  for (const section of await sections.all()) {
    await section.evaluate((element) =>
      element.scrollIntoView({ block: "start", behavior: "instant" }),
    );
    await expect(section).toHaveAttribute("data-motion-section", "visible");
    if ((await section.getAttribute("id")) === "home") continue;
    const group = (await section.getAttribute("data-motion-group"))
      ? section
      : section.locator("[data-motion-group]").first();
    await expect(group).toHaveAttribute("data-motion-state", "visible");
  }
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as Window & { motionLayoutShift: number }).motionLayoutShift,
      ),
    )
    .toBeLessThan(0.03);
  // Verify the visible transform, so a custom property alone cannot masquerade
  // as working parallax after GSAP has normalized an element's transforms.
  if (info.project.name === "desktop") {
    await expect
      .poll(() =>
        page
          .locator(".hero-image")
          .evaluate((image) =>
            Math.abs(
              new DOMMatrixReadOnly(getComputedStyle(image).transform).m42,
            ),
          ),
      )
      .toBeGreaterThan(1);
    await page.locator("#apartments").scrollIntoViewIfNeeded();
    const row = page.getByRole("button", {
      name: "A1 байрны дэлгэрэнгүй",
      exact: true,
    });
    await row.hover();
    await expect
      .poll(() =>
        row.evaluate((element) => getComputedStyle(element).translate),
      )
      .toBe("0px -3px");
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("body")).toHaveAttribute(
    "data-motion-system",
    "reduced",
  );
  await expect
    .poll(() =>
      page
        .locator("[data-motion-item]")
        .evaluateAll((elements) =>
          elements.every(
            (element) => getComputedStyle(element).opacity === "1",
          ),
        ),
    )
    .toBe(true);
  await expect
    .poll(() =>
      page
        .locator(".hotspot-dot")
        .first()
        .evaluate(
          (element) => getComputedStyle(element, "::after").animationName,
        ),
    )
    .toBe("none");
  const viewport = page.viewportSize()!;
  await page.setViewportSize({ width: 320, height: 800 });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBe(320);
  await page
    .locator("#calculator")
    .evaluate((element) => element.scrollIntoView({ behavior: "instant" }));
  await page.getByRole("button", { name: "100%", exact: true }).click();
  await expect(page.getByTestId("remaining")).toHaveText("0 ₮");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("body")).toHaveAttribute(
    "data-motion-system",
    "full",
  );
  await page.setViewportSize(viewport);
  await page.locator("#apartments").scrollIntoViewIfNeeded();
  const apartment = page.getByRole("button", {
    name: "A1 байрны дэлгэрэнгүй",
    exact: true,
  });
  await apartment.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog")).toContainText("61.75");
  await page.getByRole("button", { name: "Байрны дэлгэрэнгүйг хаах" }).click();
  await expect(apartment).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.locator('.master-plan-wrap svg [role="button"][aria-pressed="true"]'),
  ).toHaveAttribute("aria-label", /A1/);
  await page.locator(".payment-terms").scrollIntoViewIfNeeded();
  await expect(page.locator(".payment-terms")).toHaveAttribute(
    "data-motion-state",
    "visible",
  );
  await page.locator(".calculator-section").screenshot({
    scale: "css",
    path: `test-results/${info.project.name}-motion-calculator.png`,
    animations: "disabled",
  });
  expect(errors).toEqual([]);
});
