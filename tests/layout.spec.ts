import { test, expect } from "@playwright/test";
import { windows, order, destinations } from "./windows";

test("G · geometry, addresses, prices and links", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (!r.ok() && r.status() >= 400) errors.push(r.url());
  });
  await page.goto("/");
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((img) => {
        img.loading = "eager";
        return img.decode();
      }),
    );
  });
  for (const [width, height] of windows) {
    await page.setViewportSize({ width, height });
    const result = await page.evaluate(() => {
      const geo = document.querySelector(".geo")!.getBoundingClientRect();
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        bar: document.querySelector("header")!.offsetHeight as number,
        href: [...document.links]
          .filter((a) => a.getClientRects().length)
          .map((a) => a.getAttribute("href")),
        offsets: [...document.querySelectorAll(".pin b")].map((b, i) => {
          const r = b.getBoundingClientRect();
          const [x, y] = [
            [42.3, 15.4],
            [31.4, 42.55],
            [73.6, 87.6],
          ][i];
          return Math.max(
            Math.abs(r.x + 23 - geo.x - (geo.width * x) / 100),
            Math.abs(r.y + 23 - geo.y - (geo.height * y) / 100),
          );
        }),
        broken: [...document.querySelectorAll(".phones a,.rates b")].some(
          (a) =>
            a.getBoundingClientRect().right > innerWidth ||
            getComputedStyle(a).whiteSpace !== "nowrap",
        ),
        photo: document.querySelector(".case img")!.getBoundingClientRect().width,
      };
    });
    expect(result, String(width)).toMatchObject({
      overflow: 0,
      bar: width < 720 ? 104 : width < 1000 ? 68 : 76,
      href: order(width),
      broken: false,
    });
    expect(result.photo).toBeCloseTo(width, 1);
    expect(Math.max(...result.offsets)).toBeLessThan(1);
  }
  for (const [i, destination] of destinations.entries()) {
    for (const prefix of ["A", "B"]) {
      const a = page.locator(`#${prefix}0${i + 1}`);
      await expect(a).toHaveAttribute("href", destination);
      await expect(a).toHaveAttribute("rel", "noopener noreferrer");
      await expect(a).toHaveAttribute("target", "_blank");
      await expect(a).toHaveAccessibleName(
        new RegExp(["Емельяново", "Воскресенск", "Рязань"][i] + ".*в новой вкладке"),
      );
    }
  }
  expect(errors).toEqual([]);
});

test("long data wraps while price stays intact", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    for (const el of document.querySelectorAll(".rates p span,.case .serif,#A03 small"))
      el.textContent += " дополнительный текст".repeat(5);
  });
  for (const width of [320, 720, 1000]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await expect(page.locator(".rates b").last()).toHaveCSS("white-space", "nowrap");
  }
});
