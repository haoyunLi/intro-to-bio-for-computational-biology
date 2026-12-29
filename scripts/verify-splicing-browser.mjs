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
    const evidence=async(read,vote)=>{
      await pressed('exon-read',read,4);
      await pressed('exon-vote',vote,3);
      const answer=[0,0,1,2][read];
      assert.match(await one('.exon-feedback').innerText(),vote===-1?/先选/:vote===answer?/判断正确/:/再看/);
      await fits();
    };
    const values=async s=>(await p.locator(s+' b').allTextContents()).map(v=>v.trim());
    const counts=async(i,s,equal=false)=>{
      assert.equal(await one('#psi-i').inputValue(),String(i));
      assert.equal(await one('#psi-s').inputValue(),String(s));
      await pressed('psi-length',Number(equal),2);
      const inclusion=i/(equal?100:200), skipping=s/100;
      assert.deepEqual(await values('.psi-calc'),[inclusion.toFixed(3),skipping.toFixed(3)]);
      const raw=i+s?(i/(i+s)).toFixed(3):'NA';
      const adjusted=i+s?(inclusion/(inclusion+skipping)).toFixed(3):'NA';
      assert.deepEqual(await values('.psi-results'),[raw,adjusted]);
      await fits();
    };
    const query='PSI';
    const checkQuery=async()=>assert.equal(await one('#chapter-search').inputValue(),query);
    await p.goto(new URL('textbook.html?q='+query+'#x06',root).href);
    await go('#next-step-preview a');
    await one('#step-x08-1').waitFor();await checkQuery();
    await jump('exon-path');await evidence(0,-1);
    await choose('exon-vote',1);await evidence(0,1);
    await choose('exon-vote',0);await evidence(0,0);
    for(const [read,answer] of [[1,0],[2,1],[3,2]]){
      await choose('exon-read',read);await evidence(read,-1);
      await choose('exon-vote',(answer+1)%3);await evidence(read,(answer+1)%3);
      await choose('exon-vote',answer);await evidence(read,answer);
    }
    await go('.exon-retry');await evidence(0,-1);
    await choose('exon-read',2);await choose('exon-vote',1);await evidence(2,1);
    await reopen('exon-path',/判断剪接路径/);await evidence(2,1);await checkQuery();
    await p.reload();await at('exon-path');await evidence(2,1);
    await jump('psi-counts');await counts(80,40);
    const startX=(await one('#psi-s').boundingBox()).x;
    await choose('psi-presets',1);await counts(4,2);
    await one('#psi-s').press('ArrowRight');await counts(4,3);
    assert.match(await one('.psi-why').innerText(),/0\.400.*0\.494/);
    await one('#psi-s').press('ArrowLeft');
    await choose('psi-length',1);await counts(4,2,true);
    await choose('psi-presets',0);await counts(80,40,true);
    await one('#psi-s').press('ArrowRight');await counts(80,41,true);
    assert.match(await one('.psi-why').innerText(),/0\.571.*0\.661/);
    await choose('psi-presets',2);await counts(0,0,true);
    await choose('psi-length',0);await counts(0,0);
    await one('#psi-i').press('End');await counts(100,0);
    await one('#psi-s').press('End');await counts(100,100);
    assert.equal((await one('#psi-s').boundingBox()).x,startX);
    await one('#psi-i').press('Home');await counts(0,100);
    await one('#psi-s').press('Home');await counts(0,0);
    await choose('psi-length',1);await go('.psi-reset');await counts(80,40);
    await one('#psi-i').press('ArrowRight');await counts(81,40);
    await one('#psi-s').press('ArrowLeft');await counts(81,39);
    await choose('psi-length',1);await counts(81,39,true);
    await reopen('psi-counts',/计算 PSI/);await counts(81,39,true);await checkQuery();
    await p.reload();await at('psi-counts');await counts(81,39,true);await evidence(2,1);
    const draft='60 ÷ 200 和 30 ÷ 100 都是 0.3，纳入比例 0.5。两项计数都为零时记作 NA。';
    const restored=async()=>{
      await one('#step-x08-1').waitFor();
      await evidence(2,1);await counts(81,39,true);await checkQuery();
      assert.equal(await one('[data-attempt-text]').inputValue(),draft);
      assert.equal(await one('[data-attempt-confidence]').inputValue(),'high');
    };
    await one('[data-attempt-text]').fill(draft);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');await go('.check-answer summary');
    assert.match(await one('.check-answer').innerText(),/0\.5[\s\S]*NA/);
    await go('[data-review-links] summary');await go('[data-review-links] a.review-cue[href="#step-x08-5"]');
    await go('#step-x08-5 [data-review-back]');await restored();
    await go('#next-step-preview a');await one('#step-a01-1').waitFor();
    await p.goBack();await restored();
    await p.goto(new URL('glossary.html',root).href);
    await one('.glossary-entry').waitFor();
    for(const [zh,en] of [['剪接体','Spliceosome'],['异构体','Isoform'],['剪接接头','Splice junction'],['外显子纳入比例','PSI']]){
      for(const q of [zh,en]){
        await one('#glossary-search').fill(q);
        assert.equal(await one('.glossary-entry summary b').textContent(),en,q);
        await fits();
      }
    }
    await p.goto(root.href);
    for(const q of ['剪接体','rMATS']){
      await one('#path-search').fill(q);
      assert.match(await one('#path-results a').getAttribute('href'),/#x08$/,q);
      await go('#path-results a');await one('#step-x08-1').waitFor();
      assert.equal(await one('#chapter-search').inputValue(),q);
      await counts(81,39,true);await evidence(2,1);
      await go('.book-brand');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'X06→X08, four reads, retry, lengths, zero evidence, sliders, review, A01 and back, bilingual glossary and home search');
    await p.close();
  }
}finally{await browser.close();}
