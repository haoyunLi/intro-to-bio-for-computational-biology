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
    const choose=(group,n)=>go('.rna-'+group+' button',n);
    const pressed=async(group,n,count)=>{
      const states=await p.locator('.rna-'+group+' button').evaluateAll(buttons=>buttons.map(b=>b.getAttribute('aria-pressed')));
      assert.deepEqual(states,Array.from({length:count},(_,i)=>String(i===n)),group);
    };
    const direction=async(way,answers)=>{
      await pressed('way',way,2);
      const choice=answers[way];
      await pressed('options',choice,2);
      const feedback=await one('.rna-feedback').innerText();
      assert.match(feedback,choice===-1?/先选/:choice===1-way?/判断正确/:/再看/);
      await fits();
    };
    const times=[0,5,10,20,40,Infinity];
    const balance=async t=>{
      await pressed('time',times.indexOf(t),times.length);
      const rows=p.locator('#rna-balance tbody tr');
      assert.equal(await rows.count(),2);
      for(const [i,k] of [0.1,0.05].entries()){
        const row=rows.nth(i);
        assert.ok((await row.locator('th').innerText()).trim());
        const molecules=200-100*Math.exp(-k*t);
        const net=k*(200-molecules);
        const values=(await row.locator('td').allTextContents()).map(v=>v.trim());
        assert.deepEqual(values,[molecules.toFixed(1),net.toFixed(1)],'t='+t+', k='+k);
      }
      await fits();
    };
    await p.goto(new URL('textbook.html#x02',root).href);
    await go('#next-step-preview a');
    await one('#step-x05-1').waitFor();
    await jump('transcript-direction');await direction(0,[-1,-1]);
    await choose('options',0);await direction(0,[0,-1]);
    await choose('way',1);await direction(1,[0,-1]);
    await choose('options',0);await direction(1,[0,0]);
    await choose('way',0);await direction(0,[0,0]);
    await go('.rna-retry');await direction(0,[-1,-1]);
    await choose('way',1);await direction(1,[-1,-1]);
    await choose('options',1);await direction(1,[-1,1]);
    await choose('way',0);await choose('options',1);await direction(0,[1,1]);
    await choose('way',1);await direction(1,[1,1]);
    await reopen('transcript-direction',/判断模板链/);await direction(1,[1,1]);
    await p.reload();await at('transcript-direction');await direction(1,[1,1]);
    await choose('options',0);await direction(1,[1,0]);
    await choose('way',0);await direction(0,[1,0]);
    await jump('rna-balance');await balance(10);
    for(const t of [0,5,10,40,Infinity,20]){
      await choose('time',times.indexOf(t));await balance(t);
    }
    await reopen('rna-balance',/比较 RNA 数量/);await balance(20);
    await p.reload();await at('rna-balance');await balance(20);await direction(0,[1,0]);
    const draft='稳态时每个细胞有 10 ÷ 0.2 = 50 条 RNA。每分钟仍合成 10 条，降解常数加倍。';
    await one('[data-attempt-text]').fill(draft);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');await go('.check-answer summary');
    assert.match(await one('.check-answer').innerText(),/50/);
    await go('[data-review-links] summary');await go('[data-review-links] a[href="#step-x05-5"]');
    await go('#step-x05-5 [data-review-back]');
    assert.equal(await one('[data-attempt-text]').inputValue(),draft);
    await go('#next-step-preview a');await one('#step-x06-1').waitFor();
    await p.goBack();await one('#transcript-direction').waitFor();
    await direction(0,[1,0]);await balance(20);
    assert.equal(await one('[data-attempt-text]').inputValue(),draft);
    assert.equal(await one('[data-attempt-confidence]').inputValue(),'high');
    await p.goto(new URL('glossary.html',root).href);
    await one('.glossary-entry').waitFor();
    for(const [zh,en] of [['模板链','Template strand'],['编码链','Coding strand'],['启动子','Promoter'],['操纵子','Operon'],['新生 RNA','Nascent RNA']]){
      for(const q of [zh,en]){
        await one('#glossary-search').fill(q);
        assert.equal(await one('.glossary-entry summary b').textContent(),en);
        await fits();
      }
    }
    await go('.glossary-entry summary');await go('.glossary-entry a');
    await one('#transcript-direction').waitFor();await direction(0,[1,0]);await balance(20);
    await go('.book-brand');
    for(const [q,id] of [['模板链','transcript-direction'],['RNA 稳态','rna-balance']]){
      await one('#path-search').fill(q);
      await go('.path-best .path-try');await at(id);
      assert.equal(await one('#chapter-search').inputValue(),q);
      await direction(0,[1,0]);await balance(20);
      await go('.book-brand');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'X02→X05, both strands, retry, six timepoints, resume, review, X06 and back, bilingual glossary and home search');
    await p.close();
  }
}finally{await browser.close();}
