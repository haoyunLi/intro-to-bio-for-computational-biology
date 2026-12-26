// Optional: NODE_PATH=<playwright modules> node scripts/verify-evidence-browser.mjs <served root>
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const home=new URL(process.argv[2]);
const tests=[
  ['rna','m03-1',1,'AUCG'],['depth','k04-2',2,'15,000 CPM'],
  ['replicate','d01-6',0,'4 个来源'],['umi','sc01-1',1,'2 + 2 = 4'],
  ['weight','sc09-1',2,'8.3'],['radius','sp04-1',0,'4 µm']
];
const browser=await chromium.launch({channel:'chrome',ignoreDefaultArgs:['--disable-back-forward-cache']});
try {
  for(const width of [320,390,1366]) {
    const page=await browser.newPage({viewport:{width,height:width===320?690:840},locale:'zh-CN',
      isMobile:width<500,hasTouch:width<500,reducedMotion:width===390?'no-preference':'reduce'});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.setDefaultTimeout(12000);
    const get=s=>page.locator(s).first();
    const click=s=>get(s).click();
    const fit=async()=>{
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      assert.ok(await get('.graphic').evaluate(el=>el.scrollWidth<=el.clientWidth));
    };
    const reading=()=>page.evaluate(()=>[sessionStorage.getItem('biocs-reading-v1'),
      localStorage.getItem('biocs-recent-chapter-v1'),localStorage.getItem('biocs-textbook-progress-v1'),
      sessionStorage.getItem('biocs-response-v1:sp03')]);
    await page.goto(new URL('textbook.html?focus=chapter-check&q=Cellpose#sp03',home).href);
    await get('[data-attempt-text]').fill('独立的短答');
    const original=await reading();
    await page.goto(home.href);
    await click('.path-lab-links a[href="evidence-practice.html"]');
    for (const [i,[id,step,answer,number]] of tests.entries()) {
      const ready=async()=>{
        await get('#questions a[aria-current][href="#'+id+'"]').waitFor();
        assert.equal(await page.locator('#choices button').count(),3);
        await fit();
      };
      await ready();
      assert.equal(await get('#feedback').textContent(),'');
      const choice=index=>'[data-answer="'+index+'"]';
      await click(choice((answer+1)%3));
      const hint=await get('.hint').innerText();
      assert.match(hint,/再试一次/);
      assert.equal(await page.locator('.formula').count(),0);
      await click('#source');
      await page.waitForFunction(sel=>{
        const r=document.querySelector(sel)?.getBoundingClientRect();
        return r && r.top>=50 && r.top<=140;
      },'#step-'+step);
      assert.equal(await page.locator('#step-'+step+' [data-evidence-return]').count(),2);
      if (i===2) await page.reload();
      await page.locator('[data-evidence-return]').nth(i%2).click();
      await ready();
      assert.equal(await get('.hint').innerText(),hint);
      assert.deepEqual(await reading(),original);
      await click(choice((answer+2)%3));
      assert.notEqual(await get('.hint').innerText(),hint);
      await click(choice(answer));
      assert.ok((await get('.formula').innerText()).includes(number));
      assert.match(await get('#feedback').innerText(),/证据边界/);
      await fit();
      if(i<tests.length-1) await click('#next');
    }
    await page.reload();
    assert.match(await get('#progress').innerText(),/6 \/ 6/);
    await click('.again [data-redo="weight"]');
    await get('#questions a[aria-current][href="#weight"]').waitFor();
    assert.equal(await get('#feedback').textContent(),'');
    await page.reload();
    assert.match(await get('#progress').innerText(),/5 \/ 6/);
    assert.equal(await get('#feedback').textContent(),'');
    await click('[data-answer="2"]');
    assert.match(await get('#progress').innerText(),/6 \/ 6/);
    assert.deepEqual(await reading(),original);
    assert.deepEqual(errors,[]);
    await page.close();
    console.log('PASS · '+width+'px · six figures, twelve hints, textbook anchors, retries, reload, independent progress');
  }
} finally { await browser.close(); }
