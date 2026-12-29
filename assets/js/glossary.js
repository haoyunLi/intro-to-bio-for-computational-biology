(() => {
  const glossary = window.BIOCS_GLOSSARY;
  const sources = window.BIOCS_SOURCES;
  const $ = selector => document.querySelector(selector);
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const all = [...glossary.entries.values()];
  const categories = ['基础对象','遗传信息','能量与代谢','细胞与疾病','免疫','肿瘤遗传','实验与数据'];
  const params = new URLSearchParams(location.search);
  $('#glossary-search').value = params.get('q') || '';
  const previous = history.state?.glossary;
  let browseAll = previous?.all === true;
  let limit = Number.isInteger(previous?.limit) ? Math.min(Math.max(previous.limit,60),Math.max(all.length,60)) : 60;
  let opened = new Set(Array.isArray(previous?.opened) ? previous.opened : []);
  const main = $('#glossary-list');
  function remember(url=location.href) {
    history.replaceState({...history.state, glossary:{all:browseAll,limit,opened:[...opened]}},'',url);
  }
  // A keyboard user can follow the link before the queued toggle event fires.
  // Capture the rendered state synchronously while the glossary still owns the history entry.
  main.addEventListener('click',event=>{
    if(!event.target.closest('a'))return;
    opened=new Set([...main.querySelectorAll('.glossary-entry[open]')].map(row=>row.dataset.entry));
    remember();
  },true);
  main.addEventListener('toggle', event=>{
    const row=event.target;
    if (!row.isConnected || !row.matches('.glossary-entry')) return;
    if(row.open) opened.add(row.dataset.entry); else opened.delete(row.dataset.entry);
    remember();
  },true);
  const match = window.BIOCS_SEARCH.matches;
  function priority(label,q) {
    const names={'糖酵解':'Glycolysis','糖异生':'Gluconeogenesis','发酵':'Fermentation','底物水平磷酸化':'Substrate-level phosphorylation','乳酸循环':'Cori cycle','氧化':'Oxidation','还原':'Reduction','代谢通量':'Metabolic flux','吉布斯自由能':'Gibbs free energy','自由能':'Gibbs free energy','δg':'Gibbs free energy','活化能':'Activation energy','反应耦联':'Reaction coupling','反应耦合':'Reaction coupling','化学平衡':'Equilibrium','三磷酸腺苷':'ATP','剪接体':'Spliceosome','异构体':'Isoform','剪接接头':'Splice junction','外显子纳入比例':'PSI','percentsplicedin':'PSI','基序':'Motif','序列基序':'Motif','占据':'Occupancy','顺式调控元件':'Cis-regulatory element','模板链':'Template strand','编码链':'Coding strand','新生rna':'Nascent RNA','操纵子':'Operon','启动子':'Promoter','前导链':'Leading strand','领先链':'Leading strand','后随链':'Lagging strand','滞后链':'Lagging strand','冈崎片段':'Okazaki fragment','复制叉':'Replication fork','染色质':'Chromatin','核小体':'Nucleosome','连接dna':'Linker DNA','连接区':'Linker DNA','超螺旋':'Supercoiling','转录因子':'Transcription factor', tf:'Transcription factor', '增强子':'Enhancer','去卷积':'Deconvolution', '单细胞':'Single-cell RNA sequencing'};
    if (names[window.BIOCS_SEARCH.normalize(q)]===label) return 4;
    if (window.BIOCS_SEARCH.normalize(label)===window.BIOCS_SEARCH.normalize(q)) return 3;
    if (window.BIOCS_SEARCH.normalize(label).startsWith(window.BIOCS_SEARCH.normalize(q))) return 2;
    return Number(match(label,q));
  }

  const item = entry => {
    const source = sources[entry.sourceKey];
    return `<details class="glossary-entry" data-entry="${escape(entry.label)}" ${opened.has(entry.label)?"open":""}><summary><b>${escape(entry.label)}</b><span>${entry.example ? '解释 · 例子 · 误区' : '简明释义'}</span></summary><div class="glossary-definition"><p>${escape(entry.simple)}</p>${entry.example ? `<p><strong>例如</strong> ${escape(entry.example)}</p>` : ''}${entry.caution ? `<p><strong>别误会</strong> ${escape(entry.caution)}</p>` : ''}<div><a href="textbook.html#${escape(entry.chapterId)}">去相关章节学习 →</a>${source ? `<a href="${escape(source[1])}" target="_blank" rel="noopener noreferrer">${escape(source[0])} ↗</a>` : ''}</div></div></details>`;
  };
  function render() {
    const query = $('#glossary-search').value.trim().toLocaleLowerCase();
    const selected = query ? all.filter(entry => window.BIOCS_SEARCH.matches([entry.label,entry.simple,entry.example,entry.caution].join(' '), query)).sort((a,b) => priority(b.label,query)-priority(a.label,query) || a.label.localeCompare(b.label,'en')) : browseAll ? all.slice().sort((a,b)=>a.label.localeCompare(b.label,'en')) : glossary.essentials.map(name => glossary.get(name));
    const visible = selected.slice(0, limit);
    const grouped = new Map();
    for (const entry of visible) {
      const category = query || browseAll ? '搜索结果' : entry.category;
      if (!grouped.has(category)) grouped.set(category, []);
      grouped.get(category).push(entry);
    }
    $('#glossary-list').innerHTML = selected.length ? [...grouped].sort((a,b)=>categories.indexOf(a[0])-categories.indexOf(b[0])).map(([category, entries])=>`<section class="glossary-group"><h3>${escape(category)}</h3><div>${entries.map(item).join('')}</div></section>`).join('') : `<p class="glossary-empty">没有这个词条。<a href="textbook.html?catalog=1&amp;q=${encodeURIComponent(query)}">用这个词搜教材 →</a></p>`;
    $('#glossary-status').textContent = query ? `找到 ${selected.length} 条；显示 ${visible.length} 条。` : browseAll ? `全部 ${all.length} 条；显示 ${visible.length} 条。` : `${all.length} 个可搜索术语；先展示 ${visible.length} 个核心概念。`;
    $('#glossary-results-title').textContent = query ? `“${$('#glossary-search').value.trim()}”的搜索结果` : browseAll ? '全部术语' : '先认识这些核心概念';
    $('#glossary-more').hidden = visible.length >= selected.length;
    $('#glossary-browse-all').hidden = Boolean(query) || browseAll;
    const nextUrl = new URL(location.href);
    if (query) nextUrl.searchParams.set('q', $('#glossary-search').value.trim()); else nextUrl.searchParams.delete('q');
    remember(nextUrl);
  }
  $('#glossary-form').addEventListener('submit', event => {
    event.preventDefault();
    const first=main.querySelector('summary,a');
    first?.focus({preventScroll:true});
    first?.scrollIntoView({behavior:'instant',block:'center'});
  });
  $('#glossary-search').addEventListener('input', () => {limit = 60; opened.clear(); render();});
  $('#glossary-browse-all').addEventListener('click', () => {browseAll = true; limit = 60; render();});
  $('#glossary-more').addEventListener('click', () => {
    const previousCount=main.querySelectorAll('.glossary-entry').length;
    limit += 60; render();
    const firstAdded=main.querySelectorAll('.glossary-entry summary')[previousCount];
    firstAdded?.focus({preventScroll:true});
    firstAdded?.scrollIntoView({behavior:'instant',block:'center'});
  });
  render();
})();
