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
    await p.goto(new URL('textbook.html#m06',root).href);
    await go('#next-step-preview a');
    await one('#step-x01-1').waitFor();
    const at=id=>p.waitForFunction(id=>{
      const el=document.getElementById(id);
      if(!el||document.activeElement!==el)return false;
      const r=el.getBoundingClientRect();
      return r.y>=64 && r.y<125;
    },id);
    const jump=async id=>{await go('.reading-jumps [href="#'+id+'"]');await at(id);};
    const reopen=async(id,text)=>{
      await go('.book-brand');await one('#recent-chapter').waitFor();
      assert.match(await one('#recent-chapter').innerText(),text);
      await go('#recent-chapter');await at(id);
    };
    const option=(family,n)=>go('.pack-'+family+' button:nth-child('+(1+n)+')');
    const check=async(n,answer)=>{
      const length=20+n*20;
      const bars=await p.locator('.pack-bars rect').evaluateAll(items=>items.map(r=>+r.getAttribute('width')*147/80));
      assert.equal(bars.length,5);
      bars.forEach((v,i)=>assert.ok(Math.abs(v-(i%2?length:147))<1e-6));
      assert.equal(await one('.pack-total b').textContent(),(441+2*length)+' bp');
      assert.equal(await one('.pack-length [aria-pressed=true]').innerText(),length+' bp');
      assert.deepEqual(await p.locator('.pack-choices button').evaluateAll(btns=>btns.map(e=>e.getAttribute('aria-pressed'))),[0,1,2].map(j=>String(j===answer)));
      assert.match(await one('.pack-feedback').innerText(),[/选一个判断/,/仍被核心覆盖/,/位置关系/,/判断正确/][answer+1]);
      await fits();
    };
    const signal=async n=>{
      const a=2+2*n;
      assert.deepEqual(await p.locator('.pack-sample div').allTextContents(),['ABBB','A'.repeat(n)+'B'.repeat(4-n)]);
      assert.deepEqual(await p.locator('.pack-sample b').allTextContents(),['4',String(a)]);
      assert.deepEqual(await p.locator('.pack-sample i').evaluateAll(items=>items.map(i=>i.style.width)),['40%',a*10+'%']);
      assert.equal(await one('.pack-count [aria-pressed=true]').innerText(),String(n));
      assert.equal(await one('.pack-result b').innerText(),String(a));
      await fits();
    };
    await jump('packing-compare');
    await check(0,-1);
    for(let n=0;n<3;n++){await option('length',n);await option('choices',n);await check(n,n);}
    await go('.pack-retry');await check(0,-1);
    await option('length',1);await option('choices',2);
    await reopen('packing-compare',/数核小体/);await check(1,2);
    await p.reload();await at('packing-compare');await check(1,2);
    await jump('peak-mix');await signal(3);
    for(const n of [0,1,3,4,2]){await option('count',n);await signal(n);}
    await reopen('peak-mix',/改变细胞比例/);await signal(2);
    await p.reload();await at('peak-mix');await signal(2);await check(1,2);
    await jump('packing-compare');await jump('peak-mix');await signal(2);
    const draft='每类细胞内贡献相同，改变混合比例也能让平均信号翻倍。';
    await one('[data-attempt-text]').fill(draft);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');
    await go('.check-answer summary');
    assert.match(await one('.check-answer').innerText(),/平均信号就从 4 升到 8.*细胞组成/);
    await go('[data-review-links] summary');await go('[data-review-links] .review-cue');
    await go('#step-x01-4 [data-review-back]');
    assert.equal(await one('[data-attempt-text]').inputValue(),draft);
    await go('#next-step-preview a');await one('#step-x02-1').waitFor();
    await p.goBack();await one('#packing-compare').waitFor();await check(1,2);await signal(2);
    assert.equal(await one('[data-attempt-text]').inputValue(),draft);
    await p.goto(new URL('glossary.html',root).href);
    await one('.glossary-entry').waitFor();
    for(const [zh,en] of [['核小体','Nucleosome'],['染色质','Chromatin'],['超螺旋','Supercoiling'],['连接 DNA','Linker DNA']]){
      for(const term of [zh,en]){
        await one('#glossary-search').fill(term);
        assert.equal(await one('.glossary-entry summary b').textContent(),en);
        await fits();
      }
    }
    await go('.glossary-entry summary');
    assert.match(await one('.glossary-entry').innerText(),/两段连接区/);
    await go('.glossary-entry a');await one('#packing-compare').waitFor();await check(1,2);await signal(2);
    await p.goBack();await one('.glossary-entry[open]').waitFor();
    assert.equal(await one('#glossary-search').inputValue(),'Linker DNA');
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'M06→X01, nucleosome lengths, evidence, cell mixture, retry, resume, review, X02, glossary and back');
    await p.close();
  }
}finally{await browser.close();}
