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
    await p.goto(new URL('textbook.html#m01',root).href);
    await go('#next-step-preview a');
    await one('#read-layers').waitFor();
    assert.equal(await p.locator('.dogma-overview>div').count(),3);
    assert.ok(await one('.dogma-overview').evaluate(el=>el.scrollWidth<=el.clientWidth));
    await go('.reading-jumps [href="#read-layers"]');
    await at('read-layers');
    const check=async (count,signal,feedback)=>{
      assert.equal(await one('[data-count]').innerText(),String(count));
      assert.equal(await one('[data-signal]').innerText(),signal);
      assert.match(await one('#read-layers [role=status]').innerText(),feedback);
      await fits();
    };
    const guess=n=>go('#read-layers dl+[role=group] button:nth-child('+n+')');
    const sample=n=>go('#read-layers [role=group]:first-of-type button:nth-child('+n+')');
    assert.equal(await one('.layer-records').isVisible(),false);
    await check(30,'待揭晓',/先选/);
    await guess(1);
    await check(30,'未检出',/实测不同/);
    await guess(2);
    await check(30,'未检出',/碰巧/);
    await guess(3);
    await check(30,'未检出',/判断正确/);
    await sample(2);
    await check(0,'待揭晓',/先选/);
    await guess(1);
    await check(0,'检测到',/碰巧/);
    await guess(2);
    await check(0,'检测到',/实测不同/);
    await go('.book-brand');
    await one('#recent-chapter').waitFor();
    assert.match(await one('#recent-chapter').innerText(),/判断蛋白信号/);
    await go('#recent-chapter');
    for(let i=0;i<2;i++){
      if(i)await p.reload();
      await at('read-layers');
      await check(0,'检测到',/实测不同/);
    }
    await guess(3);
    await check(0,'检测到',/活性/);
    await sample(1);
    await check(30,'未检出',/判断正确/);
    await go('.layer-key summary');
    assert.ok(await one('.layer-records').isVisible());
    assert.ok(await one('.layer-records').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    assert.deepEqual(await one('.layer-records').locator('tbody tr').allTextContents(),['样本 A存在0检测到','样本 B存在30未检出']);
    await go('#chapter-motion .bm-next');
    assert.equal(await one('#chapter-motion .bm-seek').inputValue(),'1');
    const answer='RNA count 不能代表蛋白功能。';
    await one('[data-attempt-text]').fill(answer);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');
    await go('.check-answer summary');
    assert.match(await one('.check-answer').innerText(),/活性/);
    await go('[data-review-links] summary');
    await go('[data-review-links] .review-cue');
    await go('#step-m02-5 [data-review-back]');
    assert.equal(await one('[data-attempt-text]').inputValue(),answer);
    await go('#next-step-preview a');
    await one('#step-m03-1').waitFor();
    await p.goBack();
    await one('#read-layers').waitFor();
    await check(30,'未检出',/判断正确/);
    assert.equal(await one('[data-attempt-text]').inputValue(),answer);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'M01→M02, both samples, predictions, resume, review, M03 and back');
    await p.close();
  }
}finally{await browser.close();}
