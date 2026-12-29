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
    await p.goto(new URL('textbook.html#m04',root).href);
    await go('#next-step-preview a');
    await one('#read-frame').waitFor();
    await go('.reading-jumps [href="#read-frame"]');
    const at=id=>p.waitForFunction(id=>{
      const el=document.getElementById(id);
      if(!el||document.activeElement!==el)return false;
      const r=el.getBoundingClientRect();
      return r.y>=64 && r.y<125;
    },id);
    await at('read-frame');
    const choose=i=>'#read-frame [aria-label="对比三种分组"] button:nth-child('+(i+1)+')';
    const answer=i=>'#read-frame [aria-label="判断整条链的长度"] button:nth-child('+(i+1)+')';
    const hint=one('#read-frame [role=status]');
    const groups=[['AUG','GCU','UAA'],['AUG','CGC','UUA','A'],['AUG','GCU','GCU','UAA']];
    const results=[['Met','Ala','停止'],['Met','Arg','Leu','缺两位'],['Met','Ala','Ala','停止']];
    const correct=[0,2,1];
    async function check(i){
      assert.deepEqual(await p.locator('.frame-strip b').allTextContents(),groups[i]);
      assert.deepEqual(await p.locator('.frame-strip u').allTextContents(),i===1?['UA','A']:['UAA']);
      assert.deepEqual(await p.locator('.frame-strip span').allTextContents(),results[i]);
      assert.match(await hint.innerText(),/判断正确/);
      assert.equal(await one(choose(i)).getAttribute('aria-pressed'),'true');
      assert.equal(await one(answer(correct[i])).getAttribute('aria-pressed'),'true');
      await fits();
    }
    for(const i of [0,1,2]){
      await go(choose(i));
      await go(answer((correct[i]+1)%3));
      assert.doesNotMatch(await hint.innerText(),/判断正确/);
      await go(answer(correct[i]));await check(i);
    }
    await go('#read-frame .frame-retry');
    assert.equal(await p.locator('#read-frame [aria-label="判断整条链的长度"] [aria-pressed=true]').count(),0);
    await go(choose(1));await check(1);
    await go('.book-brand');await one('#recent-chapter').waitFor();
    assert.match(await one('#recent-chapter').innerText(),/对照阅读框/);
    await go('#recent-chapter');await at('read-frame');await check(1);
    await p.reload();await at('read-frame');await check(1);
    await go('.reading-jumps [href="#chapter-motion"]');
    await at('chapter-motion');
    const canvas=one('#chapter-motion .bm-canvas'), seek=one('#chapter-motion .bm-seek');
    const speed=one('#chapter-motion .bm-speed');
    await speed.selectOption('2');
    const pos=await canvas.evaluate(e=>{e.scrollLeft=150;return e.scrollLeft;});
    if(width<500)assert.ok(pos>50);
    async function motion(step){
      assert.equal(await seek.inputValue(),String(step));
      assert.equal(await one('#chapter-motion').getAttribute('data-step'),String(step));
      assert.equal(await speed.inputValue(),'2');
      assert.equal(await canvas.evaluate(e=>e.scrollLeft),pos);
      assert.equal(await one('.bm-play').getAttribute('aria-pressed'),'false');
      assert.equal(await one('.bm-codon-strip').isVisible(),width<500);
      assert.equal(await p.locator('.bm-codon-strip b').count(),3);
      if(step===2)assert.match(await canvas.textContent(),/链上有 1 个/);
      if(step===4)assert.match(await canvas.textContent(),/共 2 个/);
      await fits();
    }
    for(let i=0;i<=4;i++){
      if(i)await go('#chapter-motion .bm-next');
      await motion(i);
    }
    await go('#chapter-motion .bm-previous');
    await go('.book-brand');
    assert.match(await one('#recent-chapter').innerText(),/继续看动图/);
    await go('#recent-chapter');
    await at('chapter-motion');await motion(3);
    await p.reload();await at('chapter-motion');await motion(3);
    await go('#next-step-preview a');await one('#step-m06-1').waitFor();
    await p.goBack();await at('chapter-motion');await motion(3);
    await go('.bm-library-link');await one('#motion-atlas-player[data-scene=translation]').waitFor();
    await p.goBack();await one('#chapter-motion .bm-next').waitFor();await motion(3);
    await go('#chapter-motion .bm-reset');await motion(0);
    await check(1);
    const draft='起点一样，每三位一组，终止信号可能被分到两组。';
    await one('[data-attempt-text]').fill(draft);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');
    await go('.check-answer summary');
    assert.match(await one('.check-answer').innerText(),/Frameshift/);
    await go('[data-review-links] summary');await go('[data-review-links] .review-cue');
    await go('#step-m05-6 [data-review-back]');
    assert.equal(await one('[data-attempt-text]').inputValue(),draft);
    await go('#next-step-preview a');await one('#step-m06-1').waitFor();
    await p.goBack();await one('#read-frame').waitFor();await check(1);
    assert.equal(await one('[data-attempt-text]').inputValue(),draft);
    await p.goto(new URL('textbook.html#c01',root).href);
    await one('#net-flow').waitFor();const scene=one('.bm-scene-select');
    await go('.bm-next');await scene.selectOption('receptor');await go('.bm-next');await go('.bm-next');
    await scene.selectOption('transport');assert.equal(await seek.inputValue(),'1');
    await scene.selectOption('receptor');assert.equal(await seek.inputValue(),'2');
    await p.reload();await at('chapter-motion');
    assert.equal(await scene.inputValue(),'receptor');assert.equal(await seek.inputValue(),'2');
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'M04→M05, three reading frames, answers, motion, horizontal position, M06, review, C01 scene memory');
    await p.close();
  }
}finally{await browser.close();}
