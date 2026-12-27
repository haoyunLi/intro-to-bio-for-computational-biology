// Run with Playwright on NODE_PATH and a served site root as argv[2].
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL(process.argv[2]);
const browser = await chromium.launch({channel:'chrome'});
try {
  for (const width of [320,390,820,1366]) {
    const page = await browser.newPage({viewport:{width,height:width===320?680:870},
      isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(22000);
    const one=s=>page.locator(s).first();
    const go=async s=>width<500?one(s).tap():one(s).press('Enter');
    const fits=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    const atFigure=()=>page.waitForFunction(()=>{
      const figure=document.querySelector('#observation-scales');
      if(!figure) return false;
      const r=figure.getBoundingClientRect();
      return r.y>53 && r.y<136 && r.bottom<innerHeight;
    });
    await page.goto(root.href);
    assert.match(await one('#hero-resume').innerText(),/第 1 课/);
    assert.equal(await one('#guided-next').getAttribute('href'),'textbook.html#b01');
    assert.match(await one('.evidence-ladder h2').innerText(),/选读/);
    await fits();
    await go('#hero-resume');
    await one('#step-b01-1').waitFor();
    await go('.reading-jumps a[href="#observation-scales"]');
    await atFigure();
    assert.equal(await page.locator('.observation-scales svg').count(),4);
    const positions=await page.locator('.observation-scales ellipse').evaluateAll(nodes=>nodes.map(n=>n.parentNode.getCTM().e));
    assert.equal(positions.length,12);
    const mid=(Math.max(...positions)+Math.min(...positions))/2;
    assert.equal(positions.filter(x=>x<mid).length,8);
    await go('.book-brand');
    await one('#recent-chapter').waitFor();
    assert.match(await one('#recent-chapter').innerText(),/四个尺度/);
    await go('#recent-chapter');
    await atFigure();
    await go('#step-b01-5 details summary');
    assert.match(await one('#step-b01-5 details').innerText(),/3 份.*两人/);
    await fits();
    const q='500 个图像小块可以来自同一个人。';
    await one('[data-attempt-text]').fill(q);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');
    await go('.check-answer summary');
    await go('#mark-chapter');
    await go('#next-step-preview a');
    await one('#step-b02-1').waitFor();
    assert.match(await one('.book-subtitle').innerText(),/分子/);
    await go('.book-brand');
    await one('#recent-chapter').waitFor();
    assert.equal(await one('#hero-resume').getAttribute('href'),'textbook.html#b02');
    await go('#hero-resume');
    await one('#step-b02-1').waitFor();
    await go('#prev-chapter');
    await one('#step-b01-1').waitFor();
    assert.equal(await one('[data-attempt-text]').inputValue(),q);
    assert.equal(await one('#mark-chapter').getAttribute('aria-pressed'),'true');
    await fits();
    if (width===320 || width===1366) {
      let release;
      const gate=new Promise(resolve=>{release=resolve;});
      await page.route('**/uiuc-path.js*',async route=>{await gate;await route.continue();});
      let paint;
      const css=new Promise(resolve=>{paint=resolve;});
      await page.route('**/path-finder.css*',async route=>{await css;await route.continue();});
      await page.goto(root.href,{waitUntil:'commit'});
      // The browser can already submit the form while a stylesheet is still
      // blocking the next inline script. A missed submit would open B01.
      await one('#path-search').waitFor({state:'attached'});
      const handled=await one('#path-finder').evaluate(form=>{
        const event=new Event('submit',{bubbles:true,cancelable:true});
        form.dispatchEvent(event);
        return event.defaultPrevented;
      });
      paint();
      await page.waitForFunction(()=>document.readyState==="interactive",null,{polling:80});
      assert.ok(handled);
      await one('#path-search').fill('GAT');
      assert.ok(await one('#path-wait').isHidden());
      await one('#path-search').press('Enter');
      await one('#path-wait').waitFor();
      release();
      await one('#step-sp04-1').waitFor();
      assert.equal(new URL(page.url()).searchParams.get('q'),'GAT');
      await fits();
    }
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'start, four scales, patient count, return, B02 and saved B01 answer');
    await page.close();
  }
} finally {await browser.close();}
