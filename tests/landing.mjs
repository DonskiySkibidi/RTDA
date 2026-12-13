import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";

const url = process.env.BASE_URL ?? "http://127.0.0.1:3030";
const viewports = [[320, 568],[390,844],[768,1024],[801,860],[1081,720],[1440,900],[1920,1080]];

async function check(browser, width, height) {
  const mobile = width <= 800;
  const page = await browser.newPage({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile });
  const errors = [];
  page.on("pageerror", err => errors.push(err.message));
  page.setDefaultTimeout(5000);
  const el = selector => page.locator(selector);

  async function go(selector, fraction = 0) {
    await el(selector).evaluate((target, y) => {
      scrollTo({ top: scrollY + target.getBoundingClientRect().top - innerHeight*y, behavior: "instant" });
    }, fraction);
    await page.evaluate(() => new Promise(resolve => {
      let frames = 5;
      const next = () => --frames ? requestAnimationFrame(next) : resolve(true);
      requestAnimationFrame(next);
    }));
  }

  async function pose(selector, target) {
    await go(selector, .55);
    const at = () => el(target).evaluate(node => getComputedStyle(node).transform);
    const first = await at();
    await go(selector, .06);
    const last = await at();
    assert.notEqual(first, last, target + " should move");
    await go(selector, .55);
    assert.equal(first, await at(), target + " must reverse");
  }

  try {
    await page.goto(url, {timeout: 20000});
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => document.querySelector(".rig").style.getPropertyValue("--turn"));
    const overflow = await page.evaluate(() => {
      const blocks = document.querySelectorAll("header, h1, h2, h3, dt, dd, footer, .book, .row, .select-part, .price-index a");
      return [...blocks].filter(node => {
        if (!node.clientWidth) return false;
        const rect = node.getBoundingClientRect();
        return rect.left < -1 || rect.right > innerWidth+1 || node.scrollWidth > node.clientWidth+2;
      }).map(node => node.innerText);
    });
    assert.deepEqual(overflow, [], "overflow at " + width);
    if (mobile) await el(".toggle").tap();
    const nav = mobile ? "dialog nav" : "header nav";
    await el(nav + ' a[href="#pump"]').click();
    await page.waitForURL("**/#pump");
    await page.waitForFunction(() => Math.abs(document.getElementById("pump").getBoundingClientRect().top) < 2);
    assert.deepEqual(await el(".pump dd").allTextContents(), ["3 500 ₽","3 900 ₽","6 000 ₽"]);
    await el(".pump .book").click();
    assert.deepEqual(await el("dialog .row").evaluateAll(nodes => nodes.map(n=>n.href)), ["tel:+79999011094","tel:+79165182572"]);
    await page.keyboard.press("Escape");

    await pose(".pump-visual", ".pump-photo");
    await pose("#exchange", ".sleeve >> nth=3");
    await go("#exchange");
    assert.equal(await el(".price-index [aria-current]").getAttribute("href"), "#exchange");
    assert.equal(await el(".group dt").count(), 12);
    assert.match(await el("#exchange").innerText(),/12 000 ₽[\s\S]+10 000 ₽/);
    await el(".select-part").click();
    await el("dialog[open]").waitFor();
    assert.equal(await el("#panel-title").innerText().then(s=>s.toLowerCase()), "подбор форсунки");
    await el(".all").click();
    assert.equal(await el('dialog a[href^="https://yandex.ru"]').count(), 3);
    await el(".close").click();

    for (let i=0; i<3; i++) {
      const row = ".facts article:nth-of-type("+(i+1)+")";
      const size = await el(row).evaluate(n => n.getBoundingClientRect().height);
      await go(row, (mobile ? .71 : .5) - size/height/2);
      assert(await el(row).evaluate(node => node.classList.contains("current")), "fact " + i);
      const step = await el("#about").evaluate(n => Number(n.style.getPropertyValue("--step")));
      assert.equal(step,i);
    }
    await page.emulateMedia({reducedMotion:"reduce"});
    await go(".pump-visual",.62);
    assert.equal(await el("#pump").evaluate(n => n.style.getPropertyValue("--fit")), "1");
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

async function failure(browser) {
  const page = await browser.newPage();
  try {
    await page.route("**/bosch*.jpg", route => route.abort());
    await page.goto(url);
    await page.locator(".no-image").waitFor();
    await page.locator(".assembly").waitFor({ state: "hidden", timeout: 3500 });
    assert(await page.locator(".pump .book").isVisible());
    assert.equal(await page.locator("#contacts .row").count(), 5);
  } finally { await page.close(); }
}

for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    const results = await Promise.allSettled([...viewports.map(args => check(browser,...args)),failure(browser)]);
    results.forEach((result, index) => {
      if(result.status === "rejected") {
        console.error(engine.name(), viewports[index] ?? "failure", result.reason.message.slice(0,250));
        process.exitCode = 1;
      }
    });
    console.log(engine.name(), results.filter(r => r.status==="fulfilled").length + "/" + results.length);
  } finally { await browser.close(); }
}
