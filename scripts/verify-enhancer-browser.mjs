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
    const evidence=async(level,vote)=>{
      await pressed('tf-level',level,3);
      await pressed('tf-vote',vote,2);
      assert.match(await one('.tf-result').innerText(),vote===-1?/先选/:vote===1?/判断正确/:/再看/);
      const signal=one('#tf-evidence svg').locator('text').filter({hasText:'未检出'});
      assert.equal(await signal.first().isVisible(),level===2);
      await fits();
    };
    const target=async(level,donor=0)=>{
      await pressed('target-level',level,3);
      await pressed('target-choice',0,3);
      assert.equal(await one('.target-donor button').isVisible(),level===2);
      if(level===2){
        await pressed('target-donor',donor,2);
        const rows=p.locator('#target-evidence tbody tr');
        assert.equal(await rows.count(),2);
        const x=donor===0?10:12,y=donor===0?8:12;
        for(const [i,values] of [[x,x,1],[y,y/2,0.5]].entries()){
          const row=rows.nth(i);
          assert.match(await row.locator('th').innerText(),i?/Y/:/X/);
          const got=await row.locator('td').evaluateAll(cells=>cells.map(td=>Number(td.textContent)));
          assert.deepEqual(got,values);
        }
        assert.match(await one('.target-equation').innerText(),/X 没有响应.*0\.5/);
        assert.deepEqual(await p.locator('.target-bars rect').evaluateAll(bars=>bars.map(b=>Number(b.getAttribute('width')))),[x,x,y,y/2].map(v=>18*v));
      }
      await fits();
    };
    const query='TF';
    const checkQuery=async()=>assert.equal(await one('#chapter-search').inputValue(),query);
    await p.goto(new URL('textbook.html?q='+query+'#x05',root).href);
    await go('#next-step-preview a');
    await one('#step-x06-1').waitFor();await checkQuery();
    await jump('tf-evidence');await evidence(0,-1);
    await choose('tf-vote',0);await evidence(0,0);
    await choose('tf-level',1);await evidence(1,0);
    await choose('tf-level',2);await evidence(2,0);
    await go('.tf-retry');await evidence(0,-1);
    await choose('tf-vote',1);await evidence(0,1);
    await choose('tf-level',1);await evidence(1,1);
    await reopen('tf-evidence',/比较 TF 证据/);await evidence(1,1);await checkQuery();
    await p.reload();await at('tf-evidence');await evidence(1,1);
    await choose('tf-level',2);await evidence(2,1);
    await jump('target-evidence');await choose('target-choice',0);await target(0);
    await choose('target-level',1);await target(1);
    await choose('target-level',2);await target(2,0);
    await choose('target-donor',1);await target(2,1);
    await choose('target-level',0);await target(0);
    await choose('target-level',2);await target(2,1);
    await reopen('target-evidence',/比较候选基因/);await target(2,1);await checkQuery();
    await p.reload();await at('target-evidence');await target(2,1);await evidence(2,1);
    const draft='有可及性和序列匹配的证据，距离近还不能证明调控了 X。';
    const restored=async()=>{
      await one('#step-x06-1').waitFor();
      await evidence(2,1);await target(2,1);await checkQuery();
      assert.equal(await one('[data-attempt-text]').inputValue(),draft);
      assert.equal(await one('[data-attempt-confidence]').inputValue(),'high');
    };
    await one('[data-attempt-text]').fill(draft);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');await go('.check-answer summary');
    assert.match(await one('.check-answer').innerText(),/不能。.*占据证据/);
    await go('[data-review-links] summary');await go('[data-review-links] a.review-cue[href="#step-x06-4"]');
    await go('#step-x06-4 [data-review-back]');await restored();
    await go('#chapter-regulation-link');await one('.reg-return').waitFor();
    assert.equal(new URL(p.url()).searchParams.get('q'),query);
    assert.equal(new URL(p.url()).hash,'#motif');
    await go('.reg-return');
    await p.waitForFunction(()=>document.activeElement?.id==='chapter-regulation-link');
    await restored();
    await go('#next-step-preview a');await one('#step-x08-1').waitFor();
    await p.goBack();await restored();
    await p.goto(new URL('glossary.html',root).href);
    await one('.glossary-entry').waitFor();
    for(const [zh,en] of [['转录因子','Transcription factor'],['基序','Motif'],['增强子','Enhancer'],['顺式调控元件','Cis-regulatory element']]){
      for(const q of [zh,en]){
        await one('#glossary-search').fill(q);
        assert.equal(await one('.glossary-entry summary b').textContent(),en,q);
        await fits();
      }
    }
    await p.goto(root.href);
    await one('#path-search').fill('增强子');
    await go('.path-best .path-try');await one('#reg-activity').waitFor();
    assert.equal(new URL(p.url()).hash,'#enhancer');
    await go('.reg-return');
    await p.waitForFunction(()=>document.activeElement?.id==='chapter-regulation-link');
    assert.equal(await one('#chapter-search').inputValue(),'增强子');
    await target(2,1);
    await go('#chapter-regulation-link');await one('#reg-activity').waitFor();
    assert.equal(new URL(p.url()).hash,'#enhancer');
    await fits();
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'X05→X06, TF vote, reveal and retry, both donors, review, lab return, X08 and back, glossary');
    await p.close();
  }
}finally{await browser.close();}
