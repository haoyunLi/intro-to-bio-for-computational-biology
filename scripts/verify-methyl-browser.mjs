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
    await p.goto(new URL('textbook.html#m05',root).href);
    await go('#next-step-preview a');
    await one('#methyl-compare').waitFor();
    await go('.reading-jumps [href="#methyl-compare"]');
    const at=id=>p.waitForFunction(id=>{
      const el=document.getElementById(id);
      if(!el||document.activeElement!==el)return false;
      const r=el.getBoundingClientRect();
      return r.y>=64 && r.y<125;
    },id);
    await at('methyl-compare');
    assert.deepEqual(await p.locator('.methyl-row').evaluateAll(rows=>rows.map(el=>[
      el.querySelectorAll('i.tagged').length,el.querySelectorAll('i').length,el.querySelector('b').textContent
    ])),[[2,10,'2/10'],[6,10,'6/10']]);
    const choose=(letter,i)=>go('[aria-label="组织 '+letter+' 的 RNA 能否确定"] button:nth-child('+(i+1)+')');
    const read=async(a,b)=>{
      const values=['8',a<0?'?':'4','8',b<0?'?':'8'];
      assert.deepEqual(await p.locator('.methyl-rna b').allTextContents(),values);
      assert.deepEqual(await p.locator('.methyl-rna em').evaluateAll(items=>items.map(e=>e.style.width)),values.map(v=>v==='?'?'0%':Number(v)*10+'%'));
      for(const [i,n] of [a,b].entries()){
        const row=p.locator('.methyl-tissue').nth(i);
        assert.deepEqual(await row.locator('button').evaluateAll(btns=>btns.map(e=>e.getAttribute('aria-pressed'))),[0,1,2].map(j=>String(j===n)));
        assert.match(await row.locator('[role=status]').innerText(),n<0?/选一个/:n===2?/判断正确/:n===i?/猜中了结果/:/读数与预测不同/);
      }
      assert.equal((await one('.methyl-summary').textContent()).includes('反驳'),a>=0&&b>=0);
      await fits();
    };
    await read(-1,-1);
    await choose('A',0);await read(0,-1);
    await choose('B',1);await read(0,1);
    await go('.methyl-retry');await read(-1,-1);
    await choose('B',0);await choose('A',1);await read(1,0);
    await choose('A',2);await choose('B',2);await read(2,2);
    await go('.book-brand');await one('#recent-chapter').waitFor();
    assert.match(await one('#recent-chapter').innerText(),/对照甲基化和 RNA/);
    await go('#recent-chapter');await at('methyl-compare');await read(2,2);
    await p.reload();await at('methyl-compare');await read(2,2);
    await go('.reading-jumps [href="#chapter-motion"]');await at('chapter-motion');
    const canvas=one('.bm-canvas');
    const pos=await canvas.evaluate(e=>{e.scrollLeft=150;return e.scrollLeft;});
    if(width<500)assert.ok(pos>50);
    async function frame(n){
      assert.equal(await one('.bm-seek').inputValue(),String(n-1));
      assert.equal(await canvas.locator('[data-motion-key^="rna-"]').count(),n===5?3:n===6?1:0);
      assert.equal(await canvas.evaluate(e=>e.scrollLeft),pos);
      assert.equal(await one('.bm-codon-strip').isVisible(),width<500);
      if(n===5)assert.match(await one('.bm-codon-strip').textContent(),/对照组 · RNA 相对读数 3/);
      if(n===6){
        assert.match(await canvas.textContent(),/假设候选区域的作用减弱/);
        assert.match(await one('.bm-codon-strip').textContent(),/比较组 · 比对照少 2 个单位/);
      }
      await fits();
    }
    for(let n=1;n<=6;n++){await go('.bm-step-list button:nth-child('+n+')');await frame(n);}
    await p.reload();await at('chapter-motion');await frame(6);await read(2,2);
    const draft='组织 B 对应两组 RNA 都是 8，单凭甲基化不能判断表达。';
    await one('[data-attempt-text]').fill(draft);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');
    await go('.check-answer summary');
    assert.match(await one('.check-answer').innerText(),/组织 B.*没有证实因果关系/);
    await go('[data-review-links] summary');await go('[data-review-links] .review-cue');
    await go('#step-m06-2 [data-review-back]');
    assert.equal(await one('[data-attempt-text]').inputValue(),draft);
    await go('#next-step-preview a');await one('#step-x01-1').waitFor();
    await p.goBack();await one('#methyl-compare').waitFor();await read(2,2);await frame(6);
    assert.equal(await one('[data-attempt-text]').inputValue(),draft);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'M05→M06, CpG counts, RNA predictions, retry, six enhancer frames, review, X01, resume');
    await p.close();
  }
}finally{await browser.close();}
