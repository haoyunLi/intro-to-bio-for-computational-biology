(() => {
  const data = window.BIOCS_UIUC;
  const guided = window.BIOCS_GUIDED_PATH;
  const courses = window.BIOCS_BOOK;
  const byCode = new Map(courses.map(course => [course.code, course]));
  const byChapter = new Map(courses.flatMap(course => course.chapters.map(chapter => [chapter.id, chapter])));
  const readProgress = () => {
    try {
      const ids = JSON.parse(localStorage.getItem('biocs-textbook-progress-v1') || '[]');
      return new Set(Array.isArray(ids) ? ids.filter(id => byChapter.has(id)) : []);
    }
    catch (_) { return new Set(); }
  };
  let completed = readProgress();
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  let activeTrack = 'genetics';

  function chapterLinks(ids) {
    return ids.filter(id => byChapter.has(id)).map(id => `<a href="textbook.html#${escape(id)}" class="${completed.has(id) ? 'is-complete' : ''}"><b>${escape(id.toUpperCase())}</b><span>${escape(byChapter.get(id).title)}</span></a>`).join('');
  }

  function renderGuided() {
    const done = guided.ids.filter(id => completed.has(id)).length;
    const nextId = guided.ids.find(id => !completed.has(id));
    const next = nextId && guided.unitByChapter[nextId];
    const target = nextId ? `textbook.html#${escape(nextId)}` : 'project-lab.html';
    const step = guided.ids.indexOf(nextId) + 1;
    const label = nextId ? `第 ${step} 课 · ${escape(byChapter.get(nextId)?.title || nextId)} →` : '主线完成 · 去 Project Lab 综合练习 →';
    document.querySelector('#guided-progress').textContent = `主线已完成 ${done} / ${guided.ids.length} 步`;
    document.querySelector('#guided-next').href = target;
    document.querySelector('#guided-next').innerHTML = label;
    const hero = document.querySelector('#hero-resume');
    hero.href = target;
    hero.textContent = !nextId ? '去做综合案例 →' : step === 1 ? '第 1 课 · 认识细胞与组织 →' : `继续主线 · 第 ${step} 课 →`;
    document.querySelector('#guided-units').innerHTML = guided.units.map((unit, index) => {
      const unitDone = unit.core.filter(id => completed.has(id)).length;
      const isCurrent = next?.unit.id === unit.id;
      return `<details class="guided-unit" id="unit-${escape(unit.id)}" ${isCurrent || (!nextId && index === guided.units.length - 1) ? 'open' : ''}>
        <summary><span class="guided-unit-number">${String(index + 1).padStart(2, '0')}</span><span class="guided-unit-heading"><strong>${escape(unit.title)}</strong><small>${escape(unit.question)}</small></span><span class="guided-unit-progress">${unitDone} / ${unit.core.length}</span></summary>
        <div class="guided-unit-body"><p class="guided-outcome">学完后：${escape(unit.outcome)}</p><ol>${unit.core.map((id, step) => `<li class="${completed.has(id) ? 'is-complete' : ''} ${id === nextId ? 'is-next' : ''}"><a href="textbook.html#${escape(id)}"><span>${String(step + 1).padStart(2, '0')}</span><b>${escape(byChapter.get(id)?.title || id)}</b>${id === nextId ? '<em>下一步</em>' : ''}</a></li>`).join('')}</ol><p class="guided-bridge">${escape(unit.bridge)}</p><div class="guided-apply"><b>换成自己的数据</b><p>${escape(unit.transfer[0])}</p><a href="${escape(unit.transfer[1])}">打开项目工作页 →</a></div><div class="guided-unit-more"><p><b>需要更深时再读</b> ${unit.explore.map(id => `<a href="textbook.html#${escape(id)}">${escape(byChapter.get(id)?.title || id)}</a>`).join(' · ')}</p><a class="guided-practice" href="${escape(unit.practice[0])}">${escape(unit.practice[1])} ↗</a></div></div>
      </details>`;
    }).join('');
  }

  function renderTracks() {
    document.querySelector('#track-switch').innerHTML = data.tracks.map(track => `<button type="button" data-track="${escape(track.id)}" aria-pressed="${track.id === activeTrack}">${escape(track.label)}</button>`).join('');
    const track = data.tracks.find(item => item.id === activeTrack);
    const remaining=track.chapters.slice(6);
    document.querySelector('#track-summary').innerHTML = `<div><h3>${escape(track.title)}</h3><p>${escape(track.description)}</p></div><div class="track-chapters"><div class="track-preview">${chapterLinks(track.chapters.slice(0,6))}</div>${remaining.length?`<details class="track-more"><summary>查看其余 ${remaining.length} 章</summary><div>${chapterLinks(remaining)}</div></details>`:''}</div>`;
  }

  function renderStages() {
    document.querySelector('#stage-list').innerHTML = data.stages.map((stage, index) => {
      const stageCourses = stage.courseCodes.map(code => byCode.get(code)).filter(Boolean);
      const chapters = stageCourses.flatMap(course => course.chapters);
      const done = chapters.filter(chapter => completed.has(chapter.id)).length;
      return `<article class="stage" data-stage="${escape(stage.id)}">
        <div class="stage-index"><b>${String(index + 1).padStart(2, '0')}</b><span>${escape(stage.year)}</span></div>
        <header><span>${escape(stage.short)}</span><h3>${escape(stage.title)}</h3><p>${escape(stage.description)}</p><div class="official-codes">${stage.official.map(code => `<b>${escape(code)}</b>`).join('')}</div></header>
        <div class="stage-content">
          <div class="stage-progress"><span style="width:${chapters.length ? done / chapters.length * 100 : 0}%"></span></div>
          <small>${done} / ${chapters.length} chapters complete</small>
          <ul>${stageCourses.map(course => `<li><a href="textbook.html#${escape(course.chapters[0].id)}"><span>COURSE ${escape(course.code)}</span><b>${escape(course.title)}</b><small>${course.chapters.length} chapters →</small></a></li>`).join('')}</ul>
        </div>
      </article>`;
    }).join('');
  }

  function renderAdvanced() {
    document.querySelector('#advanced-grid').innerHTML = data.advancedClusters.map((cluster, index) => `<article><span>${String(index + 1).padStart(2, '0')} · ${escape(cluster.courses)}</span><h3>${escape(cluster.title)}</h3><p>${escape(cluster.description)}</p><div>${cluster.chapters.slice(0, 5).map(id => `<a href="textbook.html#${escape(id)}">${escape(id.toUpperCase())}</a>`).join('')}</div></article>`).join('');
  }

  function renderSupport() {
    document.querySelector('#support-list').innerHTML = data.supporting.map((item, index) => `<article><b>${String(index + 1).padStart(2, '0')}</b><div><h3>${escape(item[0])}</h3><span>${escape(item[1])}</span><p>${escape(item[2])}</p></div></article>`).join('');
  }

  function renderSources() {
    const labels = {mcb:'MCB BSLAS', mcbds:'MCB + Data Science', ib:'Integrative Biology', advanced:'Advanced MCB Courses', mcb354:'MCB 354 Syllabus', mcb408:'MCB 408 Syllabus', mcb364:'MCB 364 Lab Syllabus', biop401:'BIOP 401 Syllabus', mcb438:'MCB 438 Virology Syllabus', mcb466:'MCB 466 Pharmacology Syllabus', biology:'Choosing Your Major'};
    document.querySelector('#official-links').innerHTML = Object.entries(data.sources).map(([key, url]) => `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(labels[key])} ↗</a>`).join('');
  }

  document.querySelector('#track-switch').addEventListener('click', event => {
    const button = event.target.closest('button[data-track]');
    if (!button) return;
    activeTrack = button.dataset.track;
    renderTracks();
    document.querySelector('#track-summary').animate([{opacity:.35,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}], {duration:220,easing:'ease-out'});
  });

  const finder = document.querySelector('#path-finder');
  const field = document.querySelector('#path-search');
  const hits = document.querySelector('#path-results');
  const recent = document.querySelector('#recent-chapter');
  const pending = document.querySelector('#pending-review');
  let queue;
  let find;
  function showRecent() {
    let id;
    try { id = localStorage.getItem('biocs-recent-chapter-v1'); } catch (_) {}
    let last;
    try { last = JSON.parse(sessionStorage.getItem('biocs-reading-v1')); } catch (_) {}
    if (byChapter.has(last?.id)) id = last.id;
    const chapter = byChapter.get(id);
    recent.hidden = !chapter || Boolean(field.value.trim());
    if (pending && window.BIOCS_REVIEW) {
      queue ??= window.BIOCS_REVIEW.list(courses);
      pending.hidden = !queue.length || Boolean(field.value.trim());
      if (!pending.hidden) {
        const first=queue[0].id;
        const label=first==='d01-design'?'D01 批次混杂题组':first.toUpperCase()+' 短答';
        const q=typeof last?.q==='string' && last.id===(first==='d01-design'?'d01':first) ? last.q : '';
        pending.href = window.BIOCS_REVIEW.href(first,q);
        pending.textContent = '待复习 '+queue.length+' 项 · 从 '+label+' 开始 →';
      }
    }
    if (chapter) {
      const params = new URLSearchParams();
      let suffix='';
      if (last?.id===id) {
        if (typeof last.q==='string' && last.q) params.set('q',last.q);
        if (typeof last.section==='string' && last.section) {
          params.set('focus',last.section);
          const step=last.section.match(/^step-[a-z0-9]+-(\d+)$/);
          if (step) suffix=' · 第 '+step[1]+' 节';
          else if (last.section==='observation-scales') suffix=' · 四个尺度';
          else if (last.section==='tca-balance') suffix=' · 比较两种起点';
          else if (last.section==='glucose-split') suffix=' · 追踪六个碳';
          else if (last.section==='lactate-balance') suffix=' · 比较两个终点';
          else if (last.section==='electron-transfer') suffix=' · 追踪电子';
          else if (last.section==='pool-balance') suffix=' · 比较库存和通量';
          else if (last.section==='reaction-direction') suffix=' · 判断反应方向';
          else if (last.section==='energy-coupling') suffix=' · 计算耦合';
          else if (last.section==='exon-path') suffix=' · 判断剪接路径';
          else if (last.section==='psi-counts') suffix=' · 计算 PSI';
          else if (last.section==='tf-evidence') suffix=' · 比较 TF 证据';
          else if (last.section==='target-evidence') suffix=' · 比较候选基因';
          else if (last.section==='transcript-direction') suffix=' · 判断模板链';
          else if (last.section==='rna-balance') suffix=' · 比较 RNA 数量';
          else if (last.section==='fork-choice') suffix=' · 比较左右复制叉';
          else if (last.section==='copy-timing') suffix=' · 数 DNA 份数';
          else if (last.section==='packing-compare') suffix=' · 数核小体与连接区';
          else if (last.section==='peak-mix') suffix=' · 改变细胞比例';
          else if (last.section==='methyl-compare') suffix=' · 对照甲基化和 RNA';
          else if (last.section==='read-frame') suffix=' · 对照阅读框';
          else if (last.section==='chapter-motion') suffix=' · 继续看动图';
          else if (last.section==='isoform-mix') suffix=' · 比较转录本';
          else if (last.section==='read-template') suffix=' · 逐列读模板';
          else if (last.section==='read-layers') suffix=' · 判断蛋白信号';
          else if (last.section==='gene-length') suffix=' · 三种长度';
          else if (last.section==='strand-reading') suffix=' · 双链方向';
          else if (last.section==='net-flow') suffix=' · 净移动';
          else if (last.section==='energy-gap') suffix=' · 反应能垒';
          else if (last.section==='rate-curve') suffix=' · 饱和曲线';
          else if (last.section==='cell-ruler') suffix=' · 红细胞标尺';
          else if (last.section==='bulk-mean') suffix=' · 比较样本';
          else if (last.section==='bilayer') suffix=' · 磷脂双层';
          else if (last.section==='chapter-check') suffix=' · 本章试答';
          else if (last.section==='design-quiz') suffix=' · 批次混杂题组';
          else if (/^design-q-[123]$/.test(last.section)) suffix=' · 批次混杂第 '+last.section.slice(-1)+' 题';
          else suffix=' · 实验';
        }
      }
      recent.href = 'textbook.html'+(params.size?'?'+params:'')+'#'+chapter.id;
      recent.textContent = '接着读 · '+chapter.title+suffix+' →';
    }
  }
  function firstAction(chapter,query) {
    if(chapter.id==='x05'){
      const balance=['新生rna','nascentrna','rna降解','rna稳态','steadystaterna'].includes(window.BIOCS_SEARCH.normalize(query));
      const focus=balance?'rna-balance':'transcript-direction';
      return [balance?'比数量':'找模板','textbook.html?'+new URLSearchParams({q:query,focus})+'#x05'];
    }
    const nav=window.BIOCS_CHAPTER_NAV;
    if (chapter.id === 'sp03' && window.BIOCS_SEARCH.isInstances?.(query))
      return ['切边界','textbook.html?'+new URLSearchParams({q:query,focus:'instances'})+'#sp03'];
    if (chapter.id === 'sc17')
      return ['比距离','textbook.html?'+new URLSearchParams({q:query,focus:'reference'})+'#sc17'];
    if (chapter.id === 'sp08' && window.BIOCS_SEARCH.isCoverage?.(query))
      return ['调阈值','textbook.html?'+new URLSearchParams({q:query,focus:'coverage'})+'#sp08'];
    const part = chapter.id === 'sp08' && window.BIOCS_SEARCH.paperPart?.(query);
    if (part) return [part === 'donor' ? '比较误差' : '交换 RNA',nav.paperHref(chapter.id,query)];
    if(nav.boundaryCase(chapter.id,query) || nav.papers[chapter.id] && ['omiclip','跨模态检索','loki','lokipredex','lokiretrieve','pathlupi','空间表达预测','特权信息','enact','bin2cell','sthd','cellpose','scdesign3','cellphonedb','空间分型','模拟单细胞'].includes(window.BIOCS_SEARCH.normalize(query)))
      return ['论文实验',nav.paperHref(chapter.id,query)];
    const lab=nav.experimentHref(chapter.id,chapter.title,query) || nav.regulationHref(chapter.id,query,true);
    if (lab) return ['调参数',lab];
    const omics = nav.omicsHref(chapter.id,query);
    if (omics && !omics.endsWith('#curriculum') && !['sc09','sc06'].includes(chapter.id)) return ['调参数',omics];
    const focus = chapter.id==='sc09' ? 'bin-counts' : chapter.id==='d01' ? 'batch-design-exercise' :
      ['r03','k07','sc06'].includes(chapter.id) ? 'composition' : 'chapter-check';
    return [focus==='chapter-check'?'试答':'做实验','textbook.html?'+new URLSearchParams({q:query,focus})+'#'+chapter.id];
  }
  function updateFinder() {
    const query = field.value.trim();
    showRecent();
    hits.hidden = !query;
    if (!query) { hits.replaceChildren(); return; }
    find ||= window.BIOCS_SEARCH.chapterIndex(courses);
    const matches = find(query);
    const url = 'textbook.html?q='+encodeURIComponent(query);
    const caption = window.BIOCS_SEARCH.modelLink(query) ? '先学 Spatial graph，再看模型传播' : '找到 '+matches.length+' 章';
    hits.innerHTML = matches.length ?
      '<p role="status">'+caption+'</p>'+matches.slice(0,3).map((ch,i) => {
        const link='<a href="'+url+'#'+escape(ch.id)+'"><b>'+escape(ch.id.toUpperCase())+'</b>'+escape(ch.title)+'</a>';
        if (i) return link;
        const [label,href]=firstAction(ch,query);
        return '<div class="path-best">'+link+'<a class="path-try" href="'+escape(href)+'" aria-label="'+label+' · '+escape(ch.title)+'">'+label+' →</a></div>';
      }).join('')+
      (matches.length>3 ? '<a href="'+url+'&amp;catalog=1#'+escape(matches[0].id)+'">查看全部结果 →</a>' : '') :
      '<p role="status">没有匹配的章节。换个词再试试。</p>';
    window.BIOCS_SEARCH.searchHints(hits,field,find,matches);
    if (!matches.length) hits.insertAdjacentHTML('beforeend','<a href="glossary.html?q='+encodeURIComponent(query)+'">查术语解释 →</a>');
  }
  field.addEventListener('input',updateFinder);
  field.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.isComposing){ field.value=''; updateFinder(); }
  });
  finder.addEventListener('submit',e=>{
    e.preventDefault();
    updateFinder();
    if (!field.value.trim()) { location.href='textbook.html?catalog=1'; return; }
    const first = hits.querySelector('a');
    if (first) first.click();
  });
  function refreshHome() {
    queue = undefined;
    const fresh = readProgress();
    if (completed.size !== fresh.size || [...fresh].some(id=>!completed.has(id))) {
      const expanded = [...document.querySelectorAll('.guided-unit[open],.track-more[open]')];
      const focused = document.activeElement;
      const root = focused?.closest('#guided-units,#track-summary,#track-switch,#stage-list');
      const target = root && Array.from(root.querySelectorAll('button,a,summary')).indexOf(focused);
      completed = fresh;
      renderGuided(); renderTracks(); renderStages();
      for (const details of expanded) {
        const replacement = details.id ? document.getElementById(details.id) : document.querySelector('.track-more');
        if (replacement) replacement.open = true;
      }
      if (root && target >= 0) root.querySelectorAll('button,a,summary')[target]?.focus({preventScroll:true});
    }
    showRecent();
  }
  window.addEventListener('pageshow', () => {refreshHome(); updateFinder();});
  window.addEventListener('storage', e => {
    if (e.key === 'biocs-textbook-progress-v1' || e.key === null) refreshHome();
    else if (e.key === 'biocs-recent-chapter-v1') showRecent();
    else if (e.key?.startsWith('biocs-review-v1:')) {queue = undefined; showRecent();}
  });
  updateFinder();
  renderGuided();
  renderTracks();
  renderStages();
  renderAdvanced();
  renderSupport();
  renderSources();
  finder.dispatchEvent(new Event('catalog-ready'));
})();
