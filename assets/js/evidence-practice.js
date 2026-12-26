(() => {
  'use strict';
  const bases = letters => [...letters].map(base=>`<b>${base}</b>`).join('');
  const donor = id => `<div><b>${id}</b><span></span><i></i><i></i><i></i></div>`;
  const read = (cell, codes) => `<div><b>Cell ${cell}</b>${codes.map((u,i)=>
    `<span class="${codes.indexOf(u)===i?'unique':'duplicate'}"><small>Read ${i+(cell==='A'?1:4)}</small>U${u}</span>`).join('')}</div>`;
  const split = (bin,count,a) => `<div>
    <span>Bin ${bin} <b>G = ${count}</b></span>
    <div style="grid-template-columns:${a}fr ${100-a}fr"><b>A ${a}%</b><b>B ${100-a}%</b></div>
    <div data-solution style="grid-template-columns:${a}fr ${100-a}fr"><span>${count*a/100}</span><span>${count*(100-a)/100}</span></div>
  </div>`;
  const library = (name,count,total) => `<div>
    <span>${name} <b>G = ${count}</b>总量 ${total.toLocaleString('en-US')}</span>
    <div><i style="width:${total/80}%"></i><b style="width:${count/80}%"></b></div>
    <div data-solution>${count/total*100}% · ${(count/total*1e6).toLocaleString('en-US')} CPM</div>
  </div>`;
  const questions = [
    {
      id:'rna', name:'转录', topic:'DNA → RNA', chapter:'m03', step:1, source:'两条 DNA 链扮演不同角色',
      title:'从左往右写，新合成的 RNA 是哪条？',
      figure:`<div class="strands">
        <span>Coding strand</span><div>5′ ${bases('ATCG')} 3′</div>
        <span>Template strand</span><div>3′ ${bases('TAGC')} 5′</div>
        <span>RNA</span><div>5′ ${bases('????')} 3′</div>
      </div>`,
      caption:'只看这个转录片段。左端和右端分别标出了链的方向。',
      alt:'Coding strand 从左到右为 5′ ATCG 3′，template strand 为 3′ TAGC 5′，求 5′ 到 3′ 的 RNA。',
      choices:['5′–UAGC–3′','5′–AUCG–3′','5′–GCUA–3′'],
      hints:['你把 template strand 上的 T 换成了 U。先读模板最左端的 T，RNA 里与它配对的是什么？',null,
        '这条序列的顺序翻转了。图中模板左边已经是 3′ 端，RNA 的 5′ 端应该对着哪一端？'],
      math:'模板 3′–TAGC–5′ → RNA 5′–AUCG–3′',
      why:'沿模板从左往右读，T、A、G、C 分别配 A、U、C、G。也可以对照上方的 coding strand，把 T 换为 U 来核对。',
      limit:'这能确定所示片段的配对顺序。单凭这四个碱基，无法知道这个基因在细胞中表达了多少。'
    },
    {
      id:'depth', name:'深度', topic:'RNA-seq · CPM', chapter:'k04', step:2, source:'手算 CPM，看清深度因素',
      title:'换成 CPM 后，B 是 A 的多少倍？',
      figure:`<div class="libraries">${library('A',80,4000)}${library('B',120,8000)}</div>`,
      caption:'灰条长度表示样本总 counts。深色段表示 G 的 counts。两行共用同一刻度。',
      alt:'样本 A 中 G 的 count 为 80，总量 4000。样本 B 中为 120，总量 8000。',
      choices:['1.5 倍','2 倍','0.75 倍'],
      hints:['120 ÷ 80 只比较了原始 counts。如果 B 的总量也变了，两个分母该怎样写？',
        '8,000 ÷ 4,000 是样本总量之比。试着分别计算两份样本中 G 的占比。',null],
      math:'A = 80 ÷ 4,000 × 10⁶ = 20,000 CPM\nB = 120 ÷ 8,000 × 10⁶ = 15,000 CPM',
      why:'B 的原始 count 是 A 的 1.5 倍，样本总量却是 2 倍。两者相除，15,000 ÷ 20,000 = 0.75。',
      limit:'这里比较的是 G 占测得 counts 的份额。仅凭两个 CPM 无法判断每个细胞的绝对 RNA 数量，也不能给出差异显著性。'
    },
    {
      id:'replicate', name:'样本量', topic:'Donor · Replicate', chapter:'d01', step:6, source:'独立来源与技术重复',
      title:'要推广到其他 donors，独立样本量 n 是多少？',
      figure:`<div class="donors">
        <div><span>Donor</span><span>同一份样本的三次测量</span></div>
        ${['D1','D2','D3','D4'].map(donor).join('')}</div>`,
      caption:'每行来自一位独立 donor。每个圆点代表一次技术测量。',
      alt:'四位 donors 各有一份样本，每份样本有三次技术测量。',
      choices:['n = 4','n = 12','n = 3'],
      hints:[null,'你数了所有圆点。沿每一排回到左侧，同一行的三个点共享什么来源？',
        '3 是每份样本测了几次。把同一个来源的读数放在一起，会有几组？'],
      math:'12 个读数 = 4 个来源 × 每份测量 3 次',
      why:'推广的单位是 donor。三次读数共享同一来源，可以用来了解测量波动。先按 donor 汇总，仍然只有四个独立来源。',
      limit:'把 12 个读数都视为彼此独立，可能低估不确定性。若研究问题改为技术波动，三次测量才直接对应要研究的变化。'
    },
    {
      id:'umi', name:'UMI', topic:'Single-cell · UMI', chapter:'sc01', step:1, source:'从分子标签到一列 counts',
      title:'去重后，两个 cells 的 G 计数之和是多少？',
      figure:`<div class="reads">${read('A',[1,2,1])}${read('B',[1,3,3])}</div>`,
      caption:'六条 reads 都来自 G。行表示 cell barcode，U1、U2、U3 表示 UMI。忽略测序错误和 UMI 碰撞。',
      alt:'Cell A 的三条 reads 分别带 U1、U2、U1，Cell B 分别带 U1、U3、U3。所有 reads 来自同一基因。',
      choices:['6 个','4 个','3 个'],
      hints:['每个格子是一条 read。Cell A 内的第 1 和第 3 条 read 在已知标签上有区别吗？',null,
        '你可能把两个 U1 当成同一分子。先遮住其中一行，只在另一行内去重，再交换。'],
      math:'A → {U1, U2} = 2\nB → {U1, U3} = 2\n合计 2 + 2 = 4',
      why:'先按 cell barcode 和 gene 分组，再在组内按 UMI 去重。A 的 U1 和 B 的 U1 属于不同组。',
      limit:'这里的 4 是理想规则下得到的分子计数。它无法补回没有捕获到的 RNA。'
    },
    {
      id:'weight', name:'归属', topic:'Spatial · Soft assignment', chapter:'sc09', step:1, source:'把 assignment 权重带到最终矩阵',
      title:'保留分数权重时，Cell A 收到多少 G？',
      figure:`<div class="weights">${split(1,10,65)}${split(2,6,30)}</div>`,
      caption:'每条都代表一个 bin 的全部信号。长度表示分给 A 和 B 的比例，G 是这个 bin 的总 count。',
      alt:'Bin 1 含 10 个 G，分给 A 的权重为 65%，B 为 35%。Bin 2 含 6 个 G，A 为 30%，B 为 70%。',
      choices:['10','7.6','8.3'],
      hints:['把整个 bin 交给权重较大的 cell，得到的是 hard assignment。题目要求保留每个 bin 的部分贡献。',
        '直接平均两个百分比，相当于两个 bin 一样大。先比较它们各自有多少 G，再算各自分给 A 多少。',null],
      math:'A = 10 × 0.65 + 6 × 0.30 = 8.3\nB = 10 × 0.35 + 6 × 0.70 = 7.7',
      why:'两个 bin 给 A 的贡献分别是 6.5 和 1.8。再核对总量，8.3 + 7.7 = 16，等于输入的 10 + 6。',
      limit:'分数表示模型下的加权贡献。总量守恒只能检查加法，无法证明这些信号真的来自对应 cell。'
    },
    {
      id:'radius', name:'邻居', topic:'Spatial graph · Radius', chapter:'sp04', step:1, source:'先用四个坐标看清选择',
      title:'从 D 出发，哪种规则会连到 C？',
      figure:`<svg class="positions" viewBox="0 0 304 140" aria-hidden="true">
        <path d="M24 65H276" stroke="#8ca6ac" stroke-width="2"/>
        ${[0,1,3,7].map((v,i)=>`<g transform="translate(${24+36*v},65)">
          <circle r="10" fill="${i===3?'#af4c19':'#1b6577'}"/>
          <text y="-23">${'ABCD'[i]}</text>
          <text y="36">${v}</text></g>`).join('')}
        <text x="152" y="131">位置 / µm</text></svg>`,
      caption:'坐标在一条直线上。排除自己，比较 radius ≤ 2 µm 和 directed 1-NN。',
      alt:'四个点的坐标分别是 A 0、B 1、C 3、D 7 µm。',
      choices:['只有 directed 1-NN','两种规则都会连到 C','两种规则都不会连到 C'],
      hints:[null,'C 的确最近。再用 D 和 C 的坐标相减，看看距离是否在 2 µm 以内。',
        '你已经按距离筛过一次。1-NN 只要求从其余点里取最近的一个，它还有距离上限吗？'],
      math:'d(D,C) = 7 − 3 = 4 µm\nd(D,B) = 6 µm，d(D,A) = 7 µm',
      why:'C 是 D 的最近邻，所以 directed 1-NN 会连 D → C。距离 4 µm 超出指定的 radius，换成半径图，D 就没有邻居。',
      limit:'固定 k 保证了出边的数量，却无法保证相同的物理尺度。研究局部范围时，还要核对边长和组织边界。'
    }
  ];

  const key = 'biocs-evidence-v1';
  const get = selector => document.querySelector(selector);
  const idOf = value => questions.find(q=>q.id===value)?.id;
  let active;
  let answers={};
  function warning() {
    get('#storage').textContent='浏览器无法保存进度。本页仍可练习，离开或刷新后可能丢失作答。';
  }
  function restore() {
    let saved;
    try { saved=JSON.parse(sessionStorage.getItem(key)); } catch (_) { warning(); }
    active = idOf(location.hash.slice(1)) || idOf(saved?.active) || questions[0].id;
    if (saved) {
      answers={};
      for (const q of questions) {
        const entry=saved.answers?.[q.id];
        if (Number.isInteger(entry?.choice) && entry.choice>=0 && entry.choice<q.choices.length) {
          answers[q.id]={choice:entry.choice, miss:entry.miss===true};
        }
      }
    }
  }
  function save() {
    try { sessionStorage.setItem(key,JSON.stringify({active,answers})); } catch (_) { warning(); }
  }
  const solved = q => q.hints[answers[q.id]?.choice]===null;
  const current = () => questions.find(q=>q.id===active);
  function progress() {
    get('#progress').textContent='已答对 '+questions.filter(solved).length+' / '+questions.length;
    get('#questions').innerHTML=questions.map((q,i)=>{
      const status=solved(q)?'答对':answers[q.id]?'再试':'未答';
      const mark=solved(q)?'✓':answers[q.id]?'↻':String(i+1);
      return `<a href="#${q.id}" aria-label="第 ${i+1} 题 ${q.name}，${status}" ${q.id===active?'aria-current="step"':''}><span>${mark}</span>${q.name}</a>`;
    }).join('');
  }
  function render() {
    const q=current();
    const source='textbook.html?focus=step-'+q.chapter+'-'+q.step+'&amp;practice='+q.id+'#'+q.chapter;
    get('#question').innerHTML=`
      <div class="prompt">
        <p class="topic">${q.topic}</p>
        <h2 id="title">${q.title}</h2>
        <figure>
          <div class="graphic" role="img" aria-label="${q.alt}">${q.figure}</div>
          <figcaption>${q.caption}</figcaption>
        </figure>
      </div>
      <div class="response">
        <h3>选一个最有依据的判断</h3>
        <div id="choices" role="group" aria-labelledby="title">
          ${q.choices.map((text,i)=>`<button type="button" data-answer="${i}"><b>${'ABC'[i]}</b><span>${text}</span></button>`).join('')}
        </div>
        <div id="feedback" role="status" aria-live="polite"></div>
        <a id="source" href="${source}">回看 ${q.chapter.toUpperCase()} · ${q.source} →</a>
        <div id="actions"></div>
      </div>`;
    draw();
  }
  function draw() {
    progress();
    const q=current();
    const entry=answers[active];
    const correct=solved(q);
    const graphic=get('.graphic');
    graphic.classList.toggle('solved',correct);
    if (correct) {
      if (q.id==='rna') graphic.querySelector('.strands > div:last-child').innerHTML='5′ '+bases('AUCG')+' 3′';
      if (q.id==='umi') graphic.insertAdjacentHTML('beforeend','<p class="key">划掉同一 cell 内重复的 UMI，每行留下两个。</p>');
      if (q.id==='replicate') graphic.insertAdjacentHTML('beforeend','<p class="key">每个独立来源只数一次，共四行。</p>');
      if (q.id==='radius') graphic.querySelector('.positions').insertAdjacentHTML('beforeend',
        '<path d="M132 25V16H276V25" stroke="#096858" stroke-width="2" fill="none"/><rect x="169" y="0" width="70" height="28" fill="#f2f6f6"/><text x="204" y="22">4 µm</text>');
      graphic.setAttribute('aria-label',q.alt+' '+q.math);
    }
    const feedback=get('#feedback');
    feedback.className=correct?'right':entry?'hint':'';
    for (const button of get('#choices').children) {
      const selected=Number(button.dataset.answer)===entry?.choice;
      button.setAttribute('aria-pressed',String(selected));
      button.setAttribute('aria-disabled',String(correct));
      button.tabIndex=correct && !selected ? -1 : 0;
    }
    if (correct) {
      feedback.innerHTML=`<h3>判断正确</h3><p class="formula">${q.math}</p><p>${q.why}</p><p><b>证据边界</b>　${q.limit}</p>`;
    } else if (entry) {
      feedback.innerHTML=`<h3>再试一次</h3><p>${q.hints[entry.choice]}</p>`;
    } else feedback.replaceChildren();
    const index=questions.indexOf(q);
    const order=questions.slice(index+1).concat(questions.slice(0,index));
    const next=order.find(row=>!solved(row));
    const done=correct && !next;
    const missed=questions.filter(row=>answers[row.id]?.miss);
    get('#actions').innerHTML=`
      ${done?`<p>六题已答对。${missed.length?'可以遮住答案，再做刚才需要提示的题。':'可以换一题，试着口述理由。'}</p>`:''}
      ${next?`<a id="next" href="#${next.id}">${correct?'下一题':'先看下一题'} · ${next.name} →</a>`:''}
      ${correct?`<button type="button" data-explain>对照原图 ↑</button><button type="button" data-redo="${q.id}">重做本题</button>`:''}
      ${done && missed.length?`<div class="again">用过提示 ${missed.map(row=>`<button type="button" data-redo="${row.id}">${row.name}</button>`).join('')}</div>`:''}`;
  }
  function showQuestion() {
    active=idOf(location.hash.slice(1)) || questions[0].id;
    save();
    render();
    get('#question').focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
  }
  get('#question').addEventListener('click',event=>{
    const answer=event.target.closest('[data-answer]');
    if (answer && !solved(current())) {
      const choice=Number(answer.dataset.answer);
      answers[active]={choice,miss:!!current().hints[choice] || !!answers[active]?.miss};
      save();
      draw();
      const feedback=get('#feedback');
      if (feedback.getBoundingClientRect().bottom>innerHeight-12) {
        feedback.scrollIntoView({block:'nearest',behavior:'instant'});
      }
    }
    if (event.target.closest('[data-explain]')) {
      get('#question').focus({preventScroll:true});
      get('#question').scrollIntoView({block:'start',behavior:'instant'});
    }
    const retry=event.target.closest('[data-redo]');
    if (retry) {
      const id=retry.dataset.redo;
      delete answers[id];
      if (id===active) showQuestion();
      else {save(); location.hash=id;}
    }
  });
  window.addEventListener('hashchange',showQuestion);
  window.addEventListener('pageshow',e=>{ if(e.persisted){restore();render();} });
  restore();
  if (location.hash!=='#'+active) history.replaceState(null,'','#'+active);
  save();
  render();
})();
