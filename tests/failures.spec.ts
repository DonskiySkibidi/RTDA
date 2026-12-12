import { test, expect } from "@playwright/test";

test.describe("server HTML", () => {
  test.use({ javaScriptEnabled: false });
  test("native S3, map and phones without runtime", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".pin,.place")).toHaveCount(6);
    await expect(page.locator("a[href^='tel:']")).toHaveCount(4);
    await page.locator("nav a[href='#U']").click();
    await expect(page.locator("#U:target")).toHaveCount(1);
    await page.locator(".cta").click();
    await expect(page.locator("#C:target")).toHaveCount(1);
    await expect(page.locator("article:target")).toHaveCount(0);
  });
});

test("missing media and fonts leave all addresses and actions", async ({ page }) => {
  await page.route("**/rtda/**", (r) => r.abort());
  await page.goto("/#M");
  await expect(page.locator("#A02")).toContainText("ул. Путепровод, 2");
  await expect(page.locator(".pin")).toHaveCount(3);
  await expect(page.locator(".phones a")).toHaveCount(4);
  await page.locator("#M a[href='#C']").click();
  await expect(page.locator("#C")).toBeFocused();
  await page.locator("nav a[href='#I']").click();
  await page.locator("#I a[href='#CI']").click();
  await expect(page.locator("#CI")).toBeFocused();
  await expect(page.locator("#H img")).toHaveCSS("transform", "none");
});

test("repeat target, no delayed return to a previous question", async ({ page }) => {
  await page.route("**/*.woff", async (r) => {
    await new Promise((done) => setTimeout(done, 500));
    await r.continue();
  });
  await page.goto("/#CI", { waitUntil: "domcontentloaded" });
  await page.locator("nav a[href='#U']").click();
  await page.evaluate(() => document.fonts.ready);
  await page.locator("nav a[href='#U']").click();
  await expect(page.locator("#U")).toBeFocused();
  await expect(page.locator("article:target")).toHaveCount(0);
});
