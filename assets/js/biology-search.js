/* Search spelling bridges; displayed scientific names remain unchanged. */
(function (root) {
  'use strict';
  const normalize = value => String(value ?? '').normalize('NFKC').toLocaleLowerCase().replace(/[\s\-–—_/]+/g, '');
  const aliases = {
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
    '配体受体': ['ligand receptor']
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
  root.BIOCS_SEARCH = { matches, normalize };
})(typeof window !== 'undefined' ? window : globalThis);
