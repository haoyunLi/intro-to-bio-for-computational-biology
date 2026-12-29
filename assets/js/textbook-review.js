/* The review list is shared by browser tabs. Keep private responses out of it. */
(() => {
  const prefix = 'biocs-review-v1:';
  const fallback = new Map();
  // The design quiz and the chapter's free response are independent items.
  const design = {id:'d01-design',check:['批次混杂 · 三个判断']};
  const chapterId = id => id===design.id ? 'd01' : id;

  function saved(chapter) {
    if (!chapter.check?.[0]) return null;
    const key = prefix + chapter.id;
    try {
      const item = fallback.has(key) ? fallback.get(key) : JSON.parse(localStorage.getItem(key));
      return item?.prompt === chapter.check[0] && Number.isFinite(item.at) ? item : null;
    } catch (_) {
      return null;
    }
  }

  function set(chapter, keep) {
    const key = prefix + chapter.id;
    const item = keep ? {prompt:chapter.check[0], at:Date.now()} : null;
    try {
      if (item) localStorage.setItem(key, JSON.stringify(item));
      else localStorage.removeItem(key);
      fallback.delete(key);
      return true;
    } catch (_) {
      fallback.set(key,item);
      return false;
    }
  }

  function list(courses) {
    const chapters = courses.flatMap(course => course.chapters);
    if (chapters.some(row=>row.id==='d01')) chapters.push(design);
    return chapters
      .map(chapter => ({chapter, item:saved(chapter)}))
      .filter(row => row.item)
      .sort((a,b) => a.item.at - b.item.at)
      .map(row => row.chapter);
  }

  function href(id,q) {
    const params = new URLSearchParams({review:'1'});
    if (id===design.id) params.set('focus','design-quiz');
    if (q) params.set('q',q);
    return 'textbook.html?' + params + '#' + encodeURIComponent(chapterId(id));
  }

  // Anchor a reading prompt to the actual worked section, not a keyword score.
  const cues = {
    a05: [5,'对照电子传递受阻和质子绕行两行。哪些方向相同，哪一项能区分它们？'],
    a03: [2,'用同样数量的葡萄糖切换终点。多形成了多少 ATP？再生了多少 NAD⁺？'],
    a02: [3,'对比两组积累。哪一组生成得更慢？一分钟后的库存能区分这两种情况吗？'],
    a01: [5,'先看合成与 ATP 水解有没有共享中间产物，再把合成的 ΔG 调到 +35。合在一起的结果在零线哪一侧？'],
    x08: [5,'先分别算出两种计数除以有效长度的结果。再选「没有读段」，此时能知道 B 被跳过了吗？'],
    x06: [4,'比较哪个基因更近，再看供体 1 和 2 的 RNA 比值。知道哪个基因响应后，能确定是哪种蛋白直接调控它吗？'],
    x05: [5,'先看第 0 分钟，两种情况下 RNA 都有 100 条，下一刻增加的速度相同吗？再看稳态时合成和降解怎样平衡。'],
    x02: [2,'先找右侧复制叉的移动方向。哪条新链的 3′ 端越长越远？换到左侧时再对照一次。'],
    x01: [4,'先看 ATAC-seq 测了什么。把样本二的 A 类细胞从 1 个换成 3 个，信号翻倍需要每个细胞都改变吗？'],
    m06: [2,'先数两组各有几个实心点。再揭开两个组织的 RNA 读数，哪个组织能反驳“一定下降”？'],
    m05: [6,'找出带下划线的 UAA。它们是否仍在同一个框里？再看看多出三位时的分组。'],
    m04: [2,'把样本 2 的 A 调到 20。它与样本 1 相比，改变的是总数、版本比例，还是版本种类？这些数字测过蛋白吗？'],
    m03: [2,'先指出模板的 3′ 端。你是按互补关系写 RNA，还是把模板里的 T 直接换成 U 了？'],
    m02: [5,'看样本 B 的三项读数。哪一项能告诉你蛋白有没有活性？'],
    m01: [1,'先看复制叉往哪边走，再看两个绿色箭头。哪条新链能一直跟上它？'],
    g02: [2,'找出例子中的 G。从 0 和从 1 开始编号，各自得到哪个数字？'],
    g01: [2,'先找下链的 5′ 端。你写下的第一个字母，是离这一端最近的那个吗？'],
    c01: [1,'把 O₂ 和 Na⁺ 并排看。它们都很小，哪一个需要亲水的通路？'],
    b04: [8,'先遮住最后一行。只看 RNA 和蛋白两行，能猜出哪一组产物生成更快吗？'],
    b05: [6,'找出两个平均值同为 55 的样本。哪个改变了细胞数，哪个改变了每个细胞的读数？'],
    d01: [3,'把组织、检测文件和独立来源分别数一遍。'],
    d04: [2,'如果两份样本的测序深度相差一倍，预期读数会怎样变？'],
    sc01: [1,'找出图里同为 U1 的 reads，再看各自的 barcode。'],
    sc02: [3,'如果每个 sample 强制删除相同比例，会掩盖什么？'],
    sc03: [1,'沿着 A、B 两行找到 5.303。回到每行起点，原来各有几个 counts？'],
    sc05: [1,'两类数据都相差 10，有几种原因能解释这个差值？'],
    sc06: [1,'把图里 A 和 B 各自的 Control 与 Treatment 配成对。每一对来自谁？'],
    sc07: [1,'先看 Cell A、B 的分数，再看下方的 5、2、0、−1、−3。两排数字分别给谁打分？'],
    sc08: [1,'跟着图里的 (100, 50) 走一遍。缩放和加偏移量时，坐标各用什么单位？'],
    sc09: [4,'如果候选列表漏掉了真正的 cell，模型还能给出高信心吗？'],
    sc10: [4,'把同一 donor 的切片圈在一起。题里的 Moran’s I 比较了哪些点，哪些 donor？'],
    sc12: [2,'沿着十步清单找两件事。什么时候划分 donors，什么时候决定保留哪些 features？'],
    sc15: [2,'把 k、Leiden resolution 和 UMAP min_dist 分别连到邻居、分群或画图。哪一步能改变一条边？'],
    sc16: [3,'画出 condition × batch 四格表。哪些格里有 donor？同一批次里能比较哪两组？'],
    sc17: [1,'遮住 top score，比较 Q-near 和 Q-far 到 A 的距离，再比较各自到 A、B 的距离差。'],
    sc18: [1,'把 N1、N2 的成员名单并排写。哪些字母出现了两次？它们各来自哪个 sample？'],
    sc19: [1,'选图上位置 1 的点。从两端分别作 root，沿同一条线读出它的两个 pseudotime。'],
    sp02: [2,'给 landmarks 分两栏。哪些点参与了拟合，哪些点可用来核对新位置的误差？'],
    sp05: [5,'从平滑后的数值倒推。第一次用到邻居信息是在计算 Moran’s I 时，还是更早？'],
    sp06: [1,'只盯中间两个节点。平滑前后各算一次右值减左值，边界处的差距怎样变了？'],
    sp07: [2,'把 CellChat 和 NicheNet 用到的证据并排列出。哪些输入可能被两边重复使用？'],
    sp08: [2,'任选一个测试 cell，沿 section 追到 donor。训练集里还能找到同一人的其他 cell 吗？'],
    r03: [2,'回看晚期病例的例子。若只比较相同分期的人，原来的表达与生存关联还会一样吗？'],
    r12: [3,'把 batch B 和 treatment 各写成一列 0/1。哪些样本能让两列取值不同？'],
    cb09: [3,'在最后一句找到 center 和 loading。留出的样本是在哪一步第一次参与计算的？'],
    rb01: [2,'图里的 12 个 wells 能追溯到多少个 donors？'],
    sp01: [1,'看混合公式。权重乘在什么量上？'],
    sp03: [4,'哪些图能看出新分配的 transcripts 是否跨过了边界？'],
    sp04: [1,'从 8 µm 处的点出发，到最近邻有多远？'],
    rb07: [3,'两种 permutation 分别交换了什么？']
  };

  // On a phone the evidence named in a cue can be off the right edge of the plot.
  function guideFigures(target) {
    const guides=[];
    const regions=target.querySelectorAll('.concept-figure > div[role="region"]');
    regions.forEach((region,index)=>{
      const bar=document.createElement('div');
      bar.className='review-figure';
      bar.innerHTML='<button type="button" data-review-left>← 左移</button><span>横滑读图</span><button type="button" data-review-right>右移 →</button>';
      region.before(bar);
      const left=bar.firstElementChild, right=bar.lastElementChild;
      const key='biocs-review-figure-v1:'+target.id+'-'+index;
      const sync=()=>{
        const max=region.scrollWidth-region.clientWidth;
        bar.hidden=max<=1;
        left.setAttribute('aria-disabled',String(region.scrollLeft<=1));
        right.setAttribute('aria-disabled',String(region.scrollLeft>=max-1));
      };
      const save=()=>{
        sync();
        if (bar.hidden) return;
        try { sessionStorage.setItem(key,String(region.scrollLeft)); } catch (_) {}
      };
      const move=direction=>region.scrollBy({left:direction*region.clientWidth*.85,
        behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      left.onclick=()=>move(-1);
      right.onclick=()=>move(1);
      try { region.scrollLeft=Number(sessionStorage.getItem(key)) || 0; } catch (_) {}
      region.addEventListener('scroll',save,{passive:true});
      window.addEventListener('pagehide',save);
      const observer=new ResizeObserver(sync);
      observer.observe(region);
      sync();
      guides.push(()=>{
        window.removeEventListener('pagehide',save);
        region.removeEventListener('scroll',save);
        observer.disconnect();
        bar.remove();
      });
    });
    return ()=>guides.forEach(stop=>stop());
  }

  function attach(section,chapter,courses,query) {
    if (!section) return;
    const tools = document.createElement('div');
    tools.className = 'review-tools';
    tools.innerHTML = `
      <button type="button" data-review-pin aria-pressed="false">留待复习</button>
      <details data-review-links><summary>回看本章依据</summary><nav aria-label="选择要回看的段落"></nav></details>
      <p data-review-note role="status"></p>`;
    section.querySelector('.chapter-attempt').before(tools);
    const pin = tools.querySelector('[data-review-pin]');
    const note = tools.querySelector('[data-review-note]');
    const links = tools.querySelector('[data-review-links]');
    const jumpList = links.querySelector('nav');
    const cue = cues[chapter.id];
    chapter.sections.forEach(([title],i) => {
      const a = document.createElement('a');
      a.href = '#step-' + chapter.id + '-' + (i+1);
      a.textContent = (i+1) + '　' + title;
      if (cue && cue[0] === i+1) {
        a.className = 'review-cue';
        const prompt = document.createElement('span');
        prompt.textContent = '带着问题读　'+cue[1];
        a.append(prompt);
        jumpList.prepend(a);
      } else jumpList.append(a);
    });

    let stopGuides;
    function showReturn(target) {
      stopGuides?.();
      document.querySelectorAll('.review-end,.review-context').forEach(el=>el.remove());
      const back = document.createElement('a');
      back.href = '#chapter-check';
      back.dataset.reviewBack = '';
      back.textContent = '回到这道题 ↓';
      const context = document.createElement('aside');
      context.className = 'review-context';
      const question = document.createElement('span');
      const suggested = cue && target.id === 'step-' + chapter.id + '-' + cue[0];
      question.textContent = suggested ? cue[1] : chapter.check[0];
      context.append(question,back);
      target.querySelector('h2').after(context);
      stopGuides=guideFigures(target);
      if (target.offsetHeight > window.innerHeight) {
        const endLink = back.cloneNode(true);
        endLink.removeAttribute('data-review-back');
        endLink.className = 'review-end';
        target.append(endLink);
      }
    }
    jumpList.addEventListener('click', e => {
      const link = e.target.closest('a');
      if (!link) return;
      links.open = false;
      showReturn(document.getElementById(link.hash.slice(1)));
    });
    const answer = section.querySelector('.check-answer');
    answer.insertAdjacentHTML('beforeend',`
      <div class="review-assess">
        <p>合上原文，能说清判断依据和还缺的证据吗？</p>
        <button type="button" data-review-hold>还要练习</button>
        <button type="button" data-review-finish>能独立解释</button>
        <p data-review-result role="status"></p>
      </div>`);
    const result = answer.querySelector('[data-review-result]');
    const queue = document.createElement('div');
    queue.className = 'review-queue';
    queue.innerHTML = `
      <details data-review-list><summary></summary><nav aria-label="待复习的题目"></nav></details>
      <a data-review-next>下一道待复习题 →</a>`;
    section.append(queue);
    const summary = queue.querySelector('summary');
    const nav = queue.querySelector('nav');
    const next = queue.querySelector('[data-review-next]');

    function syncQuery() {
      for (const link of document.querySelectorAll('[data-review-id]')) link.href=href(link.dataset.reviewId,query.value);
    }
    function nextLink(link,rows,id) {
      const index=rows.findIndex(row=>row.id===id);
      const following=rows[index+1] || rows[0];
      link.hidden=!following || following.id===id;
      if (link.hidden) {
        link.removeAttribute('href');
        delete link.dataset.reviewId;
      } else {
        link.dataset.reviewId=following.id;
        link.href=href(following.id,query.value);
      }
    }
    function refresh() {
      const rows = list(courses);
      const index = rows.findIndex(row => row.id === chapter.id);
      note.textContent = result.textContent = '';
      pin.setAttribute('aria-pressed',String(index >= 0));
      pin.textContent = index >= 0 ? '已留待复习' : '留待复习';
      pin.title = index >= 0 ? '从待复习清单移出' : '加入待复习清单';
      queue.hidden = !rows.length;
      summary.textContent = '待复习 ' + rows.length + ' 题';
      nextLink(next,rows,chapter.id);
      const designPin=document.querySelector('[data-design-pin]');
      if (designPin) {
        const active=rows.some(row=>row.id===design.id);
        designPin.textContent=active?'从复习清单移出这组题':'留这组题复习';
        designPin.setAttribute('aria-pressed',String(active));
        nextLink(document.querySelector('[data-design-next-review]'),rows,design.id);
        document.querySelector('[data-design-note]').textContent='';
      }
      nav.replaceChildren();
      for (const row of rows) {
        const a = document.createElement('a');
        a.dataset.reviewId=row.id;
        a.href = href(row.id,query.value);
        a.textContent = chapterId(row.id).toUpperCase() + '　' + row.check[0];
        if (row.id === chapter.id) a.setAttribute('aria-current','true');
        nav.append(a);
      }
    }
    function update(keep,output) {
      const wasPinned = !!saved(chapter);
      const ok = set(chapter,keep);
      refresh();
      if (!ok) output.textContent = '浏览器无法保存清单。改动仅在当前页面有效。';
      else if (keep) output.textContent = '已放入复习清单。此浏览器只记题目，回答留在当前标签页。';
      else output.textContent = wasPinned ? '已移出复习清单，回答仍在此标签页。' : '本题无需加入清单。已读进度单独记录。';
    }
    function toggleDesign() {
      const keep=!saved(design);
      const ok=set(design,keep);
      refresh();
      document.querySelector('[data-design-note]').textContent=!ok?
        '浏览器无法保存清单。改动仅在当前页面有效。':keep?
        '已留待复习。只保存题组标记，选择和读数留在当前标签页。':
        '这组题已移出复习清单。章末短答单独记录。';
    }
    pin.addEventListener('click', () => update(!saved(chapter),note));
    answer.querySelector('[data-review-hold]').addEventListener('click', () => update(true,result));
    answer.querySelector('[data-review-finish]').addEventListener('click', () => update(false,result));
    answer.addEventListener('toggle', () => { if (!answer.open) result.textContent = ''; });
    refresh();
    return {refresh,showReturn,syncQuery,toggleDesign,dispose:()=>stopGuides?.()};
  }
  window.BIOCS_REVIEW = {list,set,href,attach,cues};
})();
