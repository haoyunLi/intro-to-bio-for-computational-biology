// Optional: NODE_PATH=<playwright modules> node scripts/verify-search-browser.mjs <served root>
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');
const home = new URL(process.argv[2]);
const browser = await chromium.launch({channel:'chrome',ignoreDefaultArgs:['--disable-back-forward-cache']});
try {
  for (const width of [320,390,1366]) {
    const page = await browser.newPage({viewport:{width,height:width===320?700:840},locale:'zh-CN',
      isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce'});
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    const el=s=>page.locator(s).first();
    const click=s=>el(s).click();
    const query='#path-search', chapter='#chapter-search';
    const pairs=[
      ['单细胞 QC','sc02'],['EM 归属','sc09'],['配体 receptor','rb07'],
      ['scRNA doublet','sc14'],['批次 donor','sc16'],['spatial GCN','sp04']
    ];
    const check=async (field,result)=>{
      for(const [input,id] of pairs) {
        await el(field).fill(input);
        assert.equal((await el(result).textContent()).toLowerCase(),id,input);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      }
      assert.match(await el('.search-hints a').getAttribute('href'),/bio-gcn-propagation/);
      await el(field).fill('空间 GAT');
      assert.match(await el('.search-hints a').getAttribute('href'),/bio-gat-attention/);
      await el(field).fill('zznotreal 归属');
      assert.equal(await el('.search-hints button').textContent(),'归属');
      await click('.search-hints button');
      assert.equal(await el(field).inputValue(),'归属');
      assert.ok(await el(result).isVisible());
      await el(field).fill('zznotreal');
      assert.equal(await page.locator('.search-hints button').count(),3);
      await click('.search-hints button');
      assert.equal(await el(field).inputValue(),'单细胞 QC');
      assert.equal(await el(result).textContent(),'SC02');
    };
    await page.goto(home.href);
    await check(query,'#path-results b');
    await el(query).fill('spatial GCN');
    await click('.path-best a');
    await el('#step-sp04-1').waitFor();
    if (width<500) await click('#toc-toggle');
    assert.equal(await el(chapter).inputValue(),'spatial GCN');
    await check(chapter,'#book-toc .toc-hits b');
    await click('#book-toc .toc-hits a');
    await el('#step-sc02-1').waitFor();
    assert.equal(new URL(page.url()).searchParams.get('q'),'单细胞 QC');
    if (width<500) assert.equal(await el('#toc-toggle').getAttribute('aria-expanded'),'false');
    await page.goBack({waitUntil:'commit'});
    await el('#step-sp04-1').waitFor();
    assert.equal(await el(chapter).inputValue(),'单细胞 QC');
    assert.deepEqual(errors,[]);
    console.log('PASS · '+width+'px home and textbook bilingual pair search, hints, model links, navigation and history');
    await page.close();
  }
} finally {await browser.close();}
