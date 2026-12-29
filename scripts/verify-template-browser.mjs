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
    await p.goto(new URL('textbook.html#m02',root).href);
    await go('#next-step-preview a');
    await one('#read-template').waitFor();
    await go('.reading-jumps [href="#read-template"]');
    const atTemplate=()=>p.waitForFunction(()=>{
      const el=document.getElementById('read-template');
      if(!el||document.activeElement!==el)return false;
      const r=el.getBoundingClientRect();
      return r.y>=64 && r.y<125 && el.querySelector('.template-nav').getBoundingClientRect().bottom<innerHeight;
    });
    await atTemplate();
    const expected='AUGGCUUAA';
    const add=base=>go('#read-template [role=group] button:nth-child('+('AUGC'.indexOf(base)+1)+')');
    const check=async n=>{
      const d=await one('#read-template').evaluate(el=>({
        rows:[...el.querySelectorAll('.template-row')].map(r=>[...r.querySelectorAll('i')].map(i=>i.textContent).join('')),
        frame:[...el.querySelectorAll('i.current')].map(i=>i.getBoundingClientRect().left),
        desc:el.querySelector('[role=img]').getAttribute('aria-label'),
        overflow:el.scrollWidth-el.clientWidth,
        done:el.querySelectorAll('button[aria-disabled=true]').length
      }));
      assert.deepEqual(d.rows,['ATGGCTTAA','TACCGAATT',expected.slice(0,n)+(n===9?'':'?'+'·'.repeat(8-n))]);
      assert.equal(d.frame.length,n===9?0:3);
      assert.equal(new Set(d.frame).size,n===9?0:1);
      assert.equal(d.done,n===9?4:0);
      assert.ok(d.desc.includes(expected.slice(0,n)));
      assert.ok(d.overflow<=1);
      await fits();
    };
    const feedback=()=>one('#read-template [role=status]').innerText();
    await check(0);
    await add('U');await check(0);
    assert.match(await feedback(),/编码链/);
    for(let i=0;i<4;i++){await add(expected[i]);await check(i+1);}
    await add('A');await check(4);
    assert.match(await feedback(),/应配 C/);
    await go('.book-brand');
    await one('#recent-chapter').waitFor();
    assert.match(await one('#recent-chapter').innerText(),/逐列读模板/);
    await go('#recent-chapter');
    for(let i=0;i<2;i++){
      if(i)await p.reload();
      await atTemplate();
      await check(4);
      assert.match(await feedback(),/应配 C/);
    }
    await go('.template-nav button:first-child');await check(3);
    for(let i=3;i<9;i++){await add(expected[i]);await check(i+1);}
    assert.match(await feedback(),/AUG GCU UAA/);
    await go('.template-nav button:last-child');await check(0);
    await add('A');await check(1);
    await go('#chapter-motion .bm-next');
    assert.equal(await one('#chapter-motion .bm-seek').inputValue(),'1');
    assert.match(await one('label[for="chapter-attempt-text"]').innerText(),/写出 RNA/);
    const answer='5′–AUG–3′，读模板链。';
    await one('[data-attempt-text]').fill(answer);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');
    await go('.check-answer summary');
    assert.match(await one('.check-answer').innerText(),/UAC/);
    await go('[data-review-links] summary');
    await go('[data-review-links] .review-cue');
    await go('#step-m03-2 [data-review-back]');
    assert.equal(await one('[data-attempt-text]').inputValue(),answer);
    await go('#next-step-preview a');
    await one('#step-m04-1').waitFor();
    await p.goBack();
    await one('#read-template').waitFor();
    await check(1);
    assert.equal(await one('[data-attempt-text]').inputValue(),answer);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'M02→M03, 9 columns, hints, resume, review, M04 and back');
    await p.close();
  }
}finally{await browser.close();}
