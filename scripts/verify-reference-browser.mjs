// Supply Playwright via NODE_PATH and a served site root as argv[2].
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const entry = new URL("textbook.html?focus=reference#sc17", process.argv[2]);
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [320, 390, 820, 1366]) {
    const mobile = width < 500;
    const page = await browser.newPage({
      viewport: { width, height: width === 320 ? 690 : 850 },
      isMobile: mobile,
      hasTouch: mobile,
      locale: "zh-CN",
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const root = page.locator("#reference");
    const select = (name) => root.locator("#ref-" + name);
    const dist = select("nearest"),
      gap = select("gap");
    async function preset(id) {
      const button = root.locator('[data-ref-case="' + id + '"]');
      if (mobile) await button.tap();
      else await button.click();
      assert.equal(await button.getAttribute("aria-pressed"), "true");
    }
    async function check(a, delta) {
      const note = [width, a, delta].join(" / ");
      const result = await root.evaluate((el) => {
        const text = (name) => el.querySelector("#ref-" + name).textContent;
        return {
          values: [...el.querySelectorAll("input")].map(
            (input) => input.valueAsNumber,
          ),
          outputs: [...el.querySelectorAll("output")].map((o) =>
            Number(o.textContent),
          ),
          labels: [text("a"), text("b")],
          score: text("score"),
          decision: text("decision"),
          tracks: [...el.querySelectorAll(".ref-track")].map(
            (track) =>
              (13 * track.querySelector("i").getBoundingClientRect().width) /
              track.getBoundingClientRect().width,
          ),
          aligned: [...el.querySelectorAll(".ref-track")].every((track) => {
            const chart = track.parentElement;
            const bar = track.getBoundingClientRect();
            const scale = chart
              .querySelector(".ref-scale")
              .getBoundingClientRect();
            const label = track.previousElementSibling.getBoundingClientRect();
            return (
              Math.abs(bar.left - scale.left) < 1 &&
              bar.width === scale.width &&
              label.top < bar.top &&
              label.bottom > bar.bottom
            );
          }),
          fits:
            el.scrollWidth <= el.clientWidth + 1 &&
            document.documentElement.scrollWidth <= innerWidth,
        };
      });
      const score = 1 / (1 + Math.exp(-delta));
      assert.deepEqual(result.values, [a, delta], note);
      assert.deepEqual(result.outputs, [a, delta], note);
      assert.deepEqual(
        result.labels,
        [a.toFixed(1), (a + delta).toFixed(1)],
        note,
      );
      assert.equal(result.score, score.toFixed(3), note);
      assert.equal(
        result.decision,
        a <= 2 && score >= 0.7 ? "候选 A" : "Unknown",
        note,
      );
      assert.ok(Math.abs(result.tracks[0] - a) < 0.01, note);
      assert.ok(Math.abs(result.tracks[1] - a - delta) < 0.01, note);
      assert.ok(result.aligned, "Axis and label alignment " + note);
      assert.ok(result.fits, "Overflow " + note);
    }
    await page.goto(entry.href);
    await dist.waitFor();
    await check(0.1, 1);
    await preset("far");
    await check(10, 1); // Same 0.731 as Q-near; fails distance gate.
    await gap.press("End");
    await check(10, 3);
    await preset("tie");
    await check(0.1, 0);
    await preset("near");
    await gap.press("ArrowLeft");
    await check(0.1, 0.9);
    await gap.press("ArrowLeft");
    await check(0.1, 0.8); // Just below score threshold.
    await dist.fill("2");
    await check(2, 0.8);
    await gap.press("ArrowRight");
    await check(2, 0.9); // Exactly on inclusive distance threshold.
    await dist.press("ArrowRight");
    await check(2.1, 0.9);
    await dist.fill("8");
    await gap.press("End");
    await check(8, 3);
    const answer = (value) =>
      root.locator('[data-ref-answer="' + value + '"]').press("Enter");
    const feedback = root.locator(".ref-feedback");
    await answer("label");
    assert.match(await feedback.innerText(), /再看/);
    await answer("unknown");
    assert.match(await feedback.innerText(), /判断正确/);
    await page.reload();
    await dist.waitFor();
    await check(8, 3);
    assert.match(await feedback.innerText(), /判断正确/);
    await dist.fill("2");
    await check(2, 3);
    await page.locator("[data-ref-up]").press("Enter");
    assert.ok(
      await page
        .locator('[data-ref-case="near"]')
        .evaluate(
          (el) =>
            el === document.activeElement &&
            el.getBoundingClientRect().top > 50 &&
            el.getBoundingClientRect().bottom < innerHeight,
        ),
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      width,
      "reference scores, absolute distance, graph, decisions, feedback and reload",
    );
    await page.close();
  }
} finally {
  await browser.close();
}
