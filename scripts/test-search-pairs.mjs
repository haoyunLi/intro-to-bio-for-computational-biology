import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read = name => fs.readFileSync(new URL('../'+name, import.meta.url),'utf8');
const files = vm.runInNewContext(read('scripts/audit-zero-background.mjs').match(/const files = (\[[\s\S]*?\]);/)[1]);
const ctx = vm.createContext({window:{}});
for (const file of [...files,'assets/js/biology-search.js']) vm.runInContext(read(file),ctx,{filename:file});
const {BIOCS_SEARCH:search,BIOCS_BOOK:book} = ctx.window;
const find = search.chapterIndex(book);
for (const [id,queries] of [
  ['om10',['富集','enrichment']],['sc09',['分配','归属']],['rb07',['配体']],
  ['sp04',['spatial GCN','Spatial-GCN','GAT','空间GCN','空间 GAT','graph neural network','spatial GNN','空间图']],
  ['sc09',['EM 归属','归属EM','EM assignment','RL','bin EM','bin-to-cell','assignment uncertainty']],
  ['sc02',['单细胞 QC','QC单细胞','scRNA QC','single cell QC','单细胞质控']],
  ['rb07',['配体 receptor','ligand 受体','配体受体','LR']],
  ['sc14',['scRNA doublet','单细胞 doublet','双细胞 scRNA-seq','doublet detection']],
  ['sc16',['批次 donor','donor 批次','batch donor','donor batch','供体 批次']],
  ['d01',['批次效应','batch effect']], ['x06',['TF']], ['z06',['cryo-EM']],
  ['sp01',['spatial deconvolution']],['sc01',['scRNA-seq']],['sp08',['Loki PredEx']]
]) for (const query of queries) assert.equal(find(query)[0]?.id,id,query);
assert.equal(find('SC０９')[0].id,'sc09');
assert.equal(find('xxx_not_in_book 归属').length,0);
assert.deepEqual([...find.suggest('xxx_not_in_book 归属')],['归属']);
assert.ok(find.suggest('noSuchCourse').every(candidate=>find(candidate).length>0));
for(const term of ['constructor','<script>','[a-z]+','toString']) assert.equal(find(term).length,0,term);
assert.equal(search.modelLink('spatial GCN').id,'bio-gcn-propagation');
assert.equal(search.modelLink('空间 GAT').id,'bio-gat-attention');
assert.equal(search.modelLink('spatial graph'),null);
assert.equal(search.modelLink('GAT unrelated'),null);
assert.equal(search.matches('RSEM assignment','EM assignment'),false);
assert.equal(search.matches('Graph embedding','EM'),false);
assert.equal(search.matches('A control or endpoint','LR'),false);
assert.equal(search.matches('GATA3','GAT'),false);
assert.equal(search.matches('计算 EM 的 posterior assignment','EM 归属'),true);
assert.equal(search.matches('Single-cell and many more QC checks','单细胞 QC'),true);
const test = search.chapterIndex([{chapters:[
  {id:'body',title:'Elsewhere',sections:[['QC','Single-cell library']]},
  {id:'phrase',title:'Single-cell QC',sections:[]},
  {id:'pair',title:'QC',sections:[['其他','single-cell']]},
  {id:'one',title:'QC',sections:[]},
  {id:'wrong',title:'QC',sections:[['其他','doublets']]}
]}]);
assert.deepEqual(Array.from(test('单细胞 QC'),c=>c.id),['phrase','pair','body']);
assert.equal(test('EM 归属').length,0);
// Search should not re-normalize the chapter body for each typed character.
vm.runInContext(`
  const original=String.prototype.normalize;
  String.prototype.normalize=function(form) {
    if(this.length>200) throw new Error('Recomputed a long chapter while typing');
    return original.call(this,form);
  };
`,ctx);
for (const q of ['s','sc','scRNA','scRNA doublet','单细胞 QC','spatial GCN','xxx_not_in_book']) find(q);
console.log('PASS · bilingual pairs, independent acronym boundaries, candidate rankings, suggestions and cached chapter text');
