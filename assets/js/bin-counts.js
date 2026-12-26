/* SC09's same two synthetic bins. Both methods retain the count total. */
(() => {
  const valid=n=>Number.isInteger(n) && n>=5 && n<=95 && n%5===0;
  function counts(share) {
    if (!valid(share)) throw new RangeError('Use 5–95 in steps of 5');
    const softA=share/10+1.5;
    // At p=.5 neither candidate is preferred. Leave those counts unassigned.
    const hardA=share>50?10:0;
    return {soft:[softA,(145-share)/10,0],hard:[hardA,share<50?16:6,share===50?10:0]};
  }
  function mount(host,params) {
    const key='biocs-bin-counts-v1';
    let saved;
    try {saved=JSON.parse(sessionStorage.getItem(key));} catch (_) {}
    const incoming=Number(params.get('bin'));
    let share=valid(incoming)?incoming:valid(saved?.share)?saved.share:80;
    const get=s=>host.querySelector(s);
    host.innerHTML=`<h2>边界移动一点，哪个 cell 的计数会跳变？</h2>
      <p>沿用上图的两个 bin。Bin 1 有 10 个 G 计数，Bin 2 有 6 个。Bin 2 归 A、B 的权重固定为 25%、75%。两个 bin 都没有背景项。</p>
      <label>Bin 1 归 A 的权重 <output></output><input type="range" min="5" max="95" step="5" autocomplete="off"></label>
      <div class="bin-options"><button type="button" data-bin="45">偏 B</button><button type="button" data-bin="50">平分</button><button type="button" data-bin="55">偏 A</button><button type="button" data-bin="80">恢复例题</button></div>
      <figure><figcaption>每条共 16 个计数。蓝色给 A，斜纹给 B，灰色待定。</figcaption>
      ${['Soft · 按权重分','Hard · 整个 bin 给胜者'].map(label=>'<div class="bin-row"><b>'+label+'</b><div aria-hidden="true"><i></i><i></i></div><span></span></div>').join('')}</figure>
      <p class="bin-note" role="status"></p>
      <details><summary>手算两个 bin 的贡献</summary><p data-bin-work></p>
      <p>一个 bin 可能跨越多个 cell。Soft 保留分数权重，适合看汇总对边界的敏感性。Hard 适合需要唯一标签的场景，需先定好同分与拒绝规则。这里恰好同分时保留待定计数。</p>
      <p>若把权重当作整 bin 归属的概率，Soft 给出期望。分数计数不是新观测到的整数。总数守恒也不能证明归属正确。下游若要求原始计数，先核对输入假设。</p></details>
      <a data-bin-link target="_blank" rel="noopener noreferrer"></a>`;
    function update() {
      const {soft,hard}=counts(share);
      get('output').textContent=share+'%';
      get('input').value=share;
      for (const button of host.querySelectorAll('[data-bin]')) button.setAttribute('aria-pressed',String(Number(button.dataset.bin)===share));
      host.querySelectorAll('.bin-row').forEach((row,i)=>{
        const [a,b,u]=i?hard:soft;
        row.querySelector('i').style.width=a*100/16+'%';
        row.querySelector('i+i').style.width=b*100/16+'%';
        row.querySelector('span').textContent='A 拿到 '+a+' · B 拿到 '+b+' · 待定 '+u;
      });
      get('.bin-note').textContent=share===50?'Bin 1 同分。Soft 各给 5，Hard 先把 10 个都留作待定。':'Bin 1 的 Hard 结果是 '+(share>50?'A':'B')+'。试试 45% 和 55%。Soft 下 A 只多 1 个计数，Hard 下却会多 10 个。';
      get('[data-bin-work]').textContent='Soft 下 A = 10 × '+share/100+' + 6 × 0.25 = '+soft[0]+'。B = 16 − '+soft[0]+' = '+soft[1]+'。Hard 下 Bin 2 的 6 个都给 B。';
      const link=get('[data-bin-link]');
      link.href='https://haoyunli.github.io/deep-learning-atlas/#/assignment-risk?bin='+share;
      link.textContent='带着 '+share+'% 去 AI 站，算 A 至少拿到 12 个计数的概率 ↗';
      try {sessionStorage.setItem(key,JSON.stringify({share,open:get('details').open}));} catch (_) {}
    }
    get('details').open=!valid(incoming) && saved?.open===true;
    get('details').addEventListener('toggle',()=>{if(host.isConnected)update();});
    get('input').addEventListener('input',e=>{share=Number(e.target.value);update();});
    host.addEventListener('click',e=>{
      const next=Number(e.target.closest('[data-bin]')?.dataset.bin);
      if(valid(next)){share=next;update();}
    });
    update();
  }
  window.BIOCS_BIN_COUNTS={counts,mount};
})();
