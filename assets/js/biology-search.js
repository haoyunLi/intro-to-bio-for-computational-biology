/* Search spelling bridges; displayed scientific names remain unchanged. */
(function (root) {
  'use strict';
  const compact = text => text.replace(/[\s\-–—_/]+/g,'');
  const normalize = value => compact(String(value ?? '').normalize('NFKC').toLowerCase());
  const aliases = {
    '糖酵解':['glycolysis'],
    '发酵':['fermentation'],
    '糖异生':['gluconeogenesis'],
    '底物水平磷酸化':['substrate-level phosphorylation'],
    '乳酸循环':['cori cycle'],
    '氧化还原':['redox'],
    '氧化':['oxidation'],
    '还原':['reduction'],
    '电子载体':['electron carrier'],
    '代谢通量':['metabolic flux'],
    '代谢物库存':['pool size'],
    '生物能量学':['bioenergetics'],
    '吉布斯自由能':['gibbs free energy'],
    '自由能':['gibbs free energy'],
    'δg':['gibbs free energy'],
    '活化能':['activation energy'],
    '反应耦合':['reaction coupling'],
    '反应耦联':['reaction coupling'],
    '化学平衡':['equilibrium'],
    '三磷酸腺苷':['ATP'],
    '剪接体':['spliceosome'],
    '异构体':['isoform'],
    '剪接接头':['splice junction'],
    '外显子纳入比例':['PSI'],
    '可变剪接':['alternative splicing'],
    '选择性剪接':['alternative splicing'],
    'percentsplicedin':['PSI'],
    simpson: ['混杂与多重检验'],
    '辛普森悖论': ['混杂与多重检验'],
    '分组反转': ['混杂与多重检验'],
    tf: ['transcription factor', 'TF activity'],
    lr: ['ligand receptor', 'Ligand–Receptor'],
    grn: ['gene regulatory network', 'regulon'],
    invivo: ['in vivo'],
    invitro: ['in vitro'],
    exvivo: ['ex vivo'],
    insilico: ['in silico'],
    enhanse: ['enhancer'],
    enhance: ['enhancer'],
    '单细胞测序': ['scRNA-seq', 'single-cell RNA sequencing'],
    '批次效应': ['batch effect', 'batch correction'],
    '富集分析': ['enrichment', 'GSEA', 'ORA background'],
    '基因集富集分析': ['GSEA'],
    '细胞分配': ['bin to cell', 'transcript assignment'],
    '归属不确定性': ['bin to cell', 'assignment uncertainty'],
    '空间建图': ['spatial graph'],
    '图神经网络': ['GNN'],
    '去卷积': ['deconvolution'],
    '反卷积': ['deconvolution'],
    '细胞类型去卷积': ['deconvolution'],
    '空间去卷积': ['deconvolution'],
    '单细胞': ['single-cell', 'scRNA-seq'],
    '空间转录组': ['spatial transcriptomics'],
    '空间转录组学': ['spatial transcriptomics'],
    '环境rna': ['ambient RNA', 'ambient contamination'],
    '批次校正': ['batch correction', 'batch alignment'],
    '差异丰度': ['differential abundance'],
    '配体受体': ['ligand receptor'],
    '增强子': ['enhancer'],
    '启动子': ['promoter'],
    '基序': ['motif'],
    '序列基序': ['motif'],
    '顺式调控元件': ['cis-regulatory element'],
    '占据': ['occupancy'],
    '模板链': ['template strand'],
    '编码链': ['coding strand'],
    '操纵子': ['operon'],
    '新生rna': ['nascent RNA'],
    '转录因子': ['transcription factor', 'TF activity'],
    '体内': ['in vivo'],
    '体外': ['in vitro'],
    '生殖系': ['germline'],
    '体细胞': ['somatic'],
    '细胞分割': ['segmentation'],
    '空间图': ['spatial graph', 'spatial neighbors'],
    '线粒体': ['mitochondria'],
    '拟时序': ['pseudotime'],
    '细胞注释': ['annotation'],
    '双细胞': ['doublet'],
    '参考映射': ['reference mapping'],
    '单细胞转录组': ['scRNA-seq'],
    '空间映射': ['cell mapping', 'spatial mapping'],
    '细胞类型': ['cell type'],
    '细胞状态': ['cell state'],
    '转录本分配': ['transcript assignment'],
    '空间分配': ['bin to cell', 'transcript assignment'],
    '队列': ['cohort'],
    singlecell: ['scRNA-seq', 'single nucleus RNA-seq'],
    scrna: ['scRNA-seq','single-cell'],
    '归属': ['assignment'], '分配': ['assignment'], assignment: ['归属','分配'],
    '配体': ['ligand'], '受体': ['receptor'], ligand: ['配体'], receptor: ['受体'],
    '批次': ['batch'], '供体': ['donor'], donor: ['供体'], batch: ['批次'],
    '空间': ['spatial'], spatial: ['空间'], '邻居': ['neighbors','neighbours'],
    '质控': ['quality control'], qc: ['quality control','质控'],
    scrnaseq: ['single-cell RNA sequencing'],
    snrna: ['single nucleus RNA-seq'],
    '细胞通讯': ['cell communication', 'ligand receptor']
  };
  // The compact spelling handles joined forms. Keep the original word boundaries
  // too: a short query like EM must not match "embedding" or RSEM.
  function field(value) {
    const text = String(value ?? '').normalize('NFKC').toLowerCase();
    return {text, compact:compact(text)};
  }
  const options = new Map(Object.entries(aliases).map(([word, forms]) => [word, forms.map(normalize)]));
  function term(word,compound=false) {
    const alternatives = options.get(word) || [];
    const boundary = compound && word === 'graph' ? /(^|[^a-z0-9])graph(s|sage)?([^a-z0-9]|$)/ :
      /^[a-z]{1,3}$/.test(word) ? new RegExp('(^|[^a-z0-9])'+word+'([^a-z0-9]|$)') : null;
    return ({text,compact}) => (boundary ? boundary.test(text) : compact.includes(word)) ||
      alternatives.some(form=>compact.includes(form));
  }
  // Allow both "单细胞 QC" and "单细胞QC". Keep established phrases together
  // so e.g. "in vivo" never turns into two incidental word hits.
  function parts(input) {
    const text = String(input).normalize('NFKC').toLowerCase()
      .replace(/\bspatial[-_]?(gcn|gat|gnn)\b/g,'spatial $1')
      .replace(/\b(single\s+cell|(?:sc|sn)?rna\s+seq|bin\s+to\s+cell|(?:in|ex)\s+(?:vivo|vitro|silico)|graph\s+(?:convolutional|attention|neural)\s+networks?)\b/g, compact);
    return [...new Set((text.match(/[\p{Script=Han}]+|[a-z0-9]+(?:[-_/–—][a-z0-9]+)*/gu)||[]).map(normalize))];
  }
  function requiresWords(tokens) {
    return tokens.length>1 && tokens.some(t=>/^(em|rl|lr|tf|gcn|gat|gnn|qc)$/.test(t));
  }
  function matches(text, query) {
    const word = normalize(query);
    if (!word) return true;
    const value = field(text);
    const tokens = parts(query);
    if (!requiresWords(tokens) && term(word)(value)) return true;
    return tokens.length>1 && tokens.every(token=>term(token,true)(value));
  }
  // Exact study questions go to the chapter that teaches the method.
  // Keep the rest of the matches, including incidental mentions, below it.
  const paperParts = new Map([
    ...['RNA 错配','RNA 配对错误','spot ID','RNA mismatch'].map(q => [normalize(q),'pairing']),
    ...['donor MAE','spot MAE','跨 donor 泛化','供体等权','按患者平均','HEST MAE','HEST','HEST-1k'].map(q => [normalize(q),'donor'])
  ]);
  const paperPart = query => paperParts.get(normalize(query));
  const instanceTerms = ["Panoptic Quality","PQ","Foreground Dice","Dice","实例分割","instance segmentation","过分割","欠分割","oversegmentation","undersegmentation","分割评估","分割指标","分割 Dice","分割 IoU","实例匹配","合并与拆分","细胞分割评估"];
  const isInstances = query => instanceTerms.some(term=>normalize(term)===normalize(query));
  const coverageTerms = ['Risk–Coverage','Selective Risk','拒答阈值','拒答率','边界覆盖率','风险覆盖率'];
  const isCoverage = query => coverageTerms.some(term => normalize(term)===normalize(query));
  const starters = {
    sp08:[...coverageTerms,...paperParts.keys(),'OmiCLIP','跨模态检索','Loki','Loki PredEx','Loki Retrieve','空间表达预测'],
    s08:['PathLUPI','特权信息'],
    sc01:['单细胞测序','单细胞转录组','scRNA','scRNA-seq','单细胞RNA测序'],
    sc02:['单细胞 QC','单细胞质控','scRNA质控','single-cell QC'],
    sc04:['降维聚类','单细胞聚类','Leiden'],
    sc05:['细胞注释','细胞类型注释','细胞类型','cell type'],
    sc06:['伪批量','pseudo-bulk','单细胞差异表达'],
    sc07:['通路评分','pathway score'],
    sc08:['STHD','空间分型','空间转录组','空间转录组学','spatial transcriptomics'],
    sc09:['分配','归属','assignment','EM','RL','ENACT','Bin2cell','归属不确定性','细胞分配','空间分配','bin-to-cell','bin-to-cell assignment','bin 归属','assignment uncertainty'],
    sc12:['scDesign3','模拟单细胞'],
    sc14:['双细胞','doublet'],
    sc16:['批次校正','batch correction','整合','Harmony'],
    sc17:['Open-set annotation','Unknown','Reference mapping','拒绝注释','拒绝标注','参考映射','参考图谱映射','未知细胞类型','标签转移','label transfer','Q-near','Q-far'],
    sc19:['拟时序','pseudotime'],
    sp03:[...instanceTerms,'CSGO','Mesmer','全细胞分割','完整细胞分割','细胞边界','whole-cell segmentation','cell mask','细胞膜分割','TissueNet','Cellpose','转录本分配','细胞分割','segmentation'],
    sp04:['空间图','空间建图','Spatial graph','图神经网络','GNN'],
    sp07:['空间通讯','空间细胞通讯'],
    d01:['批次效应','batch effect','实验设计','生物学重复'],
    d04:['差异表达','差异表达分析','RNA-seq'],
    om04:['TMM','size factor'],
    om09:['过度富集分析','ORA'],
    om10:['富集','enrichment','富集分析','基因集富集分析','GSEA'],
    q05:['测序深度'],
    rb01:['体内','体外','in vivo','in vitro'],
    rb03:['体细胞突变','生殖系突变','germline','somatic'],
    rb04:['TF活性','转录因子活性'],
    rb05:['增强子靶基因','enhancer gene'],
    rb07:['配体','ligand','CellPhoneDB','LR','配体受体','ligand receptor'],
    x05:['模板链','Template strand','操纵子','Operon','新生 RNA','Nascent RNA','RNA 降解','RNA 稳态','Steady-state RNA','转录方向'],
    a05:['TCA','TCA cycle','三羧酸循环','柠檬酸循环','电子传递链','ETC','氧化磷酸化','质子驱动力','解偶联','Uncoupling','耗氧速率','OCR'],
    a03:['糖酵解','Glycolysis','发酵','Fermentation','乳酸发酵','糖异生','Gluconeogenesis','底物水平磷酸化','Substrate-level phosphorylation','乳酸循环','Cori cycle','丙酮酸','乳酸','Pyruvate','Lactate','PFK-1','LDH'],
    a02:['氧化还原','Redox','氧化','Oxidation','还原','Reduction','电子载体','Electron carrier','NADH','NADPH','代谢通量','Metabolic flux','代谢物库存','Pool size'],
    a01:['生物能量学','Bioenergetics','ΔG','自由能','吉布斯自由能','Gibbs free energy','反应耦联','反应耦合','Reaction coupling','化学平衡','Equilibrium','ATP 水解','ATP hydrolysis','三磷酸腺苷'],
    x08:['PSI','rMATS','外显子纳入比例','Percent spliced in','可变剪接','选择性剪接','Alternative splicing','剪接体','Spliceosome','剪接接头','Splice junction','异构体','Isoform'],
    x06:['TF','转录因子','enhancer','增强子','基序','序列基序','motif','顺式调控元件','cis-regulatory element','TF motif']
  };
  const preferred = new Map(Object.entries(starters).flatMap(([id, queries]) =>
    queries.map(q => [normalize(q), id])));
  // Compound searches use the same topic in either order and either language.
  // These anchors identify a chapter to start with, not a list of required synonyms.
  const topics = new Map();
  for (const [topic,forms] of Object.entries({
    singlecell:['单细胞','scRNA','scRNA-seq'], qc:['质控'], doublet:['双细胞','doublets'],
    spatial:['空间'], assignment:['归属','分配','bin-to-cell','bin'], ligand:['配体'], receptor:['受体'],
    donor:['供体','donors'], batch:['批次','批次效应'], graph:['图','建图'],
    gcn:['graph convolutional network','graph convolutional networks','图卷积网络'],
    gat:['graph attention network','graph attention networks','图注意力网络'],
    gnn:['graph neural network','graph neural networks','图神经网络']
  })) for (const form of forms) topics.set(normalize(form),topic);
  const topicOf = token => topics.get(token) || token;
  const compound = tokens => [...new Set(tokens.map(topicOf))].sort().join(' ');
  const entryPoints = new Map([
    ['qc singlecell','sc02'], ['doublet singlecell','sc14'], ['ligand receptor','rb07'],
    ['assignment em','sc09'], ['assignment rl','sc09'], ['assignment spatial','sc09'],
    ['batch donor','sc16'], ['graph spatial','sp04'], ['gnn spatial','sp04'], ['gnn','sp04'],
    ['gcn spatial','sp04'], ['gat spatial','sp04'], ['gcn','sp04'], ['gat','sp04']
  ]);
  function modelLink(query) {
    const tokens = parts(query).map(topicOf);
    if (!tokens.every(t=>['spatial','gat','gcn','gnn','graph'].includes(t))) return null;
    if (tokens.includes('gcn') && tokens.includes('gat')) return null;
    if (tokens.includes('gcn')) return {id:'bio-gcn-propagation',label:'GCN 的消息传播'};
    if (tokens.includes('gat')) return {id:'bio-gat-attention',label:'GAT 的邻居权重'};
    return null;
  }
  // Both the home finder and the full table of contents use the same ordering.
  // Normalize full chapters only once. Each keystroke compiles just the query.
  function chapterIndex(courses) {
    const rows = courses.flatMap(course => course.chapters.map(ch => {
      const names = (ch.terms || []).map(t => t[0]).join(' ');
      const body = [course.title, ch.intro, ch.core, ...(ch.intuition || root.BIOCS_INTUITION?.[ch.id] || []),
        ...ch.sections.map(s => s[0]+' '+s[1]), ...(ch.terms||[]).map(t => t[1])].join(' ').replace(/<[^>]+>/g,' ');
      return {chapter:ch, fields:[ch.title,names,ch.subtitle,body,ch.id].map(field)};
    }));
    function strength(fields,test) {
      const i = fields.findIndex(test);
      return i === -1 ? 0 : Math.max(1,4-i);
    }
    function find(query) {
      const q = normalize(query);
      if (!q) return [];
      const tokens = parts(query);
      const start = preferred.get(q) || entryPoints.get(compound(tokens)) || (modelLink(query) ? 'sp04' : null);
      const phrase = requiresWords(tokens) ? null : term(q);
      const tests = tokens.length>1 && tokens.length<=8 ? tokens.map(t=>term(t,true)) : [];
      const result = [];
      for (const {chapter,fields} of rows) {
        let rank = fields[4].compact === q ? 7 : start === chapter.id ? 6 :
          fields[0].compact === q ? 5 : phrase ? strength(fields,phrase) : 0;
        if (!rank && tests.length) {
          // Separate mentions must co-occur in one chapter. Keep them below
          // phrase hits even if they happen to be in high-priority fields.
          let total = 0;
          for (const test of tests) {
            const score = strength(fields,test);
            if (!score) { total=0; break; }
            total+=score;
          }
          if (total) rank = total/tests.length / 5;
        }
        if (rank) result.push({chapter,rank});
      }
      return result.sort((a,b) => b.rank - a.rank).map(r => r.chapter);
    }
    find.suggest = query => {
      const tokens = parts(query);
      const choices = tokens.length > 1 ? tokens.slice(0,6).filter(t=>t.length>1 && t.length<=30 && find(t).length) : [];
      return choices.length ? choices.slice(0,3).map(t=>/^[a-z]{2,3}$/.test(t)?t.toUpperCase():t) :
        ['单细胞 QC','空间图','配体受体'].filter(t=>rows.some(row=>row.chapter.id===preferred.get(normalize(t))));
    };
    return find;
  }
  function searchHints(host,input,find,matches) {
    const query = input.value.trim();
    const model = modelLink(query);
    if (matches.length && !model) return;
    const hints = document.createElement('div');
    hints.className = 'search-hints';
    if (model) {
      const a = document.createElement('a');
      a.textContent = 'AI 教材 · '+model.label+' ↗';
      a.href = 'https://haoyunli.github.io/deep-learning-atlas/#/lesson/'+model.id+'?animation=1';
      hints.append(a);
    } else {
      for (const suggestion of find.suggest(query)) {
        const b = document.createElement('button');
        b.type='button';
        b.textContent=suggestion;
        b.addEventListener('click',()=>{
          input.value=suggestion;
          input.focus({preventScroll:true});
          input.dispatchEvent(new Event('input',{bubbles:true}));
        });
        hints.append(b);
      }
    }
    host.append(hints);
  }
  root.BIOCS_SEARCH = { matches, normalize, chapterIndex, modelLink, searchHints, paperPart, isCoverage, isInstances };
})(typeof window !== 'undefined' ? window : globalThis);
