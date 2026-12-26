/* Search spelling bridges; displayed scientific names remain unchanged. */
(function (root) {
  'use strict';
  const normalize = value => String(value ?? '').normalize('NFKC').toLocaleLowerCase().replace(/[\s\-–—_/]+/g, '');
  const aliases = {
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
    scrna: ['scRNA-seq'],
    scrnaseq: ['single-cell RNA sequencing'],
    snrna: ['single nucleus RNA-seq'],
    '细胞通讯': ['cell communication', 'ligand receptor']
  };
  function matches(text, query) {
    const needle = normalize(query);
    if (!needle) return true;
    const haystack = normalize(text);
    const alternatives = aliases[needle];
    if (Object.hasOwn(aliases, needle) && alternatives.some(value => haystack.includes(normalize(value)))) return true;
    if (needle.length <= 3 && /^[a-z]+$/.test(needle))
      return new RegExp(`(^|[^a-z0-9])${needle}([^a-z0-9]|$)`, 'i').test(String(text));
    return haystack.includes(needle);
  }
  // Exact study questions go to the chapter that teaches the method.
  // Keep the rest of the matches, including incidental mentions, below it.
  const starters = {
    sp08:['OmiCLIP','跨模态检索','Loki','Loki PredEx','Loki Retrieve','空间表达预测'],
    s08:['PathLUPI','特权信息'],
    sc01:['单细胞测序','单细胞转录组','scRNA','scRNA-seq','单细胞RNA测序'],
    sc02:['单细胞质控','scRNA质控','single-cell QC'],
    sc04:['降维聚类','单细胞聚类','Leiden'],
    sc05:['细胞注释','细胞类型注释','细胞类型','cell type'],
    sc06:['伪批量','pseudo-bulk','单细胞差异表达'],
    sc07:['通路评分','pathway score'],
    sc08:['STHD','空间分型','空间转录组','空间转录组学','spatial transcriptomics'],
    sc09:['ENACT','Bin2cell','归属不确定性','细胞分配','空间分配','bin-to-cell','bin-to-cell assignment','bin 归属','assignment uncertainty'],
    sc12:['scDesign3','模拟单细胞'],
    sc14:['双细胞','doublet'],
    sc16:['批次校正','batch correction','整合','Harmony'],
    sc19:['拟时序','pseudotime'],
    sp03:['Cellpose','转录本分配','细胞分割','segmentation'],
    sp04:['空间图','空间建图','Spatial graph','图神经网络','GNN'],
    sp07:['空间通讯','空间细胞通讯'],
    d01:['批次效应','batch effect','实验设计','生物学重复'],
    d04:['差异表达','差异表达分析','RNA-seq'],
    om04:['TMM','size factor'],
    om09:['过度富集分析','ORA'],
    om10:['富集分析','基因集富集分析','GSEA'],
    q05:['测序深度'],
    rb01:['体内','体外','in vivo','in vitro'],
    rb03:['体细胞突变','生殖系突变','germline','somatic'],
    rb04:['TF活性','转录因子活性'],
    rb05:['增强子靶基因','enhancer gene'],
    rb07:['CellPhoneDB','LR','配体受体','ligand receptor'],
    x06:['TF','转录因子','enhancer','增强子']
  };
  const preferred = new Map(Object.entries(starters).flatMap(([id, queries]) =>
    queries.map(q => [normalize(q), id])));
  // Both the home finder and the full table of contents use the same ordering.
  function chapterIndex(courses) {
    const rows = courses.flatMap(course => course.chapters.map(ch => {
      const names = (ch.terms || []).map(t => t[0]).join(' ');
      const body = [course.title, ch.intro, ch.core, ...(ch.intuition || root.BIOCS_INTUITION?.[ch.id] || []),
        ...ch.sections.map(s => s[0]+' '+s[1]), ...(ch.terms||[]).map(t => t[1])].join(' ').replace(/<[^>]+>/g,' ');
      return {chapter:ch, names, body, subtitle:ch.subtitle || ''};
    }));
    return query => {
      const q = normalize(query);
      if (!q) return [];
      const result = [];
      for (const {chapter, names, body, subtitle} of rows) {
        const rank = normalize(chapter.id) === q ? 7 : preferred.get(q) === chapter.id ? 6 : normalize(chapter.title) === q ? 5 :
          matches(chapter.title,query) ? 4 : matches(names,query) ? 3 :
          matches(subtitle,query) ? 2 : matches(body,query) || matches(chapter.id,query) ? 1 : 0;
        if (rank) result.push({chapter,rank});
      }
      return result.sort((a,b) => b.rank - a.rank).map(r => r.chapter);
    };
  }
  root.BIOCS_SEARCH = { matches, normalize, chapterIndex };
})(typeof window !== 'undefined' ? window : globalThis);
