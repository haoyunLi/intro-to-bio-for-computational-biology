// Optional. Serve the site and supply Playwright via NODE_PATH if needed.
// node scripts/verify-method-guide-browser.mjs http://127.0.0.1:8000/
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');
const url = new URL('singlecell-spatial-lab.html?from=sp04&title=Spatial+Graph&q=spatial#method-guide',process.argv[2]);
const browser = await chromium.launch({channel:'chrome'});
try {
  for (const width of [320,390,761,1280]) {
    const phone = width <= 760;
    const page = await browser.newPage({
      viewport:{width,height:phone?740:880}, isMobile:phone, hasTouch:phone, reducedMotion:'reduce'
    });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror',err=>errors.push(err.message));
    const at = s=>page.locator(s);
    const click = s=>phone ? at(s).tap() : at(s).click();
    const query = at('#methods-query'), scope = at('#methods-scope');
    const rows = phone ? '#methods-guide-mobile' : '#methods-guide';
    const visible = ()=>at(rows+' [data-method]:visible').evaluateAll(es=>es.map(el=>el.dataset.method));
    const selector = id=>rows+` [data-method="${id}"]`;
    const current = id=>page.waitForFunction(id=>document.activeElement.closest('[data-method]')?.dataset.method===id,id);
    const fit = async()=>{
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      if (!phone) assert(await at('#method-guide .ow-table').evaluate(e=>e.scrollWidth<=e.clientWidth));
    };
    const open = async id=>{
      if (phone && !(await at(selector(id)).evaluate(el=>el.open))) await click(selector(id)+' summary');
    };
    const enter = async (id,topic)=>{
      await open(id);
      await click(selector(id)+' .methods-lab-link');
      await page.waitForURL(u=>u.hash==='#'+topic);
      await at('[data-guide-back]').waitFor();
      assert.match(await at('[data-guide-back]').innerText(),new RegExp(id.toUpperCase()));
      assert.equal(await at('[data-switch-topic]').inputValue(),topic);
      assert.match(await at('.methods-course-return-short').getAttribute('href'),/q=spatial#sp04$/);
      await fit();
    };
    const restored = async id=>{
      await current(id);
      if (phone) assert(await at(selector(id)).evaluate(el=>el.open));
      const y=(await at(selector(id)).boundingBox()).y;
      assert.ok(y>=60 && y<180,`row ${id} outside first reading area at ${y}`);
      await fit();
    };
    await page.goto(url.href);
    assert.equal((await visible()).length,15);
    assert.equal(await at(rows+' .methods-lab-link').count(),8);
    if (phone) assert.match(await at(selector('sp01')+' summary').innerText(),/RCTD .* Cell2location .* Tangram/);
    await fit();
    for (const [filter,n] of [['sc',8],['sp',7],['lab',8],['all',15]]) {
      await scope.selectOption(filter);
      assert.equal((await visible()).length,n);
    }
    for(const [q,id] of [
      ['SP-01','sp01'],['去卷积','sp01'],['RCTD 空间','sp01'],['scvi 批次','sc16'],
      ['单细胞整合','sc16'],['双细胞','sc14'],['LR','sp07'],['TF-IDF','sc20'],['空间图','sp06']
    ]){
      await query.fill(q);
      assert.deepEqual(await visible(),[id],q);
    }
    await scope.selectOption('sc');
    assert.equal((await visible()).length,0);
    assert(await at('#methods-empty').isVisible());
    await click('#methods-clear');
    assert.equal(await query.inputValue(),'');
    assert.equal((await visible()).length,15);
    await query.fill('细胞比例');
    assert.deepEqual(await visible(),['sc18','sp01']);
    await scope.selectOption('sp');
    assert.deepEqual(await visible(),['sp01']);
    await enter('sp01','deconvolution');
    await at('[data-param=noise]').press('ArrowRight');
    await page.reload();
    assert.equal(await at('[data-param=noise]').inputValue(),'0.05');
    await at('[data-switch-topic]').selectOption('integration');
    await click('[data-guide-back]');
    await restored('sp01');
    assert.equal(await query.inputValue(),'细胞比例');
    assert.equal(await scope.inputValue(),'sp');
    await click('#methods-clear');
    await query.fill('graph');
    assert.deepEqual(await visible(),['sc15','sp06']);
    await enter('sp06','graph');
    await page.goBack();
    await restored('sp06');
    await enter('sc15','graph');
    await click('[data-guide-back]');
    await restored('sc15');
    if (phone) assert(await at(selector('sp06')).evaluate(el=>el.open));
    await page.goForward();
    await at('[data-guide-back]').waitFor();
    await page.goBack();
    await restored('sc15');
    await query.fill('Baysor');
    await open('sp03');
    await click(selector('sp03')+' a[href="textbook.html#sp03"]');
    await page.waitForURL('**/textbook.html#sp03',{waitUntil:'domcontentloaded'});
    await page.goBack();
    await restored('sp03');
    await page.reload();
    await restored('sp03');
    assert.equal(await query.inputValue(),'Baysor');
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(`PASS · method guide filtering, experiment switch, chapter and history return · ${width}px`);
  }
} finally {await browser.close();}
