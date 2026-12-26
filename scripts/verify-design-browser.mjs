// Optional: NODE_PATH=<playwright modules> node scripts/verify-design-browser.mjs <served root>
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const home=new URL(process.argv[2]);
const browser=await chromium.launch({channel:'chrome',ignoreDefaultArgs:['--disable-back-forward-cache']});
try {
  for (const width of [320,390,1366]) {
    const page=await browser.newPage({viewport:{width,height:width===320?690:850},isMobile:width<500,
      hasTouch:width<500,reducedMotion:width===390?'no-preference':'reduce',locale:'zh-CN'});
    page.setDefaultTimeout(10000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const one=s=>page.locator(s).first();
    const click=s=>one(s).click();
    const inspect=async s=>{
      await page.waitForFunction(sel=>{
        const box=document.querySelector(sel)?.getBoundingClientRect();
        return box && box.top>55 && box.top<125;
      },s);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    };
    const grade=async answers=>{
      for (const choice of answers) await click('.design-questions input[value="'+choice+'"]');
      await click('[data-check-design]');
    };
    const correct=['confounded','within-batch','identifiable'];
    const verifyAnswer=async()=>{
      await one('#design-quiz').waitFor();
      assert.equal(await one('[data-treatment-effect]').inputValue(),'-1');
      assert.equal(await one('[data-treatment-output]').innerText(),'-1.00');
      assert.match(await one('[data-design-feedback]').innerText(),/3\/3/);
      assert.deepEqual(await page.locator('.design-questions input:checked').evaluateAll(nodes=>nodes.map(n=>n.value)),correct);
      assert.equal(await one('#batch-design-exercise').getAttribute('data-design-stage'),'3');
    };
    await page.goto(home.href);
    await one('#path-search').fill('批次效应');
    await click('.path-try');
    await click('[data-design-hypothesis="3"]');
    await click('[data-cross-design]');
    await click('#design-quiz summary');
    await grade(['confounded','deeper','causal']);
    await inspect('#design-q-2');
    assert.match(await one('#design-q-2 [data-design-reason]').innerText(),/需要重看/);
    await click('#design-q-2 [data-design-graph]');
    await inspect('#design-evidence');
    assert.match(await one('[data-design-cue]').innerText(),/哪两行/);
    await click('[data-cross-design]');
    await page.reload();
    await click('[data-design-return]');
    await inspect('#design-q-2');
    await click('.book-brand');
    await one('#recent-chapter').waitFor();
    assert.match(await one('#recent-chapter').innerText(),/第 2 题/);
    assert.ok(await one('#pending-review').isHidden());
    await click('#recent-chapter');
    await inspect('#design-q-2');
    assert.match(await one('[data-design-feedback]').innerText(),/1\/3/);
    await click('#design-q-2 [data-design-overview]');
    await inspect('#design-quiz');
    await click('[data-design-pin]');
    assert.equal(await one('[data-review-pin]').getAttribute('aria-pressed'),'false');
    await click('[data-review-pin]');
    await one('[data-attempt-text]').fill('一次取样');
    await one('[data-attempt-confidence]').selectOption('low');
    await click('[data-submit-attempt]');
    await click('.book-brand');
    await one('#pending-review').waitFor();
    assert.match(await one('#pending-review').innerText(),/2 项.*D01 批次混杂/);
    await click('#pending-review');
    await inspect('#design-quiz');
    assert.equal(await one('#chapter-search').inputValue(),'批次效应');
    assert.equal(await one('[data-attempt-text]').inputValue(),'一次取样');
    await click('[data-design-first]');
    await inspect('#design-q-2');
    await click('#design-q-2 [data-design-graph]');
    await click('[data-design-hypothesis="-1"]');
    await click('[data-design-return]');
    await inspect('#design-q-2');
    await click('#design-q-2 [data-design-overview]');
    await click('[data-retry-top]');
    assert.equal(await page.locator('.design-questions input:checked').count(),0);
    assert.equal(await one('[data-design-reason]').textContent(),'');
    await grade(correct);
    await inspect('#design-quiz');
    await verifyAnswer();
    await click('[data-design-pin]');
    assert.equal(await one('[data-review-pin]').getAttribute('aria-pressed'),'true');
    assert.equal(await one('[data-review-list] summary').innerText(),'待复习 1 题');
    // Revisiting a cached page with an older 1/3 must not overwrite the 3/3.
    await page.goBack({waitUntil:'commit'});
    await one('#path-search').waitFor();
    await page.goBack({waitUntil:'commit'});
    await verifyAnswer();
    await page.reload();
    await verifyAnswer();
    await click('[data-design-next-review]');
    await inspect('#chapter-check');
    assert.equal(await one('[data-attempt-text]').inputValue(),'');
    await click('[data-old-answer]');
    assert.equal(await one('[data-attempt-text]').inputValue(),'一次取样');
    await verifyAnswer();
    assert.deepEqual(errors,[]);
    await page.close();
    console.log('PASS · '+width+'px design questions, graph return, independent review, retry and history');
  }
} finally {await browser.close();}
