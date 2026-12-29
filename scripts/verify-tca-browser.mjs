// Chrome with Playwright on NODE_PATH. Pass the local or public site root.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [320, 390, 820, 1366]) {
    const p = await browser.newPage({
      viewport: { width, height: 860 },
      isMobile: width < 500,
      hasTouch: width < 500,
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(13000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const el = (s) => p.locator(s).first();
    const go = (s) => (width < 500 ? el(s).tap() : el(s).press("Enter"));
    async function check(n, cycle) {
      await el("#tca-balance").waitFor();
      const totals = [1 + 2 * cycle, 1 + 3 * cycle, cycle, cycle].map(
        (v) => v * n,
      );
      assert.deepEqual(
        (await p.locator(".tca-results b").allTextContents()).map(Number),
        totals,
      );
      assert.deepEqual(
        await p
          .locator(".tca-track")
          .evaluateAll((tracks) =>
            tracks.map((t) =>
              Array.from(t.children).reduce(
                (s, c) => s + parseFloat(c.style.width),
                0,
              ),
            ),
          ),
        totals.map((v) => v * 12.5),
      );
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
    }
    await p.goto(new URL("textbook.html?q=TCA#a03", process.argv[2]).href);
    await go("#next-step-preview a");
    await go('.reading-jumps [href="#tca-balance"]');
    await check(1, 0);
    await go(".tca-stage button:last-child");
    await check(1, 1);
    await go(".tca-unit button:last-child");
    await check(2, 1);
    await go(".tca-stage button:first-child");
    await check(2, 0);
    await go(".tca-stage button:last-child");
    await check(2, 1);
    await go(".book-brand");
    await go("#recent-chapter");
    await check(2, 1);
    await p.reload();
    await check(2, 1);
    if (process.env.FRAMES)
      await el("#tca-balance").screenshot({
        path: process.env.FRAMES + "bio" + width + ".png",
      });
    await el("[data-attempt-text]").fill("氧耗方向有助于区分。");
    await el("[data-attempt-confidence]").selectOption("high");
    await go("[data-submit-attempt]");
    await go(".check-answer summary");
    await go("[data-review-links] summary");
    await go('a.review-cue[href="#step-a05-5"]');
    await go("#step-a05-5 [data-review-back]");
    await go("#next-step-preview a");
    await el("#step-c02-1").waitFor();
    await p.goBack();
    await check(2, 1);
    assert.equal(
      await el("[data-attempt-text]").inputValue(),
      "氧耗方向有助于区分。",
    );
    assert.equal(await el("#chapter-search").inputValue(), "TCA");
    await go(".tca-reset");
    await check(1, 0);
    assert.deepEqual(errors, []);
    await p.close();
    console.log(
      "PASS",
      width,
      "A03→A05, 4 carbon and carrier totals, proportional bars, resume, quiz, review, C02 and back",
    );
  }
} finally {
  await browser.close();
}
