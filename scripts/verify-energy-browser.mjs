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
    const direction=async(ratio,rate,vote)=>{
      await pressed('energy-ratio',ratio,3);
      await pressed('energy-rate',rate,2);
      await pressed('energy-vote',vote,3);
      const [x,y]=[[4,1],[2,2],[1,4]][ratio];
      const k=rate?3:1;
      const gibbs=Number((2.48*Math.log(y/x)).toFixed(2));
      assert.deepEqual(await values('.energy-values'),[k*x,k*y,k*(x-y),gibbs]);
      assert.match(await one('.energy-feedback').innerText(),vote===-1?/先选/:vote===ratio?/判断正确/:/再看/);
      const bars=await p.locator('#reaction-direction rect').evaluateAll(list=>list.map(b=>Number(b.getAttribute('width'))));
      assert.deepEqual(bars,[18*k*x,18*k*y]);
      await fits();
    };
    const cost=one('#energy-cost');
    const coupling=async(n,link)=>{
      assert.equal(await cost.inputValue(),String(n));
      await pressed('energy-link',link,2);
      assert.deepEqual(await values('.energy-result'),[n,-30,link?n-30:n]);
      const dots=await p.locator('#energy-coupling circle').evaluateAll(list=>list.map(el=>Number(el.getAttribute('cx'))));
      assert.deepEqual(dots,[n,link?n-30:n].map(g=>18+(g+30)*3.52));
      assert.equal(await p.locator('.energy-path strong').count(),link?2:0);
      await fits();
    };
    const query='ATP';
    const checkQuery=async()=>assert.equal(await one('#chapter-search').inputValue(),query);
    await p.goto(new URL('textbook.html?q='+query+'#x08',root).href);
    await go('#next-step-preview a');
    await one('#step-a01-1').waitFor();await checkQuery();
    await jump('reaction-direction');
    for(const ratio of [0,1,2]){
      if(ratio)await choose('energy-ratio',ratio);
      await direction(ratio,0,-1);
      await choose('energy-vote',(ratio+1)%3);await direction(ratio,0,(ratio+1)%3);
      await choose('energy-vote',ratio);await direction(ratio,0,ratio);
      await choose('energy-rate',1);await direction(ratio,1,ratio);
      await choose('energy-rate',0);await direction(ratio,0,ratio);
    }
    await choose('energy-rate',1);await go('.energy-retry');await direction(0,0,-1);
    await choose('energy-ratio',2);await choose('energy-vote',2);await choose('energy-rate',1);
    await reopen('reaction-direction',/判断反应方向/);await direction(2,1,2);await checkQuery();
    await p.reload();await at('reaction-direction');await direction(2,1,2);
    await jump('energy-coupling');await coupling(12,0);
    for(const [i,n] of [12,30,35].entries()){
      await choose('energy-presets',i);await coupling(n,0);
      await choose('energy-link',1);await coupling(n,1);
      await choose('energy-link',0);await coupling(n,0);
    }
    await cost.press('End');await coupling(45,0);
    await choose('energy-link',1);await cost.press('Home');await coupling(5,1);
    await go('.energy-reset');await coupling(12,0);
    await choose('energy-presets',1);await choose('energy-link',1);await coupling(30,1);
    await cost.press('ArrowLeft');await coupling(29,1);
    await cost.press('ArrowRight');await cost.press('ArrowRight');await coupling(31,1);
    await reopen('energy-coupling',/计算耦合/);await coupling(31,1);await checkQuery();
    await p.reload();await at('energy-coupling');await coupling(31,1);await direction(2,1,2);
    const draft='35 − 30 = +5 kJ/mol。总自由能变化仍为正，催化只能改变反应速率。';
    const restored=async()=>{
      await one('#step-a01-1').waitFor();
      await direction(2,1,2);await coupling(31,1);await checkQuery();
      assert.equal(await one('[data-attempt-text]').inputValue(),draft);
      assert.equal(await one('[data-attempt-confidence]').inputValue(),'high');
    };
    await one('[data-attempt-text]').fill(draft);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');await go('.check-answer summary');
    assert.match(await one('.check-answer').innerText(),/\+5/);
    await go('[data-review-links] summary');await go('[data-review-links] a.review-cue[href="#step-a01-5"]');
    await go('#step-a01-5 [data-review-back]');await restored();
    await go('#next-step-preview a');await one('#step-a02-1').waitFor();
    await p.goBack();await restored();
    await p.goto(new URL('glossary.html',root).href);
    await one('.glossary-entry').waitFor();
    for(const [zh,en] of [['吉布斯自由能','Gibbs free energy'],['活化能','Activation energy'],['反应耦合','Reaction coupling'],['化学平衡','Equilibrium']]){
      for(const q of [zh,en]){
        await one('#glossary-search').fill(q);
        assert.equal(await one('.glossary-entry summary b').textContent(),en,q);
        await fits();
      }
    }
    await p.goto(root.href);
    for(const q of ['生物能量学','ΔG']){
      await one('#path-search').fill(q);
      assert.match(await one('#path-results a').getAttribute('href'),/#a01$/,q);
      await go('#path-results a');await one('#step-a01-1').waitFor();
      assert.equal(await one('#chapter-search').inputValue(),q);
      await coupling(31,1);await direction(2,1,2);
      await go('.book-brand');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'X08→A01, direction, enzyme, equilibrium, coupling, cost, retry, review, A02 and back, bilingual glossary and home search');
    await p.close();
  }
}finally{await browser.close();}
