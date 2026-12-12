import { test, expect, type Page } from "@playwright/test";
import { windows, order } from "./windows";

async function trap(page: Page) {
  await page.evaluate(() => {
    document.addEventListener(
      "click",
      (event) => {
        const a = event.target instanceof Element && event.target.closest("a");
        if (a && !a.hash) {
          event.preventDefault();
          document.body.dataset.request = a.getAttribute("href")!;
        }
      },
      true,
    );
  });
}

test("S1, S2, S3, X1, X2 · service, conditions and questions", async ({ page }) => {
  await page.goto("/");
  await trap(page);
  await page.setViewportSize({ width: 320, height: 568 });
  async function go(parent: string, id: string) {
    await page.locator(parent + ' a[href="#' + id + '"]:visible').click();
    await expect(page.locator("#" + id)).toBeFocused();
    await expect(page.locator("article:target")).toHaveCount(id === "CI" || id === "CP" ? 1 : 0);
  }
  await go("nav", "U");
  expect((await page.locator(".rates b").last().boundingBox())!.y).toBeLessThan(540);
  await expect(page.locator(".rates b")).toHaveText(["500 ₽", "3 500 ₽"]);
  await expect(page.locator(".group")).toContainText("Консультация бесплатна.");
  await go("#U", "C");
  await go("#C", "U");
  await go("header", "H");
  await go("#H", "I");
  await expect(page.locator("#I")).toContainText("распечатку");
  await go("#I", "U");
  await go("#U", "C");
  await go("#C", "M");
  await page.locator("#A02").click();
  await go("nav", "P");
  await expect(page.locator("#P")).toContainText("Уточните у мастера");
  await go("#P", "U");
  await go("#U", "C");
  await go("#C", "M");
  await page.locator("#B03").click();
  await go("header", "C");
  await go("nav", "I");
  await go("#I", "P");
  await go("#P", "I");
  await go("#I", "CI");
  await page.locator("#CP").scrollIntoViewIfNeeded();
  await expect(page.locator("#CI")).toHaveCSS("outline-width", "2px");
  await go("nav", "P");
  await go("#P", "CP");
  await go("#C", "U");
  await page.goBack();
  await expect(page.locator("#CP:target")).toHaveCSS("outline-width", "2px");
});

test("K · keyboard order and intercepted actions", async ({ page }) => {
  test.setTimeout(180000);
  for (const [width] of windows) {
    if (width === 901) continue;
    const height = width === 320 ? 568 : width === 844 ? 390 : width === 900 ? 501 : 800;
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await trap(page);
    const sequence = order(width);
    for (const [key, links] of [
      ["Tab", sequence],
      ["Shift+Tab", sequence.slice(0, -1).reverse()],
    ] as const) {
      for (const href of links) {
        await page.keyboard.press(key);
        const focus = page.locator("a:focus");
        await expect(focus).toHaveAttribute("href", href, { timeout: 1500 });
        const r = await focus.boundingBox();
        expect(r!.y, width + " " + href).toBeGreaterThanOrEqual(-1);
        expect(r!.y + r!.height).toBeLessThanOrEqual(height + 1);
        if (key === "Tab" && !href.startsWith("#")) {
          await page.keyboard.press("Enter");
          await expect(page.locator("body")).toHaveAttribute("data-request", href);
        }
      }
    }
    await page.keyboard.press("Enter");
    await expect(page.locator("#I")).toBeFocused();
  }
});

test("direct fragments, resize and current location", async ({ page }) => {
  await page.goto("/#CI");
  await expect(page.locator("#CI")).toBeFocused();
  await page.goto("/#CP");
  await expect(page.locator("#CP")).toBeFocused();
  await page.goto("/#U");
  await page.goBack();
  await expect(page.locator("#CP:target")).toHaveCount(1);
  await page.locator("header a[href='#C']:visible").focus();
  for (const width of [719, 720, 999, 1000, 719]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(page.locator("header a[href='#C']:visible")).toBeFocused();
  }
  for (const id of ["M", "C", "U", "P", "I", "H"]) {
    await page.evaluate((id) => document.getElementById(id)!.scrollIntoView(), id);
    const current = page.locator("header [aria-current]");
    if (id === "H") await expect(current).toHaveCount(0);
    else await expect(current).toHaveAttribute("href", "#" + id);
    await expect(page.locator("#CP:target")).toHaveCount(1);
  }
});

test.describe("touch", () => {
  test.use({ hasTouch: true });
  test("S4, X3 · all native actions, no navigation", async ({ page }) => {
    await page.goto("/");
    await trap(page);
    for (const width of [320, 720, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      for (const a of await page.locator("a[href^='tel:'],a[target]").all()) {
        await a.tap();
        await expect(page.locator("body")).toHaveAttribute(
          "data-request",
          (await a.getAttribute("href"))!,
        );
      }
    }
    await expect(page.locator("#A02 small")).toHaveText("ул. Путепровод, 2");
    await page.locator("#M a[href='#C']").tap();
    await expect(page.locator("#C")).toBeFocused();
  });
});
