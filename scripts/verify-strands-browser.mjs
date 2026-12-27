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
    await p.goto(new URL('textbook.html#c01',root).href);
    await go('#next-step-preview a');
    await one('#strand-reading').waitFor();
    assert.equal(await p.locator('.observation-scales svg').count(),4);
    await go('.reading-jumps [href="#strand-reading"]');
    await at('strand-reading');
    const check=async i=>{
      const state=await one('#strand-reading').evaluate(e=>({
        selected:[...e.querySelectorAll('button')].findIndex(b=>b.getAttribute('aria-pressed')==='true'),
        label:e.querySelector('[role=status] b').textContent,
        groups:['question','pairs','bottom','reverse'].map(name=>e.querySelector('[data-'+name+']').getAttribute('opacity')),
        marker:['x','y','height'].map(a=>+e.querySelector('[data-marker]').getAttribute(a)),
        top:[...e.querySelectorAll('svg > g:nth-of-type(3) text')].map(n=>n.textContent),
        bottom:[...e.querySelectorAll('[data-bottom] text')].map(n=>n.textContent),
        overflow:e.scrollWidth-e.clientWidth
      }));
      assert.equal(state.selected,i);
      assert.deepEqual(state.groups,[i?'0':'1',i?'1':'0',i?'1':'0',i>=2?'1':'0']);
      assert.deepEqual(state.top,['5′','3′','A','T','C','G']);
      assert.deepEqual(state.bottom,['3′','5′','T','A','G','C']);
      assert.deepEqual(state.marker,[[44,40,42],[44,40,118],[212,116,42],[212,40,118]][i]);
      assert.ok(state.label.includes(['A T C G','T A G C','C G A T','8 nt'][i]));
      assert.ok(state.overflow<=1);
      await fits();
    };
    await check(0);
    for(const i of [1,2,3,0,2]){
      await go('#strand-reading button:nth-child('+(i+1)+')');
      await check(i);
    }
    await go('.book-brand');
    await one('#recent-chapter').waitFor();
    assert.match(await one('#recent-chapter').innerText(),/双链方向/);
    await go('#recent-chapter');
    for(let i=0;i<2;i++){
      if(i)await p.reload();
      await at('strand-reading');
      await check(2);
    }
    await go('#chapter-motion .bm-next');
    assert.equal(await one('#chapter-motion .bm-seek').inputValue(),'1');
    const answer='TTC';
    await one('[data-attempt-text]').fill(answer);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');
    await go('.check-answer summary');
    assert.match(await one('.check-answer').innerText(),/配对已经对了/);
    await go('[data-review-links] summary');
    await go('[data-review-links] .review-cue');
    await go('#step-g01-2 [data-review-back]');
    assert.equal(await one('[data-attempt-text]').inputValue(),answer);
    await go('#next-step-preview a');
    await one('#step-g02-1').waitFor();
    await p.goBack();
    await one('#strand-reading').waitFor();
    await check(2);
    assert.equal(await one('[data-attempt-text]').inputValue(),answer);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'C01→G01, four states, orientation, resume, review, animation, G02 and back');
    await p.close();
  }
} finally {await browser.close();}
