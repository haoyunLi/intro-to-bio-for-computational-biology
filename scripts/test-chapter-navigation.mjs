import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read = path => fs.readFileSync(new URL('../'+path, import.meta.url), 'utf8');
const ctx = {window:{},URLSearchParams};
vm.createContext(ctx);
const files = vm.runInNewContext(read('scripts/audit-zero-background.mjs').match(/const files = (\[[\s\S]*?\]);/)[1]);
for(const file of files) vm.runInContext(read(file),ctx,{filename:file});
vm.runInContext(read('assets/js/chapter-navigation.js'),ctx);
const {resolve,omitRepeatedOpening,experimentHref,experimentSource}=ctx.window.BIOCS_CHAPTER_NAV;
const chapters=ctx.window.BIOCS_BOOK.flatMap(course=>course.chapters);
const catalogue=chapters.map(c=>c.id),core=ctx.window.BIOCS_GUIDED_PATH.ids;
const topic=['rb01','rb02','rb03','rb04','rb05','rb06','rb07','rb08'];
let active='rb01'; const visited=[];
while(active){visited.push(active);const nav=resolve(active,core,catalogue);assert.equal(nav.kind,'regulation');active=nav.nextId;assert.ok(visited.length<=8);}
assert.deepEqual(visited,topic);
assert.equal(resolve('rb01',core,catalogue).previousId,undefined);
assert.equal(resolve('rb08',core,catalogue).nextId,undefined);
assert.equal(resolve('rb03',core,catalogue).previousId,'rb02');
assert.equal(resolve('rb05',core,catalogue).nextId,'rb06');
for(let i=0;i<core.length;i++){
 const nav=resolve(core[i],core,catalogue);assert.equal(nav.kind,'core');assert.equal(nav.previousId,core[i-1]);assert.equal(nav.nextId,core[i+1]);
}
const plain=catalogue.find(id=>!core.includes(id)&&!topic.includes(id));
assert.equal(resolve(plain,core,catalogue).kind,'catalogue');
assert.equal(resolve(plain,core,catalogue).nextId,catalogue[catalogue.indexOf(plain)+1]);
assert.equal(resolve('missing',core,catalogue).nextId,undefined);
assert.equal(resolve('rb03',['rb03','b01'],catalogue).kind,'core','Explicit core membership wins if routes later overlap');
assert.equal(omitRepeatedOpening('<p>Same.</p><p>New mechanism.</p>','Same.'),'<p>New mechanism.</p>');
assert.equal(omitRepeatedOpening('<p>Different.</p><p>Next.</p>','Same.'),'<p>Different.</p><p>Next.</p>');
assert.equal(omitRepeatedOpening('<p>Same.</p>','Same.'),'<p>Same.</p>','Keep a lone explanatory paragraph');
assert.equal(omitRepeatedOpening('<p>Same.</p> <!-- blank --> <p></p>','Same.'),'<p>Same.</p> <!-- blank --> <p></p>');
assert.equal(omitRepeatedOpening('<p>Same, nearly.</p><p>Next.</p>','Same.'),'<p>Same, nearly.</p><p>Next.</p>','No fuzzy deduplication');
// X06 now opens with original definitions. Keep those and test an actual
// duplicate on X07 as well as an injected duplicate on the custom X06 body.
const tf=chapters.find(c=>c.id==='x06');
const body=tf.sections[0][1], intro=tf.intuition[1];
assert.equal(omitRepeatedOpening(body,intro),body);
assert.equal(omitRepeatedOpening('<p>'+intro+'</p>'+body,intro),body);
assert.match(body,/Promoter/);
assert.match(tf.sections[1][1],/data-tf-evidence/);
assert.match(tf.sections[3][1],/data-target-evidence/);
const energy=chapters.find(c=>c.id==='a01');
const energyBody=energy.sections[0][1], energyIntro=energy.intuition[1];
assert.equal(omitRepeatedOpening(energyBody,energyIntro),energyBody);
assert.equal(omitRepeatedOpening('<p>'+energyIntro+'</p>'+energyBody,energyIntro),energyBody);
assert.match(energyBody,/Gibbs free energy/);
assert.match(energy.sections[1][1],/data-reaction-direction/);
assert.equal(resolve('a01',core,catalogue).previousId,'x08');
assert.equal(resolve('a01',core,catalogue).nextId,'a02');
const redox=chapters.find(c=>c.id==='a02');
assert.equal(omitRepeatedOpening(redox.sections[0][1],redox.intuition[1]),redox.sections[0][1]);
assert.match(redox.sections[0][1],/data-electron-transfer/);
assert.match(redox.sections[2][1],/data-pool-balance/);
assert.equal(resolve('a02',core,catalogue).previousId,'a01');
assert.equal(resolve('a02',core,catalogue).nextId,'a03');
const glycolysis=chapters.find(c=>c.id==='a03');
assert.equal(omitRepeatedOpening(glycolysis.sections[0][1],glycolysis.intuition[1]),glycolysis.sections[0][1]);
assert.match(glycolysis.sections[0][1],/data-glucose-split/);
assert.match(glycolysis.sections[1][1],/data-lactate-balance/);
assert.equal(resolve('a03',core,catalogue).previousId,'a02');
assert.equal(resolve('a03',core,catalogue).nextId,'a05');
for(const id of ['x07','a04','l01','w09']){
 const chapter=chapters.find(c=>c.id===id),intro=(chapter.intuition||ctx.window.BIOCS_INTUITION[id])[1];
 const original=chapter.sections[0][1],result=omitRepeatedOpening(original,intro);
 assert.notEqual(result,original,id);assert.ok(result.includes('<strong>object / 对象</strong>'),id);
 assert.equal(chapter.sections[0][1],original,'Rendering does not change chapter data');
}
const html=read('textbook.html');assert.ok(html.indexOf('assets/js/chapter-navigation.js')<html.indexOf('assets/js/textbook.js'));
assert.match(read('assets/js/textbook.js'),/navigationFor\(state.active\)\.ids/);
const experiment=new URL(experimentHref('sp01','Spatial Deconvolution','去卷积 & Cell2location'),'https://example.test/');
assert.equal(experiment.hash,'#deconvolution');
const reading=experimentSource(experiment.searchParams);
const chapterReturn=new URL(reading.href,experiment);
assert.equal(chapterReturn.hash,'#sp01');
assert.equal(chapterReturn.searchParams.get('q'),'去卷积 & Cell2location');
assert.equal(chapterReturn.searchParams.get('focus'),'methods');
assert.equal(experimentSource(new URLSearchParams({from:'__proto__'})),null);
console.log('PASS · 8-step topic traversal, 78 core steps, catalogue fallback, route boundaries, and exact opening-paragraph deduplication');

const {omicsHref,regulationHref}=ctx.window.BIOCS_CHAPTER_NAV;
for(const [id,anchor] of [['om10','gsea'],['sc09','spatial'],['sc06','pseudobulk'],['om09','ora'],['sc01','curriculum']]){
  const link = new URL(omicsHref(id,'RNA & 质控'),'https://example.test/');
  assert.equal(link.searchParams.get('from'),id);
  assert.equal(link.searchParams.get('q'),'RNA & 质控');
  assert.equal(link.hash,'#'+anchor);
}
assert.equal(omicsHref('b01',''),'');
assert.equal(regulationHref('x06','TF',true),'regulation-lab.html?from=x06&q=TF&focus=parameters#motif');
assert.equal(regulationHref('x06','TF'),'regulation-lab.html?from=x06&q=TF#motif');
for(const q of ['增强子','Enhancer','cis-regulatory element','顺式调控元件']){
  const dest=new URL(regulationHref('x06',q,true),'https://example.test/');
  assert.equal(dest.hash,'#enhancer');
  assert.equal(dest.searchParams.get('q'),q);
  assert.equal(dest.searchParams.get('focus'),'parameters');
}
assert.equal(regulationHref('constructor','TF'),'');

vm.runInContext(read('assets/js/biology-search.js'),ctx);
const search=ctx.window.BIOCS_SEARCH.chapterIndex(ctx.window.BIOCS_BOOK);
const {paperHref}=ctx.window.BIOCS_CHAPTER_NAV;
for(const [term,chapter,paper,compare] of [
 ['ENACT','sc09','enact',false], ['Bin2cell','sc09','enact',true],
 ['STHD','sc08','sthd',false], ['Cellpose','sp03','sthd',true],
 ['CSGO','sp03','boundary',false], ['Mesmer','sp03','boundary',true],
 ['完整细胞分割','sp03','boundary',false], ['TissueNet','sp03','boundary',true],
 ['scDesign3','sc12','scdesign3',false], ['CellPhoneDB','rb07','scdesign3',true],
 ['Loki PredEx','sp08','omiclip',false], ['PathLUPI','s08','omiclip',true],
 ['空间表达预测','sp08','omiclip',false], ['OmiCLIP','sp08','omiclip',false]
]){
  assert.equal(search(term)[0]?.id,chapter,term);
  const link=new URL(paperHref(chapter,term),'https://example.test/');
  assert.equal(link.searchParams.get('from'),chapter);
  assert.equal(link.searchParams.get('q'),term);
  assert.equal(link.searchParams.get('case'),paper);
  assert.equal(link.searchParams.has('part'),compare);
}
assert.equal(paperHref('constructor'),'');
