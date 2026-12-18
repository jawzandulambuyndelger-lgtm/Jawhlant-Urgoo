import { test, expect } from "@playwright/test";
import { PerspectiveCamera, Vector3 } from "three";
import { floorHeight } from "../../src/lib/exploration";

test("commercial floors highlight independently and focus without opening a residential plan", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.locator("#explore").scrollIntoViewIfNeeded();
  const stage = page.getByTestId("building-scene");
  const canvas = stage.locator("canvas");
  await expect(canvas).toBeVisible({ timeout: 30000 });
  const selection = page.locator('.floor-sidebar button[aria-pressed="true"]');
  await expect(selection).toHaveText("08");

  for (const floor of [1, 2, 3]) {
    await page.getByRole("button", { name: "Урд", exact: true }).click();
    await expect(stage).toHaveAttribute("data-camera-moving", "false");
    const bounds = await canvas.boundingBox();
    if (!bounds) throw Error("Missing building canvas");
    const camera = new PerspectiveCamera(
      40,
      bounds.width / bounds.height,
      0.1,
      180,
    );
    const factor = Math.max(1, 1.15 / camera.aspect);
    camera.position.set(0, 8.5 + 3.5 * factor, 39 * factor);
    camera.lookAt(0, 8.5, 0);
    camera.updateMatrixWorld();
    // A real point on the commercial facade, clear of the HTML hotspot.
    const projected = new Vector3(-2, floorHeight(floor), 5.605).project(
      camera,
    );
    const x = bounds.x + ((projected.x + 1) * bounds.width) / 2;
    const y = bounds.y + ((1 - projected.y) * bounds.height) / 2;
    if (info.project.name === "desktop") {
      await page.mouse.move(x, y);
      await expect(stage).toHaveAttribute("data-hover-block", "podium");
      await expect(stage).toHaveAttribute("data-hover-floor", String(floor));
      await expect(page.locator(".floor-hover-info")).toContainText(
        `${floor}-р давхар`,
      );
      await expect(page.locator(".floor-hover-info")).toContainText(
        "Худалдаа, үйлчилгээ",
      );
      await expect(stage).toHaveAttribute("data-mode", "site");
      await page.mouse.move(bounds.x + 5, bounds.y + 5);
      await expect(stage).toHaveAttribute("data-hover-floor", "");
      await page.mouse.click(x, y);
    } else {
      await page.touchscreen.tap(x, y);
      await expect(page.locator(".floor-hover-info")).toContainText(
        `${floor}-р давхар`,
      );
    }
    await expect(page.locator(".hotspot-info h3")).toHaveText(
      "Худалдаа, үйлчилгээ",
    );
    await expect(stage).toHaveAttribute("data-mode", "site");
    await expect(stage).toHaveAttribute("data-camera-moving", "false");
    await expect(selection).toHaveText("08");
    await expect(page.getByRole("dialog")).not.toBeVisible();
    await expect(page.locator(".floor-unit-label")).toHaveCount(0);
  }
  await page
    .getByRole("button", { name: "Анхны байрлал", exact: true })
    .click();
  await expect(stage).toHaveAttribute("data-hover-floor", "");
  expect(errors).toEqual([]);
});
