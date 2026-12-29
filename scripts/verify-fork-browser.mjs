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
    await p.goto(new URL('textbook.html#x01',root).href);
    await go('#next-step-preview a');
    await one('#step-x02-1').waitFor();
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
    const choose=(family,n)=>go('.fork-'+family+' button:nth-child('+(1+n)+')');
    const check=async(side,answers)=>{
      assert.deepEqual(await p.locator('.fork-sides button').evaluateAll(buttons=>buttons.map(b=>b.getAttribute('aria-pressed'))),[0,1].map(i=>String(i===side)));
      assert.deepEqual(await p.locator('.fork-options button').evaluateAll(buttons=>buttons.map(b=>b.getAttribute('aria-pressed'))),[0,1].map(i=>String(i===answers[side])));
      const note=await one('.fork-feedback').innerText();
      assert.match(note,answers[side]===-1?/先选一条/:answers[side]===1-side?/判断正确/:/再看箭头/);
      const halves=p.locator('.fork-half');
      for(let i=0;i<2;i++){
        const half=halves.nth(i);
        assert.equal(await half.locator('.fork-reveal').isVisible(),answers[i]!==-1);
        assert.equal(await half.locator('.fork-guess').isVisible(),answers[i]===-1);
        assert.deepEqual(await half.locator('text').allTextContents(),i?['连续','分段']:['分段','连续']);
        for(const s of ['top','bottom']){
          const arrows=await half.locator('[data-strand="'+s+'"] path').evaluateAll(paths=>paths.map(e=>e.getAttribute('d').match(/^M(\d+) \d+H(\d+)/).slice(1).map(Number)));
          assert.equal(arrows.length, (s==='top')===Boolean(i)?1:2);
          arrows.forEach(([x,y])=>assert.equal(x<y,s==='top'));
        }
      }
      await fits();
    };
    const dose=async(n,done)=>{
      const cells=[0,1,2,3].map(i=>i<n?(done?'G2':'S'):'G1');
      assert.deepEqual(await p.locator('#copy-timing thead th').allTextContents(),['区间',...cells,'总计']);
      const sums=[];
      for(let i=0;i<=1;i++){
        const row=p.locator('#copy-timing tbody tr').nth(i);
        const counts=cells.map(phase=>phase==='G2'||(phase==='S'&&i===0)?4:2);
        assert.deepEqual(await row.locator('td:not(:last-child)').evaluateAll(list=>list.map(e=>e.querySelectorAll('i').length)),counts);
        const sum=counts.reduce((x,y)=>x+y,0);sums.push(sum);
        assert.equal(await row.locator('td:last-child').innerText(),String(sum));
      }
      assert.equal(await one('.fork-total b').innerText(),String(sums[0]/sums[1]));
      await fits();
    };
    await jump('fork-choice');await check(1,[-1,-1]);
    await choose('options',1);await check(1,[-1,1]);
    await choose('options',0);await check(1,[-1,0]);
    await choose('sides',0);await check(0,[-1,0]);
    await choose('options',0);await check(0,[0,0]);
    await choose('options',1);await check(0,[1,0]);
    await go('.fork-retry');await check(0,[-1,-1]);
    await choose('options',1);await choose('sides',1);await choose('options',0);
    await reopen('fork-choice',/比较左右复制叉/);await check(1,[1,0]);
    await p.reload();await at('fork-choice');await check(1,[1,0]);
    await jump('copy-timing');await dose(2,false);
    for(const n of [0,1,2,4,3]){
      await choose('count',n);await choose('phase',0);await dose(n,false);
      await choose('phase',1);await dose(n,true);
    }
    await reopen('copy-timing',/数 DNA 份数/);await dose(3,true);
    await p.reload();await at('copy-timing');await dose(3,true);await check(1,[1,0]);
    const draft='右侧复制叉下方的新链向左长，生长端远离开口，需要在新露出的模板上重新开始。';
    await one('[data-attempt-text]').fill(draft);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');await go('.check-answer summary');
    assert.match(await one('.check-answer').innerText(),/两条模板反向平行.*右侧复制叉/);
    await go('[data-review-links] summary');await go('[data-review-links] .review-cue');
    await go('#step-x02-2 [data-review-back]');
    await go('#next-step-preview a');await one('#step-x05-1').waitFor();
    await p.goBack();await one('#fork-choice').waitFor();await check(1,[1,0]);await dose(3,true);
    assert.equal(await one('[data-attempt-text]').inputValue(),draft);
    await p.goto(new URL('glossary.html',root).href);
    await one('.glossary-entry').waitFor();
    for(const [zh,en] of [['冈崎片段','Okazaki fragment'],['复制叉','Replication fork'],['前导链','Leading strand'],['后随链','Lagging strand']]){
      for(const term of [zh,en]){
        await one('#glossary-search').fill(term);
        assert.equal(await one('.glossary-entry summary b').textContent(),en);
        await fits();
      }
    }
    await go('.glossary-entry summary');await go('.glossary-entry a');
    await one('#fork-choice').waitFor();await check(1,[1,0]);await dose(3,true);
    await p.goBack();await one('.glossary-entry[open]').waitFor();
    assert.equal(await one('#glossary-search').inputValue(),'Lagging strand');
    // Trigger immediate navigation before the browser dispatches queued toggle events.
    await one('#glossary-search').fill('复制叉');
    await one('.glossary-entry').evaluate(row=>{
      row.open=true;
      row.querySelector('a').click();
    });
    await one('#fork-choice').waitFor();
    await p.goBack();
    await one('.glossary-entry[data-entry="Replication fork"][open]').waitFor();
    assert.equal(await one('#glossary-search').inputValue(),'复制叉');
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'X01→X02, forks, reveal, retry, 10 mixtures, resume, review, X05, glossary and back');
    await p.close();
  }
}finally{await browser.close();}
