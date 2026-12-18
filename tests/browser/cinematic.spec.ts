import { test, expect } from "@playwright/test";
import { PerspectiveCamera, Vector3 } from "three";
import { floorHeight } from "../../src/lib/exploration";
test("floor hover, detached plan and source-based apartment model are connected", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.locator("#explore").scrollIntoViewIfNeeded();
  const stage = page.getByTestId("building-scene");
  const canvas = stage.locator("canvas");
  await expect(canvas).toBeVisible({ timeout: 30000 });
  await page.getByRole("button", { name: "Урд", exact: true }).click();
  await expect(stage).toHaveAttribute("data-camera-moving", "false");
  const bounds = await canvas.boundingBox();
  if (!bounds) throw Error("Missing canvas");
  const factor = Math.max(1, 1.15 / (bounds.width / bounds.height));
  const camera = new PerspectiveCamera(
    40,
    bounds.width / bounds.height,
    0.1,
    180,
  );
  camera.position.set(0, 8.5 + 3.5 * factor, 39 * factor);
  camera.lookAt(0, 8.5, 0);
  camera.updateMatrixWorld();
  const point = (floor: number) => {
    const p = new Vector3(8.8, floorHeight(floor), 5.5).project(camera);
    return {
      x: bounds.x + ((p.x + 1) * bounds.width) / 2,
      y: bounds.y + ((1 - p.y) * bounds.height) / 2,
    };
  };
  if (info.project.name === "desktop") {
    const eight = point(8);
    await page.mouse.move(eight.x, eight.y);
    await expect(stage).toHaveAttribute("data-hover-floor", "8");
    await expect(stage).toHaveAttribute("data-mode", "site");
    const nine = point(9);
    await page.mouse.move(nine.x, nine.y);
    await expect(stage).toHaveAttribute("data-hover-floor", "9");
    await expect(page.locator(".floor-hover-info")).toContainText("9-р давхар");
    await page.mouse.move(bounds.x + 5, bounds.y + 5);
    await expect(stage).toHaveAttribute("data-hover-floor", "");
    await page.mouse.click(nine.x, nine.y);
  } else {
    const nine = point(9);
    await page.touchscreen.tap(nine.x, nine.y);
  }
  await expect(stage).toHaveAttribute("data-mode", "floor");
  await expect(stage).toHaveAttribute("data-hover-floor", "");
  await expect(stage).toHaveAttribute("data-camera-moving", "false");
  await expect(page.locator(".floor-unit-label")).toHaveCount(8);
  await page.locator(".scene-layout").screenshot({
    scale: "css",
    path: `test-results/${info.project.name}-detached-floor.png`,
  });
  await page.getByRole("button", { name: "02 · Барилга", exact: true }).click();
  await expect(stage).toHaveAttribute("data-mode", "building");
  await expect(stage).toHaveAttribute("data-camera-moving", "false");
  await page
    .getByRole("button", { name: "03 · 3D давхар", exact: true })
    .click();
  await expect(stage).toHaveAttribute("data-camera-moving", "false");
  await page
    .getByRole("button", { name: "B3 байр 3D планаас сонгох", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog")).toContainText("43.43");
  await expect(
    page.getByRole("tab", { name: "Өрөө үзэх", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("tab", { name: "3D загвар", exact: true }).click();
  await expect(page.locator(".apartment-view canvas")).toBeVisible();
  await expect(page.locator(".apartment-view")).toHaveAttribute(
    "data-camera-moving",
    "false",
  );
  await page
    .locator(".apartment-view")
    .screenshot({
      scale: "css",
      path: `test-results/${info.project.name}-source-based-apartment.png`,
    });
  const roomCanvas = page.locator(".apartment-view canvas");
  const roomBounds = await roomCanvas.boundingBox();
  if (!roomBounds) throw Error("Missing room canvas");
  const beforeDrag = await roomCanvas.screenshot({ scale: "css" });
  if (info.project.name === "mobile") {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [
        {
          x: roomBounds.x + roomBounds.width * 0.5,
          y: roomBounds.y + roomBounds.height * 0.4,
        },
      ],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [
        {
          x: roomBounds.x + roomBounds.width * 0.7,
          y: roomBounds.y + roomBounds.height * 0.48,
        },
      ],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await cdp.detach();
  } else {
    await page.mouse.move(
      roomBounds.x + roomBounds.width * 0.5,
      roomBounds.y + roomBounds.height * 0.4,
    );
    await page.mouse.down();
    await page.mouse.move(
      roomBounds.x + roomBounds.width * 0.7,
      roomBounds.y + roomBounds.height * 0.48,
      { steps: 8 },
    );
    await page.mouse.up();
  }
  expect(beforeDrag.equals(await roomCanvas.screenshot({ scale: "css" }))).toBe(
    false,
  );
  await page.getByRole("button", { name: "Интерьер томруулах" }).click();
  await expect(page.locator(".apartment-view")).toHaveAttribute(
    "data-camera-moving",
    "false",
  );
  await page.getByRole("button", { name: "Байрны ерөнхий харагдац" }).click();
  await expect(page.locator(".apartment-view")).toHaveAttribute(
    "data-camera-moving",
    "false",
  );
  await page.getByRole("button", { name: "Байрны дэлгэрэнгүйг хаах" }).click();
  expect(errors).toEqual([]);
});

test("exterior object picking and the side menu both focus their selected area", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#explore").scrollIntoViewIfNeeded();
  const stage = page.getByTestId("building-scene");
  const canvas = stage.locator("canvas");
  await expect(canvas).toBeVisible({ timeout: 30000 });
  await page.getByRole("button", { name: "Урд", exact: true }).click();
  await expect(stage).toHaveAttribute("data-camera-moving", "false");
  const bounds = await canvas.boundingBox();
  if (!bounds) throw Error("Missing canvas");
  const factor = Math.max(1, 1.15 / (bounds.width / bounds.height));
  const camera = new PerspectiveCamera(
    40,
    bounds.width / bounds.height,
    0.1,
    180,
  );
  camera.position.set(0, 8.5 + 3.5 * factor, 39 * factor);
  camera.lookAt(0, 8.5, 0);
  camera.updateMatrixWorld();
  const car = new Vector3(-8, 0.8, 11).project(camera);
  await page.mouse.click(
    bounds.x + ((car.x + 1) * bounds.width) / 2,
    bounds.y + ((1 - car.y) * bounds.height) / 2,
  );
  await expect(page.locator(".hotspot-info h3")).toHaveText(
    "Автомашины зогсоол",
  );
  await expect(stage).toHaveAttribute("data-camera-moving", "false");
  const before = await canvas.screenshot({ scale: "css" });
  await page
    .locator(".hotspot-list button")
    .filter({ hasText: "Ногоон байгууламж" })
    .click();
  await expect(stage).toHaveAttribute("data-camera-moving", "false");
  await expect(page.locator(".hotspot-info h3")).toHaveText(
    "Ногоон байгууламж",
  );
  expect(before.equals(await canvas.screenshot({ scale: "css" }))).toBe(false);
});

test("active navigation tracks both scroll directions and floor plan hover is informative", async ({
  page,
}) => {
  await page.goto("/");
  for (const section of [
    "about",
    "explore",
    "apartments",
    "location",
    "contact",
    "apartments",
    "about",
    "home",
  ]) {
    await page.locator("#" + section).scrollIntoViewIfNeeded();
    await expect(
      page.locator(`.desktop-nav a[href="#${section}"]`),
    ).toHaveAttribute("aria-current", "location");
  }
  await page.locator("#apartments").scrollIntoViewIfNeeded();
  const apt = page
    .locator('.master-plan-wrap svg [role="button"]')
    .filter({ has: page.locator("title", { hasText: "A3" }) });
  await apt.hover();
  await expect(page.locator(".floor-plan-tooltip")).toContainText("61.75");
  await expect(page.locator(".floor-plan-tooltip")).toContainText("3 өрөө");
  await page.setViewportSize({ width: 320, height: 800 });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBe(320);
});
