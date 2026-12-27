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
    const slider=one('#outer-particles');
    const check=async (outside,open)=>{
      const enter=open?outside/2:0,leave=open?8-enter:0;
      assert.equal(Number(await slider.inputValue()),outside);
      const view=await one('#net-flow').evaluate(e=>({
        dots:[...e.querySelectorAll('[data-start]')].map(g=>g.querySelectorAll('circle[opacity="1"]').length),
        arrows:[...e.querySelectorAll('[data-arrow]')].map(g=>+g.getAttribute('opacity')),
        active:e.querySelector('[aria-pressed=true]').textContent,
        calculation:e.querySelector('output b').textContent,
        reason:e.querySelector('output span').textContent,
        description:e.querySelector('svg').getAttribute('aria-label')
      }));
      assert.deepEqual(view.dots,[outside,16-outside]);
      assert.deepEqual(view.arrows,[Number(enter>0),Number(leave>0)]);
      assert.equal(view.active,open?'通路开放':'通路关闭');
      assert.ok(view.calculation.startsWith('进 '+enter+' − 出 '+leave+' = '+(enter-leave)+'　'));
      assert.ok(view.description.includes('预计进入 '+enter+' 个，离开 '+leave+' 个'));
      if(!open)assert.match(view.reason,/都过不去/);
      else if(outside===8)assert.match(view.reason,/仍有交换/);
      else assert.match(view.reason,/变成 8 个/);
      await fits();
    };
    await p.goto(new URL('textbook.html#b04',root).href);
    await go('#next-step-preview a');
    await slider.waitFor();
    await check(12,true);
    assert.equal(await p.locator('.membrane-routes svg:visible').count(),width<761?4:0);
    const scene=one('#chapter-motion .bm-scene-select');
    assert.equal(await scene.inputValue(),'transport');
    await go('#chapter-motion .bm-next');
    assert.equal(await one('#chapter-motion .bm-seek').inputValue(),'1');
    await scene.selectOption('receptor');
    assert.equal(await scene.inputValue(),'receptor');
    await go('.reading-jumps [href="#net-flow"]');
    await at('net-flow');
    for(const open of [true,false]){
      await go('#net-flow button:nth-child('+(open?1:2)+')');
      await slider.press('Home');
      for(let x=0;x<=16;x+=2){
        if(x)await slider.press('ArrowRight');
        await check(x,open);
      }
    }
    await slider.press('ArrowLeft');
    await go('.book-brand');
    await one('#recent-chapter').waitFor();
    assert.match(await one('#recent-chapter').innerText(),/净移动/);
    await go('#recent-chapter');
    for(let i=0;i<2;i++){
      if(i)await p.reload();
      await at('net-flow');
      await check(14,false);
    }
    await go('#net-flow button');
    await check(14,true);
    const answer='膜芯疏水，离子带电。';
    await one('[data-attempt-text]').fill(answer);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');
    await go('.check-answer summary');
    assert.match(await one('.check-answer').innerText(),/电位差/);
    await go('[data-review-links] summary');
    await go('[data-review-links] .review-cue');
    await go('#step-c01-1 [data-review-back]');
    assert.equal(await one('[data-attempt-text]').inputValue(),answer);
    await go('#next-step-preview a');
    await one('#step-g01-1').waitFor();
    await p.goBack();
    await slider.waitFor();
    await check(14,true);
    assert.equal(await one('[data-attempt-text]').inputValue(),answer);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'B04→C01, four views, both animations, 18 transport states, resume, review, G01 and back');
    await p.close();
  }
} finally {await browser.close();}
