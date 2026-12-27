// Standalone Chrome check with Playwright on NODE_PATH and a site root as argv[2].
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
    const go=s=>width<500?one(s).tap():one(s).press('Enter');
    const fits=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
    const atFigure=()=>p.waitForFunction(()=>{
      const el=document.getElementById('bilayer');
      if(!el||document.activeElement!==el)return false;
      const r=el.getBoundingClientRect();
      return r.y>=64 && r.y<125 && r.bottom<innerHeight;
    });
    const status=one('#bilayer [role=status]');
    const head='[data-choice=water]',tail='[data-choice=middle]',zoom='#bilayer [data-scale]';
    await p.goto(new URL('textbook.html#b02',root).href);
    await go('#next-step-preview a');
    await one('#step-b03-1').waitFor();
    assert.equal(await p.locator('.concept-flow svg').count(),4);
    await go('.reading-jumps [href="#bilayer"]');
    await atFigure();
    assert.equal(await one('[data-inside]').evaluate(el=>getComputedStyle(el).opacity),'0');
    assert.ok(await one(zoom).isHidden());
    await go(tail);
    assert.match(await status.innerText(),/不合适/);
    assert.ok(await one('[data-exposed]').isVisible());
    assert.match(await one('#bilayer svg').getAttribute('aria-label'),/错误示范/);
    await fits();
    await go(head);
    assert.match(await status.innerText(),/相对/);
    assert.ok(await one('[data-exposed]').isHidden());
    // For every lower leaflet lipid the tail tip lies above the head.
    assert.ok(await one('[data-inside]').evaluate(g=>[...g.children].every(lipid=>{
      const m=lipid.getCTM();
      return m.d<0 && m.f+30*m.d<m.f;
    })));
    assert.equal(await one('[data-inside]').evaluate(el=>getComputedStyle(el).opacity),'1');
    await go(zoom);
    assert.ok(await one('[data-cell]').isVisible());
    assert.equal(await p.locator('[data-cell] g circle').count(),72);
    assert.match(await status.innerText(),/一个细胞/);
    await go('.book-brand');
    await one('#recent-chapter').waitFor();
    assert.match(await one('#recent-chapter').innerText(),/磷脂双层/);
    await go('#recent-chapter');
    for (let i=0;i<2;i++){
      if(i)await p.reload();
      await atFigure();
      assert.ok(await one('[data-cell]').isVisible());
      assert.equal(await one(head).getAttribute('aria-pressed'),'true');
      await fits();
    }
    await go(zoom);
    assert.ok(await one('[data-slice]').isVisible());
    const answer='折叠并不改变链上的连接顺序。';
    await one('[data-attempt-text]').fill(answer);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');
    await go('.check-answer summary');
    assert.match(await one('.check-answer').innerText(),/糖原也会分支/);
    await go('#next-step-preview a');
    await one('#step-b05-1').waitFor();
    await p.goBack();
    await one('#bilayer').waitFor();
    assert.equal(await one('[data-attempt-text]').inputValue(),answer);
    assert.equal(await one(head).getAttribute('aria-pressed'),'true');
    assert.ok(await one('[data-slice]').isVisible());
    await fits();
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'B02, four drawings, both orientations, cell, revisit, reload, answer, B05 and back');
    await p.close();
  }
} finally {await browser.close();}
