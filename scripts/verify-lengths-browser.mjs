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
    const at=id=>p.waitForFunction(id=>{
      const el=document.getElementById(id);
      if(!el||document.activeElement!==el)return false;
      const r=el.getBoundingClientRect();
      return r.y>=64 && r.y<125 && r.bottom<innerHeight;
    },id);
    await p.goto(new URL('textbook.html#g01',root).href);
    await go('#next-step-preview a');
    await one('#gene-length').waitFor();
    assert.equal(await p.locator('.membrane-routes svg:visible').count(),width<761?4:0);
    assert.match(await one('#step-g02-1').innerText(),/第三列/);
    await go('.reading-jumps [href="#gene-length"]');
    await at('gene-length');
    const check=async i=>{
      const info=await one('#gene-length').evaluate(e=>({
        active:[...e.querySelectorAll('button')].findIndex(b=>b.getAttribute('aria-pressed')==='true'),
        frame:['x','y','width','height'].map(a=>+e.querySelector('[data-length-frame]').getAttribute(a)),
        result:e.querySelector('b').textContent,
        accessible:e.querySelector('svg').getAttribute('aria-label'),
        overflow:e.scrollWidth-e.clientWidth
      }));
      assert.deepEqual(info.frame,[[19,49,274,38],[21,129,270,44],[73,129,166,44]][i]);
      assert.equal(info.active,i);
      const length=['110 bp','20 nt','12 nt'][i];
      assert.ok(info.result.includes(length)&&info.accessible.includes(length));
      assert.ok(info.overflow<=1);
      await fits();
    };
    await check(0);
    for(const i of [1,2,0,2,1]){
      await go('#gene-length button:nth-child('+(i+1)+')');
      await check(i);
    }
    await go('.book-brand');
    await one('#recent-chapter').waitFor();
    assert.match(await one('#recent-chapter').innerText(),/三种长度/);
    await go('#recent-chapter');
    for(let i=0;i<2;i++){
      if(i)await p.reload();
      await at('gene-length');
      await check(1);
    }
    await go('#step-g02-7 details summary');
    assert.match(await one('#step-g02-7 details').innerText(),/110 bp/);
    const answer='还要知道参考版本和编号方式。';
    await one('[data-attempt-text]').fill(answer);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');
    await go('.check-answer summary');
    assert.match(await one('.check-answer').innerText(),/物种/);
    await go('[data-review-links] summary');
    await go('[data-review-links] .review-cue');
    await go('#step-g02-2 [data-review-back]');
    assert.equal(await one('[data-attempt-text]').inputValue(),answer);
    await go('#next-step-preview a');
    await one('#step-m01-1').waitFor();
    await p.goBack();
    await one('#gene-length').waitFor();
    await check(1);
    assert.equal(await one('[data-attempt-text]').inputValue(),answer);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'G01→G02, genomic span, RNA, CDS, resume, review, M01 and back');
    await p.close();
  }
}finally{await browser.close();}
