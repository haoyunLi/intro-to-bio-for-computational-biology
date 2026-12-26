import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = file => fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');
const files = vm.runInNewContext(read('scripts/audit-zero-background.mjs').match(/const files = (\[[\s\S]*?\]);/)[1]);
const memory = new Map();
let denied=false;
const localStorage={
  getItem:key=>memory.get(key)??null,
  setItem(key,value) {if (denied) throw new Error('unavailable'); memory.set(key,value);},
  removeItem(key) {if (denied) throw new Error('unavailable'); memory.delete(key);}
};
const ctx = vm.createContext({window:{},localStorage,URLSearchParams});
for(const file of [...files,'assets/js/textbook-review.js']) vm.runInContext(read(file),ctx,{filename:file});
const {BIOCS_BOOK:book,BIOCS_REVIEW:review}=ctx.window;
const chapters = new Map(book.flatMap(course=>course.chapters.map(ch=>[ch.id,ch])));
assert.ok(chapters.size>=245);
for(const ch of chapters.values()) {
  assert.ok(ch.check[0] && ch.check[1] && ch.sections.length, ch.id);
  assert.ok(review.set(ch,true));
}
assert.equal(review.list(book).length,chapters.size);
for(const [id,[step,prompt]] of Object.entries(review.cues)) {
  assert.ok(chapters.get(id).sections[step-1][0] && prompt,id);
}
for(const chapter of chapters.values()) review.set(chapter,false);
assert.equal(review.list(book).length,0);

const prefix='biocs-review-v1:';
const a=chapters.get('sc09'), b=chapters.get('sp04');
review.set({...a,text:'private answer',rating:'high'},true);
const marker=JSON.parse(memory.get(prefix+a.id));
assert.deepEqual(Object.keys(marker).sort(),['at','prompt']);
memory.set(prefix+b.id,JSON.stringify({prompt:b.check[0],at:marker.at-1}));
assert.deepEqual(Array.from(review.list(book),row=>row.id),[b.id,a.id]);
memory.set(prefix+b.id,JSON.stringify({prompt:'obsolete question',at:1}));
assert.equal(review.list(book).length,1);
memory.set(prefix+a.id,'{invalid');
assert.equal(review.list(book).length,0);
denied=true;
assert.equal(review.set(b,true),false);
assert.equal(review.list(book)[0],b);
assert.equal(review.set(b,false),false);
assert.equal(review.list(book).length,0);
const q='空间 & RNA + testing #';
const url = new URL(review.href(a.id,q),'https://example.org/course/');
assert.equal(url.hash,'#sc09');
assert.equal(url.pathname,'/course/textbook.html');
assert.equal(url.searchParams.get('review'),'1');
assert.equal(url.searchParams.get('q'),q);
console.log('PASS · review markers, stale prompts, evidence targets and query isolation for '+chapters.size+' questions');
