// Optional. NODE_PATH=<playwright modules> node scripts/verify-project-learning-browser.mjs <served root>
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');
const url = new URL('project-lab.html',process.argv[2]);
const browser = await chromium.launch({channel:'chrome'});
try {
  for (const width of [320,390,1366]) {
    const mobile=width<500;
    const page=await browser.newPage({
      viewport:{width,height:mobile?720:880}, isMobile:mobile, hasTouch:mobile, reducedMotion:'reduce'
    });
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.setDefaultTimeout(10000);
    const at=s=>page.locator(s);
    const click=s=>mobile?at(s).tap():at(s).click();
    const text=s=>at(s).innerText();
    const choose=level=>click('#claim-levels input[value='+level+']');
    const example=i=>at('#claim-example').selectOption(String(i));
    const scrollers='#evidence-chain, #genetics-reasoning .pl-table-wrap, #assay-tabs';
    const offsets=()=>at(scrollers).evaluateAll(els=>els.map(el=>el.scrollLeft));
    const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    const checkAnswer=async (assay,correct)=>{
      assert.equal(await at('[data-assay][aria-selected=true]').getAttribute('data-assay'),assay);
      assert.equal(await at('#assay-options [aria-pressed=true]').getAttribute('data-option'),'0');
      assert.equal(await at('#assay-options .is-'+(correct?'correct':'wrong')).count(),1);
      assert.match(await text('#assay-feedback'),correct?/^正确。/:/^还不够稳妥。/);
    };
    async function exerciseAnswers(){
      await click('[data-assay=rna]');
      await click('[data-option="0"]');
      await checkAnswer('rna',true);
      await click('[data-assay=dna]');
      assert.equal(await text('#assay-feedback'),'');
      await click('[data-option="0"]');
      await checkAnswer('dna',false);
      await at('[data-assay=dna]').press('ArrowRight');
      await checkAnswer('rna',true);
      assert.equal(await page.evaluate(()=>document.activeElement.dataset.assay),'rna');
      await click('#check-claim');
      assert.match(await text('#claim-feedback'),/先选择/);
      await choose('observation');
      await click('#check-claim');
      assert.match(await text('#claim-feedback'),/^判断正确/);
      await choose('prediction');
      assert.equal(await text('#claim-feedback'),'');
      await click('#check-claim');
      assert.match(await text('#claim-feedback'),/^再看一次/);
      await example(1);
      assert.equal(await at('#claim-levels input:checked').count(),0);
      assert.equal(await text('#claim-feedback'),'');
      await choose('association');
      await example(0);
      assert.match(await text('#claim-feedback'),/^再看一次/);
      assert.equal(await at('#claim-levels input:checked').inputValue(),'prediction');
      await example(1);
      assert.equal(await at('#claim-levels input:checked').inputValue(),'association');
      assert.equal(await text('#claim-feedback'),'');
    }
    await page.goto(url.href);
    assert.match(await text('#specimen-context'),/T1/);
    await click('[data-time="3"]');
    await click('#genetics-reasoning summary');
    await exerciseAnswers();
    await click('[data-view=endpoint]');
    await click('[data-hypothesis="2"]');
    await at(scrollers).evaluateAll(els=>els.forEach((el,i)=>el.scrollLeft=[155,132,33][i]));
    const before=await offsets();
    if (mobile) assert.deepEqual(before.slice(0,2),[155,132]);
    if (width===320) assert.equal(before[2],33);
    async function checkResume(){
      await settle();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      assert.equal(await at('[data-time="3"]').getAttribute('aria-pressed'),'true');
      assert.match(await text('#specimen-context'),/T3/);
      assert.match(await text('#variant-table'),/0\.18/);
      assert.equal(await at('#genetics-reasoning details').evaluate(el=>el.open),true);
      assert.deepEqual(await offsets(),before);
      await checkAnswer('rna',true);
      assert.match(await text('#assay-panel-title'),/Expression/);
      assert.equal(await at('[data-view=endpoint]').getAttribute('aria-pressed'),'true');
      assert.equal(await at('#dynamics-chart i:visible').count(),2);
      assert.equal(await at('[data-hypothesis="2"]').getAttribute('aria-pressed'),'true');
      assert.match(await text('#integration-evidence'),/CD8/);
      assert.equal(await at('#claim-example').inputValue(),'1');
      assert.equal(await at('#claim-levels input:checked').inputValue(),'association');
      assert.equal(await text('#claim-feedback'),'');
    }
    await click('.pl-reason-box a');
    await page.waitForURL('**/genetics-lab.html#vaf');
    await page.goBack();
    await checkResume();
    await page.reload();
    await checkResume();
    await example(0);
    assert.match(await text('#claim-feedback'),/^再看一次/);
    await click('[data-assay=dna]');
    await checkAnswer('dna',false);
    await page.reload();
    await settle();
    await checkAnswer('dna',false);
    assert.equal(await at('#claim-levels input:checked').inputValue(),'prediction');
    assert.match(await text('#claim-feedback'),/^再看一次/);
    await choose('observation');
    assert.equal(await text('#claim-feedback'),'');
    await click('#check-claim');
    assert.match(await text('#claim-feedback'),/^判断正确/);
    await page.addInitScript(()=>Object.defineProperty(window,'sessionStorage',{
      get(){throw new DOMException('Disabled','SecurityError');}
    }));
    await page.reload();
    await settle();
    assert.match(await text('#specimen-context'),/T1/);
    await exerciseAnswers();
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(width,'px case, independent answers, edit feedback, return, reload, storage disabled OK');
  }
} finally { await browser.close(); }
