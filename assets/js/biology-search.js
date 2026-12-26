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
        const rank = normalize(chapter.id) === q ? 6 : normalize(chapter.title) === q ? 5 :
          matches(chapter.title,query) ? 4 : matches(names,query) ? 3 :
          matches(subtitle,query) ? 2 : matches(body,query) || matches(chapter.id,query) ? 1 : 0;
        if (rank) result.push({chapter,rank});
      }
      return result.sort((a,b) => b.rank - a.rank).map(r => r.chapter);
    };
  }
  root.BIOCS_SEARCH = { matches, normalize, chapterIndex };
})(typeof window !== 'undefined' ? window : globalThis);
