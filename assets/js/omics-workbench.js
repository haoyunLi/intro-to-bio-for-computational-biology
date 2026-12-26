(function () {
  'use strict';
  const M=window.BIOCS_OMICS_MATH, host=document.querySelector('#ow-lab');
  const entry=new URLSearchParams(location.search);
  const from=entry.get('from');
  const sourceId=/^(?:cb(?:0[1-9]|1[0-3])|om(?:0[1-9]|10)|sc(?:0[1-9]|1[0-9]|20))$/.test(from)?from:null;
  function returnLink(){
    if (!sourceId) return '';
    const params=new URLSearchParams({focus:'chapter-omics-link'});
    if (entry.get('q')) params.set('q',entry.get('q'));
    const href='textbook.html?'+params+'#'+sourceId;
    return `<a class="omics-return" href="${esc(href)}">← 返回原课程 ${sourceId.toUpperCase()}</a>`;
  }
  const fmt=(n,d=2)=>Number(n).toFixed(d), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const blue='#1b55b5',teal='#08766e',warm='#a44920',gray='#7b899c';
  const source={deseq:['DESeq2 official workflow','https://bioconductor.org/packages/release/bioc/vignettes/DESeq2/inst/doc/DESeq2.html'],r:['R · Hypergeometric distribution','https://stat.ethz.ch/R-manual/R-devel/library/stats/html/Hypergeometric.html'],fgsea:['fgsea · ES tie convention','https://github.com/ctlab/fgsea/blob/master/R/fgsea.R'],gsea:['GSEA · User Guide','https://docs.gsea-msigdb.org/GSEA/GSEA_User_Guide/'],sc:['Seurat · Differential expression','https://satijalab.org/seurat/articles/de_vignette.html'],spatial:['Baysor · Cell segmentation using spatial transcriptomics','https://www.nature.com/articles/s41587-021-01044-w']};
  const labs={
    alignment:{name:'Sample ID & Design',title:'矩阵没报错，就一定比较了正确的样本吗？',intro:'Input 是按 S1–S4 排列的 count columns 与被打乱的 metadata。比较按行位置拼接和按 sample ID 对齐，再检查 design matrix 的 rank。',defaults:{mode:'id',confounded:'no'},controls:[['select','mode','Metadata alignment',[['id','Match by sample ID'],['position','按行位置直接拼接（反例）']]],['select','confounded','Batch / Condition',[['no','Balanced across batches'],['yes','完全混杂：C=A、T=B']]]],question:'Metadata 顺序错了，但 design matrix full rank，结果一定有效吗？',answers:['不一定，rank 检查不验证 sample 身份','一定，full rank 已排除所有错误','只要 p-value 很小即可'],correct:0,feedback:'Sample 身份对齐和参数可识别性是两道独立检查。先 match IDs，再确认每列和每行的生物学含义。',settings:[['怎么用','先检查 IDs 唯一、集合一致、顺序一致，再检查 condition levels、reference 与 model.matrix 的 rank。图中差值只是 toy descriptive contrast，不是已拟合的 batch-adjusted effect。'],['什么时候改 design','Paired samples 可用 ~ donor + condition；独立组不应加上与 condition 完全嵌套的 donor fixed effects。完全混杂时，重新设计或收集交叉批次样本；改软件不能创造缺失信息。'],['排错','Difference 突然反向时先查 labels 和 contrast numerator/denominator。Rank 不足时列出 design columns，定位重复或线性依赖；rank 满也不保证有足够 residual degrees of freedom。']],boundary:'4 个 synthetic samples，只演示 ID 对齐和线性代数；不用于估计可靠的 biological variance。',sources:['deseq'],lessons:['cb02','om03','cb13']},
    normalization:{name:'Normalization',title:'G1 没有变化，为什么 CPM 却下降？',intro:'Input 为三个 genes 的 raw counts。A 固定 [100,100,800]；B 的 G1/G2 的 depth 前 count 各固定为 100，只改变 sequencing depth 和 G3 composition。',defaults:{composition:800,depth:2},controls:[['range','composition','B 中 G3 的 depth 前 count',800,8000,100],['range','depth','B depth multiplier',1,3,1]],question:'G3 大量增加，G1 的 CPM 变低，是否必须解释为 G1 生物学下调？',answers:['不是，分母变化也能造成下降','是，任何 normalized value 都代表 absolute expression','是，CPM 已消除所有 composition effect'],correct:0,feedback:'CPM 按总 counts 缩放，回答相对份额。本例多数 genes 稳定，median-ratio 可以恢复 G1 的相对 fold change；这依赖假设。',settings:[['一步怎样接到 DE','保留 raw integer counts。DESeq2 自己估计 size factors；edgeR/limma-voom 常用 TMM。不要把 CPM、TPM 或 VST 作为普通 count-model 的 raw input。'],['设置与局限','此处精确计算三个非零 genes 的 geometric mean 和 median ratio。真实数据可能大量 zeros、全局变化或极强 composition bias，需要检查 normalization 假设、control genes 或适当 spike-in。'],['图该怎么读','两根 stacked bars 都以各自 total=100% 为分母，不能据此推出组织内 absolute RNA 总量。Normalized count 的数值尺度会随参考而变；比较同一配置下的 ratio。']],boundary:'三个 synthetic genes，未执行完整 DESeq2/TMM 拟合。这里仅手算标准 median-ratio 的 size-factor 部分。',sources:['deseq'],lessons:['om04','om05','sc03']},
    ora:{name:'ORA background',title:'同样的 overlap，换个背景为什么结论变了？',intro:'Input：N 个 eligible background genes，K=20 个 pathway members，n=20 个 selected genes，其中 k 个 overlap。计算单个 gene set 的 hypergeometric upper-tail probability。',defaults:{N:200,k:5},controls:[['range','N','Eligible background N',100,2000,50],['range','k','Observed overlap k',0,20,1]],question:'只保持 overlap k 不变，是否足以公平比较两个 ORA 结果？',answers:['不够，还要固定 background、set size 和 selected-list size','足够，ORA 只数 overlap','足够，只要使用同一个 GO term 名称'],correct:0,feedback:'Null expectation 是 n×K/N。Universe、annotation 覆盖与阈值改变后，同一个 k 对应不同问题。本实验不计算多 pathway 的 adjusted p-value。',settings:[['Universe 怎样定义','从被实际检验且能映射到所用 annotation 的 eligible genes 出发，保证 selected genes 是它的子集。排查 ID version、多对多映射、重复 ID 和丢失比例。'],['怎样设置','先定 DE list 规则、GO ontology/KEGG release、min/max gene-set size，再运行完整 testing family 的 BH。这里固定 K/n 只为隔离 N 的作用；真实扩背景通常也会改变 K。'],['结果能说明什么','小 p-value 表示相对于这个抽样 null 的 overlap 异常，不等于 pathway 被激活或因果作用。看 gene members、direction、effect sizes、term redundancy 与独立实验。']],boundary:'单个 synthetic set 的精确抽样概率，无真实 GO/KEGG annotation；不展示伪造的 enrichment significance。',sources:['r'],lessons:['om08','om09','cb07']},
    gsea:{name:'GSEA running sum',title:'一条 enrichment curve，是怎样逐个 gene 累加出来的？',intro:'Input 是 10 个完整、带符号的 ranked statistics 与一个含 3 个 genes 的 set。每遇到 hit 向上，miss 向下；weight exponent 改变 hit 的贡献。',defaults:{preset:'positive',power:1,step:0},controls:[['select','preset','Gene set pattern',[['positive','Top-enriched: G1, G3, G4'],['negative','Bottom-enriched: G7, G9, G10'],['mixed','Mixed: G1, G5, G10']]],['select','power','Weight exponent',[['0','p=0 · equal hits'],['1','p=1 · |statistic|'],['2','p=2 · |statistic|²']]]],question:'把 Up genes 和 Down genes 各排一次再跑 GSEA，等同于完整 ranking 吗？',answers:['不等同，改变了排名 universe 和 null question','等同，最后合并结果即可','等同，只需重新做一次 BH'],correct:0,feedback:'先在完整 finite signed ranking 上运行，再按 NES sign 查看结果。这个小实验只算 ES；NES、p-value 和 FDR 需要相应 null distribution 与完整 testing family。',settings:[['Ranking 怎样设置','每个 gene 一个统计量，说明 contrast 的正方向。记录 duplicate-ID 策略、nonfinite 排除和 ties。不能按显著性先删去中间 genes 再声称完整 pre-ranked analysis。'],['ES 与 NES','ES 是 running sum 距 0 最远的 signed deviation。NES 用匹配的 permutation null 做归一化，不是 ES 除 gene count；不同 set size 和 ranking 的 ES 不能直接当同尺度 evidence。Mixed 例子正负极值大小相等；依照 fgsea standard convention 记 ES=0、无 directional leading edge（计算中容差 1e−12），不表示曲线平坦或已经证明无效应。'],['Leading edge 与机制','Positive ES 看峰前贡献的 hits；negative ES 看谷后 hits。Leading edge 是统计驱动成员，不自动构成完整 biochemical chain，也不是因果 gene list。']],boundary:'10 个 synthetic genes；只演示 running sum、ES 和 leading edge，无 permutation testing。播放速度只服务教学。',sources:['gsea','fgsea'],lessons:['om10','sc07']},
    pseudobulk:{name:'Cells → Donors',title:'每位 donor 都上升，合并所有 cells 后为什么反而下降？',intro:'两位 paired donors 各有 C/T。D1 的 per-cell target count 从 2→4，D2 从 8→10；调节每个 sample 捕获的 cell 数，比较 pooled cell mean 与 paired donor difference。',defaults:{imbalance:90},controls:[['range','imbalance','D1-T 与 D2-C 的 cell 数',10,90,5]],question:'同 donor 多采 1000 个 cells，是否等于增加 1000 个 biological replicates？',answers:['不是，独立 donor 数未增加','是，每个 cell 都是独立 treatment replicate','只有 clustering 后才算'],correct:0,feedback:'Cell 数影响该 sample 的测量精度和 pooled weighting。推广到 donors 的 uncertainty 需要 donor-level replication，不能由更多同源 cells 代替。',settings:[['怎样聚合','按 biological sample × condition × cell type sum raw counts，同时保留 donor、batch 与 cells/sample。此图 target count 和 reference count 都是精确整数，表中的 per-cell 值是已知 toy truth。'],['怎样建模','Paired design 在每位 donor 都有 C/T 时可用 ~ donor + condition；真实拟合还需要 gene filtering、library-size normalization、dispersion 与 residual checks。不要把这里除 cell 数的算术当作通用 normalization。'],['优点与代价','Pseudobulk 保留 replicate unit、实现清晰；但会掩盖 substate，rare types 可能不足。两位 donor 的玩具例子不能支持可靠 population-level significance。']],boundary:'所有 cells 的 counts 在 sample 内刻意相同，只隔离 weighting 问题。Paired difference 为描述量；没有运行 DE hypothesis test。',sources:['sc','deseq'],lessons:['sc06','r12','sc07']},
    spatial:{name:'Bin → Cell',title:'边界附近的一个 bin，怎样改变整张 cell × gene matrix？',intro:'五个 synthetic bins，每个有两个 gene counts。中间 bin=[4,4] 归属不清。改变 registration offset 和 score temperature，比较 Hard、Soft 与 Abstain 三种 aggregation。',defaults:{offset:0,temperature:4,threshold:.8},controls:[['range','offset','Registration offset δ (µm)',-1,1,.1],['range','temperature','Distance-score temperature T (µm²)',.5,8,.5],['range','threshold','Abstain confidence threshold',.5,.95,.05]],question:'Soft assignment 得到 19.7 个 counts，可以直接当 DESeq2 的 integer raw counts 吗？',answers:['不能；fractional expected allocation 改变了观测模型','可以，四舍五入就保证统计假设成立','可以，只要总 counts 守恒'],correct:0,feedback:'Soft aggregation 是加权 expected allocation。数值守恒不代表 integer count likelihood 合理；保留不确定性，比较 hard/reject/sensitivity，或使用与观测过程相符的模型。',settings:[['这里怎样计算','只对中间 bin 计算平方距离 cost，并用 exp(−cost/T) 标准化；其余四个 bins 固定归属以隔离边界影响。这是几何 score，不是经过 calibration 的真实 posterior。δ 统一平移两个 cell centers。'],['什么时候用三种输出','Hard 适合明确可追溯的离散归属，但 threshold 附近会跳变。Soft 保留权重但形成 fractional matrix。Abstain 将不确定 bins 留在 unassigned 中，并报告其数量与区域分布。'],['项目上该查什么','把坐标单位、scale、registration、segmentation version、ambient RNA 与 markers 一起检查。对 offset/threshold/temperature 做 sensitivity，按 section/donor 验证。高分配 confidence 不等于细胞类型正确，更不等于下游因果结论。']],boundary:'原创 distance-only toy model，不是 EM、Baysor 或 segmentation 软件的完整实现。温度降低产生更尖的 weights，不证明结果更准确。',sources:['spatial'],lessons:['sc08','sc09','sc12']}
  };
  const state=Object.fromEntries(Object.entries(labs).map(([id,l])=>[id,{...l.defaults}]));
  const answers={},submitted={}; let active='alignment',path='bulk',timer=null;
  const sessionKey=id=>'biocs.omics.v1.'+id;
  const lastKey='biocs.omics.last.v1';
  const views={};
  function restore(id){
    const lab=labs[id];
    views[id] ||= {plot:0,table:0};
    let saved;
    try {saved=JSON.parse(sessionStorage.getItem(sessionKey(id)));} catch {return;}
    if(!saved || typeof saved!=='object')return;
    const values={...lab.defaults};
    for(const [kind,key,,min,max,step] of lab.controls){
      const value=saved.values?.[key];
      if(kind==='select'){
        if(['string','number'].includes(typeof value)&&min.some(([v])=>v===String(value)))values[key]=typeof values[key]==='number'?Number(value):String(value);
      }else if(Number.isFinite(value)&&value>=min&&value<=max&&Math.abs((value-min)/step-Math.round((value-min)/step))<1e-8){
        values[key]=value;
      }
    }
    const step=saved.values?.step;
    if(id==='gsea'&&Number.isInteger(step)&&step>=0&&step<=10)values.step=step;
    state[id]=values;
    answers[id]=Number.isInteger(saved.answer)&&saved.answer>=0&&saved.answer<lab.answers.length?saved.answer:undefined;
    submitted[id]=answers[id]!==undefined&&saved.submitted===true;
    for(const k of ['plot','table'])views[id][k]=Number.isFinite(saved[k])&&saved[k]>=0?saved[k]:0;
    views[id].settings=saved.settings===true;
  }
  function save(){
    const view=views[active];
    for(const [selector,key] of [['.ow-plot','plot'],['.ow-numbers .ow-table','table']]){
      const el=host.querySelector(selector);
      if(el?.clientWidth && el.scrollWidth>el.clientWidth)view[key]=el.scrollLeft;
    }
    view.settings=host.querySelector('.ow-settings').open;
    try{
      sessionStorage.setItem(sessionKey(active),JSON.stringify({...view,values:state[active],answer:answers[active],submitted:submitted[active]}));
      sessionStorage.setItem(lastKey,active);
    }catch{/* Keep the current document usable without storage. */}
  }
  function sync(){
    host.querySelectorAll('[data-ow-param]').forEach(el=>{el.value=state[active][el.dataset.owParam];});
    host.querySelectorAll('[name=ow-answer]').forEach(el=>{el.checked=Number(el.value)===answers[active];});
    host.querySelector('[data-ow-switch]').value=active;
    host.querySelector('.ow-settings').open=views[active].settings===true;
    host.querySelector('.ow-plot').scrollLeft=views[active].plot;
    host.querySelector('.ow-numbers .ow-table').scrollLeft=views[active].table;
  }
  function mini(r){
    const text=(x,y,value,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}">${esc(value)}</text>`;
    const line=(x1,y1,x2,y2,color=gray,w=1)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${color}" stroke-width="${w}"/>`;
    const chart=(body,caption)=>`<svg viewBox="0 0 256 124" role="img" aria-label="${esc(caption)}">${body}</svg><figcaption>${esc(caption)}</figcaption>`;
    if(active==='alignment')return chart(r.rows.map((v,i)=>{
      const y=18+i*29;
      return text(4,y,v.id+' · '+v.count,'start')+line(70,y-4,136,y-4,v.id===v.metadataId?teal:warm,2)
        +text(103,y-9,v.id===v.metadataId?'=':'≠')+text(250,y,`${v.metadataId} · ${v.condition} / ${v.batch}`,'end');
    }).join(''),r.matched?'四行 ID 均匹配。再检查 Batch 与 Condition 能否分开。':'左侧 Count ID 和右侧 Metadata ID 错配，先修复身份再解释均值差。');
    if(active==='normalization')return chart([r.a,r.b].map((row,i)=>{
      let x=24;
      const y=7+i*61;
      return text(3,y+17,i?'B':'A','start')+row.map((n,j)=>{
        const width=226*n/r.totals[i];
        x+=width;
        return `<rect x="${x-width}" y="${y}" width="${width}" height="22" fill="${[blue,teal,gray][j]}"/>`;
      }).join('')+text(24,y+42,`G1 · ${row[0]} / ${r.totals[i]} = ${fmt(row[0]/r.totals[i]*100)}%`,'start');
    }).join(''),'从左到右是 G1、G2、G3。条宽固定为 100%，G1 的份额取决于总量。');
    if(active==='ora'){
      const max=Math.max(...r.probabilities);
      return chart(r.probabilities.map((v,i)=>{
        const h=v/max*84,x=14+i*11;
        return `<rect x="${x}" y="${98-h}" width="9" height="${h}" fill="${i>=r.k?blue:gray}"/>`+(i%5===0?text(x+4,116,i):'');
      }).join('')+line(13+r.k*11,8,13+r.k*11,99,warm,1.5),`横轴为 overlap。橙线右边的蓝柱概率相加得到 P(X ≥ ${r.k})。最高柱为 ${fmt(max,3)}。`);
    }
    if(active==='gsea'){
      const step=state.gsea.step,x=i=>26+21*i,y=v=>53-v*45;
      const pts=[[x(0),y(0)],...r.rows.slice(0,step).map((v,i)=>[x(i+1),y(v.running)])];
      const v=r.rows[step-1];
      return chart(line(25,53,242,53)+text(10,12,'+1')+text(10,58,0)+text(10,102,'−1')+
        r.rows.map((row,i)=>text(x(i+1),114,i+1)+(row.hit?line(x(i+1),117,x(i+1),123,teal,3):'')).join('')+
        `<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${blue}" stroke-width="2"/>
        <circle cx="${x(step)}" cy="${y(v?.running||0)}" r="4" fill="${blue}"/>`,
        v?`${v.gene} · ${v.hit?'hit':'miss'}，${fmt(r.rows[step-2]?.running||0,3)} ${v.increment<0?'−':'+'} ${fmt(Math.abs(v.increment),3)} ≈ ${fmt(v.running,3)}。绿色短线标记 hits。`:'从 0 开始，绿色短线标出 hits。逐个读入 gene，观察每一步的增减。');
    }
    if(active==='pseudobulk')return chart(line(62,32,194,32)+line(62,92,194,92)+r.rows.map((v,i)=>{
      const x=i%2?201:55,y=i<2?32:92;
      return `<circle cx="${x}" cy="${y}" r="${Math.sqrt(v.cells)*2.7}" fill="${i%2?teal:blue}" opacity=".14"/>`
        +text(x,y-3,v.donor+'-'+v.condition+' · '+v.cells)+text(x,y+15,v.perCell+' / cell')+(i%2?'':text(128,y-5,'+2'));
    }).join(''),'圆面积表示采样的 cell 数。同一 donor 从 C 到 T 都增加 2，合并后方向可能反转。');
    const left=48+40*r.offset,right=208+40*r.offset;
    return chart([0,1,2,3,4].map(i=>`<rect x="${36+40*i}" y="3" width="24" height="19" fill="${i===2?warm:i<2?blue:teal}"/>`+
      text(48+i*40,38,['9,1','7,2','4,4','2,7','1,9'][i])).join('')+
      line(128,44,left,90,blue,1+7*r.p)+line(128,44,right,90,teal,1+7*r.q)+
      `<circle cx="${left}" cy="90" r="7" fill="${blue}"/><circle cx="${right}" cy="90" r="7" fill="${teal}"/>`+
      text(4,116,`A · ${fmt(r.p,3)}`,'start')+text(252,116,`B · ${fmt(r.q,3)}`,'end'),
      `橙色 bin 的 4 个 G1 按 Soft 分给 A ${fmt(4*r.p)}、B ${fmt(4*r.q)}。Abstain 在当前阈值下${r.accepted?'接受分配':'保留未分配'}。`);
  }
  const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function plot(label,body,height=320){return `<p class="ow-scroll-hint">图较宽，可左右滑动；键盘聚焦图后用左右方向键。</p><div class="ow-plot" role="region" aria-label="${esc(label)}；可横向滚动" tabindex="0"><svg viewBox="0 0 640 ${height}" role="img" aria-label="${esc(label)}">${body}</svg></div>`;}
  function table(headers,rows){return `<div class="ow-table" role="region" aria-label="数值表；可横向滚动" tabindex="0"><table><thead><tr>${headers.map(x=>`<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;}
  function calculate(){const s=state[active];if(active==='alignment')return M.alignment(s.mode,s.confounded==='yes');if(active==='normalization')return M.normalization(s.composition,s.depth);if(active==='ora')return M.ora(s.N,20,20,s.k);if(active==='gsea')return M.gsea(s.preset,Number(s.power));if(active==='pseudobulk')return M.pseudobulk(s.imbalance);return M.spatial(s.offset,s.temperature,s.threshold);}
  function presentation(r){
    const s=state[active];
    if(active==='alignment')return {
      visual:plot(`ID alignment：${r.matched?'匹配正确':'sample labels 错配'}，design rank ${r.rank}/3`, `<text x="40" y="30">Count columns</text><text x="405" y="30">Assigned metadata</text>${r.rows.map((v,i)=>{const y=70+i*60;return `<path d="M215 ${y}H395" stroke="${v.id===v.metadataId?teal:warm}" stroke-width="3"/><text x="40" y="${y}">${v.id}: ${v.count} counts</text><text x="410" y="${y}">${v.metadataId}: ${v.condition} / ${v.batch}</text>`;}).join('')}<text x="40" y="310">Arrows represent joins, not biological regulation.</text>`,340),
      values:[['ID order',r.matched?'Matched':'MISMATCH'],['Design rank',`${r.rank} / 3`],['Mean T − C',fmt(r.difference)],['Residual df',4-r.rank]],
      numeric:table(['Count ID','Metadata ID','Condition','Batch','X: 1, batchB, T'],r.rows.map((v,i)=>[v.id,v.metadataId,v.condition,v.batch,r.design[i].join(', ')])),
      equation:`descriptive difference = ${fmt(r.treatment)} − ${fmt(r.control)} = ${fmt(r.difference)}; rank(X) = ${r.rank}`,
      steps:[`读取 count columns：[S1,S2,S3,S4]；metadata 输入顺序为 [S3,S1,S4,S2]。`,`当前使用 ${s.mode==='id'?'sample ID join':'按行位置拼接'}，${r.matched?'四个样本身份一致':'样本身份错配，必须先修复'}。`,`把 reference C/A 编码为 0；design 三列为 intercept、batchB、conditionT。`,`当前 rank=${r.rank}。${r.rank<3?'batchB 与 conditionT 相同，无法分离两个效应。':'三列线性独立，但这不证明 sample labels 或模型假设正确。'}`]
    };
    if(active==='normalization')return {
      visual:plot(`Relative count composition；G1 CPM log2FC=${fmt(r.cpmFC)}，median-ratio log2FC=${fmt(r.ratioFC)}`,`<text x="45" y="30">Each bar has its own total-count denominator</text>${[r.a,r.b].map((v,j)=>{let x=120;const y=90+j*100;return `<text x="35" y="${y+23}">${j?'B':'A'}</text>`+v.map((n,i)=>{const w=n/r.totals[j]*450,p=`<rect x="${x}" y="${y}" width="${w}" height="44" fill="${[blue,teal,gray][i]}"/>`;x+=w;return p;}).join('')+`<text x="120" y="${y+68}">Total=${r.totals[j]}; G1=${v[0]}; G2=${v[1]}; G3=${v[2]}</text>`;}).join('')}<text x="120" y="310">G1: blue · G2: teal · G3: gray</text>`,340),
      values:[['G1 raw log2FC',fmt(r.rawFC)],['G1 CPM log2FC',fmt(r.cpmFC)],['G1 ratio log2FC',fmt(r.ratioFC)],['Size factors A / B',r.factors.map(x=>fmt(x,3)).join(' / ')]],
      numeric:table(['Gene','A raw','B raw','Geometric mean','A / GM','B / GM'],r.a.map((x,i)=>[`G${i+1}`,x,r.b[i],fmt(r.gm[i]),fmt(x/r.gm[i],3),fmt(r.b[i]/r.gm[i],3)])),equation:`G1 CPM A=${fmt(r.cpm[0])}; B=${fmt(r.cpm[1])}; normalized A=${fmt(r.normalized[0])}; B=${fmt(r.normalized[1])}`,
      steps:[`Raw totals：A=${r.totals[0]}，B=${r.totals[1]}；CPM 分母分别取各自 total。`,`每个 gene 的 reference 为 sqrt(A×B)，例如 G1=${fmt(r.gm[0])}。`,`对每列的三个 count/reference ratios 取 median，得到 sA=${fmt(r.factors[0],3)}、sB=${fmt(r.factors[1],3)}。`,`G1 除各自 size factor 后 ratio=${fmt(r.normalized[1]/r.normalized[0])}。多数 genes 稳定是这个例子成功的关键。`]
    };
    if(active==='ora') {const max=Math.max(...r.probabilities);return {
      visual:plot(`Hypergeometric null，P(X≥${r.k})=${r.p.toExponential(3)}`,`<text x="48" y="28">P(X=x) under eligible-background sampling</text><path d="M50 50V255H610" stroke="${gray}" fill="none"/>${r.probabilities.map((p,i)=>`<rect x="${55+i*26}" y="${250-p/max*185}" width="20" height="${p/max*185}" fill="${i>=r.k?blue:gray}"/>${i%5===0?`<text x="${56+i*26}" y="278">${i}</text>`:''}`).join('')}<text x="48" y="48">max P=${fmt(max,3)}</text><text x="240" y="310">Overlap X · blue tail X ≥ k</text>`,340),
      values:[['Expected overlap',fmt(r.expected)],['Observed overlap',r.k],['Fold enrichment',fmt(r.fold)],['Unadjusted p',r.p.toExponential(3)]],numeric:table(['','In set','Not in set','Total'],[['Selected',r.k,r.n-r.k,r.n],['Not selected',r.K-r.k,r.N-r.K-r.n+r.k,r.N-r.n],['Total',r.K,r.N-r.K,r.N]]),
      equation:`P(X≥${r.k}) = Σ C(${r.K},x) C(${r.N-r.K},${r.n}−x) / C(${r.N},${r.n}) = ${r.p.toExponential(5)}`,
      steps:[`先定义 eligible universe N=${r.N}，其中 set members K=${r.K}。`,`本次选中 n=${r.n} 个 genes，observed overlap k=${r.k}。`,`Null expected overlap=nK/N=${fmt(r.expected)}；fold=(k/n)/(K/N)=${fmt(r.fold)}。`,`把从 k=${r.k} 到 min(K,n)=20 的概率相加。这个 upper tail 未经过 multiple-testing adjustment。`]
    };}
    if(active==='gsea'){const points=[[55,160],...r.rows.slice(0,s.step).map((v,i)=>[55+(i+1)*53,160-v.running*110])];return {
      visual:plot(`GSEA：已读取 ${s.step}/10 genes；完整 ES=${fmt(r.es,3)}`,`<text x="45" y="28">Running sum · blue=visited path</text><path d="M55 40V280M55 160H600" stroke="${gray}" fill="none"/><text x="12" y="56">+1</text><text x="20" y="165">0</text><text x="12" y="276">−1</text><polyline points="${points.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${blue}" stroke-width="3"/>${r.rows.map((v,i)=>`<text x="${55+(i+1)*53-12}" y="300">${i+1}</text>${v.hit?`<path d="M${55+(i+1)*53} 317v12" stroke="${teal}" stroke-width="4"/>`:''}`).join('')}<circle cx="${points.at(-1)[0]}" cy="${points.at(-1)[1]}" r="5" fill="${blue}"/><text x="170" y="357">Rank · teal marks gene-set members</text>`,380),
      values:[['Visited genes',`${s.step} / 10`],['Current running sum',fmt(s.step?r.rows[s.step-1].running:0,3)],['Full-ranking ES',r.tied?'0 · tied extrema':fmt(r.es,3)],['Full leading edge',r.tied?'None · direction tied':r.leading.join(', ')]],
      numeric:table(['Rank','Gene','Statistic','Hit','Δ running sum','Running sum'],r.rows.slice(0,s.step).map((v,i)=>[i+1,v.gene,v.score,v.hit?'Yes':'No',fmt(v.increment,3),fmt(v.running,3)])),
      equation:`hit increment = |statistic|^${r.power}/${fmt(r.denominator,3)}; miss decrement = 1/7; full ES=${fmt(r.es,3)}${r.tied?' (tied extrema)':' at rank '+r.peak}`,
      steps:[`保留完整 signed ranking：4,3,2,1,0.5,−0.5,−1,−2,−3,−4。`,`Set 有 3 个 hits；weight 总和 Σ|stat|^p=${fmt(r.denominator,3)}，共有 7 个 misses。`,`沿 ranking 逐个更新 running sum。最后 hit 总增量=1、miss 总减量=1，所以回到 0。`,r.tied?`正负极值为 ${fmt(r.maxPositive,3)} 与 ${fmt(r.minNegative,3)}，绝对值相等；按 fgsea standard convention 记 ES=0，无 directional leading edge。不是显著性检验。`:`完整曲线最远 signed deviation 为 ${fmt(r.es,3)}，leading edge=${r.leading.join(', ')}；尚未计算 NES 或 p-value。`]
    };}
    if(active==='pseudobulk')return {
      visual:plot(`两位 paired donors；pooled difference=${fmt(r.pooledDifference)}，paired difference=2`,`<text x="45" y="30">Circle area reflects sampled cell count</text>${r.rows.map((v,i)=>{const x=i%2?450:180,y=i<2?100:235,rad=Math.sqrt(v.cells)*3;return `<circle cx="${x}" cy="${y}" r="${rad}" fill="${i%2?teal:blue}" opacity=".18"/><text x="${x-57}" y="${y-8}">${v.donor}-${v.condition}: ${v.cells} cells</text><text x="${x-57}" y="${y+17}">per cell=${v.perCell}</text>`;}).join('')}<path d="M240 100H375M240 235H375" stroke="${gray}" stroke-width="2"/><text x="282" y="85">Δ=+2</text><text x="282" y="220">Δ=+2</text><text x="45" y="320">Cell sampling changes weights, not the paired donor effects.</text>`,350),
      values:[['Pooled T − C',fmt(r.pooledDifference)],['Mean paired Δ',fmt(r.pairedDifference)],['Independent donors',r.donors],['Captured cells',r.totalCells]],
      numeric:table(['Sample','Cells','Per-cell truth','Sum target raw','Sum reference raw'],r.rows.map(v=>[`${v.donor}-${v.condition}`,v.cells,v.perCell,v.targetCount,v.referenceCount])),equation:`pooled T−C=${fmt(r.pooledT)}−${fmt(r.pooledC)}=${fmt(r.pooledDifference)}; paired Δ=((4−2)+(10−8))/2=2`,
      steps:[`每个 donor 都有 C/T，D1 的 Δ=4−2=2，D2 的 Δ=10−8=2。`,`每个 sample sum raw counts；例如 D1-C target=${r.rows[0].perCell}×${r.rows[0].cells}=${r.rows[0].targetCount}。`,`Pooling cells 给采样多的 sample 更大权重，当前 pooled difference=${fmt(r.pooledDifference)}。`,`保留 donor pairing，mean paired difference 恒为2。真实 DE 用 replicate-level model 并估计 uncertainty；不要把2 donors说成200 independent replicates。`]
    };
    return {
      visual:plot(`中间 bin 的 assignment weights A=${fmt(r.p,3)}, B=${fmt(r.q,3)}；entropy=${fmt(r.entropy,3)} nats`,`<text x="40" y="28">Fixed bins → shifted cell centers · coordinate unit µm</text>${[0,1,2,3,4].map((x,i)=>`<rect x="${135+70*x}" y="80" width="30" height="30" fill="${i===2?warm:i<2?blue:teal}"/><text x="${140+70*x}" y="65">${x}</text><text x="${128+70*x}" y="135">${['[9,1]','[7,2]','[4,4]','[2,7]','[1,9]'][i]}</text>`).join('')}<path d="M290 150L${150+70*r.offset} 235" stroke="${blue}" stroke-width="${1+7*r.p}"/><path d="M290 150L${430+70*r.offset} 235" stroke="${teal}" stroke-width="${1+7*r.q}"/><circle cx="${150+70*r.offset}" cy="250" r="16" fill="${blue}"/><circle cx="${430+70*r.offset}" cy="250" r="16" fill="${teal}"/><text x="${115+70*r.offset}" y="290">Cell A (${fmt(r.offset,1)})</text><text x="${395+70*r.offset}" y="290">Cell B (${fmt(4+r.offset,1)})</text><text x="40" y="335">Only the middle bin is uncertain; other assignments stay fixed.</text>`,360),
      values:[['Weight A / B',`${fmt(r.p,3)} / ${fmt(r.q,3)}`],['Entropy (nats)',fmt(r.entropy,3)],['Abstain policy',r.accepted?'Assigned':'Unassigned'],['Gene totals','23 / 23']],
      numeric:table(['Aggregation','Cell A: G1,G2','Cell B: G1,G2','Unassigned: G1,G2'],[['Hard',...r.hard.map(v=>v.map(x=>fmt(x,1)).join(', '))],['Soft',...r.soft.map(v=>v.map(x=>fmt(x,2)).join(', '))],['Abstain',...r.abstain.map(v=>v.map(x=>fmt(x,1)).join(', '))]]),
      equation:`costA=${fmt(r.costA)} µm²; costB=${fmt(r.costB)} µm²; pA=exp(−costA/T)/Σ exp(−cost/T)=${fmt(r.p,4)}`,
      steps:[`原始 bin counts 不变；registration δ=${fmt(r.offset,1)} µm 平移两个 cell centers。`,`中间 bin 到两个 centers 的 squared costs=${fmt(r.costA)}、${fmt(r.costB)}；T=${fmt(r.temperature,1)} µm²。`,`Hard 取较大 weight（tie 默认 A）；Soft 按 pA=${fmt(r.p,3)}、pB=${fmt(r.q,3)} 分配4个 G1和4个 G2。`,`Abstain 比较 max weight 与 ${fmt(r.threshold,2)}，当前${r.accepted?'接受归属':'保留 unassigned'}。三种策略都要加上 unassigned 才核对完整 totals。`]
    };
  }
  function controls(l){return `<div class="ow-controls">${l.controls.map(c=>{const [kind,key,label]=c;if(kind==='select')return `<label>${esc(label)}<select data-ow-param="${key}" aria-label="${esc(label)}">${c[3].map(([v,t])=>`<option value="${v}" ${String(state[active][key])===v?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;return `<label>${esc(label)} <output data-ow-value="${key}">${state[active][key]}</output><input type="range" aria-label="${esc(label)}" data-ow-param="${key}" min="${c[3]}" max="${c[4]}" step="${c[5]}" value="${state[active][key]}"></label>`;}).join('')}</div>`;}
  function playback(){
    const play=host.querySelector('[data-ow-play]');
    if(!play)return;
    const n=state.gsea.step;
    play.disabled=reduced()||n===10;
    play.textContent=timer?'暂停播放':n>0&&n<10?'继续播放':'逐个播放';
    play.setAttribute('aria-pressed',String(!!timer));
    host.querySelector('[data-ow-restart]').disabled=reduced();
    host.querySelector('[data-ow-back]').disabled=n===0;
    host.querySelector('[data-ow-next]').disabled=n===10;
    host.querySelector('.ow-readout').setAttribute('aria-live',timer?'off':'polite');
  }
  function stop(){if(timer)clearInterval(timer);timer=null;playback();}
  function update(){
    const r=calculate(),p=presentation(r);
    // Keep the focusable scroll regions stable while only their contents change.
    for(const [wrap,selector,html] of [['.ow-figures','.ow-plot',p.visual],['.ow-numbers','.ow-table',p.numeric]]){
      const box=host.querySelector(wrap),region=box.querySelector(selector);
      if(!region){box.innerHTML=html;continue;}
      const tmp=document.createElement('template');
      tmp.innerHTML=html;
      const next=tmp.content.querySelector(selector);
      region.setAttribute('aria-label',next.getAttribute('aria-label'));
      region.replaceChildren(...next.childNodes);
    }
    host.querySelector('.ow-mini').innerHTML=mini(r);
    const notice=host.querySelector('[data-ow-motion]');
    if(notice)notice.hidden=!reduced();
    host.querySelector('.ow-readout').innerHTML=p.values.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
    host.querySelector('.ow-equation').textContent=p.equation;
    host.querySelector('.ow-steps').innerHTML=p.steps.map(v=>`<li>${esc(v)}</li>`).join('');
    host.querySelectorAll('[data-ow-value]').forEach(el=>el.textContent=state[active][el.dataset.owValue]);
    playback();
    sync();
    save();
  }
  function render(focusTarget){stop();const l=labs[active];document.querySelector('.ow-tabs').innerHTML=Object.entries(labs).map(([id,v])=>`<button data-lab="${id}" aria-pressed="${id===active}">${v.name}</button>`).join('');host.innerHTML=`<h3>${l.title}</h3><p class="ow-explain">${l.intro}</p><fieldset class="ow-check"><legend>先预测：${l.question}</legend>${l.answers.map((a,i)=>`<label><input type="radio" name="ow-answer" value="${i}" ${answers[active]===i?'checked':''}>${a}</label>`).join('')}<button data-ow-check ${answers[active]===undefined?'disabled':''}>检查与解释</button><p class="ow-feedback" role="status">${submitted[active]?(answers[active]===l.correct?'判断正确。':'再检查这个问题的单位与假设。')+l.feedback:''}</p></fieldset><div class="ow-study" id="ow-parameters" tabindex="-1">
      <div class="ow-inputs">${returnLink()}<div class="ow-switch">
      <label for="ow-switch">切换实验</label><select id="ow-switch" data-ow-switch>${Object.entries(labs).map(([id,v])=>`<option value="${id}">${v.name}</option>`).join('')}</select>
      <button type="button" class="ow-parameter-link" data-ow-jump=".ow-plot">看完整图 ↓</button></div>
      ${controls(l)}
      ${active==='gsea'?`<div class="ow-actions ow-stepper">
        <button data-ow-back>上一个 gene</button><button data-ow-next>下一个 gene</button>
        <button data-ow-play aria-pressed="false">逐个播放</button>
        <button data-ow-restart>从头播放</button><button data-ow-end>显示完整排名</button>
      </div><p data-ow-motion class="ow-scroll-hint" hidden>已开启减少动态效果，可以按上一个或下一个 gene 手动查看。</p>`:''}</div>
      <div class="ow-results"><dl class="ow-readout" aria-live="polite"></dl>
      <figure class="ow-mini"></figure></div>
    </div><div class="ow-figures"></div><button type="button" class="ow-parameter-link" data-ow-jump="[data-ow-switch]">回到参数 ↑</button><p class="ow-equation"></p><h4>逐步计算</h4><ol class="ow-steps"></ol><div class="ow-numbers"></div><div class="ow-actions"><button data-ow-reset>重置参数与回答</button></div><details class="ow-settings"><summary>什么时候用、如何设置、怎样排错？</summary>${l.settings.map(([t,b])=>`<h4>${t}</h4><p>${b}</p>`).join('')}</details><p class="ow-boundary">${l.boundary}</p><p class="ow-source">方法依据：${l.sources.map(k=>`<a target="_blank" rel="noopener noreferrer" href="${source[k][1]}">${source[k][0]}</a>`).join(' · ')}</p><p class="ow-source">深入：${l.lessons.map(id=>`<a href="textbook.html#${id}">${id.toUpperCase()}</a>`).join(' · ')}</p>`;update();if(focusTarget)document.querySelector(focusTarget)?.focus({preventScroll:true});}
  const routes={bulk:{title:'以 biological sample 为单位，比较组织平均表达。',ids:['cb02','cb05','cb07','om01','om03','om04','om05','om06','om09','om10'],lab:'alignment'},'single-cell':{title:'先区分 cell identity、composition 与 donor-level expression change。',ids:['sc01','sc02','sc03','sc04','sc05','sc06','sc07'],lab:'pseudobulk'},spatial:{title:'先验证坐标与 assignment，再把 neighborhood 放回 section / donor。',ids:['sc08','sc09','sc10','sc11','sc12'],lab:'spatial'}};
  function route(next,changeLab=true,preserveHash=false){path=next;document.querySelectorAll('[data-path]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.path===path)));const r=routes[path],map=window.BIOCS_OMICS_MAP;document.querySelector('#ow-route').innerHTML=`<p><strong>${r.title}</strong></p><ol>${r.ids.map(id=>`<li><a href="textbook.html#${id}">${esc(map?.chapters.find(c=>c.id===id)?.short||id.toUpperCase())}</a></li>`).join('')}</ol>`;if(changeLab){if(host.childElementCount)save();active=r.lab;render();}if(!preserveHash)history.replaceState(null,'',`#${active}`);}
  function coverage(query=''){const map=window.BIOCS_OMICS_MAP;if(!map)return;const normalize=v=>v.toLowerCase().replace(/[\s_‐‑–—-]+/g,'');const q=normalize(query.trim());const files=map.files.filter(f=>normalize(f.file+' '+f.topics).includes(q));document.querySelector('#ow-source-status').textContent=`显示 ${files.length} / ${map.files.length} 份教学与支持文件；相同生成副本合并说明。`;document.querySelector('#ow-source-table').innerHTML=files.length?`<div class="ow-table" tabindex="0" role="region" aria-label="材料覆盖对照；可横向滚动"><table><thead><tr><th>材料 / 定位</th><th>教学主题</th><th>对应章节</th></tr></thead><tbody>${files.map(f=>`<tr><td>${esc(f.file)}<br><small>${esc(f.location||'')}</small></td><td>${esc(f.topics)}</td><td>${f.ids.map(id=>`<a href="textbook.html#${id}">${id.toUpperCase()}</a>`).join(' · ')}</td></tr>`).join('')}</tbody></table></div>`:'<p class="ow-empty">没有匹配的材料。试试更短的主题名，例如 PCA、GSEA 或 Lecture。</p>';}
  function library(){const map=window.BIOCS_OMICS_MAP;if(!map)return;document.querySelector('#ow-chapters').innerHTML=map.groups.map(g=>`<section class="ow-group"><h3>${esc(g.title)}</h3><p class="ow-explain">${esc(g.description)}</p><ol>${map.chapters.filter(c=>c.group===g.id).map(c=>`<li><a href="textbook.html#${c.id}">${c.id.toUpperCase()} · ${esc(c.title)}</a><small>${esc(c.summary)}</small></li>`).join('')}</ol></section>`).join('');document.querySelector('#ow-coverage-summary').textContent=map.summary;document.querySelector('#ow-corrections').innerHTML=`<ul>${map.corrections.map(c=>`<li>${esc(c.teach)} ${c.ids.map(id=>`<a href="textbook.html#${id}">${id.toUpperCase()}</a>`).join(' · ')}</li>`).join('')}</ul>`;coverage();}
  function jumpToExperiment(){
    host.querySelector('.ow-study').scrollIntoView({behavior:'instant',block:'start'});
  }
  function choose(id,focus){
    if(!Object.hasOwn(labs,id))return;
    if(host.childElementCount)save();
    active=id;
    route(id==='spatial'?'spatial':id==='pseudobulk'?'single-cell':'bulk',false,true);
    render(focus);
  }
  function selectLab(id,near){
    choose(id,near?'[data-ow-switch]':`[data-lab="${id}"]`);
    history.replaceState(history.state,'','#'+id);
    if(near)jumpToExperiment();
  }
  document.querySelector('.ow-tabs').addEventListener('click',e=>{
    const b=e.target.closest('[data-lab]');
    if(b)selectLab(b.dataset.lab,false);
  });
  document.querySelectorAll('[data-path]').forEach(b=>b.addEventListener('click',()=>route(b.dataset.path)));
  host.addEventListener('input',e=>{
    const key=e.target.dataset.owParam;
    if(!key)return;
    stop();
    state[active][key]=typeof labs[active].defaults[key]==='number'?Number(e.target.value):e.target.value;
    update();
  });
  host.addEventListener('change',e=>{
    if(e.target.matches('[data-ow-switch]'))selectLab(e.target.value,true);
    if(e.target.name==='ow-answer'){
      answers[active]=Number(e.target.value);
      submitted[active]=false;
      host.querySelector('[data-ow-check]').disabled=false;
      host.querySelector('.ow-feedback').textContent='';
      save();
    }
  });
  host.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.owJump){
      const target=host.querySelector(b.dataset.owJump);
      target.focus({preventScroll:true});
      if(target.matches('[data-ow-switch]'))jumpToExperiment();
      else target.scrollIntoView({behavior:'instant',block:'start'});
    }
    if(b.hasAttribute('data-ow-check')){
      submitted[active]=true;
      host.querySelector('.ow-feedback').textContent=(answers[active]===labs[active].correct?'判断正确。':'再检查这个问题的单位与假设。')+labs[active].feedback;
      save();
    }
    if(b.hasAttribute('data-ow-reset')){
      state[active]={...labs[active].defaults};
      delete answers[active];
      submitted[active]=false;
      views[active]={plot:0,table:0};
      render('[data-ow-reset]');
    }
    if(b.hasAttribute('data-ow-next')){stop();state.gsea.step=Math.min(10,state.gsea.step+1);update();}
    if(b.hasAttribute('data-ow-back')){stop();state.gsea.step=Math.max(0,state.gsea.step-1);update();}
    if(b.hasAttribute('data-ow-end')){stop();state.gsea.step=10;update();}
    if(b.hasAttribute('data-ow-play')||b.hasAttribute('data-ow-restart')){
      const restart=b.hasAttribute('data-ow-restart');
      if(timer&&!restart){stop();return;}
      if(reduced())return;
      stop();
      if(restart){state.gsea.step=0;update();}
      if(state.gsea.step===10)return;
      timer=setInterval(()=>{
        if(reduced()||document.hidden){stop();return;}
        state.gsea.step++;
        update();
        if(state.gsea.step===10)stop();
      },700);
      playback();
    }
  });
  host.addEventListener('scroll',e=>{if(e.target.matches('.ow-plot,.ow-table'))save();},true);
  host.addEventListener('toggle',e=>{if(e.target.matches('.ow-settings'))save();},true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>{stop();update();});
  window.addEventListener('pagehide',()=>{stop();save();});
  window.addEventListener('pageshow',e=>{
    if(e.persisted){
      for(const id of Object.keys(labs))restore(id);
      render();
    }
    setTimeout(sync,0);
  });
  window.addEventListener('hashchange',()=>{
    const id=location.hash.slice(1);
    if(Object.hasOwn(labs,id)){
      choose(id);
      jumpToExperiment();
    }
  });
  document.querySelector('#ow-source-filter').addEventListener('input',e=>coverage(e.target.value));
  library();
  if (sourceId) document.querySelector('#curriculum').insertAdjacentHTML('afterbegin',returnLink());
  for(const id of Object.keys(labs))restore(id);
  const start=location.hash.slice(1);
  let last;
  try{last=sessionStorage.getItem(lastKey);}catch{}
  choose(Object.hasOwn(labs,start)?start:Object.hasOwn(labs,last)?last:'alignment');
  if(Object.hasOwn(labs,start)&&performance.getEntriesByType('navigation')[0]?.type==='navigate'){
    requestAnimationFrame(jumpToExperiment);
  }
})();
