// Serve the site, then run node scripts/verify-cues-browser.mjs http://127.0.0.1:8000/
// Provide Playwright via NODE_PATH if installed outside this project.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=new URL(process.argv[2]);
// Each selector must lead to the cited evidence in the lesson body, not to
// the words repeated in the hint itself. Last field marks an actual diagram.
const examples=[
  ['sc03',1,/5\.303/,true],
  ['sc06',1,/B \/ Treatment/,true],
  ['sc07',1,/mean\(signature\)/,true],
  ['sc08',1,/100,\s*50/,true],
  ['sc10',4,/多张切片来自同一 donor/],
  ['sc12',2,/预先划分 donors/],
  ['sc15',2,/UMAP min_dist/],
  ['sc16',3,/condition×batch×donor/],
  ['sc17',1,/Q-far/,true],
  ['sc18',1,/N1 = \{a,b,c\}/,true],
  ['sc19',1,/Root at 6/,true],
  ['sp02',2,/landmarks 保留作 validation/],
  ['sp05',5,/smoothed\/imputed/],
  ['sp06',1,/2\.5.*7\.5/,true],
  ['sp07',2,/共享 expression 和知识库/],
  ['sp08',2,/同 donor 所有 sections/],
  ['r03',2,/晚期病例/],
  ['r12',3,/Condition 与 batch/],
  ['cb09',3,/center\/loading/]
];
const browser=await chromium.launch({channel:'chrome'});
try {
  for (const width of [320,1280]) {
    const phone=width<500;
    const page=await browser.newPage({
      viewport:{width,height:phone?740:850},isMobile:phone,hasTouch:phone,
      locale:'zh-CN',reducedMotion:'reduce'
    });
    page.setDefaultTimeout(10000);
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    const at=selector=>page.locator(selector);
    const click=selector=>phone?at(selector).tap():at(selector).click();
    const positioned=async selector=>{
      await page.waitForFunction(s=>{
        const y=document.querySelector(s)?.getBoundingClientRect().top;
        return y>=54 && y<132;
      },selector);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,selector);
    };
    for(const [id,step,evidence,figure] of examples) {
      const dest='#step-'+id+'-'+step, draft='我的核对记录 '+id;
      const query='RNA & Spatial';
      const check=new URL('textbook.html?focus=chapter-check&q='+encodeURIComponent(query)+'#'+id,root);
      await page.goto(check.href);
      await positioned('#chapter-check');
      const input=at('[data-attempt-text]');
      await input.fill(draft);
      await click('[data-review-links] summary');
      const cue=at('[data-review-links] .review-cue');
      assert.equal(await cue.count(),1,id);
      assert.equal(await at('[data-review-links] nav a').first().getAttribute('href'),dest,id);
      const prompt=(await cue.locator('span').textContent()).replace(/^带着问题读\s*/,'');
      assert.ok(prompt.length>10,id);
      await click('[data-review-links] .review-cue');
      await positioned(dest);
      assert.equal(await page.evaluate(()=>document.activeElement.id),dest.slice(1),id);
      assert.equal(await at(dest+' .review-context span').textContent(),prompt,id);
      const body=at(dest+' > div').first();
      assert.match(await body.textContent(),evidence,id);
      if (figure) {
        const region=body.locator('.concept-figure > [role="region"]').first();
        assert(await region.locator('svg').isVisible(),id);
        if (phone && await region.evaluate(e=>e.scrollWidth>e.clientWidth+1)) {
          await body.locator('[data-review-right]').first().tap();
          assert(await region.evaluate(e=>e.scrollLeft>0),id);
        }
      }
      await click('[data-review-back]');
      await positioned('#chapter-check');
      assert.equal(await input.inputValue(),draft,id);
      assert.equal(await at('#chapter-search').inputValue(),query,id);
      assert.equal(await at('.check-answer').isVisible(),false,id);
      assert.equal(await page.evaluate(()=>document.activeElement.id),'chapter-check',id);
    }
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(`PASS · ${examples.length} reading cues, evidence, return and draft recovery · ${width}px`);
  }
} finally {
  await browser.close();
}
