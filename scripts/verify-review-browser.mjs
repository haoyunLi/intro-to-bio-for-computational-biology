// Optional: NODE_PATH=<playwright modules> node scripts/verify-review-browser.mjs <served root>
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const base=new URL(process.argv[2]);
const browser=await chromium.launch({channel:'chrome',ignoreDefaultArgs:['--disable-back-forward-cache']});
try {
  for(const width of [320,390,1366]) {
    const page=await browser.newPage({viewport:{width,height:width===320?690:850},
      isMobile:width<500,hasTouch:width<500,locale:'zh-CN', reducedMotion:width===390?'no-preference':'reduce'});
    page.setDefaultTimeout(12000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const query='空间图 & RNA';
    const q=encodeURIComponent(query);
    const get=s=>page.locator(s).first();
    const click=s=>get(s).click();
    const url=path=>new URL(path,base).href;
    const go=async path=>{
      await page.goto(url(path));
      await get('[data-review-pin]').waitFor();
    };
    const visible=async selector=>{
      await page.waitForFunction(sel=>{
        const rect=document.querySelector(sel)?.getBoundingClientRect();
        return rect && rect.top>=54 && rect.top<=130;
      },selector);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    };
    const input=get('[data-attempt-text]');
    const score=get('[data-attempt-confidence]');
    const submit=async (answer,rating)=>{
      await input.fill(answer);
      await score.selectOption(rating);
      await click('[data-submit-attempt]');
      await click('.check-answer > summary');
    };
    const reading=()=>page.evaluate(()=>sessionStorage.getItem('biocs-reading-v1'));
    await go('textbook.html?focus=chapter-check&q='+q+'#sp04');
    await visible('#chapter-check');
    const raw='private <img src=x> 只在这里';
    await submit(raw,'low');
    await click('[data-review-hold]');
    assert.equal(await get('[data-review-pin]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.evaluate(()=>JSON.stringify(localStorage).includes('private')),false);
    await go('textbook.html?focus=chapter-check&q='+q+'#sc09');
    await visible('#chapter-check');
    await click('[data-review-pin]');
    const ordinary=await reading();
    assert.equal(JSON.parse(ordinary).id,'sc09');
    await click('[data-review-next]');
    await get('#step-sp04-1').waitFor();
    await visible('#chapter-check');
    assert.equal(await reading(),ordinary);
    assert.equal(await get('#chapter-search').inputValue(),query);
    assert.ok(!new URL(page.url()).searchParams.has('review'));
    assert.equal(await input.inputValue(),'');
    assert.equal(await score.inputValue(),'');
    assert.equal(await get('.check-answer').isVisible(),false);
    assert.equal(await get('[data-review-compare]').textContent().then(v=>v.includes(raw)),false);
    await input.fill('本轮草稿');
    await click('[data-review-links] summary');
    await click('[data-review-links] a');
    await visible('#step-sp04-1');
    const fig='.review-figure + [role="region"]';
    if (width<500) {
      await click('[data-review-right]');
      await page.waitForFunction(s=>document.querySelector(s).scrollLeft>100,fig);
    } else assert.equal(await get('[data-review-right]').isVisible(),false);
    // Simulate reading lower in the figure. A saved pixel offset must not
    // override the selected evidence section when reloading the page.
    await page.evaluate(()=>window.scrollBy({top:195,behavior:'instant'}));
    await page.reload();
    await visible('#step-sp04-1');
    if (width<500) {
      assert.ok(await get(fig).evaluate(el=>el.scrollLeft)>80);
      await click('[data-review-left]');
      await page.waitForFunction(s=>document.querySelector(s).scrollLeft<2,fig);
    }
    await click('[data-review-back]');
    await visible('#chapter-check');
    assert.equal(await input.inputValue(),'本轮草稿');
    await click('[data-old-answer]');
    assert.equal(await input.inputValue(),raw);
    await click('[data-undo-clear]');
    assert.equal(await input.inputValue(),'本轮草稿');
    await submit('先看最近邻距离。','medium');
    await click('[data-review-compare] summary');
    assert.ok((await get('[data-review-compare] p').innerText()).includes(raw));
    assert.equal(await page.locator('[data-review-compare] img').count(),0);
    await click('[data-review-finish]');
    assert.equal(await get('[data-review-list] summary').textContent(),'待复习 1 题');
    await page.reload();
    await get('[data-blind-retry]').waitFor();
    assert.equal(await input.inputValue(),'先看最近邻距离。');
    await click('[data-blind-retry]');
    assert.equal(await input.inputValue(),'');
    await click('[data-clear-draft]');
    await click('[data-undo-clear]');
    await page.reload();
    await get('[data-old-answer]').waitFor();
    assert.equal(await reading(),ordinary);
    await click('[data-review-next]');
    await get('#step-sc09-1').waitFor();
    await visible('#chapter-check');
    await click('[data-review-pin]');
    assert.equal(await get('[data-review-list]').isVisible(),false);
    await page.goBack({waitUntil:'commit'});
    await get('#step-sp04-1').waitFor();
    await get('[data-review-list]').waitFor({state:'hidden'});
    assert.equal(await get('[data-old-answer]').isVisible(),true);
    assert.equal(await reading(),ordinary);
    await click('[data-review-pin]');
    await page.goto(base.href);
    await get('#pending-review').waitFor();
    assert.match(await get('#pending-review').innerText(),/SP04/);
    await get('#path-search').fill('EM');
    assert.ok(await get('#pending-review').isHidden());
    await get('#path-search').fill('');
    await click('#pending-review');
    await visible('#chapter-check');
    assert.equal(await input.inputValue(),'');
    assert.equal(await reading(),ordinary);
    await page.goto(url('paper-lab.html?case=sthd'));
    await click('[data-preset="1"]');
    const value=await get('#pl-slider').inputValue();
    await click('[data-step="3"]');
    await click('.pl-back');
    assert.match(await get('#paper-resume').innerText(),/STHD/);
    await click('#paper-resume');
    await get('#pl-slider').waitFor();
    assert.equal(await get('#pl-slider').inputValue(),value);
    assert.equal(await get('[data-step="3"]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    assert.deepEqual(errors,[]);
    console.log('PASS · '+width+'px review route, hidden answers, evidence jumps, retry, history, privacy and reading position');
    await page.close();
  }
} finally {await browser.close();}
