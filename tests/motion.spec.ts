import { test, expect, type Page } from "@playwright/test";
import { windows } from "./windows";
import { writeFile } from "node:fs/promises";
import { photoOffset } from "../src/_pages/landing/client/geometry";

const shade = (page: Page) =>
  page.locator("header").evaluate((el) => parseFloat(el.style.getPropertyValue("--shade")));
const heroY = (page: Page) =>
  page
    .locator("#H img")
    .evaluate(
      (img) => img.getBoundingClientRect().top - img.parentElement!.getBoundingClientRect().top,
    );

test("hero starts before hydration and finishes once", async ({ page }) => {
  await page.addInitScript(() => {
    document.addEventListener("animationstart", (e) => {
      if (e.animationName.startsWith("rise-")) performance.mark(e.animationName);
    });
  });
  await page.goto("/");
  await expect
    .poll(() => page.evaluate(() => performance.getEntriesByName("rise-title").length))
    .toBe(2);
  await expect
    .poll(() => page.evaluate(() => performance.getEntriesByName("rise-copy").length))
    .toBe(3);
  await expect
    .poll(() => page.locator("#H").evaluate((el) => el.getAnimations({ subtree: true }).length))
    .toBe(0);
  await page.evaluate(() => scrollTo(0, 200));
  await expect.poll(() => heroY(page)).toBeCloseTo(48, 1);
  await page.evaluate(() => scrollTo(0, 0));
  await expect.poll(() => heroY(page)).toBe(0);
  expect(await page.evaluate(() => performance.getEntriesByName("rise-title").length)).toBe(2);
});

test("header fades in, reverses and returns to fully transparent", async ({ page }) => {
  await page.goto("/");
  await expect.poll(() => shade(page)).toBe(0);
  for (const [s, target] of [
    [1, 1],
    [0, 0],
    [90, 1],
    [0, 0],
  ]) {
    const steps = await page.evaluate(async (s) => {
      const el = document.querySelector("header")!;
      const samples: number[] = [];
      scrollTo(0, s);
      const start = performance.now();
      while (performance.now() - start < 850) {
        await new Promise(requestAnimationFrame);
        samples.push(Number(el.style.getPropertyValue("--shade")));
      }
      return samples;
    }, s);
    expect(steps.some((v) => v > 0 && v < 1)).toBeTruthy();
    expect(steps.at(-1)).toBe(target);
  }
  await page.evaluate(() => scrollTo(0, 80));
  await expect.poll(() => shade(page)).toBeGreaterThan(0);
  await page.evaluate(() => scrollTo(0, 0));
  await expect.poll(() => shade(page)).toBe(0);
});

test("parallax across five photos with no exposed image edges", async ({ page }, info) => {
  expect(photoOffset(100, 300, 76, 900)).toBe(0);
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
  await page.evaluate(() => scrollTo(0, 200));
  await expect.poll(() => heroY(page)).toBeCloseTo(48, 1);
  const records = [];
  for (const [width, height] of windows) {
    await page.setViewportSize({ width, height });
    for (const id of ["H", "I", "P", "U", "C"]) {
      const samples = await page.evaluate(async (id) => {
        const el = document.querySelector("#" + id + " [data-parallax]")!;
        const img = el.querySelector("img")!;
        const top = el.getBoundingClientRect().top + scrollY;
        const bar = document.querySelector("header")!.offsetHeight;
        const rows = [];
        for (const y of id === "H"
          ? [0, 140, 0]
          : [top - innerHeight + 60, top - bar, top - bar + 120, top - innerHeight + 60]) {
          scrollTo(0, y);
          for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
          const box = el.getBoundingClientRect(),
            photo = img.getBoundingClientRect();
          rows.push({
            s: scrollY,
            y: photo.top - box.top,
            gap: Math.max(
              photo.top - Math.max(bar, box.top),
              Math.min(innerHeight, box.bottom) - photo.bottom,
              0,
            ),
          });
        }
        return rows;
      }, id);
      records.push({ width, id, samples });
      expect(
        samples.some((row) => Math.abs(row.y) > 6),
        JSON.stringify(records.at(-1)),
      ).toBeTruthy();
      expect(samples.at(-1)!.y).toBeCloseTo(samples[0].y, 1);
      expect(Math.max(...samples.map((row) => row.gap))).toBeLessThan(1);
    }
  }
  if (process.env.EVIDENCE)
    await writeFile(
      `${process.env.EVIDENCE}/positions-${info.project.name}.json`,
      JSON.stringify(records, null, 2),
    );
});

test("reduced motion and forced colors stop transforms", async ({ page, browserName }) => {
  await page.goto("/");
  await page.evaluate(() => scrollTo(0, 200));
  await expect.poll(() => heroY(page)).toBeCloseTo(48, 1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => heroY(page)).toBe(0);
  await expect.poll(() => shade(page)).toBe(1);
  expect(await page.evaluate(() => scrollY)).toBe(200);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(() => heroY(page)).toBeCloseTo(48, 1);
  if (browserName === "chromium") {
    await page.emulateMedia({ forcedColors: "active" });
    await expect.poll(() => heroY(page)).toBe(0);
  }
});
