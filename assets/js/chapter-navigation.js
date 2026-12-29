/* Keep the continuous core, the regulation topic, and the course catalogue distinct. */
(() => {
  'use strict';
  const regulationIds = Object.freeze(['rb01','rb02','rb03','rb04','rb05','rb06','rb07','rb08']);
  const regulationLabs = Object.freeze({rb01:'models',rb02:'models',rb03:'lineage',rb04:'motif',rb05:'enhancer',rb06:'complex',rb07:'lr',rb08:'models',x06:'motif',x14:'lineage',l06:'lr'});
  function regulationHref(id, query, controls = false) {
    if (!Object.hasOwn(regulationLabs, id)) return '';
    const params = new URLSearchParams({from:id,q:query});
    if (controls) params.set('focus','parameters');
    const target = id==='x06' && /^(?:enhancers?|enhanse|增强子|顺式调控元件|cisregulatoryelement)$/i.test(
      String(query).normalize('NFKC').replace(/[\s_-]/g,'')
    ) ? 'enhancer' : regulationLabs[id];
    return 'regulation-lab.html?' + params + '#' + target;
  }
  const omicsLabs = Object.freeze({
    cb02:'alignment', cb07:'ora', om03:'alignment', om04:'normalization',
    om09:'ora', om10:'gsea', sc06:'pseudobulk', sc07:'gsea',
    sc08:'spatial', sc09:'spatial', sc10:'spatial', sc11:'spatial', sc12:'spatial'
  });
  function omicsHref(id, query) {
    if (!/^(cb|om|sc)\d+$/.test(id)) return '';
    const params = new URLSearchParams({from:id});
    if (query) params.set('q',query);
    return 'omics-workbench.html?' + params + '#' + (omicsLabs[id] || 'curriculum');
  }
  const papers = Object.freeze({
    sp08:{id:'omiclip',label:'OmiCLIP · 预测与独立验证'},
    s08:{id:'omiclip',label:'PathLUPI · 训练与推理',compare:'pathlupi'},
    sc09:{id:'enact',label:'ENACT 与 Bin2cell',compare:'bin2cell'},
    sc08:{id:'sthd',label:'STHD 与 Cellpose'},
    sc12:{id:'scdesign3',label:'scDesign3 与 CellPhoneDB'},
    sp03:{id:'sthd',label:'Cellpose 实例分割',compare:'cellpose'},
    rb07:{id:'scdesign3',label:'CellPhoneDB 亚基表达',compare:'cellphonedb'}
  });
  const boundaryQueries = new Set(['csgo','mesmer','全细胞分割','完整细胞分割','细胞边界','wholecellsegmentation','cellmask','细胞膜分割','tissuenet']);
  function boundaryCase(id,query) {
    return id==='sp03' && boundaryQueries.has(window.BIOCS_SEARCH?.normalize(query));
  }
  function paperHref(id, query = '') {
    if(boundaryCase(id,query)) {
      const opts = new URLSearchParams({case:'boundary',from:id,q:query});
      if (['mesmer','tissuenet'].includes(window.BIOCS_SEARCH.normalize(query))) opts.set('part','compare');
      return 'paper-lab.html?'+opts;
    }
    if(!Object.hasOwn(papers,id)) return '';
    const paper=papers[id];
    const params=new URLSearchParams({case:paper.id,from:id});
    if(query) params.set('q',query);
    const part = id === 'sp08' && window.BIOCS_SEARCH?.paperPart?.(query);
    if (part) params.set('part',part);
    if(paper.compare && (id!=='sc09'||window.BIOCS_SEARCH?.normalize(query)===paper.compare)) params.set('part','compare');
    return 'paper-lab.html?'+params;
  }
  const methodsTopics = Object.freeze({
    sc12:'deconvolution', sc13:'ambient', sc15:'graph', sc16:'integration',
    sc18:'abundance', sp01:'deconvolution', sp04:'graph', sp05:'graph',
    sp06:'graph', sp08:'validation'
  });
  function experimentHref(chapterId, title, search = '') {
    if (!Object.hasOwn(methodsTopics, chapterId)) return '';
    const params = new URLSearchParams({from:chapterId, title});
    if (search) params.set('q', search);
    return `singlecell-spatial-lab.html?${params}#${methodsTopics[chapterId]}`;
  }
  function experimentSource(params) {
    const id = params.get('from');
    if (!Object.hasOwn(methodsTopics, id)) return null;
    const reading = new URLSearchParams({focus:'methods'});
    const search = params.get('q');
    if (search) reading.set('q', search);
    return {
      title:params.get('title')?.slice(0,180) || id.toUpperCase(),
      href:`textbook.html?${reading}#${id}`
    };
  }
  function resolve(chapterId, coreIds, catalogueIds) {
    const inCore = coreIds.includes(chapterId);
    const inRegulation = !inCore && regulationIds.includes(chapterId) && catalogueIds.includes(chapterId);
    const kind = inCore ? 'core' : inRegulation ? 'regulation' : 'catalogue';
    const ids = inCore ? coreIds : inRegulation ? regulationIds.filter(id => catalogueIds.includes(id)) : catalogueIds;
    const index = ids.indexOf(chapterId);
    return { kind, ids, index, previousId: index > 0 ? ids[index - 1] : undefined,
      nextId: index >= 0 && index < ids.length - 1 ? ids[index + 1] : undefined };
  }
  function omitRepeatedOpening(html, repeatedText) {
    if (typeof html !== 'string' || typeof repeatedText !== 'string' || !repeatedText) return html;
    const opening = html.match(/^\s*<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/i);
    if (!opening || opening[1] !== repeatedText) return html;
    const remainder = html.slice(opening[0].length);
    const remainingWords = remainder.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]*>/g, '').trim();
    if (!remainingWords) return html;
    return remainder;
  }
  window.BIOCS_CHAPTER_NAV = Object.freeze({ regulationIds, regulationHref, omicsHref, papers, paperHref, boundaryCase, resolve, omitRepeatedOpening, experimentHref, experimentSource });
})();
