(() => {
  const courses = window.BIOCS_BOOK;
  const sources = window.BIOCS_SOURCES;
  const uiuc = window.BIOCS_UIUC;
  const guided = window.BIOCS_GUIDED_PATH;
  const glossary = window.BIOCS_GLOSSARY;
  const chapters = courses.flatMap(course => course.chapters.map((chapter, index) => ({...chapter, course, index})));
  const allChapterIds = chapters.map(chapter => chapter.id);
  const navigationFor = id => window.BIOCS_CHAPTER_NAV.resolve(id, guided.ids, allChapterIds);
  const byId = new Map(chapters.map(ch => [ch.id, ch]));
  const state = {active: chapters[0]?.id, completed: new Set()};
  const key = 'biocs-textbook-progress-v1';
  const $ = selector => document.querySelector(selector);
  const chapterSearch = $('#chapter-search');
  const readingParams = new URLSearchParams(location.search);
  const enteringReview = readingParams.get('review') === '1' && byId.has(location.hash.slice(1));
  const figureSteps = {
    rna:'m03-1', depth:'k04-2', replicate:'d01-6',
    umi:'sc01-1', weight:'sc09-1', radius:'sp04-1'
  };
  function figurePracticeReturn(id) {
    const key = history.state?.figurePractice || readingParams.get('practice');
    if (!Object.hasOwn(figureSteps,key) || !figureSteps[key].startsWith(id+'-')) return;
    const step = 'step-'+figureSteps[key];
    if (!history.state?.figurePractice && readingParams.get('focus') !== step) return;
    const anchor = document.getElementById(step);
    if (!anchor) return;
    history.replaceState({...history.state,reviewChapter:id,figurePractice:key},'');
    const link=document.createElement('a');
    link.dataset.evidenceReturn='';
    link.href='evidence-practice.html#'+key;
    link.textContent='← 回到读图自测';
    anchor.prepend(link);
    anchor.append(link.cloneNode(true));
    return step;
  }
  let review, response, disposePractice;
  function chapterPractice(id) {
    if (id==='sp03' && window.BIOCS_INSTANCES)
      return {section:'instances', title:'instances-title', className:'pq-lab', label:'实例匹配 PQ', mount:host=>window.BIOCS_INSTANCES.mountInstances(host,'bio',rememberChapter)};
    if (id==='sp08' && window.BIOCS_COVERAGE)
      return {section:'coverage', title:'rc-title', className:'rc-lab', label:'拒答阈值', mount:host=>window.BIOCS_COVERAGE.mountCoverage(host,'bio')};
    if (id==='sc17' && window.BIOCS_REFERENCE)
      return {section:'reference', title:'reference-title', className:'reference-lab', label:'对比距离', mount:window.BIOCS_REFERENCE.mountReference};
  }
  const currentSection = () => history.state?.readingSection || '';
  const designSection = section => /^design-(quiz|evidence|q-[123])$/.test(section);
  const instancePart = section => ['instances-pairs','instances-rna','instances-quiz'].includes(section);
  const modelChapters = {'tca-balance':'a05','glucose-split':'a03','lactate-balance':'a03','electron-transfer':'a02','pool-balance':'a02','reaction-direction':'a01','energy-coupling':'a01','exon-path':'x08','psi-counts':'x08','tf-evidence':'x06','target-evidence':'x06','transcript-direction':'x05','rna-balance':'x05','fork-choice':'x02','copy-timing':'x02','packing-compare':'x01','peak-mix':'x01','methyl-compare':'m06','read-frame':'m05','isoform-mix':'m04','read-template':'m03','read-layers':'m02','gene-length':'g02','strand-reading':'g01','net-flow':'c01','cell-ruler':'b05','bulk-mean':'b05','energy-gap':'b04','rate-curve':'b04'};
  const canResume = (section,id) => section==='chapter-motion' || (modelChapters[section]===id) || (id==='b03' && section==='bilayer') || (id==='b01' && section==='observation-scales') || (id==='sp03' && instancePart(section)) || (!!section && section===chapterPractice(id)?.section) || (id==='sc17' && section==='reference-transfer') || (id==='d01' && designSection(section)) || ['chapter-check','composition','bin-counts','batch-design-exercise','chapter-method-link','chapter-regulation-link','chapter-omics-link','chapter-paper-link'].includes(section)
    || (typeof section==='string' && section.startsWith('step-'+id+'-') && /^step-[a-z0-9]+-\d+$/.test(section));
  const resumingFromExperiment = readingParams.get('focus') === 'methods';
  chapterSearch.value = history.state?.chapterSearch ?? readingParams.get('q') ?? '';
  const chapterNav = window.BIOCS_CHAPTER_NAV;
  const escape = s => String(s ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const sourceLink = key => {
    const source = sources[key];
    return source ? `<a href="${escape(source[1])}" target="_blank" rel="noopener noreferrer">${escape(source[0])} ↗</a>` : '';
  };
  const progress = window.BIOCS_PROGRESS(key, byId, (completed, unsaved) => {
    state.completed = completed;
    renderProgress();
    // Update only the badges. Keep expanded units, search and keyboard focus.
    for (const a of document.querySelectorAll('#book-toc a[href^="#"]')) {
      a.classList.toggle('is-complete', completed.has(a.hash.slice(1)));
    }
    document.querySelectorAll('.toc-guided-unit summary small').forEach((badge, i) => {
      const ids = guided.units[i].core;
      badge.textContent = ids.filter(id=>completed.has(id)).length + '/' + ids.length;
    });
    $('#progress-warning').hidden = !unsaved;
  });
  state.completed = progress.initial;
  let findChapters;
  function renderToc(query = '') {
    const term = query.trim();
    if (term) {
      findChapters ||= window.BIOCS_SEARCH.chapterIndex(courses);
      const hits = findChapters(term);
      const rows = hits.map(ch => `<a href="#${escape(ch.id)}" data-id="${escape(ch.id)}" ${ch.id===state.active?'aria-current="page"':''} class="${state.completed.has(ch.id)?'is-complete':''}"><b>${escape(ch.id.toUpperCase())}</b><span>${escape(ch.title)}</span></a>`).join('');
      $('#book-toc').innerHTML = `<section class="toc-course toc-hits">${rows || '<p class="toc-empty">没有匹配的章节。换个词再试试。</p>'}</section>`;
      $('#search-status').textContent = window.BIOCS_SEARCH.modelLink(term) ?
        '先学 Spatial graph，再看模型传播' : `找到 ${hits.length} 章 · 章号和标题优先`;
      window.BIOCS_SEARCH.searchHints($('#book-toc'),chapterSearch,findChapters,hits);
      $('.sidebar-glossary-link').href = 'glossary.html?q='+encodeURIComponent(term);
      return;
    }
    $('.sidebar-glossary-link').href = 'glossary.html';
    const renderCourse = course => {
      const matches = course.chapters;
      if (!matches.length) return '';
      return `<section class="toc-course"><h2><span>${escape(course.code)}</span>${escape(course.title)}</h2>${matches.map(ch => `<a href="#${escape(ch.id)}" data-id="${escape(ch.id)}" ${ch.id===state.active?'aria-current="page"':''} class="${state.completed.has(ch.id)?'is-complete':''}"><b>${escape(ch.id.toUpperCase())}</b><span>${escape(ch.title)}</span></a>`).join('')}</section>`;
    };
    const library = uiuc.stages.map((stage,index) => {
      const contents=stage.courseCodes.map(code=>courses.find(course=>course.code===code)).filter(Boolean).map(renderCourse).join('');
      if(!contents)return '';
      return `<section class="toc-stage"><header><b>${String(index+1).padStart(2,'0')}</b><span>${escape(stage.year)} · ${escape(stage.short)}</span></header>${contents}</section>`;
    }).join('');
    const currentUnit = guided.unitByChapter[state.active]?.unit.id;
    const main = guided.units.map((unit, index) => `<details class="toc-guided-unit" ${unit.id === currentUnit ? 'open' : ''}><summary><b>${String(index+1).padStart(2,'0')}</b>${escape(unit.title)}<small>${unit.core.filter(id=>state.completed.has(id)).length}/${unit.core.length}</small></summary><div>${unit.core.map(id=>`<a href="#${escape(id)}" ${id===state.active?'aria-current="page"':''} class="${state.completed.has(id)?'is-complete':''}">${escape(byId.get(id)?.title || id)}</a>`).join('')}</div></details>`).join('');
    $('#book-toc').innerHTML = `<div class="toc-guided"><h2>连续学习主线</h2>${main}</div><details class="toc-library" ${currentUnit?'':'open'}><summary>按课程查全部 ${chapters.length} 章</summary>${library}</details>`;
    $('#search-status').textContent = `主线 ${guided.ids.length} 步 · 全站 ${chapters.length} 章`;
  }
  function renderCurriculum() {
    $('#curriculum-tracks').innerHTML=uiuc.tracks.map(track=>`<section><span>${escape(track.label)}</span><h3>${escape(track.title)}</h3><p>${escape(track.description)}</p><div>${track.chapters.map(id=>`<a href="#${id}">${id.toUpperCase()}</a>`).join('')}</div></section>`).join('');
    $('#curriculum-grid').innerHTML = uiuc.stages.map((stage,index)=>`<section class="curriculum-stage"><header><b>${String(index+1).padStart(2,'0')}</b><div><span>${escape(stage.year)} · ${escape(stage.official.join(' + '))}</span><h3>${escape(stage.title)}</h3><p>${escape(stage.description)}</p></div></header>${stage.courseCodes.map(code=>courses.find(course=>course.code===code)).filter(Boolean).map(course => `<section class="curriculum-course"><div><h3><span>COURSE ${escape(course.code)} · ${course.chapters.length} CHAPTERS</span>${escape(course.title)}</h3><p>${escape(course.description)}</p></div><ul>${course.chapters.map(ch => `<li><a href="#${escape(ch.id)}">${escape(ch.id.toUpperCase())} · ${escape(ch.title)}</a></li>`).join('')}</ul></section>`).join('')}</section>`).join('');
    $('#book-scope').textContent=`先学 ${guided.ids.length} 步主线，再按需查 ${chapters.length - guided.ids.length} 章拓展。`;
  }
  function renderProgress() {
    const mainDone=guided.ids.filter(id=>state.completed.has(id)).length;
    $('#book-progress-fill').style.width = `${mainDone / guided.ids.length * 100}%`;
    $('#book-progress-label').textContent = `主线已读 ${mainDone} / ${guided.ids.length} · 全站已读 ${state.completed.size} / ${chapters.length}`;
    $('#mark-chapter').setAttribute('aria-pressed', String(state.completed.has(state.active)));
    $('#mark-chapter').classList.toggle('done', state.completed.has(state.active));
    $('#mark-chapter').textContent = state.completed.has(state.active) ? '已读 · 撤销标记' : '标记本章已读';
  }
  function markInlineTerms(chapter) {
    const candidates = new Map();
    const title = `${chapter.title} ${chapter.subtitle}`.toLocaleLowerCase();
    const aliases = {'Tumor purity':['purity'],'Copy number':['copy number']};
    const add = (name, extra = []) => {
      const entry = glossary.get(name);
      if (entry && !candidates.has(glossary.normalized(entry.label))) candidates.set(glossary.normalized(entry.label), {entry, patterns:[entry.label,...extra]});
    };
    for (const term of chapter.terms || []) add(term[0]);
    for (const name of glossary.essentials) {
      const extra = aliases[name] || [];
      if ([name,...extra].some(label => title.includes(label.toLocaleLowerCase()))) add(name, extra);
    }
    const remaining = [...candidates.values()];
    const used = new Set();
    const isWord = char => /[A-Za-z0-9]/.test(char || '');
    const roots = $('#chapter-body').querySelectorAll('.book-subtitle,.book-thesis,.book-intro,.chapter-section,.worked,.data-bridge');
    const nodes = [];
    for (const root of roots) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) nodes.push(walker.currentNode);
    }
    for (const node of nodes) {
      if (used.size >= 8 || node.parentElement?.closest('a,button,code,pre,summary,svg,.chapter-refs,.data-bridge-sources')) continue;
      const value = node.textContent;
      const lower = value.toLocaleLowerCase();
      let cursor = 0;
      const fragment = document.createDocumentFragment();
      let changed = false;
      while (cursor < value.length && used.size < 8) {
        let best = null;
        for (const candidate of remaining) {
          if (used.has(glossary.normalized(candidate.entry.label))) continue;
          for (const pattern of candidate.patterns) {
            const needle = pattern.toLocaleLowerCase();
            let at = lower.indexOf(needle, cursor);
            while (at >= 0 && (isWord(value[at-1]) || isWord(value[at+needle.length]))) at = lower.indexOf(needle, at+1);
            if (at >= 0 && (!best || at < best.at || (at === best.at && needle.length > best.length))) best = {at, length:needle.length, entry:candidate.entry};
          }
        }
        if (!best) break;
        fragment.append(document.createTextNode(value.slice(cursor,best.at)));
        const button=document.createElement('button');
        button.type='button'; button.className='inline-term'; button.dataset.term=best.entry.label;
        button.setAttribute('aria-label',`解释术语 ${best.entry.label}`);
        button.textContent=value.slice(best.at,best.at+best.length);
        fragment.append(button);
        used.add(glossary.normalized(best.entry.label));
        cursor=best.at+best.length;
        changed=true;
      }
      if (changed) {fragment.append(document.createTextNode(value.slice(cursor)));node.replaceWith(fragment);}
    }
  }
  let lastTermTrigger = null;
  function closeTerm(returnFocus = true) {
    const panel=$('#term-panel');
    if (panel.hidden) return;
    panel.hidden=true;
    if (returnFocus) lastTermTrigger?.focus();
  }
  function openTerm(name, trigger) {
    const entry=glossary.get(name);
    if (!entry) return;
    lastTermTrigger=trigger;
    $('#term-name').textContent=entry.label;
    $('#term-simple').textContent=entry.simple;
    $('#term-example').hidden=!entry.example;
    $('#term-example').textContent=entry.example?`例如 · ${entry.example}`:'';
    $('#term-caution').hidden=!entry.caution;
    $('#term-caution').textContent=entry.caution?`别误会 · ${entry.caution}`:'';
    const source=sources[entry.sourceKey];
    $('#term-links').innerHTML=`<a href="textbook.html#${escape(entry.chapterId)}">相关章节 →</a><a href="glossary.html?q=${encodeURIComponent(entry.label)}">在术语库查看 →</a>${source?`<a href="${escape(source[1])}" target="_blank" rel="noopener noreferrer">来源 ↗</a>`:''}`;
    $('#term-panel').hidden=false;
    $('#term-panel').focus({preventScroll:true});
  }
  function renderChapter(id, scroll = false) {
    window.BIOCS_MOTION?.unmountChapter?.();
    disposePractice?.();
    disposePractice=undefined;
    window.BIOCS_PRACTICE.stopDesignAnimation();
    closeTerm(false);
    const chapter = byId.get(id) || chapters[0];
    if (!chapter) return;
    state.active = chapter.id;

    const number = chapters.indexOf(chapter), sourceKeys = new Set();
    const routeStep = guided.unitByChapter[chapter.id];
    const navigation = navigationFor(chapter.id);
    const regulationStep = navigation.kind === 'regulation';
    const navigationIds = navigation.ids;
    const navigationIndex = navigation.index;
    const nextId = navigation.nextId;
    const uiucStage=uiuc.stageByCourse[chapter.course.code];
    const intuition=chapter.intuition||window.BIOCS_INTUITION?.[chapter.id];
    const anchorTerms=(chapter.terms||[]).slice(0,4).map(item=>item[0]);
    const intuitionHTML=intuition?`<div class="book-thesis"><p>${escape(intuition[0])}</p><small>${escape(intuition[1])}</small></div>`:'';
    const regulationJumps = chapter.id === 'rb04' ? `
      <nav class="chapter-quick-links" aria-label="本章快捷跳转">
        <a href="#step-rb04-2">查看 Signed target score 计算图 ↓</a>
        <a href="#step-rb04-4">什么时候用与怎么设置 ↓</a>
      </nav>` : '';
    const includeMix=['r03','sc06','k07'].includes(chapter.id);
    const quizState = window.BIOCS_RESPONSE.load(chapter);
    const interactive = chapterPractice(chapter.id);
    const foundationLinks=chapter.id==='a05'?'<a href="#tca-balance">比较两种起点 ↓</a>':chapter.id==='a03'?'<a href="#glucose-split">追踪六个碳 ↓</a><a href="#lactate-balance">比较两个终点 ↓</a>':chapter.id==='a02'?'<a href="#electron-transfer">追踪电子 ↓</a><a href="#pool-balance">比较库存和通量 ↓</a>':chapter.id==='a01'?'<a href="#reaction-direction">判断反应方向 ↓</a><a href="#energy-coupling">计算耦合 ↓</a>':chapter.id==='x08'?'<a href="#exon-path">判断剪接路径 ↓</a><a href="#psi-counts">计算 PSI ↓</a>':chapter.id==='x06'?'<a href="#tf-evidence">比较 TF 证据 ↓</a><a href="#target-evidence">比较候选基因 ↓</a>':chapter.id==='x05'?'<a href="#transcript-direction">判断模板链 ↓</a><a href="#rna-balance">比较 RNA 数量 ↓</a>':chapter.id==='x02'?'<a href="#fork-choice">看两侧复制叉 ↓</a><a href="#copy-timing">数 DNA 份数 ↓</a>':chapter.id==='x01'?'<a href="#packing-compare">数核小体 ↓</a><a href="#peak-mix">改变细胞比例 ↓</a>':chapter.id==='m06'?'<a href="#methyl-compare">读两组数据 ↓</a><a href="#chapter-motion">看调控动图 ↓</a>':chapter.id==='m05'?'<a href="#read-frame">对照阅读框 ↓</a><a href="#chapter-motion">看翻译动图 ↓</a>':chapter.id==='m04'?'<a href="#isoform-mix">比较转录本 ↓</a>':chapter.id==='m03'?'<a href="#read-template">逐列读模板 ↓</a>':chapter.id==='m02'?'<a href="#read-layers">判断蛋白信号 ↓</a>':chapter.id==='g02'?'<a href="#gene-length">数长度 ↓</a>':chapter.id==='g01'?'<a href="#strand-reading">读双链 ↓</a>':chapter.id==='c01'?'<a href="#net-flow">算净移动 ↓</a>':chapter.id==='b04'?'<a href="#energy-gap">看能垒 ↓</a><a href="#rate-curve">读曲线 ↓</a>':chapter.id==='b05'?'<a href="#cell-ruler">量直径 ↓</a><a href="#bulk-mean">比样本 ↓</a>':chapter.id==='b03'?'<a href="#bilayer">拼细胞膜 ↓</a>':chapter.id==='b02'?'<a href="#step-b02-2">看水分子 ↓</a><a href="#step-b02-3">调 pH ↓</a>':'';
    const quickLinks = regulationJumps + `<nav class="chapter-quick-links reading-jumps" aria-label="直达本章内容">${chapter.id==='b01'?'<a href="#observation-scales">看图 ↓</a>':''}<a href="#step-${escape(chapter.id)}-1">读原理 ↓</a>${foundationLinks}${interactive?'<a href="#'+interactive.section+'">'+interactive.label+' ↓</a>':''}${chapter.id==='sc09'?'<a href="#bin-counts">分配实验 ↓</a>':''}${includeMix?'<a href="#composition">分组实验 ↓</a>':''}${chapterNav.experimentHref(chapter.id,chapter.title)?'<a href="#chapter-method-link">方法实验 ↓</a>':''}<a href="#chapter-check">${quizState ? '继续作答' : '试答本章'} ↓</a></nav>`;
    const chapterGuide=`<nav class="chapter-story-map" aria-label="本章推理步骤"><span>这一章怎样讲清楚</span><ol>${chapter.sections.map((section,i)=>`<li><a href="#step-${escape(chapter.id)}-${i+1}"><b>${String(i+1).padStart(2,'0')}</b>${escape(section[0])}</a></li>`).join('')}</ol></nav>`;
    const practiceMap={x06:['#regulation','调控逻辑：同时改变 chromatin、TF 与 enhancer contact'],x14:['#vaf','VAF 分母：拖动 purity、CNV、mutant copy 与 CCF'],x18:['project-lab.html#genetics-reasoning','结构变异：把 copy number、purity 与 read-level observation 分开'],x19:['project-lab.html#raw-assay','Allele-specific reasoning：先辨 assay signal 与 mapping bias'],x20:['project-lab.html#claim-builder','QTL 到因果：给每一句结论标 evidence level'],x21:['project-lab.html#integration','Immunogenetics：从 mutation 走到 antigen presentation 与功能'],x22:['project-lab.html#genetics-reasoning','Tumor evolution：沿多个时间点重建有限的 clone hypothesis'],l05:['#dynamics','信号时间：比较 pulse、sustained input 与 feedback']};
    const practice=practiceMap[chapter.id];
    const practiceHTML=practice?`<a class="chapter-practice-link" href="${practice[0].startsWith('project-lab')?practice[0]:`genetics-lab.html${practice[0]}`}"><span>可操作模型 · INTERACTIVE</span><b>${escape(practice[1])}</b><i aria-hidden="true">→</i></a>`:'';
    const lens = window.BIOCS_DATA_LENS?.[chapter.id];
    const dataBridge = lens ? (() => {
      (lens[3] || []).forEach(key => sourceKeys.add(key));
      const practice = lens[4] ? `<a class="data-bridge-practice" href="${escape(lens[4])}">动手试一试 ↗</a>` : '';
      return `<aside class="data-bridge" aria-label="本章概念与数据的连接"><div class="data-bridge-head"><strong>把这章接到数据上</strong>${practice}</div><dl><div><dt>实验信号</dt><dd>${escape(lens[0])}</dd></div><div><dt>文件与单位</dt><dd>${escape(lens[1])}</dd></div><div><dt>推断边界</dt><dd>${escape(lens[2])}</dd></div></dl><p class="data-bridge-sources">依据 ${(lens[3]||[]).map(sourceLink).join(' · ')}</p></aside>`;
    })() : '';
    const sectionParts = chapter.sections.map((section, i) => {
      (section[2] || []).forEach(key => sourceKeys.add(key));
      const sectionBody = i === 0 ? window.BIOCS_CHAPTER_NAV.omitRepeatedOpening(section[1], intuition?.[1]) : section[1];
      return `<section class="chapter-section" id="step-${escape(chapter.id)}-${i+1}" tabindex="-1"><span class="section-count">${String(i+1).padStart(2,'0')} / ${escape(chapter.id.toUpperCase())}</span><h2>${escape(section[0])}</h2><div>${sectionBody}</div><div class="chapter-refs">${(section[2]||[]).map(sourceLink).join(' · ')}</div></section>`;
    });
    (chapter.terms||[]).forEach(term => sourceKeys.add(term[2]));
    (chapter.more||[]).forEach(key => sourceKeys.add(key));
    let visual = '';
    if (chapter.image) {
      (chapter.image[3] || []).forEach(key => sourceKeys.add(key));
      const cellPair=chapter.id==='b05';
      const image=`<img src="${escape(chapter.image[0])}" alt="${escape(chapter.image[1])}" loading="lazy">`;
      const membrane=chapter.id==='c01';
      const genome=chapter.id==='g02';
      const drawing=chapter.id==='m02'
        ? `<div class="dogma-overview">
            <div><b>Replication · 复制</b><span>DNA</span><span>→</span><strong>DNA</strong></div>
            <div><b>Transcription · 转录</b><span>DNA</span><span>→</span><strong>RNA</strong></div>
            <div><b>Translation · 翻译</b><span>mRNA</span><span>→</span><strong>氨基酸链</strong></div>
          </div><div class="book-image-scroll">${image}</div>`
        : genome
        ? `<div class="membrane-overview"><div class="book-image-scroll">${image}</div>
          <div class="membrane-routes" role="img" aria-label="从细胞和染色体放大到 DNA 上的区域。最后两行第三位分别为 G 和 A。">
            ${['1 · Cell','2 · Chromosome','3 · Gene','4 · Allele'].map((label,i)=>`<div aria-hidden="true">${label}
              <svg viewBox="${[14,289,543,789][i]} 81 172 172"><image href="${escape(chapter.image[0])}" width="980" height="350"/></svg></div>`).join('')}
          </div></div>`
        : membrane
        ? `<div class="membrane-overview"><div class="book-image-scroll">${image}</div>
          <div class="membrane-routes" role="img" aria-label="${escape(chapter.image[1])}">
            ${['O₂ · 直接扩散','Na⁺ · 通道','营养分子 · 载体','配体 L · 受体'].map((label,i)=>`<div aria-hidden="true">${label}
              <svg viewBox="${62+i*255} 188 170 210"><image href="${escape(chapter.image[0])}" width="1060" height="520"/></svg></div>`).join('')}
          </div></div>`
        : cellPair
        ? `<div class="cell-pair" role="img" aria-label="${escape(chapter.image[1])}"><div aria-hidden="true">${image}</div><div aria-hidden="true">${image}</div></div>`
        : `<div class="book-image-scroll">${image}</div>`;
      visual = `<figure class="concept-figure">${drawing}<figcaption>原创教学示意 · ${escape(chapter.image[2])} 图像依据 ${(chapter.image[3]||[]).map(sourceLink).join(' · ')}。${cellPair||membrane||genome?'':'手机端可左右滑动查看。'}</figcaption></figure>`;
    } else if (chapter.flow) {
      visual = window.BIOCS_FLOWS.render(chapter);
    }
    const worked = chapter.worked ? `<aside class="worked"><h2>WORKED EXAMPLE · 跟着做</h2><h3>${escape(chapter.worked[0])}</h3><ol>${chapter.worked[1].map(x=>`<li>${x}</li>`).join('')}</ol></aside>` : '';
    const readingSections = routeStep ? sectionParts.join('') + worked : sectionParts[0] + worked + sectionParts.slice(1).join('');
    const terms = chapter.terms?.length ? `<section class="book-vocab"><h2>本章术语</h2><div class="vocab-grid">${chapter.terms.map(term=>`<div><strong>${escape(term[0])}</strong><p>${escape(term[1])}</p>${sourceLink(term[2])}</div>`).join('')}</div></section>` : '';
    const check = chapter.check ? `<section class="book-check learning-check" id="chapter-check" tabindex="-1"><h2>换一个情境，你能解释吗？</h2><p>${escape(chapter.check[0])}</p>${window.BIOCS_PRACTICE.attemptForm(chapter.id)}<details class="check-answer" hidden><summary>对照我的回答，查看答案与理由</summary><p>${chapter.check[1]}</p></details></section>` : '';
    const transfer = routeStep && routeStep.index === routeStep.unit.core.length - 1 ? `<section class="chapter-transfer" aria-label="把本单元应用到自己的数据"><span>单元 ${String(routeStep.unitIndex + 1).padStart(2,'0')} · 主线最后一章</span><h2>把这一步用在自己的数据上</h2><p>${escape(routeStep.unit.transfer[0])}</p><a href="${escape(routeStep.unit.transfer[1])}">去整理自己的项目 →</a></section>` : '';
    const refs = `<section class="book-sources"><h2>来源与继续阅读</h2><ol>${[...sourceKeys].map(key=>`<li>${sourceLink(key)}</li>`).join('')}</ol></section>`;
    const prereq = chapter.prereq?.length ? `<p class="prereq">建议先读：${chapter.prereq.map(id=>`<a href="#${escape(id)}">${escape(byId.get(id)?.title||id)}</a>`).join(' · ')}</p>` : '<p class="prereq">不要求生物学前置知识。</p>';
    const paperLink=paperChoices(chapter.id);
    const omicsHref = chapterNav.omicsHref(chapter.id,chapterSearch.value);
    const omicsLink = omicsHref ? `<a id="chapter-omics-link" class="chapter-practice-link" href="${escape(omicsHref)}">到 Omics Workbench：改参数、看中间值、对照课程材料 →</a>` : '';
    const experimentHref = chapterNav.experimentHref(chapter.id, chapter.title, chapterSearch.value);
    const methodLink=experimentHref?`<a id="chapter-method-link" class="chapter-practice-link" href="${escape(experimentHref)}">方法实验：改变参数、检查中间值与失败情形 →</a>`:'';
    const regulationHref=chapterNav.regulationHref(chapter.id,chapterSearch.value);
    const regulationLink=regulationHref?`<a id="chapter-regulation-link" class="chapter-practice-link" href="${escape(regulationHref)}">实验模型与调控：改变量、看计算、判断证据 →</a>`:'';
    const pathLabel=routeStep?`主线 ${navigationIndex+1} / ${guided.ids.length} · ${routeStep.unit.title}`:regulationStep?`选读专题 ${navigationIndex+1} / ${navigationIds.length} · 实验模型与调控证据`:`拓展章节 · ${chapter.course.title}`;
    const pathHref=regulationStep?'index.html#regulation-route':'index.html#guided-route';
    $('#chapter-body').innerHTML = `<div class="book-article"><header class="book-hero"><h1>${escape(chapter.title)}</h1><span class="book-kicker">${escape(chapter.course.title)} · ${escape(chapter.id.toUpperCase())} · ${number+1} / ${chapters.length}</span><p class="book-subtitle">${escape(chapter.subtitle)}</p>${intuitionHTML}${quickLinks}<div class="book-context"><a href="${pathHref}">${escape(pathLabel)} ↗</a><p>${escape(uiucStage.year)} · ${escape(uiucStage.title)}</p>${prereq}</div></header>${chapter.id === "d01" ? '<a class="chapter-practice-link" href="#batch-design-exercise">读图练习：同一个差值，能区分 treatment 与 batch 吗？ ↓</a>' : ""}${chapter.intro?`<p class="book-intro">${chapter.intro}</p>`:''}${paperLink}${omicsLink}${methodLink}${regulationLink}${visual}${chapterGuide}${readingSections}${dataBridge}${practiceHTML}<div class="book-term-line"><b>本章 English terms</b><span>${anchorTerms.map(item=>escape(item.split(' / ')[0])).join(' · ')}</span></div><details class="book-goals"><summary>读完本章，你应该能做什么？</summary><ul>${chapter.goals.map(g=>`<li>${escape(g)}</li>`).join('')}</ul></details>${terms}${check}${chapter.id === "d01" ? window.BIOCS_PRACTICE.designMarkup() : ""}${transfer}${refs}</div>`;
    if (chapter.id==='sc09') {
      const host=document.createElement('section');
      host.id='bin-counts';
      host.tabIndex=-1;
      $('#step-sc09-1').after(host);
      window.BIOCS_BIN_COUNTS.mount(host,scroll ? new URLSearchParams() : readingParams);
    }
    if (includeMix) {
      const host=document.createElement('section');
      host.id='composition';
      host.tabIndex=-1;
      const anchor=$('#step-'+chapter.id+(chapter.id==='r03'?'-2':'-1')) || $('.book-hero');
      anchor.after(host);
      window.BIOCS_COMPOSITION.mount(host,chapter.id,scroll ? new URLSearchParams() : readingParams);
    }
    const reviewNow = !scroll && enteringReview;
    const designReview = reviewNow && chapter.id==='d01' && readingParams.get('focus')==='design-quiz';
    review?.dispose();
    if (chapter.id==='d01') window.BIOCS_PRACTICE.resumeDesign($('#batch-design-exercise'));
    review = window.BIOCS_REVIEW.attach($('#chapter-check'),chapter,courses,chapterSearch);
    response = window.BIOCS_RESPONSE.attach($('#chapter-check'),chapter,reviewNow && !designReview);
    if (reviewNow) history.replaceState({...history.state,reviewChapter:chapter.id},'');
    if (interactive) {
      const host=document.createElement('section');
      host.id=interactive.section;
      host.className=interactive.className;
      host.tabIndex=-1;
      host.setAttribute('aria-labelledby',interactive.title);
      $('#step-'+chapter.id+'-1').after(host);
      disposePractice=interactive.mount(host);
    }
    if (chapter.id==='a05') disposePractice=window.BIOCS_FLOWS.mountTca(rememberChapter);
    if (chapter.id==='a03') disposePractice=window.BIOCS_FLOWS.mountGlycolysis(rememberChapter);
    if (chapter.id==='a02') disposePractice=window.BIOCS_FLOWS.mountRedox(rememberChapter);
    if (chapter.id==='a01') disposePractice=window.BIOCS_FLOWS.mountEnergy(rememberChapter);
    if (chapter.id==='x08') disposePractice=window.BIOCS_FLOWS.mountSplicing(rememberChapter);
    if (chapter.id==='x06') window.BIOCS_FLOWS.mountRegulation(rememberChapter);
    if (chapter.id==='x05') window.BIOCS_FLOWS.mountTranscription(rememberChapter);
    if (chapter.id==='x02') window.BIOCS_FLOWS.mountFork(rememberChapter);
    if (chapter.id==='x01') window.BIOCS_FLOWS.mountPacking(rememberChapter);
    if (chapter.id==='m06') window.BIOCS_FLOWS.mountMethylation(rememberChapter);
    if (chapter.id==='m05') window.BIOCS_FLOWS.mountFrame(rememberChapter);
    if (chapter.id==='m04') disposePractice=window.BIOCS_FLOWS.mountIsoforms(rememberChapter);
    if (chapter.id==='m03') window.BIOCS_FLOWS.mountTemplate(rememberChapter);
    if (chapter.id==='m02') window.BIOCS_FLOWS.mountLayers(rememberChapter);
    if (chapter.id==='g02') window.BIOCS_FLOWS.mountLengths(rememberChapter);
    if (chapter.id==='g01') window.BIOCS_FLOWS.mountStrands(rememberChapter);
    if (chapter.id==='c01') disposePractice=window.BIOCS_FLOWS.mountTransport(rememberChapter);
    if (chapter.id==='b04') disposePractice=window.BIOCS_FLOWS.mountEnzymes(rememberChapter);
    if (chapter.id==='b05') disposePractice=window.BIOCS_FLOWS.mountScales(rememberChapter);
    if (chapter.id==='b03') window.BIOCS_FLOWS.mountMembrane(rememberChapter);
    if (chapter.id==='b02') disposePractice=window.BIOCS_FLOWS.mountWater(rememberChapter);
    markInlineTerms(chapter);
    const figureStep = figurePracticeReturn(chapter.id);
    $('#chapter-position').textContent = pathLabel;
    if(window.BIOCS_MOTION?.scenes?.some(scene=>scene.chapters.includes(chapter.id))){
      const motionHost=document.createElement('section');
      motionHost.id='chapter-motion';
      const practiceLink=$('.chapter-practice-link');
      const bridge=$('.data-bridge');
      const workedExample=$('.worked');
      const lastSection=[...document.querySelectorAll('.chapter-section')].at(-1);
      (practiceLink || bridge || workedExample || lastSection || $('.book-intro')).after(motionHost);
      window.BIOCS_MOTION.mountChapter(chapter.id,motionHost);
    }
    $('#prev-chapter').disabled = navigationIndex === 0;
    $('#next-chapter').disabled = !nextId;
    $('#prev-chapter').textContent = routeStep ? '← 上一步' : regulationStep ? '← 本专题上一步' : '← 目录上一章';
    $('#next-chapter').textContent = routeStep ? '下一步 →' : regulationStep ? '本专题下一步 →' : '目录下一章 →';
    if (regulationStep && nextId) {
      $('#next-step-preview').innerHTML=`<span>接下来 · 本专题 ${navigationIndex+2} / ${navigationIds.length}</span><p>${escape(byId.get(nextId)?.subtitle || '继续连接实验模型、观测信号与证据。')}</p><a href="#${escape(nextId)}">${escape(byId.get(nextId)?.title || nextId)} →</a><p><a href="index.html#regulation-route">返回专题顺序</a></p>`;
    } else if (regulationStep) {
      $('#next-step-preview').innerHTML='<span>实验模型与调控证据 · 专题已到终点</span><p>回看 model、lineage、调控与通信中的证据区别，再用 Perturbation Logic 检查自己的机制解释。</p><a href="index.html#regulation-route">返回专题目录 →</a> · <a href="regulation-lab.html">用六个互动实验检验理解 →</a>';
    } else if (routeStep && nextId) {
      const nextStep=guided.unitByChapter[nextId];
      const transition=nextStep.unit.id!==routeStep.unit.id?routeStep.unit.bridge:(byId.get(nextId)?.subtitle || '继续把本章的对象与机制接到下一步。');
      $('#next-step-preview').innerHTML=`<span>接下来 · 主线 ${navigationIndex+2} / ${guided.ids.length}</span><p>${escape(transition)}</p><a href="#${escape(nextId)}">${escape(byId.get(nextId)?.title || nextId)} →</a>`;
    } else if (routeStep) {
      $('#next-step-preview').innerHTML='<span>连续主线已到终点</span><p>用一个完整案例检验你能否把机制、assay 与结论边界接起来。</p><a href="project-lab.html">进入 Project Lab →</a>';
    } else {
      $('#next-step-preview').innerHTML='<span>按需深入的拓展章节</span><p>如果术语或前置概念不清楚，可回到连续主线；当前章节仍保留原课程目录顺序。</p><a href="index.html#guided-route">回到学习主线 →</a>';
    }
    document.title = `${chapter.title} · Bio/CS 零基础教材`;
    renderToc($('#chapter-search').value);
    renderProgress();
    const focus=reviewNow && !designReview ? 'chapter-check' : (!scroll && readingParams.get('focus')) || currentSection();
    const section = focus==='methods' ? 'chapter-method-link' : focus;
    const target = canResume(section,chapter.id) && document.getElementById(section);
    if (scroll || readingParams.get('catalog') !== '1') rememberChapter(target ? section : '');
    if (target) {
      if (designSection(section) && section!=='design-evidence') $('#design-quiz').open=true;
      const evidence = history.state?.reviewBack === target.id;
      if (evidence) review?.showReturn(target);
      const resume = () => requestAnimationFrame(()=>{
        if(!target.isConnected || currentSection()!==section)return;
        target.tabIndex=-1;
        target.focus({preventScroll:true});
        target.scrollIntoView({block:section.startsWith('chapter-') && section.endsWith('-link')?'center':'start',behavior:'instant'});
      });
      // On reload Chrome may replay a stale pixel offset after pageshow. Wait
      // for that restoration only for explicit review anchors, never on bfcache.
      if (!scroll && (evidence || section==='chapter-motion' || modelChapters[section]===chapter.id || section==='bilayer' || section==='step-b02-2' || section==='step-b02-3' || section==='observation-scales' || instancePart(section) || section==='reference-transfer' || section===interactive?.section || section===figureStep || section==='chapter-check' || designSection(section)) && document.readyState!=='complete') {
        window.addEventListener('pageshow',resume,{once:true});
      } else resume();
    } else if (scroll) { $('#chapter').focus({preventScroll:true}); window.scrollTo({top:0,behavior:'instant'}); }
  }
  function resumeExperimentReading() {
    const link = $('#chapter-method-link');
    if (!link) return;
    link.focus({preventScroll:true});
    link.scrollIntoView({block:'center',behavior:'instant'});
  }
  function paperChoices(id) {
    const q=chapterSearch.value;
    const href=chapterNav.paperHref(id,q);
    if (!href) return '';
    const boundary=chapterNav.boundaryCase(id,q);
    const label=boundary?'CSGO 与 Mesmer':chapterNav.papers[id].label;
    const first=`<a id="chapter-paper-link" class="chapter-practice-link" href="${escape(href)}">论文实验 · ${escape(label)} →</a>`;
    if (id!=='sp03') return first;
    // SP03 has two different reading questions. Keep the query intact in both.
    const other=new URL(chapterNav.paperHref(id,boundary?'Cellpose':'CSGO'),location.href);
    if(q) other.searchParams.set('q',q); else other.searchParams.delete('q');
    return first+`<a data-other-paper class="chapter-practice-link" href="${escape(other.href)}">${boundary?'Cellpose · 实例如何分开':'CSGO · 边界移动一列，哪些计数会换 cell'} →</a>`;
  }
  chapterSearch.addEventListener('input', () => {
    const url = new URL(location.href);
    if (chapterSearch.value) url.searchParams.set('q',chapterSearch.value);
    else url.searchParams.delete('q');
    history.replaceState({...history.state, chapterSearch:chapterSearch.value}, '', url);
    review?.syncQuery();
    const paper=$('#chapter-paper-link');
    if(paper) {
      $('[data-other-paper]')?.remove();
      paper.outerHTML=paperChoices(state.active);
    }
    const omics=$('#chapter-omics-link');
    if(omics) omics.href=chapterNav.omicsHref(state.active,chapterSearch.value);
    const regulation=$('#chapter-regulation-link');
    if (regulation) regulation.href=chapterNav.regulationHref(state.active,chapterSearch.value);
    renderToc(chapterSearch.value);
    const link = $('#chapter-method-link');
    const chapter = byId.get(state.active);
    if (link) link.href = chapterNav.experimentHref(chapter.id, chapter.title, chapterSearch.value);
  });
  $('#chapter-body').addEventListener('click', e => {
    if (e.target.closest('#reference-transfer a[href*="focus=coverage"]')) rememberChapter('reference-transfer');
    const method = e.target.closest('#chapter-method-link, #chapter-regulation-link, #chapter-omics-link, #chapter-paper-link, [data-other-paper]');
    if (method && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      rememberChapter(method.id || 'chapter-paper-link');
      return;
    }
    const term=e.target.closest('.inline-term');
    if (term) {openTerm(term.dataset.term,term);return;}
    const play=e.target.closest('[data-play-design]');
    if(play){window.BIOCS_PRACTICE.playDesign(play.closest('.design-exercise'));return;}
    const stage=e.target.closest('[data-design-back],[data-design-next],[data-design-replay]');
    if(stage){const section=stage.closest('.design-exercise');const current=Number(section.dataset.designStage);window.BIOCS_PRACTICE.setDesignStage(section,stage.hasAttribute('data-design-replay')?0:current+(stage.hasAttribute('data-design-next')?1:-1));return;}
    const hypothesis=e.target.closest('[data-design-hypothesis]');
    if(hypothesis){window.BIOCS_PRACTICE.setDesignHypothesis(hypothesis.closest('.design-exercise'),Number(hypothesis.dataset.designHypothesis));return;}
    const cross=e.target.closest('[data-cross-design]');
    if (cross) {
      const section=cross.closest('.design-exercise');
      window.BIOCS_PRACTICE.stopDesignAnimation();
      const practice=window.BIOCS_PRACTICE;
      const ui=practice.designMarkup(cross.dataset.crossDesign==='true',Number(section.querySelector('[data-treatment-effect]').value),Number(section.dataset.designStage));
      const template=document.createElement('template');
      template.innerHTML=ui;
      const updated=template.content.firstElementChild;
      const left=section.querySelector('.design-figure-scroll').scrollLeft;
      practice.designReturn(updated,section.querySelector('[data-design-return]').hash);
      const wasOpen=section.querySelector('.design-numeric-table').open;
      const previousOffset=cross.getBoundingClientRect().top;
      updated.querySelector('.design-self-check').replaceWith(section.querySelector('.design-self-check'));
      section.replaceWith(updated);
      updated.querySelector('.design-numeric-table').open=wasOpen;
      updated.querySelector('.design-figure-scroll').scrollLeft=left;
      const control=updated.querySelector('[data-cross-design]');
      control.focus({preventScroll:true});
      window.scrollBy({top:control.getBoundingClientRect().top-previousOffset,behavior:'instant'});
      practice.saveDesign(updated);
      return;
    }
    if (e.target.closest('[data-design-pin]')) {
      review.toggleDesign();
      return;
    }
    const check=e.target.closest('[data-check-design]');
    if (check) {
      const section=check.closest('.design-exercise');
      window.BIOCS_PRACTICE.markDesign(section);
      if (check.disabled) {
        const first=section.querySelector('[data-design-first]');
        const destination=first.hidden?'design-quiz':first.hash.slice(1);
        const target=document.getElementById(destination);
        rememberChapter(destination);
        target.focus({preventScroll:true});
        target.scrollIntoView({block:'start',behavior:'instant'});
      }
      return;
    }
    const retry=e.target.closest('[data-retry-design],[data-retry-top]');
    if (retry) {
      const section=retry.closest('.design-exercise');
      section.querySelectorAll('.design-questions input').forEach(input=>{input.checked=false;input.disabled=false;});
      section.querySelector('[data-check-design]').disabled=false;
      section.querySelectorAll('[data-retry-design],[data-retry-top]').forEach(button=>button.hidden=true);
      section.querySelectorAll('[data-design-reason],[data-design-score],.design-questions label strong').forEach(el=>el.textContent='');
      section.querySelector('[data-design-first]').hidden=true;
      const jump=section.querySelector('[data-design-summary]');
      jump.href='#design-quiz';
      jump.textContent='回到题组，复习或看图 ↑';
      section.querySelector('[data-design-feedback]').textContent='可以重新作答，图和参数已保留。';
      section.querySelector('.design-questions input').focus({preventScroll:true});
      section.querySelector('#design-q-1').scrollIntoView({block:'start',behavior:'instant'});
      window.BIOCS_PRACTICE.saveDesign(section);
      return;
    }
    const link=e.target.closest('.chapter-story-map a, .chapter-quick-links a, [data-review-links] a, [data-review-back], .review-end, [data-design-overview], [data-design-summary], [data-design-return], [data-design-first], [data-design-graph], a[href="#batch-design-exercise"]');
    if (!link) return;
    const target=document.getElementById(link.hash.slice(1));
    if (!target) return;
    e.preventDefault();
    if (link.hasAttribute('data-design-graph')) {
      const section=link.closest('.design-exercise');
      const origin=link.closest('fieldset');
      window.BIOCS_PRACTICE.designReturn(section,origin?'#'+origin.id:'#design-quiz');
      window.BIOCS_PRACTICE.saveDesign(section);
    }
    if (designSection(target.id) && target.id!=='design-evidence') $('#design-quiz').open=true;
    if (link.closest('[data-review-links]')) {
      history.replaceState({...history.state,reviewBack:target.id},'');
    }
    rememberChapter(target.id);
    target.tabIndex=-1;
    target.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
    target.focus({preventScroll:true});
  });
  for (const type of ['change','scroll','toggle']) {
    $('#chapter-body').addEventListener(type,e=>{
      if(e.target.matches('.design-questions input,.design-figure-scroll,.design-self-check,.design-numeric-table'))
        window.BIOCS_PRACTICE.saveDesign(e.target.closest('.design-exercise'));
    },true);
  }
  $('#chapter-body').addEventListener('input', e => {
    if (!e.target.matches('[data-treatment-effect]')) return;
    const section=e.target.closest('.design-exercise');
    window.BIOCS_PRACTICE.stopDesignAnimation();
    window.BIOCS_PRACTICE.syncDesign(section);
  });
  $('#chapter-body').addEventListener('toggle', e => {
    if (e.target.matches('.check-answer') && e.target.closest('.learning-check')?.dataset.attempted !== 'true') e.target.open=false;
  }, true);
  $('#term-close').addEventListener('click', () => closeTerm());
  document.addEventListener('keydown', e => { if(e.key==='Escape' && !$('#term-panel').hidden) {e.preventDefault();closeTerm();} });
  document.addEventListener('pointerdown', e => {if(!$('#term-panel').hidden && !$('#term-panel').contains(e.target) && !e.target.closest('.inline-term'))closeTerm(false);});
  $('.skip-link').addEventListener('click', e => { e.preventDefault(); $('#chapter').focus(); $('#chapter').scrollIntoView(); });
  const mobile = window.matchMedia('(max-width:760px)');
  function closeToc(returnFocus = false) {
    const wasOpen = $('.book-sidebar').classList.contains('open');
    $('.book-sidebar').classList.remove('open');
    $('.book-main').inert = false; $('.book-header').inert = false;
    document.body.classList.remove('toc-is-open');
    $('#toc-toggle').setAttribute('aria-expanded','false'); $('#toc-toggle').textContent='打开目录';
    if (returnFocus && wasOpen) $('#toc-toggle').focus();
  }
  $('#toc-toggle').addEventListener('click', () => {
    if ($('.book-sidebar').classList.contains('open')) { closeToc(true); return; }
    $('.book-sidebar').classList.add('open');
    $('.book-main').inert = true; $('.book-header').inert = true;
    document.body.classList.add('toc-is-open');
    $('#toc-toggle').textContent='收起目录'; $('#toc-toggle').setAttribute('aria-expanded','true');
    $('#chapter-search').focus();
  });
  $('#toc-close').addEventListener('click', () => closeToc(true));
  function rememberChapter(section='') {
    const id=state.active;
    const q=chapterSearch.value;
    if (!canResume(section,id)) section='';
    // A review detour must not replace the last ordinary reading position.
    if (history.state?.reviewChapter !== id) {
      try { localStorage.setItem('biocs-recent-chapter-v1',id); } catch (_) {}
      try { sessionStorage.setItem('biocs-reading-v1',JSON.stringify({id,q,section})); } catch (_) {}
    }
    if (section!==currentSection() || history.state?.chapterSearch!==q) {
      try {
        history.replaceState({...history.state,chapterSearch:q,readingSection:section,
          resumeMethods:section==='chapter-method-link'},'');
      } catch (_) {}
    }
  }
  $('#chapter-body').addEventListener('focusin',e=>{
    const section=e.target.closest('#chapter-motion,#tca-balance,#glucose-split,#lactate-balance,#electron-transfer,#pool-balance,#reaction-direction,#energy-coupling,#exon-path,#psi-counts,#tf-evidence,#target-evidence,#transcript-direction,#rna-balance,#fork-choice,#copy-timing,#packing-compare,#peak-mix,#methyl-compare,#read-frame,#isoform-mix,#read-template,#read-layers,#gene-length,#strand-reading,#net-flow,#energy-gap,#rate-curve,#cell-ruler,#bulk-mean,#bilayer,#step-b02-2,#step-b02-3,#chapter-check,#composition,#bin-counts,#coverage,#instances,#instances-pairs,#instances-rna,#instances-quiz,#reference,#reference-transfer,#batch-design-exercise,#design-quiz,#design-evidence,.design-questions fieldset');
    if (section && currentSection()!==section.id) rememberChapter(section.id);
  });
  $('#book-toc').addEventListener('click', e => {
    const link=e.target.closest('a');
    if (!link) return;
    if (!link.hash.startsWith('#') || link.hash.startsWith('#/')) return;
    if (link.hash==='#'+state.active) {
      rememberChapter();
      window.scrollTo({top:0,behavior:'instant'});
    }
    closeToc();
    if (mobile.matches) $('#chapter').focus({preventScroll:true});
  });
  document.addEventListener('keydown', e => {
    if (!$('.book-sidebar').classList.contains('open')) return;
    if (e.key==='Escape') { e.preventDefault(); closeToc(true); }
    if (e.key==='Tab') {
      const items = [...$('.book-sidebar').querySelectorAll('button,input,a[href],summary')].filter(el=>el.getClientRects().length && !el.disabled);
      const first=items[0], last=items[items.length-1];
      if (e.shiftKey && document.activeElement===first) {e.preventDefault();last.focus();}
      else if (!e.shiftKey && document.activeElement===last) {e.preventDefault();first.focus();}
    }
  });
  mobile.addEventListener('change', () => closeToc());
  $('#prev-chapter').addEventListener('click', () => { const ids=navigationFor(state.active).ids; const i=ids.indexOf(state.active); if(i>0) location.hash=ids[i-1]; });
  $('#next-chapter').addEventListener('click', () => { const ids=navigationFor(state.active).ids; const i=ids.indexOf(state.active); if(i<ids.length-1) location.hash=ids[i+1]; });
  $('#mark-chapter').addEventListener('click', () => {
    progress.change(state.active, !state.completed.has(state.active));
  });
  window.addEventListener('hashchange', () => {
    const id=location.hash.slice(1);
    if (!byId.has(id)) return;
    chapterSearch.value = history.state?.chapterSearch ?? new URLSearchParams(location.search).get('q') ?? chapterSearch.value;
    renderChapter(id, true);
  });
  renderCurriculum();
  renderChapter(location.hash.slice(1));
  if (readingParams.has('review') || readingParams.has('mix') || readingParams.has('bin') || canResume(readingParams.get('focus'),state.active)) {
    const clean=new URL(location.href);
    clean.searchParams.delete('review');
    clean.searchParams.delete('practice');
    clean.searchParams.delete('mix');
    clean.searchParams.delete('bin');
    if (!resumingFromExperiment) clean.searchParams.delete('focus');
    history.replaceState({...history.state,chapterSearch:chapterSearch.value},'',clean);
  }
  if (readingParams.get('catalog') === '1') {
    if (mobile.matches) $('#toc-toggle').click();
    else chapterSearch.focus({preventScroll:true});
    const clean = new URL(location.href);
    clean.searchParams.delete('catalog');
    history.replaceState({...history.state,chapterSearch:chapterSearch.value},'',clean);
  }
  if (resumingFromExperiment) {
    const cleanUrl = new URL(location.href);
    cleanUrl.searchParams.delete('focus');
    if(!chapterSearch.value) cleanUrl.searchParams.delete('q');
    history.replaceState({...history.state, chapterSearch:chapterSearch.value, resumeMethods:true}, '', cleanUrl);
  }
  if (resumingFromExperiment || history.state?.resumeMethods) requestAnimationFrame(resumeExperimentReading);
  window.addEventListener('storage',e=>{
    if (!e.key || e.key.startsWith('biocs-review-v1:')) review?.refresh();
  });
  window.addEventListener('pageshow', e => {
    if (e.persisted) {
      if (state.active==='d01') window.BIOCS_PRACTICE.resumeDesign($('#batch-design-exercise'));
      review?.refresh();
      response?.restore();
    }
    if (e.persisted && currentSection()==='reference-transfer') {
      rememberChapter('reference-transfer');
      $('#reference-transfer')?.scrollIntoView({block:'center',behavior:'instant'});
    } else if (e.persisted && history.state?.resumeMethods) resumeExperimentReading();
    else if (e.persisted && ['chapter-regulation-link','chapter-omics-link','chapter-paper-link'].includes(currentSection())) {
      document.getElementById(currentSection())?.scrollIntoView({block:'center',behavior:'instant'});
    }
  });
})();
