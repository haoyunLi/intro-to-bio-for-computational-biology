/* Synthetic counts. The two rates are constant within each type; only sampling mix changes. */
(() => {
  function calculate(share) {
    if(!Number.isInteger(share)||share<5||share>95||share%5) throw new RangeError('Use 5–95 in steps of 5');
    const group=(n,high,low)=>{
      const first=n*high/10,second=(100-n)*low/10;
      return {first,second,total:first+second,percent:(first+second)/10};
    };
    const a=group(80,80,40),b=group(share,90,50);
    return {a,b,delta:b.percent-a.percent,adjusted:group(80,90,50)};
  }
  function mount(host, chapterId, params) {
    const urlValue=Number(params.get('mix'));
    const key='biocs-composition-v1:'+chapterId;
    let saved;
    try {saved=JSON.parse(sessionStorage.getItem(key))} catch (_) {}
    const valid=v=>Number.isInteger(v) && v>=5 && v<=95 && v%5===0;
    let value=valid(urlValue)?urlValue:valid(saved?.share)?saved.share:20;
    const options=['B 更高','一样','B 更低'];
    let guess=!valid(urlValue) && options.includes(saved?.guess)?saved.guess:'';
    let predictedAt=guess && valid(saved?.predictedAt)?saved.predictedAt:value;
    host.innerHTML=`<h2>两种 cell type 内都升高，合起来呢？</h2>
      <p>合成例子。A、B 两个样本各有 1,000 个细胞。Type 1 的 marker 阳性率从 80% 升至 90%，Type 2 从 40% 升至 50%。A 中 Type 1 占 80%。</p>
      <label>B 中 Type 1 的占比 <output></output><input type="range" min="5" max="95" step="5" value="${value}"></label>
      <div class="mix-actions"><button type="button" data-share="20">反转案例</button><button type="button" data-share="80">相同构成</button></div>
      <fieldset><legend>先猜 B 的整体阳性率</legend><div class="mix-actions">${options.map(o=>'<button type="button" data-guess>'+o+'</button>').join('')}</div></fieldset>
      <div data-revealed hidden>
        <p role="status" tabindex="-1"></p>
        <div class="mix-key"><b>Type 1 阳性</b><b>Type 2 阳性</b>灰色为阴性</div>
        ${['A','B'].map(k=>`<div class="mix-sample"><b>样本 ${k} <strong></strong></b><div class="mix-track" aria-hidden="true"><i></i><i></i></div><small></small></div>`).join('')}
        <p class="mix-message"></p>
        <details><summary>把 B 换成 A 的构成再算一次</summary><p>按 A 的构成，B 的两类细胞分别有 800 和 200 个。阳性总数为 800 × 0.90 + 200 × 0.50 = 820。与 A 的 720 相比，相同构成下的阳性率高 10 个百分点。</p><p>若想描述整份样本，报告观测构成和总比例。若想问同一类型内部发生了什么，先按类型比较。每组这里只给一个样本，1,000 个细胞不能当成 1,000 位独立 donor，也无法单靠这两组数值证明因果。</p></details>
        <button type="button" data-repeat>收起结果，再猜一次</button>
      </div>
      <div class="mix-reading"><a data-transfer target="_blank" rel="noopener noreferrer"></a><a href="https://plato.stanford.edu/entries/paradox-simpson/" target="_blank" rel="noopener noreferrer">原理 · Simpson’s Paradox ↗</a></div>`;
    const get=selector=>host.querySelector(selector);
    get('details').open=Boolean(guess) && saved?.open===true;
    function persist(){
      if (!host.isConnected) return;
      try {sessionStorage.setItem(key,JSON.stringify({share:value,guess,predictedAt,open:get('details').open}))} catch (_) {}
    }
    get('details').addEventListener('toggle',persist);
    function update(){
      const {a,b,delta}=calculate(value);
      get('output').textContent=value+'%';
      get('input').value=value;
      get('[data-transfer]').href='https://haoyunli.github.io/deep-learning-atlas/#/mix?mix='+value;
      get('[data-transfer]').textContent='用 '+value+'% 试试 AI 模型评估 ↗';
      get('fieldset').hidden=Boolean(guess);
      get('[data-revealed]').hidden=!guess;
      persist();
      if(!guess) return;
      const correct=delta===0?'一样':delta>0?'B 更高':'B 更低';
      const verdict=predictedAt===value ?
        (guess===correct?'猜对了。':'再看看两种 cell type 各有多少。') :
        '现在'+(delta===0?'两者相同':correct)+'。';
      get('[role=status]').textContent=predictedAt+'% 时你选了「'+guess+'」。'+verdict+'B − A = '+(delta>0?'+':'')+delta+' 个百分点。';
      host.querySelectorAll('.mix-sample').forEach((el,i)=>{
        const row=i?b:a;
        el.querySelector('strong').textContent=row.percent+'%';
        el.querySelector('i').style.width=row.first/10+'%';
        el.querySelector('i+i').style.width=row.second/10+'%';
        el.querySelector('small').textContent='阳性数 '+row.first+' + '+row.second+' = '+row.total+' / 1,000';
      });
      get('.mix-message').textContent=delta<0?'出现 Simpson’s paradox。B 中阳性率较低的 Type 2 占比更大，组内变化被构成差异盖过了。':delta===0?'总体打平。两种类型内部的升幅被构成差异抵消了。':'总体也更高。试把 Type 1 的占比调到 55% 以下，观察方向。';
    }
    get('input').addEventListener('input',e=>{value=Number(e.target.value);update()});
    host.addEventListener('click',e=>{
      const button=e.target.closest('button');
      if(!button)return;
      if(button.hasAttribute('data-share')) {value=Number(button.dataset.share);update()}
      if(button.hasAttribute('data-guess')) {guess=button.textContent;predictedAt=value;update();get('[role=status]').focus({preventScroll:true})}
      if(button.hasAttribute('data-repeat')) {guess='';get('details').open=false;update();get('[data-guess]').focus()}
    });
    update();
  }
  window.BIOCS_COMPOSITION={mount,calculate};
})();
