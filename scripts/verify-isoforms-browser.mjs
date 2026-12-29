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
    await p.goto(new URL('textbook.html#m03',root).href);
    await go('#next-step-preview a');
    await one('#isoform-mix').waitFor();
    await go('.reading-jumps [href="#isoform-mix"]');
    const atMix=()=>p.waitForFunction(()=>{
      const el=document.getElementById('isoform-mix');
      if(!el||document.activeElement!==el)return false;
      const r=el.getBoundingClientRect();
      return r.y>=64 && r.y<125 && el.querySelector('[role=group]').getBoundingClientRect().bottom<innerHeight;
    });
    await atMix();
    const slider=one('#isoform-a');
    const check=async (a,fragment)=>{
      const d=await one('#isoform-mix').evaluate(el=>({
        values:[...el.querySelectorAll('.isoform-sample b')].map(e=>e.textContent),
        bars:[...el.querySelectorAll('.isoform-bar i')].map(e=>parseFloat(e.style.width)),
        matches:[...el.querySelectorAll('.isoform-row.matches b')].map(e=>e.textContent),
        selected:el.querySelector('[aria-pressed=true]').innerText,
        label:el.querySelector('label b').textContent,
        hint:el.querySelector('[role=status]').innerText,
        math:el.querySelector('output').textContent,
        line:[...el.querySelectorAll('.isoform-row.matches span:first-of-type')].map(e=>{
          const style=getComputedStyle(e,'::after'), end=e.getBoundingClientRect().width;
          return parseFloat(style.left)<end && parseFloat(style.left)+parseFloat(style.width)>end;
        }),
        overflow:el.scrollWidth-el.clientWidth
      }));
      assert.equal(Number(await slider.inputValue()),a);
      assert.equal(d.label,a+' 条');
      assert.deepEqual(d.values,['A 80','B 20','A '+a,'B '+(100-a)]);
      assert.deepEqual(d.bars,[80,a]);
      assert.deepEqual(d.matches,[['A','B'],['A'],['B']][fragment]);
      assert.deepEqual(d.line,fragment===0?[false,false]:[true]);
      assert.equal(d.selected,['E1 内部','E1 → E2','E1 → E3'][fragment]);
      assert.match(d.hint,[/无法判断/,/只有 A/,/只有 B/][fragment]);
      if(a===80)assert.match(d.math,/80 .* 20 = 100/);
      else assert.ok(d.math.includes('A '+(a<80?'少':'多')+' '+Math.abs(a-80)));
      if(a===0||a===100)assert.match(d.math,/只剩/);
      assert.ok(d.overflow<=1);
      await fits();
    };
    await check(80,0);
    await slider.press('Home');
    for(let i=0;i<=100;i+=5){
      if(i)await slider.press('ArrowRight');
      await check(i,0);
    }
    await slider.press('Home');
    for(let i=0;i<4;i++)await slider.press('ArrowRight');
    for(const i of [1,2,0,2]){
      await go('#isoform-mix button:nth-child('+(i+1)+')');
      await check(20,i);
    }
    await slider.press('End');
    await check(100,2);
    assert.match(await one('#isoform-mix [role=status]').innerText(),/0 条/);
    await slider.press('Home');
    for(let i=0;i<4;i++)await slider.press('ArrowRight');
    await go('.book-brand');
    await one('#recent-chapter').waitFor();
    assert.match(await one('#recent-chapter').innerText(),/比较转录本/);
    await go('#recent-chapter');
    for(let i=0;i<2;i++){
      if(i)await p.reload();
      await atMix();
      await check(20,2);
    }
    await go('#chapter-motion .bm-next');
    assert.equal(await one('#chapter-motion .bm-seek').inputValue(),'1');
    const answer='总数相同也可能是两种比例对调。';
    await one('[data-attempt-text]').fill(answer);
    await one('[data-attempt-confidence]').selectOption('high');
    await go('[data-submit-attempt]');
    await go('.check-answer summary');
    assert.match(await one('.check-answer').innerText(),/蛋白层面/);
    await go('[data-review-links] summary');
    await go('[data-review-links] .review-cue');
    await go('#step-m04-2 [data-review-back]');
    assert.equal(await one('[data-attempt-text]').inputValue(),answer);
    await go('#next-step-preview a');
    await one('#step-m05-1').waitFor();
    await p.goBack();
    await one('#isoform-mix').waitFor();
    await check(20,2);
    assert.equal(await one('[data-attempt-text]').inputValue(),answer);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'M03→M04, 21 mixes, 3 reads, resume, review, M05 and back');
    await p.close();
  }
}finally{await browser.close();}
