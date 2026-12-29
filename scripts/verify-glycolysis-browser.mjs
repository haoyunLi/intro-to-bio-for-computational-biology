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
    const go=async(s,n=0)=>{
      const target=p.locator(s).nth(n);
      await target.waitFor();
      if(width<500)await target.tap();else await target.press('Enter');
    };
    const fits=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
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
    const choose=(group,n)=>go('.'+group+' button',n);
    const pressed=async(group,n,count)=>{
      const flags=await p.locator('.'+group+' button').evaluateAll(items=>items.map(b=>b.getAttribute('aria-pressed')));
      assert.deepEqual(flags,Array.from({length:count},(_,i)=>String(i===n)),group);
    };
    const values=async selector=>(await p.locator(selector+' b').allTextContents()).map(t=>{
      assert.match(t.trim(),/^[+-]?\d+(?:\.\d+)?$/);
      return Number(t);
    });
    async function trace(phase,vote){
      await pressed('glyco-phase',phase,3);
      await pressed('glyco-vote',vote,3);
      const dots=await p.locator('#glucose-split circle').evaluateAll(cs=>cs.map(c=>+c.getAttribute('cx')));
      assert.equal(dots.length,6);
      assert.equal(dots[3]-dots[2],phase===0?26:96);
      assert.match(await one('.glyco-cumulative').innerText(),phase===2?/净增 2 × 2 − 2 = 2 ATP/:/消耗 2 ATP/);
      assert.match(await one('.glyco-feedback').innerText(),vote===1?/判断正确/:vote===2?/总生成量/:vote===0?/再数/:phase===2?/已到回收/:/预测/);
      await fits();
    }
    const input=one('#glucose-count');
    async function balance(n,viaLactate){
      await pressed('glyco-end',viaLactate,2);
      assert.equal(await input.inputValue(),String(n));
      const counts=[4*n,2*n,2*n,viaLactate*2*n];
      assert.deepEqual(await values('.glyco-bar'),counts);
      assert.deepEqual(await values('.glyco-amounts span'),[2*n,viaLactate?0:2*n]);
      assert.deepEqual(await p.locator('.glyco-bar i').evaluateAll(items=>items.map(i=>parseFloat(i.style.width))),counts.map(x=>x*5));
      assert.match(await one('.glyco-carbon').innerText(),viaLactate?/乳酸/:/丙酮酸/);
      await fits();
    }
    const query='Glycolysis';
    const checkQuery=async()=>assert.equal(await one('#chapter-search').inputValue(),query);
    await p.goto(new URL('textbook.html?q='+query+'#a02',root).href);
    await go('#next-step-preview a');
    await one('#step-a03-1').waitFor();await checkQuery();
    await jump('glucose-split');await trace(0,-1);
    await choose('glyco-phase',1);await trace(1,-1);
    for(const vote of [0,2,1]){await choose('glyco-vote',vote);await trace(1,vote);}
    await go('.glyco-retry');await trace(0,-1);
    await choose('glyco-phase',2);await trace(2,-1);await choose('glyco-vote',1);
    assert.match(await one('#step-a03-3').innerText(),/4 个 ATP 当量/);
    await reopen('glucose-split',/追踪六个碳/);await trace(2,1);await checkQuery();
    await p.reload();await at('glucose-split');await trace(2,1);
    await jump('lactate-balance');await balance(1,0);
    for(let n=1;n<=5;n++){
      if(n>1)await input.press('ArrowRight');
      for(const endpoint of [0,1]){await choose('glyco-end',endpoint);await balance(n,endpoint);}
    }
    await go('.glyco-reset');await balance(1,0);
    await input.press('ArrowRight');await input.press('ArrowRight');await choose('glyco-end',1);
    await reopen('lactate-balance',/比较两个终点/);await balance(3,1);await checkQuery();
    await p.reload();await at('lactate-balance');await balance(3,1);await trace(2,1);
    const draft='三份葡萄糖形成 12 ATP，扣 6 净得 6，转成乳酸额外得到 0。';
    const restored=async()=>{
      await one('#step-a03-1').waitFor();
      await trace(2,1);await balance(3,1);await checkQuery();
      assert.equal(await one('[data-attempt-text]').inputValue(),draft);
      assert.equal(await one('[data-attempt-confidence]').inputValue(),'high');
    };
    await one('[data-attempt-text]').fill(draft);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');await go('.check-answer summary');
    assert.match(await one('.check-answer').innerText(),/12 ATP/);
    await go('[data-review-links] summary');await go('[data-review-links] a.review-cue[href="#step-a03-2"]');
    await go('#step-a03-2 [data-review-back]');await restored();
    await go('#next-step-preview a');await one('#step-a05-1').waitFor();
    await p.goBack();await restored();
    await p.goto(new URL('glossary.html',root).href);
    await one('.glossary-entry').waitFor();
    for(const [zh,en] of [['糖酵解','Glycolysis'],['糖异生','Gluconeogenesis'],['乳酸循环','Cori cycle']]){
      for(const q of [zh,en]){
        await one('#glossary-search').fill(q);
        assert.equal(await one('.glossary-entry summary b').textContent(),en,q);
        await fits();
      }
    }
    await p.goto(root.href);
    for(const q of ['糖酵解','Gluconeogenesis','乳酸发酵']){
      await one('#path-search').fill(q);
      assert.match(await one('#path-results a').getAttribute('href'),/#a03$/,q);
      await go('#path-results a');await one('#step-a03-1').waitFor();
      assert.equal(await one('#chapter-search').inputValue(),q);
      await trace(2,1);await balance(3,1);
      await go('.book-brand');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'A02→A03, six carbons, ATP votes, ten pathway balances, history, review, A05 and back, bilingual glossary and search');
    await p.close();
  }
}finally{await browser.close();}
