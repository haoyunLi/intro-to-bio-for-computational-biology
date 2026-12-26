import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const context={window:{}};
vm.createContext(context);
vm.runInContext(fs.readFileSync(root+'assets/js/chapter-practice.js','utf8'),context);
const practice=context.window.BIOCS_PRACTICE;
assert.ok(practice.attemptError('   ','high'), 'blank response must not unlock explanation');
assert.ok(practice.attemptError('I need a control',''), 'confidence is required before reveal');
assert.equal(practice.attemptError('I need a control','low'),'');
assert.equal(practice.evaluateDesign(['confounded','within-batch']).complete,false);
assert.equal(practice.evaluateDesign(['confounded','within-batch','unknown']).complete,false);
assert.equal(practice.evaluateDesign(['confounded','within-batch','identifiable']).correct,3);
const wrong=practice.evaluateDesign(['treatment-only','deeper','causal']);
assert.equal(wrong.correct,0);
assert.match(wrong.message,/不会拆开重合的两列/);
assert.match(wrong.message,/precision/);
for (let effect=-2; effect<=5; effect+=0.25) {
  const confused=practice.designModel(effect,false);
  assert.equal(confused.rank,2);
  assert.equal(confused.fits,true,'every split of 3 predicts the original two observations');
  const crossed=practice.designModel(effect,true);
  for (const m of [confused,crossed]) {
    for (let stage=0;stage<4;stage++) {
      const preview=practice.designPreview(m,stage);
      const marks=Array.from(preview.matchAll(/left:([0-9.]+)%/g),x=>Number(x[1]));
      assert.equal(marks.length,stage?m.rows.length:0);
      marks.forEach((pos,i)=>{
        const row=m.rows[i];
        const subtotal=5+(stage>=2?effect*row.treatment:0)+(stage===3?(3-effect)*row.batch:0);
        assert.equal(pos,10*subtotal);
        assert.ok(pos>=0&&pos<=100);
      });
    }
  }
  assert.equal(crossed.rank,3);
  assert.equal(crossed.fits,effect===1,'within-batch measurements reject alternative allocations');
  for(const model of [confused,crossed]) for(const row of model.rows) {
    const parts=practice.designContributions(model,row);
    assert.equal(parts.baseline+parts.treatment+parts.batch,row.prediction,'stacked contributions reproduce the displayed full prediction');
    assert.equal(parts.treatment,effect*row.treatment);
    assert.equal(parts.batch,(3-effect)*row.batch);
  }
}
assert.equal(practice.matrixRank([[1,0,0],[1,1,1],[1,0,0],[1,1,1]]),2,'repeating confounded rows does not restore rank');
assert.throws(()=>practice.designModel(NaN),/finite/);
assert.throws(()=>practice.designModel(6),/demonstration range/);
assert.throws(()=>practice.designModel(-3),/demonstration range/);
const signed=practice.designModel(-1,false);
assert.equal(signed.fits,true);
assert.deepEqual(Array.from(signed.rows,row=>row.prediction),[5,8]);
const signedCrossed=practice.designModel(-1,true);
assert.deepEqual(Array.from(signedCrossed.rows,row=>row.prediction),[5,4,9,8]);
assert.deepEqual(Array.from(signedCrossed.rows,row=>row.value),[5,6,7,8]);
assert.equal(signedCrossed.fits,false);
assert.match(practice.designFigure(signed,3),/data-contribution="-1" data-start="5" data-end="4"/);
assert.match(practice.designStatus(signed),/正负都不能/);
assert.match(practice.designMarkup(),/原创合成 assay signal/);
assert.match(practice.designMarkup(),/没有误差条或独立重复/);
assert.match(practice.attemptForm(),/文本不会自动评分/);
for(let stage=0;stage<4;stage++) {
  const figure=practice.designFigure(practice.designModel(1,false),stage);
  assert.match(figure,/黑色空框是观测信号/);
  assert.match(figure,/不是已经测定的生物贡献/);
  assert.equal(figure.includes('class="design-contribution baseline"'),stage>=1);
  assert.equal(figure.includes('class="design-contribution treatment"'),stage>=2);
  assert.equal(figure.includes('class="design-contribution batch"'),stage>=3);
}
assert.match(practice.designStepText(practice.designModel(3,false),3),/负|−1/);
assert.match(practice.designStepText(practice.designModel(3,true),3),/不一致/);
assert.match(practice.designStepText(practice.designModel(1,true),0),/四个黑框/);
console.log('PASS · attempt prerequisites, matrix rank, signed contribution invariants and staged reveal, indistinguishable hypotheses vs crossed observations, all questions and synthetic-data boundaries');
