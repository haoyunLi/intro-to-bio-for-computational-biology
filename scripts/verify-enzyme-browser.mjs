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
    const slider=one('#substrate');
    const barrier=async active=>{
      const values=await one('#energy-gap [data-peak]').evaluate(line=>line.getAttribute('d').match(/[0-9.]+/g).map(Number));
      assert.deepEqual(values.slice(0,2),[44,114]);
      assert.deepEqual(values.slice(-2),[265,159]);
      assert.equal(114-Math.min(values[3],values[5],values[7]),(active?2:6)*15);
      assert.equal(await one('#energy-gap [data-level]').textContent(),active?'6':'10');
      assert.match(await one('#energy-gap [role=status]').innerText(),/1 − 4 = −3/);
      assert.equal(await one('#energy-gap [aria-pressed=true]').innerText(),active?'有酶':'无酶');
    };
    const check=async i=>{
      const v=i===0?0:100/(1+2/i);
      assert.equal(Number(await slider.inputValue()),i);
      assert.equal(Number(await one('#rate-curve [data-position]').getAttribute('cx')),40+i*20);
      const y=Number(await one('#rate-curve [data-position]').getAttribute('cy'));
      assert.ok(Math.abs((176-y)/1.4-v)<1e-7);
      assert.equal(Number((await one('#rate-curve output b').innerText()).split(' ').at(-1)),+v.toFixed(2));
      await fits();
    };
    await p.goto(new URL('textbook.html#b05',root).href);
    await go('#next-step-preview a');
    await slider.waitFor();
    assert.equal(await p.locator('.enzyme-cycle svg').count(),4);
    assert.ok(await one('.enzyme-cycle').evaluate(e=>e.scrollWidth===e.clientWidth));
    await go('.reading-jumps [href="#energy-gap"]');
    await at('energy-gap');
    await barrier(false);
    for(const index of [2,1,2]) {
      await go('#energy-gap button:nth-child('+index+')');
      await barrier(index===2);
    }
    await go('.book-brand');
    await go('#recent-chapter');
    await at('energy-gap');
    await barrier(true);
    await go('.reading-jumps [href="#rate-curve"]');
    await at('rate-curve');
    await slider.press('Home');
    for(let i=0;i<=12;i++){
      if(i)await slider.press('ArrowRight');
      await check(i);
    }
    for(let i=0;i<6;i++)await slider.press('ArrowLeft');
    assert.match(await one('#rate-curve output').innerText(),/1\.5 倍/);
    await go('.book-brand');
    await one('#recent-chapter').waitFor();
    assert.match(await one('#recent-chapter').innerText(),/饱和曲线/);
    await go('#recent-chapter');
    for(let i=0;i<2;i++){
      if(i)await p.reload();
      await at('rate-curve');
      await barrier(true);
      await check(6);
    }
    const answer='RNA 读数相同也不保证速率相同。';
    await one('[data-attempt-text]').fill(answer);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');
    await go('.check-answer summary');
    assert.match(await one('.check-answer').innerText(),/十倍/);
    await go('[data-review-links] summary');
    await go('[data-review-links] .review-cue');
    await go('#step-b04-8 [data-review-back]');
    assert.equal(await one('[data-attempt-text]').inputValue(),answer);
    await go('#next-step-preview a');
    await one('#step-c01-1').waitFor();
    await p.goBack();
    await slider.waitFor();
    await check(6);
    await barrier(true);
    assert.equal(await one('[data-attempt-text]').inputValue(),answer);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'B05→B04, both barriers, 13 saturation values, resume, quiz, review, C01 and back');
    await p.close();
  }
} finally {await browser.close();}
