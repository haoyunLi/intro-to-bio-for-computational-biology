// Standalone Chrome check with Playwright on NODE_PATH and a site root as argv[2].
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
    p.setDefaultTimeout(19000);
    const one=s=>p.locator(s).first();
    const go=s=>width<500?one(s).tap():one(s).press('Enter');
    const fits=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
    const at=id=>p.waitForFunction(id=>{
      const el=document.getElementById(id);
      if(!el||document.activeElement!==el)return false;
      const r=el.getBoundingClientRect();
      return r.y>=64 && r.y<125 && r.bottom<innerHeight;
    },id);
    const input=one('#ruler-length');
    const check=async n=>{
      assert.equal(await input.inputValue(),String(8*n));
      assert.ok((await one('#cell-ruler output').innerText()).startsWith(8*n+' ÷ 8 = '+n+' '));
      assert.equal(await one('#cell-ruler svg').evaluate(g=>[...g.querySelectorAll('g')].filter(el=>el.style.opacity==='1').length),n);
    };
    const sample=async i=>{
      const [tumor,signal,immune,result]=[[90,10,10,19],[50,10,50,55],[90,50,10,55]][i-1];
      assert.equal(await one('#bulk-mean button:nth-child('+i+')').getAttribute('aria-pressed'),'true');
      const cells=await p.locator('.bulk-counts b').allInnerTexts();
      assert.deepEqual([cells[1],cells[2],cells[4],cells[5]].map(Number),[tumor,signal,immune,100]);
      assert.equal(await p.locator('[data-units] i.immune').count(),immune/10);
      assert.equal(await one('#bulk-mean strong').innerText(),'('+tumor+'×'+signal+' + '+immune+'×100) ÷ 100 = '+result);
      await fits();
    };
    await p.goto(new URL('textbook.html#b03',root).href);
    await go('#next-step-preview a');
    await input.waitFor();
    assert.equal(await one('.cell-pair div:last-child').isVisible(),width<761);
    await go('.reading-jumps [href="#cell-ruler"]');
    await at('cell-ruler');
    await input.press('Home');
    for(let n=1;n<=10;n++){
      if(n>1)await input.press('ArrowRight');
      await check(n);
    }
    await input.press('ArrowLeft');
    await go('.book-brand');
    // press() can fire on the hidden placeholder before the home scripts
    // have attached a destination, especially on a cold network load.
    await one('#recent-chapter').waitFor();
    assert.match(await one('#recent-chapter').getAttribute('href'),/focus=cell-ruler#b05/);
    await go('#recent-chapter');
    await at('cell-ruler');
    await check(9);
    await go('.reading-jumps [href="#bulk-mean"]');
    await at('bulk-mean');
    for (const i of [1,2,3,1,3]) {
      await go('#bulk-mean button:nth-child('+i+')');
      await sample(i);
    }
    await go('.book-brand');
    await one('#recent-chapter').waitFor();
    assert.match(await one('#recent-chapter').innerText(),/比较样本/);
    await go('#recent-chapter');
    for(let i=0;i<2;i++){
      if(i)await p.reload();
      await at('bulk-mean');
      await check(9);
      await sample(3);
    }
    const answer='总量会受细胞组成影响。';
    await one('[data-attempt-text]').fill(answer);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');
    await go('.check-answer summary');
    assert.match(await one('.check-answer').innerText(),/55/);
    await go('[data-review-links] summary');
    await go('[data-review-links] .review-cue');
    await one('#step-b05-6 [data-review-back]').waitFor();
    await go('#step-b05-6 [data-review-back]');
    assert.equal(await one('[data-attempt-text]').inputValue(),answer);
    await go('#next-step-preview a');
    await one('#step-b04-1').waitFor();
    await p.goBack();
    await input.waitFor();
    await sample(3);
    await check(9);
    assert.equal(await one('[data-attempt-text]').inputValue(),answer);
    await go('.data-bridge-practice');
    await one('#mix-a').waitFor();
    assert.equal(new URL(p.url()).hash,'#mixture');
    await p.goBack();
    await input.waitFor();
    await check(9);
    await sample(3);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'B03→B05, 10 lengths, A/B/C, saved answer, review, B04, original mixture lab and back');
    await p.close();
  }
} finally {await browser.close();}
