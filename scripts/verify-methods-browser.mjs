// Optional UI regression. Serve the repository locally. With Playwright and Chrome available:
// node scripts/verify-methods-browser.mjs http://127.0.0.1:8000/
// A Playwright install outside this project can be provided through NODE_PATH.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = new URL('singlecell-spatial-lab.html?from=sp04&title=Spatial+Graph&q=spatial#graph', process.argv[2]);
const browser = await chromium.launch({channel:'chrome'});
try {
  for (const width of [320,390,761,1320]) {
    const page = await browser.newPage({viewport:{width,height:width<400?760:880}});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const at = selector => page.locator(selector).first();
    const click = selector => at(selector).click();
    const text = selector => at(selector).textContent();
    const change = topic => at('[data-switch-topic]').selectOption(topic);
    const key = (name,k) => at(`[data-param="${name}"]`).press(k);
    const values = () => page.locator('.ow-readout dd').allTextContents();
    const fits = async () => {
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),width);
      assert.doesNotMatch(await text('#methods-lab'),/NaN|undefined|Infinity/);
    };

    await page.goto(url.href);
    await click('[data-next]');
    await click('[data-pin]');
    for (let n=0; n<10; n++) await key('radius','ArrowRight');
    assert.equal(await text('[data-graph-step]'),'1');
    assert.deepEqual((await values()).slice(0,2),['2 / 14','8.75']);
    assert.equal(await page.locator('[data-summary-plot] circle').count(),8);
    assert.match(await text('[data-change-explanation]'),/1.25/);
    assert.match(await text('[data-comparison]'),/10.00/);
    await fits();
    await click('[data-restore-pin]');
    assert.equal((await values())[1],'10.00');
    await click('[data-keep-step]');
    await key('radius','ArrowRight');
    assert.equal(await text('[data-graph-step]'),'0');
    await click('[data-keep-step]');
    await click('[data-restore-pin]');
    await click('[name=method-answer][value="1"]');
    await click('[data-check]');
    await click('.methods-numbers summary');
    await page.evaluate(() => {
      document.querySelector('.ow-plot').scrollLeft = 143;
      document.querySelector('.methods-numbers details .ow-table').scrollLeft = 104;
    });
    await click('[data-next]');
    assert.match(await text('[data-comparison]'),/步数不同/);

    await change('deconvolution');
    await click('[data-pin]');
    await click('[data-preset=identical]');
    await key('noise','End');
    assert.equal(await text('[data-live-loss]'),'Loss 2.000');
    assert.match(await text('[data-comparison]'),/无唯一解/);
    await at('[data-loss-lock]').press('Space');
    if (width<=760) await click('[data-toggle-figure]');
    assert.equal(await page.locator('[data-reference-curve]:visible').count(),2);
    await fits();
    await page.reload();
    assert.equal(await text('[data-live-fraction]'),'比例不可识别');
    assert.equal(await text('[data-loss-scale]'),'Loss 纵轴 0–80.0');
    assert.equal(await page.locator('[data-reference-curve]:visible').count(),2);
    await change('graph');
    assert.equal(await text('[data-graph-step]'),'2');
    assert.match(await text('.ow-feedback'),/再检查/);
    assert(await at('.methods-numbers details').evaluate(el=>el.open));
    if (width<=390) {
      assert.equal(await at('.ow-plot').evaluate(el=>el.scrollLeft),143);
      assert.equal(await at('.methods-numbers details .ow-table').evaluate(el=>el.scrollLeft),104);
    }
    await change('integration');
    await click('[data-pin]');
    await at('[data-param=layout]').selectOption('confounded');
    assert.equal((await values())[1],'0.00');
    await click('[data-restore-pin]');
    assert.equal((await values())[1],'4.00');
    await fits();
    await change('ambient');
    await key('rho','End');
    assert.equal((await values())[2],'1');
    await fits();
    await change('abundance');
    await key('capture','End');
    assert.equal((await values())[2],'1.000');
    await fits();
    await change('validation');
    await click('[data-pin]');
    await at('[data-param=strategy]').selectOption('block');
    await key('buffer','End');
    assert.equal((await values())[0],'6.500');
    await at('[data-param=strategy]').selectOption('donor');
    assert.equal((await values())[0],'4.000');
    assert.match(await text('[data-comparison]'),/测试目标变了/);
    await fits();
    await click('[data-reset]');
    assert.equal(await page.locator('[data-comparison] table').count(),0);
    await change('deconvolution');
    await click('[data-restore-pin]');
    await key('noise','ArrowRight');
    await click('.methods-course-return-short');
    await page.waitForURL('**/textbook.html?focus=methods&q=spatial#sp04',{waitUntil:'domcontentloaded'});
    await page.goBack({waitUntil:'domcontentloaded'});
    assert.equal(await text('[data-live-fraction]'),'A fraction 0.658');
    assert.equal(await at('[data-param=noise]').inputValue(),'0.05');
    await key('contrast','Home');
    await key('contrast','ArrowRight');
    assert.equal(await text('[data-live-fraction]'),'A fraction 0.850');
    assert.equal(await text('[data-live-loss]'),'Loss 0.000');
    await click('[data-pin]');
    await key('noise','ArrowRight');
    await page.reload();
    assert.equal(await text('[data-live-loss]'),'Loss 0.0003125');
    assert.equal((await values())[1],'0.0003125');
    assert.match(await text('[data-change-explanation]'),/1.050[\s\S]*0.0125, -0.0125[\s\S]*上限/);
    assert.match(await text('.ow-steps'),/\(0.0125\)² \+ \(-0.0125\)² = 0.0003125/);
    assert.deepEqual(await page.locator('[data-comparison] tbody tr:last-child td').allTextContents(),['0.000','0.0003125']);
    await fits();
    await key('noise','Home');
    assert.match(await text('[data-change-explanation]'),/下限/);
    await click('[data-restore-pin]');
    assert.equal(await text('[data-live-loss]'),'Loss 0.000');
    await fits();
    assert.deepEqual(errors,[]);
    console.log(`PASS · six experiments with comparison, state restore and linked course · ${width}px`);
    await page.close();
  }
} finally {
  await browser.close();
}
