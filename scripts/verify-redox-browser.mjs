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
    const transfer=async(phase,vote)=>{
      await pressed('redox-phase',phase,3);
      await pressed('redox-vote',vote,3);
      assert.equal(await p.locator('#electron-transfer circle').count(),2);
      const path=await p.locator('#electron-transfer svg text').allTextContents();
      assert.deepEqual(path.slice(0,2),[['D','NAD⁺'],['NADH','A'],['D','A']][phase]);
      assert.match(path[2],/2 e⁻/);
      assert.match(await one('.redox-feedback').innerText(),vote===-1?/先看/:vote===2-phase?/判断正确/:/再看/);
      await fits();
    };
    const input=one('#flux-in'),output=one('#flux-out');
    const balance=async(a,b)=>{
      assert.equal(await input.inputValue(),String(a));
      assert.equal(await output.inputValue(),String(b));
      assert.deepEqual(await values('.flux-control'),[a,b]);
      assert.deepEqual(await values('.flux-result'),[a-b,12+a-b]);
      const graph=await one('#pool-balance svg').evaluate(el=>[
        +el.querySelector('line').getAttribute('y2'),
        +el.querySelector('circle:last-of-type').getAttribute('cy'),
        +el.lastElementChild.textContent
      ]);
      assert.deepEqual(graph,[69-5*(a-b),69-5*(a-b),12+a-b]);
      await fits();
    };
    const query='Redox';
    const checkQuery=async()=>assert.equal(await one('#chapter-search').inputValue(),query);
    await p.goto(new URL('textbook.html?q='+query+'#a01',root).href);
    await go('#next-step-preview a');
    await one('#step-a02-1').waitFor();await checkQuery();
    await jump('electron-transfer');
    for(const phase of [0,1,2]){
      if(phase)await choose('redox-phase',phase);
      await transfer(phase,-1);
      await choose('redox-vote',(3-phase)%3);await transfer(phase,(3-phase)%3);
      await choose('redox-vote',2-phase);await transfer(phase,2-phase);
    }
    await go('.redox-reset');await transfer(0,-1);
    await choose('redox-phase',1);await choose('redox-vote',1);
    await reopen('electron-transfer',/追踪电子/);await transfer(1,1);await checkQuery();
    await p.reload();await at('electron-transfer');await transfer(1,1);
    await jump('pool-balance');await balance(2,2);
    for(const [i,[a,b]] of [[2,2],[6,6],[6,4],[2,0]].entries()){
      await choose('flux-presets',i);await balance(a,b);
      await pressed('flux-presets',i,4);
    }
    await input.press('Home');await balance(0,0);
    await output.press('End');await balance(0,8);
    await pressed('flux-presets',-1,4);
    // An old preset may still be hovered after changing the slider by keyboard.
    const preset=one('.flux-presets button:last-child');
    await preset.hover();
    const color=()=>preset.evaluate(b=>getComputedStyle(b).backgroundColor);
    const inactive=await color();
    await choose('flux-presets',3);await balance(2,0);
    assert.notEqual(await color(),inactive);
    await input.press('Home');await output.press('End');await balance(0,8);
    await input.press('End');await balance(8,8);
    await output.press('Home');await balance(8,0);
    await go('.flux-reset');await balance(2,2);
    await input.press('ArrowRight');await output.press('ArrowLeft');await balance(3,1);
    await pressed('flux-presets',-1,4);
    await reopen('pool-balance',/比较库存和通量/);await balance(3,1);await checkQuery();
    await p.reload();await at('pool-balance');await balance(3,1);await transfer(1,1);
    const draft='每分钟流入 3、流出 1，或流入 6、流出 4，都可使库存增加 2。';
    const restored=async()=>{
      await one('#step-a02-1').waitFor();
      await transfer(1,1);await balance(3,1);await checkQuery();
      assert.equal(await one('[data-attempt-text]').inputValue(),draft);
      assert.equal(await one('[data-attempt-confidence]').inputValue(),'high');
    };
    await one('[data-attempt-text]').fill(draft);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');await go('.check-answer summary');
    assert.match(await one('.check-answer').innerText(),/消耗 4/);
    await go('[data-review-links] summary');await go('[data-review-links] a.review-cue[href="#step-a02-3"]');
    await go('#step-a02-3 [data-review-back]');await restored();
    await go('#next-step-preview a');await one('#step-a03-1').waitFor();
    await p.goBack();await restored();
    await p.goto(new URL('glossary.html',root).href);
    await one('.glossary-entry').waitFor();
    for(const [zh,en] of [['氧化','Oxidation'],['还原','Reduction'],['代谢通量','Metabolic flux']]){
      for(const q of [zh,en]){
        await one('#glossary-search').fill(q);
        assert.equal(await one('.glossary-entry summary b').textContent(),en,q);
        await fits();
      }
    }
    await p.goto(root.href);
    for(const q of ['氧化还原','Metabolic flux','电子载体']){
      await one('#path-search').fill(q);
      assert.match(await one('#path-results a').getAttribute('href'),/#a02$/,q);
      await go('#path-results a');await one('#step-a02-1').waitFor();
      assert.equal(await one('#chapter-search').inputValue(),q);
      await transfer(1,1);await balance(3,1);
      await go('.book-brand');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'A01→A02, 3 electron transfers and retry, 4 flux presets, slider bounds, history, review, A03 and back, bilingual glossary and search');
    await p.close();
  }
}finally{await browser.close();}
