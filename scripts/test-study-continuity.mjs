import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = name => fs.readFileSync(new URL('../'+name, import.meta.url),'utf8');
const files = vm.runInNewContext(read('scripts/audit-zero-background.mjs').match(/const files = (\[[\s\S]*?\]);/)[1]);
const store = new Map();
const sessionStorage = {
  getItem: k => store.get(k) ?? null,
  setItem: (k,v) => store.set(k,v),
  removeItem: k => store.delete(k)
};
const ctx = vm.createContext({window:{},sessionStorage});
for (const file of [...files,'assets/js/biology-search.js','assets/js/composition.js','assets/js/bin-counts.js','assets/js/reading-attempt.js'])
  vm.runInContext(read(file),ctx,{filename:file});
const {BIOCS_BOOK:book,BIOCS_SOURCES:sources,BIOCS_SEARCH:search,BIOCS_GLOSSARY:glossary,
  BIOCS_COMPOSITION:mix,BIOCS_RESPONSE:response} = ctx.window;
const find = search.chapterIndex(book);
const chapters = new Map(book.flatMap(c => c.chapters.map(ch => [ch.id,ch])));
assert.equal(find('   ').length,0);
for (const id of ['sc01','sp01','sp04','sc09']) assert.equal(find(id.toUpperCase())[0].id,id);
for (const [zh,en,id] of [
  ['空间去卷积','deconvolution','sp01'], ['空间图','Spatial graph','sp04'],
  ['辛普森悖论','Simpson',null], ['分组反转','Simpson',null]
]) {
  const title = find(en)[0]?.title;
  assert.ok(title,en);
  if (id) {
    // 空间图 also covers Spatial neighbors, which may be listed first in course order.
    for (const q of [zh,en]) assert.ok(find(q).slice(0,3).some(ch=>ch.id===id),q);
  } else assert.equal(find(zh)[0]?.title,title,zh);
}
// Put the least relevant matches first so a plain filter cannot pass this check.
const fixture = [{chapters:[
  {id:'body',intro:'Spatial graph'}, {id:'subtitle',subtitle:'Spatial graph'},
  {id:'term',terms:[['Spatial graph','']]}, {id:'title',title:'Spatial graph design'},
  {id:'exact',title:'Spatial graph'}
].map(ch => ({sections:[],title:'',...ch}))}];
const rank = search.chapterIndex(fixture);
assert.deepEqual(Array.from(rank('spatial-graph'),ch=>ch.id),['exact','title','term','subtitle','body']);
assert.deepEqual(Array.from(rank('空间图'),ch=>ch.id),['title','exact','term','subtitle','body']);
for (const [term,id] of [
  ['Single-cell RNA sequencing','sc01'], ['Deconvolution','sp01'], ['Cell mapping','sp01'],
  ['Bin-to-cell assignment','sc09'], ['Spatial graph','sp04'], ['Transcript assignment','sp03'],
  ['Cell type','sc05'], ['Cell state','sc05']
]) {
  const entry=glossary.get(term);
  assert.equal(entry?.chapterId,id,term);
  assert.ok(chapters.has(id) && sources[entry.sourceKey],term);
  for (const key of ['simple','example','caution']) assert.ok(entry[key]?.trim(),term+' '+key);
}

// Independent counts from a 1,000-cell sample. A = 720, standardized B = 820.
for (let share=5;share<=95;share+=5) {
  const {a,b,delta,adjusted}=mix.calculate(share);
  assert.equal(a.total,720);
  assert.equal(a.percent,72);
  assert.equal(b.first,9*share);
  assert.equal(b.second,500-5*share);
  assert.equal(b.total,500+4*share);
  assert.equal(b.percent,b.total/10);
  assert.equal(delta,(b.total-720)/10);
  assert.equal(Math.sign(delta),Math.sign(share-55));
  assert.equal(adjusted.total,820);
  assert.equal(adjusted.percent,82);
}
for (const v of [0,6,10.5,100,'20',null,NaN]) assert.throws(()=>mix.calculate(v),{name:'RangeError'});

const chapter=chapters.get('sp04');
const key='biocs-response-v1:'+chapter.id;
const attempt={prompt:chapter.check[0],text:'先明确坐标单位。',rating:'medium',locked:true,open:true};
store.set(key,JSON.stringify(attempt));
assert.equal(response.load(chapter).text,attempt.text);
assert.equal(response.load({...chapter,id:'sp01'}),null);
assert.equal(response.load({...chapter,check:['新问题']}),null);
for (const changes of [{text:' '},{text:'x'.repeat(2001)},{rating:''},{rating:'unknown'}]) {
  store.set(key,JSON.stringify({...attempt,...changes}));
  assert.equal(response.load(chapter),null);
}
store.set(key,JSON.stringify({...attempt,locked:false,rating:''}));
assert.equal(response.load(chapter).locked,false);
store.set(key,'broken JSON');
assert.equal(response.load(chapter),null);
sessionStorage.getItem=()=>{throw new Error('unavailable')};
assert.equal(response.load(chapter),null);
console.log('PASS · bilingual chapter ordering, 8 glossary links, 19 composition settings and per-question draft recovery');

const {counts}=ctx.window.BIOCS_BIN_COUNTS;
for(let p=5;p<=95;p+=5) {
  const {soft,hard}=counts(p);
  for (const row of [soft,hard]) {
    assert.ok(row.every(v=>v>=0));
    assert.equal(row.reduce((a,b)=>a+b,0),16);
  }
  assert.equal(soft[0],p/10+1.5);
  assert.equal(hard[2],p===50?10:0);
}
assert.deepEqual([...counts(80).soft],[9.5,6.5,0]);
assert.deepEqual([...counts(50).hard],[0,6,10]);
assert.throws(()=>counts(0),/Use/);

for (const [query,id] of [
  ['单细胞测序','sc01'],['单细胞质控','sc02'],['体内','rb01'],['TF','x06'],
  ['批次效应','d01'],['批次校正','sc16'],['基因集富集分析','om10'],['空间转录组','sc08'],
  ['细胞分配','sc09'],['归属不确定性','sc09'],['空间建图','sp04'],['差异表达','d04'],
  ['细胞注释','sc05'],['LR','rb07'],['doublet','sc14']
]) assert.equal(find(query)[0]?.id,id,query);

const progressSource=read('assets/js/reading-progress.js');
const disk = new Map();
let blocked=false;
function page(){
  const events={};
  const window={addEventListener:(type,handler)=>{ events[type]=handler; }};
  const localStorage={getItem:k=>disk.get(k),setItem(k,v){
    if (blocked) throw new Error('Quota');
    disk.set(k,v);
  }};
  vm.runInNewContext(progressSource,{window,localStorage,navigator:{}});
  const view={events};
  const progress=window.BIOCS_PROGRESS('test',chapters,(done,dirty)=>{
    view.ids=Array.from(done);
    view.dirty=dirty;
  });
  return {...progress,view};
}
const a=page(), b=page();
a.change('b01',true);
b.change('b02',true);
assert.deepEqual([...page().initial],['b01','b02']);
a.view.events.storage({key:'test'});
assert.deepEqual(a.view.ids,['b01','b02']);
a.change('b01',false);
b.view.events.pageshow({persisted:true});
assert.deepEqual(b.view.ids,['b02']);
blocked=true;
b.change('sc01',true);
assert.equal(b.view.dirty,true);
assert.deepEqual(b.view.ids,['b02','sc01']);
blocked=false;
a.change('d01',true);
b.change('d02',true);
assert.deepEqual([...page().initial],['b02','d01','sc01','d02']);
assert.equal(b.view.dirty,false);
disk.clear();
a.view.events.storage({key:null});
assert.deepEqual(a.view.ids,[]);
console.log('PASS · 19 bin assignments, 15 search priorities, concurrent reading, denied writes and page restoration');
