// Optional. Serve the repository. Playwright can also be provided via NODE_PATH.
// node scripts/verify-mechanism-browser.mjs http://127.0.0.1:8000/
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const lab=new URL('foundations-lab.html#mechanism-workbench',process.argv[2]);
const browser=await chromium.launch({channel:'chrome'});
try {
  for (const width of [320,390,1280]) {
    const phone=width<500;
    const page=await browser.newPage({
      viewport:{width,height:phone?740:880}, isMobile:phone, hasTouch:phone, reducedMotion:'no-preference'
    });
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const get=s=>page.locator('#mechanism-workbench '+s);
    const click=s=>phone ? get(s).tap() : get(s).click();
    const text=s=>get(s).textContent();
    const value=k=>get('#mw-'+k).inputValue();
    const input=(k,key)=>get('#mw-'+k).press(key);
    const select=id=>click(`[data-mw-topic="${id}"]`);
    const step=n=>click(`[data-mw-step="${n}"]`);
    const lefts=()=>get('.mw-plot-scroll').evaluateAll(plots=>plots.map(el=>el.scrollLeft));
    const check=async()=>{
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      assert.doesNotMatch(await page.locator('#mechanism-workbench').innerText(),/NaN|undefined|Infinity/);
      for (const [key,v] of await get('input[data-mw-param]').evaluateAll(inputs=>inputs.map(el=>[el.dataset.mwParam,el.value]))) {
        assert.equal(await text('#mw-output-'+key),v);
      }
    };
    // Advance the timer through the next 600 ms tick without a long real-time wait.
    await page.clock.install();
    await page.goto(lab.href);
    await get('#mw-mode').selectOption('noncompetitive');
    await input('substrate','ArrowRight');
    await step(3);
    await check();

    await select('receptor');
    await input('ligand','Home');
    await input('ligand','ArrowRight');
    await input('hill','End');
    await input('ec50','End');
    assert.ok(Number(await text('.mw-readout div:last-child dd'))>0);
    await check();

    await select('expression');
    await click('.mw-check input[value="1"]');
    await click('[data-mw-check]');
    await click('.mw-detail summary');
    await step(2);
    assert.match(await text('[data-mw-current]'),/增加/);
    await get('.mw-plot-scroll').evaluateAll(es=>es.forEach((el,i)=>el.scrollLeft=[61,233][i]));
    await input('time','ArrowRight');
    assert.match(await text('[data-mw-current]'),/接近.*下降.*-0\.000731/);
    assert.match(await text('.mw-equation'),/33\.240975 − 33\.241706/);
    if (phone) assert.deepEqual(await lefts(),[61,233]);
    await check();
    await page.reload();
    assert.equal(await value('time'),'11.5');
    assert.equal(await get('.mw-detail').evaluate(el=>el.open),true);
    assert.match(await text('.mw-feedback'),/判断正确/);
    assert.equal(await get('[data-mw-step="2"]').getAttribute('aria-pressed'),'true');
    if (phone) assert.deepEqual(await lefts(),[61,233]);
    await check();

    // Run a deterministic tick without freezing browser actionability checks.
    const tick=async(key,start,next)=>{
      await click('[data-mw-play]');
      assert.equal(await value(key),start);
      await page.clock.fastForward(605);
      await click('[data-mw-play]');
      assert.equal(await value(key),next);
      await page.clock.fastForward(1200);
      assert.equal(await value(key),next);
      assert.equal(await text('[data-mw-play]'),'继续播放');
    };
    await tick('time','11.5','12');
    await tick('time','12','12.5');
    if (phone) assert.deepEqual(await lefts(),[61,233]);
    await select('population');
    await step(1);
    await click('[data-mw-seed]');
    assert.match(await get('.mw-legend span').first().textContent(),/Seed 8/);
    await tick('generation','10','11');
    await input('generation','End');
    assert.equal(await get('[data-mw-play]').isDisabled(),true);
    await click('[data-mw-restart]');
    await click('[data-mw-play]');
    assert.equal(await value('generation'),'0');
    assert.equal(await value('seed'),'8');
    await tick('generation','0','1');
    await check();
    await select('enzyme');
    assert.equal(await value('mode'),'noncompetitive');
    assert.equal(await value('substrate'),'21');
    assert.equal(await get('[data-mw-step="3"]').getAttribute('aria-pressed'),'true');
    await select('expression');
    assert.equal(await value('time'),'12.5');
    if (phone) assert.deepEqual(await lefts(),[61,233]);
    await click('[data-mw-restart]');
    await click('[data-mw-play]');
    assert.equal(await value('time'),'0');
    assert.match(await text('[data-mw-current]'),/净变化为 0/);
    await click('[data-mw-play]');
    await page.emulateMedia({reducedMotion:'reduce'});
    await get('[data-mw-play]:disabled').waitFor();
    assert.equal(await get('[data-mw-restart]').isDisabled(),true);
    await input('time','End');
    await input('alpha','Home');
    assert.equal(await text('.mw-readout div:last-child dd'),'0.00 /min');
    await check();
    await page.goto(new URL('index.html',lab).href);
    await page.goBack();
    assert.equal(await value('time'),'40');
    assert.equal(await text('.mw-readout div:last-child dd'),'0.00 /min');
    await click('[data-mw-reset]');
    assert.equal(await value('time'),'11');
    assert.equal(await value('alpha'),'10');
    assert.match(await text('.mw-feedback'),/判断正确/);
    assert.deepEqual(await lefts(),[0,0]);
    await select('population');
    assert.equal(await value('generation'),'1');
    assert.equal(await value('seed'),'8');
    assert.equal(await get('[data-mw-step="1"]').getAttribute('aria-pressed'),'true');
    await check();
    if (width===320) {
      // Navigate from another page so pagehide on the current lab cannot overwrite the fixture.
      await page.goto(new URL('index.html',lab).href);
      await page.evaluate(()=>sessionStorage.setItem('biocs.mechanisms.v1',JSON.stringify({
        active:'expression', trials:{expression:{step:900,answer:-1,submitted:true,left:[null,'123'],values:{time:12.25,alpha:55,rnaHalf:3}}}
      })));
      await page.goto(lab.href);
      assert.equal(await value('time'),'11');
      assert.equal(await value('alpha'),'10');
      assert.equal(await value('rnaHalf'),'3');
      assert.equal(await get('[data-mw-step="0"]').getAttribute('aria-pressed'),'true');
      assert.equal(await get('[data-mw-check]').isDisabled(),true);
      await check();
      await page.addInitScript(()=>Object.defineProperty(window,'sessionStorage',{get(){throw new Error('Storage disabled');}}));
      await page.reload();
      await select('expression');
      await input('time','ArrowRight');
      await select('receptor');
      await select('expression');
      assert.equal(await value('time'),'11.5');
    }
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(`PASS · four mechanisms, rates, play/resume, timeline and scroll recovery · ${width}px`);
  }
} finally {
  await browser.close();
}
