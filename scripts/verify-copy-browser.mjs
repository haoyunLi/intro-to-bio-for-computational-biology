// Standalone Chrome check with Playwright on NODE_PATH and site root as argv[2].
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=new URL(process.argv[2]);
const browser=await chromium.launch({channel:'chrome'});
try {
  for (const width of [320,390,820,1366]) {
    const p=await browser.newPage({viewport:{width,height:width===320?680:860},hasTouch:width<500,isMobile:width<500,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(22000);
    const one=s=>p.locator(s).first();
    const go=async s=>{await one(s).waitFor();if(width<500)await one(s).tap();else await one(s).press('Enter');};
    const fits=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
    await p.goto(new URL('textbook.html#g02',root).href);
    await go('#next-step-preview a');
    await one('.copy-pair').waitFor();
    await go('.copy-pair summary');
    for(const i of [1,2]){
      const pair=one('.copy-after>div:nth-child('+i+')');
      assert.equal(await pair.locator('b').count(),2);
      assert.equal(await pair.locator('b.fresh').count(),1);
      assert.match(await pair.innerText(),i===1?/旧链甲/:/旧链乙/);
    }
    await fits();
    assert.ok(await one('.fork-reading svg').evaluate(e=>e.getBoundingClientRect().right<=innerWidth));
    await go('#chapter-motion .bm-next');
    assert.equal(await one('#chapter-motion .bm-seek').inputValue(),'1');
    await go('.reading-jumps [href="#step-m01-1"]');
    await go('.book-brand');
    await go('#recent-chapter');
    await one('.fork-reading').waitFor();
    const answer='两条新链都是沿自己的 5′ 到 3′ 延长。';
    await one('[data-attempt-text]').fill(answer);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');
    await go('.check-answer summary');
    assert.match(await one('.check-answer').innerText(),/生长端/);
    await go('[data-review-links] summary');
    await go('[data-review-links] .review-cue');
    await go('#step-m01-1 [data-review-back]');
    assert.equal(await one('[data-attempt-text]').inputValue(),answer);
    await go('#next-step-preview a');
    await one('#step-m02-1').waitFor();
    await p.goBack();
    await one('.fork-reading').waitFor();
    assert.equal(await one('[data-attempt-text]').inputValue(),answer);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'G02→M01, both pairs, fork, animation, resume, quiz, M02 and back');
    await p.close();
  }
}finally{await browser.close();}
