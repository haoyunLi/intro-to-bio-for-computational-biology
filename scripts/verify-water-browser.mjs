// Run with Playwright on NODE_PATH and the site root as argv[2].
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium }=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:'chrome'});
const root=new URL(process.argv[2]);
try {
  for (const width of [320,390,820,1366]) {
    const p=await browser.newPage({viewport:{width,height:width===320?680:850},hasTouch:width<500,isMobile:width<500,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(20000);
    const one=q=>p.locator(q).first();
    const go=q=>width<500?one(q).tap():one(q).press('Enter');
    const slider=one('#water-ph');
    const figure=one('[data-water-pair] svg');
    const output=one('[data-water-ph] output');
    const check=async n=>{
      assert.equal(await slider.inputValue(),String(n));
      assert.equal(await one('.water-demo label b').innerText(),String(n));
      const ratio=['100','10','1','1/10','1/100'][n-5];
      assert.equal(await one('.ph-scale .chosen b').innerText(),ratio+'×');
      assert.ok((await output.innerText()).endsWith((n===7?'为 ':'= ')+ratio+'。'));
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
    };
    const water=async split=>{
      assert.equal(await figure.locator('circle').count(),6);
      assert.equal(await figure.locator('path:not(.h-link)').count(),2);
      assert.equal(await figure.locator('.h-link').evaluate(e=>getComputedStyle(e).opacity),split?'0':'1');
      assert.match(await one('[data-water-pair] [role=status]').innerText(),split?/两个完整/:/氢键/);
      assert.ok(await figure.evaluate(e=>{
        const r=e.getBBox();
        return r.x>=0&&r.y>=0&&r.x+r.width<=300&&r.y+r.height<=185;
      }));
    };
    await p.goto(new URL('textbook.html#b01',root).href);
    await go('#next-step-preview a');
    await go('.reading-jumps [href="#step-b02-2"]');
    await water(false);
    await go('[data-separate]');
    await water(true);
    await go('.reading-jumps [href="#step-b02-3"]');
    await check(6);
    await slider.press('Home');
    for(let n=5;n<=9;n++) {
      if(n>5) await slider.press('ArrowRight');
      await check(n);
    }
    await go('.book-brand');
    await one('#recent-chapter').waitFor();
    assert.match(await one('#recent-chapter').getAttribute('href'),/focus=step-b02-3/);
    await go('#recent-chapter');
    for(let visit=0;visit<2;visit++) {
      if (visit) await p.reload();
      await p.waitForFunction(()=>document.activeElement?.id==='step-b02-3');
      await check(9);
      await water(true);
    }
    const answer='还要看环境。';
    await one('[data-attempt-text]').fill(answer);
    await go('#next-step-preview a');
    await one('#step-b03-1').waitFor();
    assert.match(await one('.book-intro').innerText(),/共价键/);
    await p.goBack();
    await slider.waitFor();
    await check(9);
    await water(true);
    assert.equal(await one('[data-attempt-text]').inputValue(),answer);
    await go('[data-separate]');
    await water(false);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'B01, intact molecules, pH 5–9, resume, reload, B03, browser back and B02 draft');
    await p.close();
  }
} finally {await browser.close();}
