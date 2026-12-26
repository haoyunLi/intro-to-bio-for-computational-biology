(() => {
  'use strict';
  const M=window.BIOCS_METHODS_MATH,host=document.querySelector('#methods-lab'),tabs=document.querySelector('#methods-tabs');
  const C={blue:'#1b55b5',teal:'#08766e',warm:'#a44920',gray:'#71839b',pale:'#d6e4f5'};
  const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const reading = window.BIOCS_CHAPTER_NAV.experimentSource(new URLSearchParams(location.search));
  const returnLink = reading ? `<a class="methods-course-return" href="${esc(reading.href)}">返回原课程 <span>${esc(reading.title)}</span></a>` : '';
  const compactReturnLink = reading ? `<a class="methods-course-return-short" href="${esc(reading.href)}" aria-label="返回原课程：${esc(reading.title)}">返回原课程</a>` : '';
  const f=(v,d=2)=>v===null?'Not identifiable':Number(v).toFixed(d),avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
  // On this slider grid nonzero residuals are multiples of 0.0125.
  // Keep the smallest loss (2 × .0125²), without exposing floating-point dust.
  const lossText=value=>f(value,7).replace(/(\.\d{3}\d*?)0+$/, '$1');
  const residualText=value=>f(Math.abs(value)<1e-12?0:value,4);
  const source={ambient:['OSCA · Ambient contamination','https://bioconductor.org/books/release/OSCA.multisample/ambient-problems.html'],graph:['Squidpy · Radius graph','https://squidpy.readthedocs.io/en/stable/api/squidpy.gr.spatial_neighbors_radius.html'],integration:['Seurat · Integration methods','https://satijalab.org/seurat/articles/seurat5_integration'],deconvolution:['Cell2location · Reference and spatial mapping','https://cell2location.readthedocs.io/en/latest/notebooks/cell2location_tutorial.html'],abundance:['OSCA · Differential abundance','https://bioconductor.org/books/release/OSCA.multisample/differential-abundance.html'],validation:['scikit-learn · Grouped cross-validation','https://scikit-learn.org/stable/modules/cross_validation.html#cross-validation-iterators-for-grouped-data']};
  const config={
    ambient:{name:'Ambient RNA',title:'一个不该出现的 marker，是细胞表达还是 contamination？',intro:'固定观测 counts=[650,190,160]。生成它们的真实 cell profile=[800,200,0]，ambient profile=[0.05,0.15,0.80]，真实 contamination fraction=0.20。只改变你假设的 ρ̂。',defaults:{rho:.2},controls:[['range','rho','Estimated contamination ρ̂',0,.45,.025]],question:'校正后出现 negative counts，直接截到 0 就证明恢复了真实表达吗？',options:['不能，可能是 contamination model 或参数不合适','能，nonnegative 就是 biological truth','能，library total 守恒就足够'],answer:0,feedback:'Nonnegativity 是约束，不是证据。错误 ρ̂ 会减去真实信号；clipping 与重新归一化还会改变其他 genes。',use:'发现跨 cell types 广泛出现高丰度来源组织的 markers，或 condition 改变了 ambient profile 时，检查 unfiltered droplets、empty-droplet profile 和 per-sample contamination。',trade:'SoupX、DecontX、CellBender 使用不同统计假设与输入。Correction 可能减少假 marker，但依赖 ambient estimation、cluster/context 和模型设定；不要只以 marker 消失为成功标准。',settings:'这里的 ρ̂ 是已知 profile 的算术旋钮，不是软件默认值。真实分析按 capture/sample 估计，比较一小段合理 contamination 范围，保留原 counts、corrected layer 与低丰度 markers 的变化。',boundary:'这里只反解一个确定性 mixture；不是 SoupX、DecontX 或 CellBender 的完整实现。Clipped rescaled values 可能为 fractional，不能自动当成新的 observed integer counts。',links:['sc13','sc02'],source:'ambient'},
    graph:{name:'Neighbors & smoothing',title:'图上的一条新边，怎样把组织边界抹平？',intro:'8 个位置分成两个区域，初值分别为 0 与 10。用 radius 或 kNN 建图，按行归一化 weights，再反复计算邻域平均。每一步都显示真正的数值变化。',defaults:{mode:'radius',radius:1.1,k:2,alpha:.5,steps:0},controls:[['select','mode','Graph construction',[['radius','Radius graph'],['knn','Symmetric union kNN']]],['range','radius','Radius（坐标单位，仅 Radius）',.5,4.5,.1],['range','k','Neighbors k（仅 kNN）',1,5,1],['range','alpha','Smoothing weight α',0,1,.1]],question:'平滑后同一区域更整齐，是否说明恢复了真实 biological domain？',options:['不一定，图和 smoothing 也能制造整齐区域','一定，Moran’s I 越大越正确','一定，边越多越稳定'],answer:0,feedback:'先定义距离、边与权重，再解释结果。平滑可能去噪，也会把边界两侧混合；处理后的 autocorrelation 不能当作独立验证。',use:'Spatial radius 适合明确的物理作用尺度；kNN 控制局部 neighbor 数但可能跨空隙连边。Single-cell 在 PC/latent space 建图还需要检查 HVG、PC、metric 与 batch。',trade:'Radius 保留物理尺度但密度低处可能 isolated；kNN 连接较稳定但边长不固定。Smoothing 降噪的同时损失边界、rare states 和局部异常。',settings:'本例 kNN 用 union symmetrization，距离相同时按点 ID 打破 tie；无 self-loop。Moran 使用 row-normalized weights、孤立行全零；smoothing 对 isolates 保留原值。真实分析画 edge-length distribution，按 section 分图，再比较 k/radius、resolution 与 seed。Row-normalized smoothing 一般不保持普通 counts 总和；α 很大时 signed contrast 甚至可能短暂反向，不保证每步 Moran 增大。',boundary:'迭代规则 xₜ₊₁=(1−α)xₜ+αWxₜ。它不是 Leiden、STAGATE 或任何完整 domain 模型；Moran’s I 仅为描述值，没有 permutation p-value。',links:['sc15','sp04','sp06','sp05','graph'],source:'graph'},
    integration:{name:'Integration',title:'Batch 混在一起时，biology 还在吗？',intro:'每个点有已知 type A/B；真实 type gap=4。Batch 1 再加一个 technical shift。比较 balanced design 与 type/batch 完全混杂，用最简单的 batch-mean centering 看可识别性。',defaults:{layout:'balanced',shift:4,strength:1},controls:[['select','layout','Biology / Batch design',[['balanced','Balanced · 每个 batch 都有 A/B'],['confounded','Confounded · Batch 0=A, Batch 1=B']]],['range','shift','Known technical shift',0,6,.5],['range','strength','Centering strength λ',0,1,.1]],question:'两个 batches 完全重叠，是否足以证明 integration 成功？',options:['不足，还要验证 biological differences 被保留','足够，batch mixing 就是唯一目标','足够，UMAP 比 raw counts 更接近真值'],answer:0,feedback:'完全混杂时，观测到的 batch gap 包含 biological gap。强制 centering 会把两者一起减去；算法不能凭空获得缺少的 crossed observations。',use:'多个 batches 中存在可对齐的共享状态，目标是共同 embedding、clustering 或 label transfer 时考虑 integration。是否用于 DE 要另看方法输出和研究 design。',trade:'Harmony、anchors/RPCA 与 scVI 的目标和假设不同。更强 mixing 可能损伤 rare types、continuous trajectories 或 condition-specific states；应同时评估 biology conservation。',settings:'λ 只是教学 centering 强度，不能照抄为 Harmony theta 或 scVI 参数。真实设置先核对 batch labels、HVG/latent inputs、共享 cell types，再分别看 batch mixing、markers、rare populations 与 held-out mapping。DE 通常回到合适的 counts/model 和 donor design。',boundary:'图中仅执行 batch mean subtraction，并未运行 Harmony、Seurat integration 或 scVI。已知 truth 用于演示；真实数据没有这种直接 truth 指标。',links:['sc16','sc05','cb13'],source:'integration'},
    deconvolution:{name:'Deconvolution',title:'Reconstruction 很好，cell-type proportion 就唯一吗？',intro:'两类 reference signatures 的总量均为 10，真实 A fraction=0.65。改变它们的区分度和一小点观测扰动，求约束 wA+wB=1、w≥0 的 least-squares 解。',defaults:{contrast:6,noise:0},controls:[['range','contrast','Signature contrast c',0,8,.25],['range','noise','Observed perturbation ε（G1 加、G2 减）',-1,1,.05]],question:'两类 references 完全相同，即使 residual=0，能确定它们各占多少吗？',options:['不能，不同 weights 给出相同 prediction','能，取最大权重即可','能，多跑几个 epochs 就会有唯一答案'],answer:0,feedback:'这是 identifiability 问题。完全相同时所有 weights 都同样拟合；近似相同时微小 noise 就可能大幅改变估计。',use:'Mixed spots/bin 的观测需要由多个 cell types 解释，且有合适的 reference、共享 genes 和技术差异处理时考虑 deconvolution。Cell mapping 回答的是另一种位置分配问题。',trade:'Reference 提供可解释 cell-type 结构，但缺失状态、相近 signatures、platform effects 与 RNA content 差异会混淆比例。Low residual 并不自动证明 abundance 准确。',settings:'先检查 reference completeness、marker specificity、gene overlap、counts scale 与 posterior/residual diagnostics。Cell2location 的 expected cells per location 是 prior，应由 histology/assay 支撑并做 sensitivity；不能把本例 fraction 当软件输出的 absolute cells。',boundary:'这是 2-gene constrained least squares，不是 RCTD/Cell2location/Tangram。Near-fit range 使用人为 Δloss≤0.1，只显示 sensitivity，不是 confidence interval 或 Bayesian credible interval。',links:['sp01','sc12'],source:'deconvolution'},
    abundance:{name:'Cell composition',title:'A 的比例下降，A 的绝对数量一定减少了吗？',intro:'三个 paired donors。每位 donor 的 A、B 真正数量固定，只让 T 的 C population 扩增；再选择是否让 T 中 A 更容易被 capture。真实 absolute counts 仅在这个 synthetic system 中已知。',defaults:{expansion:3,capture:1},controls:[['range','expansion','C population expansion in T',1,5,.5],['range','capture','A capture multiplier in T',.5,2,.1]],question:'固定 A/B 数量，只增加 C，A 的比例和 A/B log-ratio 会怎样？',options:['A proportion 下降，但 A/B log-ratio 不变','两者必然一起下降','两者都代表 A absolute count，所以都不变'],answer:0,feedback:'Proportion 的分母包含 C，log-ratio 的参考是 B。它们回答不同问题；差异 capture 会进一步改变这两种测量，donor replication 本身无法修复 selection bias。',use:'比较 conditions 的 cell composition 时，按 sample/donor 聚合 cell-type 或 neighborhood counts，明确 denominator/reference 和 paired design。Milo 关注 overlapping neighborhoods；scCODA 等方法显式处理 compositional structure。',trade:'Cluster-level 方法解释清楚但受 resolution 与 annotation 影响；neighborhood 方法能发现连续状态变化但有重叠检验与复杂 FDR。任何 dissociation/capture bias 都可能混入观测。',settings:'检查每个 sample 的总 cells、rare types、cell-type annotation 一致性、paired status、batch 和参考类别稳定性。不要把全部 cells 合并成一张 2×2 table 后声称 donor-level condition effect。',boundary:'3 个 synthetic donors，只展示测量分母与 paired summaries；没有进行 DA hypothesis test，也没有把 recovered cell numbers 当作组织 absolute abundance。',links:['sc18','r11','sc06'],source:'abundance'},
    validation:{name:'Validation split',title:'预测新邻居、新区域，还是新 donor？',intro:'一个 1D tissue 有 12 个坐标 x=0…11，signal=x。使用只看坐标的 1-nearest-neighbor predictor。Interleaved split、整块留出与新 donor 留出，会让同一 predictor 回答不同问题。',defaults:{strategy:'interleaved',buffer:0,shift:4},controls:[['select','strategy','Evaluation target',[['interleaved','Interleaved spots · 局部插值'],['block','Held-out block · 新区域'],['donor','Held-out donor · 新 donor']]],['range','buffer','Train/test buffer（仅 Block；坐标单位）',0,3,1],['range','shift','New donor signal shift（仅 Donor）',0,6,.5]],question:'随机拆散同一 section 的邻近 spots，能直接证明对新 donor 的泛化吗？',options:['不能，independent unit 和 deployment target 不同','能，test spots 没参与 fitting 就足够','能，只要 held-out spots 超过 20%'],answer:0,feedback:'邻近 observations 共享空间结构，随机 cell/spot split 往往更接近 interpolation。新 region、section、donor 要用匹配的 holdout，preprocessing 和调参也必须留在 training/development folds。',use:'先写模型未来面对什么：同一切片缺失位置、新区域、新 section，还是新 donor。再选择 spatial blocking、buffer、group split 与外部测试。',trade:'Block/donor holdout 更接近跨区域或跨个体目标，但样本更少、误差波动更大，也可能引入 covariate shift。低分不自动表示算法无用；高分不自动覆盖其他部署目标。',settings:'本例 Interleaved 是确定的交错划分，用来说明随机拆分可能产生的邻近关系，并非一次随机 CV。1NN 距离 tie 按较小 x。Block=右半段，buffer 移除邻近训练点；Donor B 与 A 共享坐标但 signal 增加 shift。',boundary:'不同 split 的 test distribution 和 train size 不同，这不是公平算法排行榜。Mean nearest-coordinate distance=0 也不能消除 donor shift；真实验证还需 donor 数量和 uncertainty。',links:['sp08','sc12','cb10'],source:'validation'}
  };
  const topicFromHash = () => {
    const id = location.hash.slice(1);
    return Object.hasOwn(config, id) ? id : null;
  };
  const state=Object.fromEntries(Object.entries(config).map(([k,v])=>[k,{...v.defaults}])),answers={},checked={};
  const pins = {};
  const chartViews = Object.fromEntries(Object.keys(config).map(id => [id,{open:false,left:0,full:false}]));
  const experimentKey = id => `biocs.methods-experiment.v1.${id}`;
  function readParams(id, values, strict = false) {
    const topic = config[id];
    const params = {...topic.defaults};
    for (const [kind,key, ,min,max,step] of topic.controls) {
      const value = values?.[key];
      if (kind === 'select' ? min.some(([option]) => option === value)
        : Number.isFinite(value) && value >= min && value <= max
          && Math.abs((value-min)/step - Math.round((value-min)/step)) < 1e-8) {
        params[key] = value;
      } else if (strict) return null;
    }
    const steps = values?.steps;
    if (id === 'graph' && Number.isInteger(steps) && steps >= 0 && steps <= 8) params.steps = steps;
    else if (strict && id === 'graph') return null;
    return params;
  }
  function loadExperiment(id) {
    let saved;
    try {
      const raw = sessionStorage.getItem(experimentKey(id));
      if (raw === null) return false;
      saved = JSON.parse(raw);
    } catch {
      return false;
    }
    if (!saved || typeof saved !== 'object') return false;
    const topic = config[id];
    const params = readParams(id, saved.params);
    pins[id] = saved.pin ? readParams(id, saved.pin, true) : null;
    state[id] = params;
    delete answers[id];
    if (Number.isInteger(saved.answer) && saved.answer >= 0 && saved.answer < topic.options.length) {
      answers[id] = saved.answer;
    }
    checked[id] = answers[id] !== undefined && saved.checked === true;
    const left = saved.chart?.left;
    chartViews[id] = {
      open: saved.chart?.open === true,
      numbers: [0,1].map(i => Math.max(0, Number.isFinite(saved.chart?.numbers?.[i]) ? saved.chart.numbers[i] : 0)),
      matrix: saved.chart?.matrix === true,
      ...(id === 'graph' ? {keepStep:saved.chart?.keepStep !== false} : {}),
      left: Number.isFinite(left) && left > 0 ? left : 0,
      full: saved.chart?.full === true || left > 0,
      ...(id === 'deconvolution' ? {lockLoss:saved.chart?.lockLoss === true} : {})
    };
    return true;
  }
  function saveExperiment() {
    try {
      sessionStorage.setItem(experimentKey(active), JSON.stringify({
        params:state[active], pin:pins[active], answer:answers[active], checked:checked[active], chart:chartViews[active]
      }));
    } catch {
      // Controls still work in the current document if storage is unavailable.
    }
  }
  function syncInputs() {
    host.querySelector('[data-switch-topic]').value = active;
    if (active === 'graph') host.querySelector('[data-keep-step]').checked = chartViews.graph.keepStep !== false;
    if (active === 'deconvolution') host.querySelector('[data-loss-lock]').checked = chartViews.deconvolution.lockLoss === true;
    host.querySelectorAll('[data-param]').forEach(input => {
      input.value = state[active][input.dataset.param];
    });
    host.querySelectorAll('input[name="method-answer"]').forEach(input => {
      input.checked = Number(input.value) === answers[active];
    });
  }
  for (const id of Object.keys(config)) loadExperiment(id);
  const deconvolutionPresets = {
    distinguishable: config.deconvolution.defaults,
    identical: {contrast:0,noise:0}
  };
  let active=topicFromHash() || 'graph',timer=null;
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function compute(s=state[active]) {
    switch (active) {
      case 'ambient': return M.ambient(s.rho);
      case 'graph': return M.graph(s.mode,s.radius,s.k,s.alpha,s.steps);
      case 'integration': return M.integration(s.layout,s.shift,s.strength);
      case 'deconvolution': return M.deconvolution(s.contrast,s.noise);
      case 'abundance': return M.abundance(s.expansion,s.capture);
      case 'validation': return M.validation(s.strategy,s.buffer,s.shift);
    }
  }
  // Freeze inputs, not rounded labels. The same model supplies both columns.
  function comparisonData(id, s, r) {
    switch (id) {
      case 'ambient':
        return [`ρ̂ ${f(s.rho,3)}`, ['G3 截断前', r.raw[2], 2], ['L1 error', r.error, 2]];
      case 'graph':
        return [`${s.mode === 'radius' ? 'r '+f(s.radius,1) : 'k '+s.k} · α ${f(s.alpha,1)} · 第 ${s.steps} 步`,
          ['跨界边', r.cross, 0], ['区域均值差', r.contrast, 2]];
      case 'integration':
        return [`${s.layout === 'balanced' ? 'Balanced' : 'Confounded'} · shift ${s.shift} · λ ${s.strength}`,
          ['Type gap', r.afterGap, 2], ['Batch gap', r.batchGap, 2]];
      case 'deconvolution':
        return [`c ${s.contrast} · ε ${f(s.noise,2)}`, ['A fraction', r.fitted, 3], ['Loss', r.bestLoss, lossText]];
      case 'abundance':
        return [`C ×${s.expansion} · A capture ×${s.capture}`,
          ['A 变化 (pp)', r.fractionDelta*100, 2], ['Δ log₂(A/B)', r.ratioDelta, 3]];
      case 'validation':
        return [s.strategy === 'donor' ? 'Donor · shift '+s.shift : s.strategy === 'block' ? 'Block · buffer '+s.buffer : 'Interleaved',
          ['平均距离', r.distance, 2], ['MAE', r.mae, 3]];
    }
  }
  const comparisonTools = `<div class="methods-compare">
    <div class="methods-compare-actions">
      <button type="button" data-pin>记为对照</button>
      <button type="button" data-restore-pin hidden>还原对照</button>
      <button type="button" data-clear-pin hidden>取消对照</button>
    </div>
    <div data-comparison aria-live="polite"></div>
  </div>`;
  function updateComparison(current, reference) {
    const pin = pins[active];
    const wrap = host.querySelector('[data-comparison]');
    host.querySelector('[data-pin]').textContent = pin ? '更新对照' : '记为对照';
    host.querySelector('[data-restore-pin]').hidden = !pin;
    host.querySelector('[data-clear-pin]').hidden = !pin;
    if (!pin) {
      wrap.textContent = '';
      return;
    }
    const now = state[active];
    const [before, ...base] = comparisonData(active,pin,reference);
    const [after, ...next] = comparisonData(active,now,current);
    const labels = (x,d) => x === null ? '无唯一解' : typeof d === 'function' ? d(x) : f(x,d);
    const rows = next.map(([title, value, digits], i) => {
      const ref = base[i][1];
      return `<tr><th scope="row">${title}</th><td>${labels(ref,digits)}</td><td>${labels(value,digits)}</td></tr>`;
    });
    let note = before === after ? '调一个参数，观察右列怎样变化。' : '';
    if (active === 'graph' && pin.steps !== now.steps) note = '两列步数不同。还原对照后只改变一个参数，比较同一步。';
    if (active === 'validation' && pin.strategy !== now.strategy) note = '测试目标变了，不能凭 MAE 判定哪种划分更好。';
    if (active === 'deconvolution' && (pin.contrast === 0 || now.contrast === 0)) note = 'c = 0 时任意比例都给出相同的 loss。';
    wrap.innerHTML = `<p>对照 · ${esc(before)}<br>当前 · ${esc(after)}</p>
      <table aria-label="记录值与当前值"><thead><tr><th scope="col">读数</th><th scope="col">对照</th><th scope="col">当前</th></tr></thead>
      <tbody>${rows.join('')}</tbody></table>${note ? `<p>${note}</p>` : ''}`;
  }
  function graphOverview(r) {
    const xy = r.points.map(([x,y]) => [24+x*52,32+y*54]);
    const edges = r.edges.map(([i,j]) => {
      const crosses = (i<4) !== (j<4);
      return `<path d="M${xy[i].join(' ')}L${xy[j].join(' ')}" stroke="${crosses?C.warm:'#94acc7'}" stroke-width="${crosses?1.8:1.3}"/>`;
    });
    const nodes = xy.map(([x,y],i) => `<circle cx="${x}" cy="${y}" r="11" fill="${i<4?C.blue:C.teal}"/>
      <text x="${x}" y="${y+4}" text-anchor="middle" fill="white">${i+1}</text>
      <text x="${x}" y="${y+(y===32?-16:26)}" text-anchor="middle">${f(r.values[i])}</text>`);
    const label = `第 ${r.steps} 步，跨界边 ${r.cross} 条。各点 signal：${r.values.map(v => f(v)).join('、')}`;
    return `<svg role="img" aria-label="${label}" viewBox="0 0 256 118">
      <path d="M128 8V110" stroke="#68829c" stroke-dasharray="4 4"/>
      ${edges.join('')}${nodes.join('')}</svg>
      <figcaption>虚线是区域边界，橙线是跨界边。数字为各点 signal。</figcaption>`;
  }
  // Small, fixed-scale figures keep all groups visible while the full plots stay available.
  function compactFigure(description, rows) {
    return `<svg role="img" aria-label="${esc(description)}" viewBox="0 0 256 120">${rows}</svg>
      <figcaption>${esc(description)}</figcaption>`;
  }
  function summaryPlot(r) {
    const center = 'text-anchor="middle"';
    if (active === 'ambient') {
      const genes = r.truth.map((truth,i) => {
        const x = 23+i*87, y = count => 98-count/10;
        return `<rect x="${x}" y="${y(r.observed[i])}" width="16" height="${r.observed[i]/10}" fill="${C.blue}"/>
          <rect x="${x+19}" y="${y(r.corrected[i])}" width="16" height="${r.corrected[i]/10}" fill="${C.teal}"/>
          <path d="M${x-6} ${y(truth)}h47" stroke="${C.warm}" stroke-width="2" stroke-dasharray="4 2"/>`
          + text(x+17,115,`G${i+1}`,center)+text(x+27,y(Math.max(truth,r.corrected[i]))-6,f(r.corrected[i],0),center);
      });
      return compactFigure('蓝柱为观测，绿柱和数字为校正结果，虚线为真值。总量固定为 1000。', genes.join(''));
    }
    if (active === 'integration') {
      const x = v => 61+v*17;
      const rows = [0,1].flatMap(batch => ['before','after'].map((key,j) => {
        const y = 12+batch*49+j*21;
        return text(0,y+4,`B${batch} ${j?'后':'前'}`)
          + `<path d="M52 ${y}H244" stroke="${C.pale}"/>`
          + r.rows.filter(v => v.batch === batch).map(v => v.type ?
            `<rect x="${x(v[key])-3.5}" y="${y-3.5}" width="7" height="7" fill="${C.teal}"/>` :
            `<circle cx="${x(v[key])}" cy="${y}" r="3.5" fill="${C.blue}"/>`).join('');
      }));
      return compactFigure('圆点为 A，方块为 B。逐批看校正前后，两种类型的距离还保留多少？',
        rows.join('')+[0,2,4,6,8,10].map(v => text(x(v),112,v,center)).join(''));
    }
    if (active === 'abundance') {
      const colors = [C.blue,C.teal,C.warm];
      const rows = r.rows.map((v,i) => {
        const x = 16+Math.floor(i/2)*84+(i%2)*34;
        let y = 83;
        return v.captured.map((count,g) => {
          const h = count/v.total*77;
          y -= h;
          return `<rect x="${x}" y="${y}" width="22" height="${h}" fill="${colors[g]}"/>`;
        }).join('') + text(x+11,98,v.condition,center) + (i%2 ? '' : text(x+28,116,`D${v.donor}`,center));
      });
      return compactFigure('每位 donor 左为对照 C，右为处理 T。柱高均为 100%，从下到上依次为 A、B、C 三类。', rows.join(''));
    }
    if (active === 'validation') {
      const x = v => 22+v*20, y = v => 98-5*v;
      const train = r.train.map(v => `<circle cx="${x(v.x)}" cy="${y(v.y)}" r="3.3" fill="${C.blue}"/>`);
      const test = r.test.map(v =>
        `<path d="M${x(v.x)} ${y(v.y)}V${y(v.predicted)}" stroke="${C.gray}"/>
          <circle cx="${x(v.x)}" cy="${y(v.y)}" r="4.5" fill="none" stroke="${C.teal}" stroke-width="1.5"/>
          <path d="M${x(v.x)-3} ${y(v.predicted)-3}l6 6m-6 0l6 -6" stroke="${C.warm}" stroke-width="2"/>`);
      return compactFigure('横轴为位置 x，纵轴为 signal。实心点是训练值，空心圈是测试真值，叉号是预测。竖线表示误差。',
        [0,9,18].map(v => text(0,y(v)+4,v)+`<path d="M16 ${y(v)}H250" stroke="${C.pale}"/>`).join('')
        + [0,3,6,9,11].map(v => text(x(v),116,v,center)).join('') + train.join('') + test.join(''));
    }
    return graphOverview(r);
  }
  function explainChange(r) {
    switch (active) {
      case 'graph': {
        if (r.isolates === 8) return '全是孤立点，signal 保持原值。Radius 达到 1 才能连边。';
        if (r.cross === 0) return `没有跨界边，两侧内部的值又完全相同。试把 ${r.mode === 'radius' ? 'Radius 调到 2' : 'k 调到 4'} 再走一步。`;
        if (r.alpha === 0) return 'α = 0 时只保留自己，跨界边暂时不起作用。';
        const prev = r.history[Math.max(0, r.steps - 1)];
        const neighbors = prev.filter((_,j) => r.A[1][j]);
        const mean = avg(neighbors);
        const value = (1-r.alpha)*prev[1]+r.alpha*mean;
        return `点 2 · ${r.steps ? '这一步' : '下一步'}，${neighbors.length} 个邻居均值 ${f(mean)}。\n${f(1-r.alpha,1)} × ${f(prev[1])} + ${f(r.alpha,1)} × ${f(mean)} ≈ ${f(value)}`;
      }
      case 'deconvolution': {
        const residuals = `残差 y − ŷ = [${r.residuals.map(residualText).join(', ')}]`;
        if (!r.contrast) return `c = 0，两列相同，比例无唯一解。\n${residuals}\n任意比例都产生同一预测。`;
        const bounded = r.unconstrained !== r.fitted;
        const bound = r.fitted === 1 ? '上限 1' : '下限 0';
        const effect = bounded ? `超出${bound}，截到边界后仍有误差。`
          : r.noise === 0 ? '试把 ε 调高 0.05，再减小 c。' : '刚好拟合，比例仍偏离真值 0.65。';
        return `约束前 0.65 + ε/c ≈ ${f(r.unconstrained,3)}\n${residuals}\n${effect}`;
      }
      case 'ambient':
        return `G3 从 ${f(r.observed[2],0)} 变成 ${f(r.raw[2])}，截断并归一化后为 ${f(r.corrected[2])}。${r.negatives ? '负值被藏起来了，检查 ρ̂ 是否偏高。' : r.rho < r.actual ? '本例已知 G3 为 0，仍有残留。' : '试把 ρ̂ 调高，看其他基因的误差。'}`;
      case 'integration':
        return `Batch 均值差从 ${f(r.batchMean[1]-r.batchMean[0])} 变为 ${f(r.batchGap)}。${r.identifiable ? '两批均有 A、B，Type gap 保持在 4。' : '两批类型不同，减去批次差同时会减去生物差。'}`;
      case 'abundance': {
        const [a,b] = r.rows;
        return `D1 的 A 占比：${f(a.captured[0],0)}/${f(a.total,0)} → ${f(b.captured[0],0)}/${f(b.total,0)}。真实 A 数量仍为 ${a.absolute[0]}。${r.capture === 1 ? '只改 C，A/B 不变。' : '捕获率改变了测得的 A/B。'}`;
      }
      case 'validation': {
        const v = r.test[0];
        return `测试 x = ${v.x}，最近的训练点 x = ${v.neighbor}。误差 |${f(v.y,1)} − ${f(v.predicted,1)}| = ${f(v.error,1)}。${r.strategy === 'donor' ? '相同坐标也可能有 donor shift。' : '换一种划分再比较。'}`;
      }
    }
  }
  const text=(x,y,value,extra='')=>`<text x="${x}" y="${y}" ${extra}>${esc(value)}</text>`;
  function plot(label,body,height=360){return {label,body,height};}
  // max loss = 2(0.65 * 8 + 1)^2 = 76.88 across the supported controls and w ∈ [0,1].
  const fixedLossMax = 80;
  function lossAxisMax(r,reference) {
    if (chartViews.deconvolution.lockLoss) return fixedLossMax;
    const max = result => Math.max(result.bestLoss+.1, ...result.grid.map(({loss}) => loss));
    return Math.max(.5,max(r),reference ? max(reference) : 0);
  }
  function referenceCurve(reference,x,y) {
    if (!reference) return '';
    const points = reference.grid.map(({w,loss}) => `${x(w)},${y(loss)}`).join(' ');
    return `<polyline data-reference-curve points="${points}" fill="none" stroke="${C.teal}" stroke-dasharray="4 3" stroke-width="2"/>`;
  }
  function deconvolutionOverview(r,reference) {
    const ymax = lossAxisMax(r,reference);
    const x = w => 8 + w * 224;
    const y = loss => 100 - loss / ymax * 90;
    const points = r.grid.map(({w,loss}) => `${x(w)},${y(loss)}`).join(' ');
    const [left,right] = r.range;
    const threshold = y(r.bestLoss + .1);
    return `<figcaption>Loss profile · A fraction 0–1</figcaption>
      <div class="methods-loss-chart">
        <div class="methods-loss-axis"><span>${f(ymax,1)}</span><span>0</span></div>
        <div>
          <svg viewBox="0 0 240 108" preserveAspectRatio="none" role="img" aria-label="Loss across A fractions 0 to 1. Near-fit range ${f(left)} to ${f(right)}. Known fraction 0.65.">
            <rect x="${x(left)}" y="10" width="${x(right)-x(left)}" height="90" fill="#dbe9f6"/>
            <path d="M8 10H232M8 100H232" fill="none" stroke="${C.pale}"/>
            <path d="M8 ${threshold}H232" stroke="${C.gray}" stroke-dasharray="3 3"/>
            <path d="M${x(r.truth)} 10V100" stroke="${C.warm}" stroke-dasharray="6 4"/>
            <polyline points="${points}" fill="none" stroke="${C.blue}" stroke-width="2"/>
            ${referenceCurve(reference,x,y)}
            ${r.fitted===null?'':`<circle cx="${x(r.fitted)}" cy="${y(r.bestLoss)}" r="3" fill="${C.blue}"/>`}
          </svg>
          <div class="methods-loss-ticks"><span>0</span><span>0.5</span><span>1</span></div>
        </div>
      </div>
      <ul class="methods-loss-legend">
        ${reference ? '<li class="methods-loss-reference">绿色虚线为对照 loss</li>' : ''}
        <li class="methods-loss-truth">已知 A fraction 0.65</li>
        <li class="methods-loss-range">Near-fit ${f(left)}–${f(right)}</li>
        <li class="methods-loss-tolerance">最小 loss + 0.1</li>
      </ul>`;
  }
  const table=(heads,rows)=>`<div class="ow-table" role="region" aria-label="中间数值表，可横向滚动" tabindex="0"><table><thead><tr>${heads.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  function presentation(r,reference){
    const s=state[active];
    if(active==='ambient')return {visual:plot('Observed、corrected 与 known truth counts',text(38,28,'Fixed-scale profiles · total=1000')+text(38,52,'Solid: observed / corrected · Dashed: known truth')+[0,1,2].map((g)=>{const x=100+g*180;return `<rect x="${x}" y="${300-r.observed[g]*.25}" width="45" height="${r.observed[g]*.25}" fill="${C.blue}"/><rect x="${x+50}" y="${300-r.corrected[g]*.25}" width="45" height="${r.corrected[g]*.25}" fill="${C.teal}"/><path d="M${x-8} ${300-r.truth[g]*.25}H${x+102}" stroke="${C.warm}" stroke-dasharray="5 4" stroke-width="2"/>`+text(x+26,326,`G${g+1}`);}).join('')+text(40,104,'800')+text(40,300,'0')+text(390,350,'Blue: observed · Teal: corrected')),values:[['Observed G3',f(r.observed[2],0)],['Before clipping G3',f(r.raw[2])],['Negative genes',r.negatives],['Total L1 error vs truth',f(r.error)]],equation:`ŝg=(yg−1000×ρ̂×ag)/(1−ρ̂); G3=(${f(r.observed[2],0)}−1000×${f(r.rho,3)}×0.8)/(1−${f(r.rho,3)})=${f(r.raw[2])}`,steps:[`生成观测：G1=.8×800+.2×1000×.05=650；G2=190；G3=160。`,`假设 ρ̂=${f(r.rho,3)}，分别扣除 ambient 的 expected contribution，再除以剩余比例 1−ρ̂。`,`未截断结果=[${r.raw.map(v=>f(v)).join(', ')}]。负值是模型/假设冲突的线索。`,`展示用 corrected = max(ŝ,0) 后重新缩放到 total=1000；这是固定尺度的 endogenous profile，不是去污染后实际剩余分子数。`],numeric:table(['Gene','Observed','Ambient fraction','Before clipping','Clipped + rescaled','Known truth'],r.truth.map((v,i)=>[`G${i+1}`,f(r.observed[i]),r.profile[i],f(r.raw[i]),f(r.corrected[i]),v])),warning:r.negatives?'当前估计产生 negative values；不要把 clipping 后看起来合理的柱形误当作校正成功。':''};
    if(active==='graph'){
      const xy=r.points.map(([x,y])=>[75+x*115,110+y*145]);
      const drawing=text(30,28,`Step ${s.steps} · labels: ID / signal; colors: known regions`)+r.edges.map(([i,j])=>`<path d="M${xy[i].join(' ')}L${xy[j].join(' ')}" stroke="${(i<4)!==(j<4)?C.warm:C.pale}" stroke-width="3"/>`).join('')+xy.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="23" fill="${i<4?C.blue:C.teal}"/><text x="${x}" y="${y+5}" text-anchor="middle" style="fill:white">${i+1}</text>`+text(x-23,y+42,f(r.values[i],2))).join('')+text(30,340,'Orange edges cross the known boundary · coordinates in toy units');
      return {visual:plot(`Spatial graph with ${r.edges.length} edges and ${r.cross} cross-boundary edges`,drawing),values:[['跨边界边数 / 总边数',`${r.cross} / ${r.edges.length}`],['均值差（右−左）',f(r.contrast)],['Isolated points',r.isolates],['Moran’s I',r.moran===null?'Undefined':f(r.moran,3)]],equation:`Wᵢⱼ=Aᵢⱼ/degreeᵢ; x(t+1)=(1−${f(s.alpha)})x(t)+${f(s.alpha)}Wx(t); iteration=${s.steps}`,steps:[`计算坐标 Euclidean distances。${s.mode==='radius'?`连 distance≤${f(s.radius,1)} 的点。`:`每点选最近 ${s.k} 个，再取 union 形成无向图；最终 degree 可能超过 k。`}`,`邻接 A 共有 ${r.edges.length} 条无向边，其中 ${r.cross} 条穿过已知区域边界。`,`非孤立行除以 degree 得到 W；例如第1行=[${r.W[0].map(v=>f(v,2)).join(', ')}]。`,`第 ${s.steps} 步区域均值差=${f(r.contrast)}（初值10）。Isolates 不参与邻域平均；平滑造成的空间整齐不能作为独立 biological evidence。`],numeric:table(['Point','x','y','Degree','Initial signal','Current signal'],r.points.map((p,i)=>[i+1,...p,r.degree[i],i<4?0:10,f(r.values[i],3)]))+`<details><summary>展开完整 row-normalized W（8×8）</summary>${table(['i / j',...r.points.map((_,i)=>i+1)],r.W.map((row,i)=>[i+1,...row.map(v=>f(v,2))]))}</details>`,warning:r.isolates?'有孤立点。没有边或 signal variance 为 0 时，Moran’s I 未定义；不要把它填成显著结果。':''};
    }
    if(active==='integration')return {visual:plot('Before and after batch centering with known type labels',text(30,26,'Type A: blue · Type B: teal · same x scale before / after')+[0,1].flatMap(batch=>['before','after'].map((key,j)=>{const y=82+batch*150+j*60;return text(15,y+5,`B${batch} ${key}`)+`<path d="M140 ${y}H605" stroke="${C.pale}"/>`+r.rows.filter(v=>v.batch===batch).map(v=>`<circle cx="${160+v[key]*40}" cy="${y}" r="8" fill="${v.type?C.teal:C.blue}"/>`).join('');})).join('')+[0,2,4,6,8,10].map(x=>text(160+x*40,345,x)).join('')),values:[['Type gap before',f(r.beforeGap)],['Type gap after',f(r.afterGap)],['Known biological gap','4.00'],['Batch mean gap after',f(r.batchGap)]],equation:`zᵢ=xᵢ−λ(mean_batch(i)−mean_all); batch means=[${r.batchMean.map(v=>f(v)).join(', ')}], global=${f(r.grand)}`,steps:[`观测坐标=真实 type position + batch shift；Batch 1 shift=${f(r.shift)}。`,`分别算 batch mean=[${r.batchMean.map(v=>f(v)).join(', ')}]，global mean=${f(r.grand)}。`,`每点减 λ=${f(r.strength)} 倍的 batch mean deviation，得到 corrected coordinate。`,`Type gap 从 ${f(r.beforeGap)} 变为 ${f(r.afterGap)}；${r.identifiable?'balanced design 中同类状态跨 batches 可比较。':'完全混杂时，batch deviation 本身包含 biology；这里不能仅凭混合程度判定成功。'}`],numeric:table(['Batch','Type','Known truth','Observed','Corrected'],r.rows.map(v=>[v.batch,v.type?'B':'A',f(v.truth),f(v.before),f(v.after)])),warning:!r.identifiable?'Type 与 batch 完全混杂：强制 batch means 对齐会减去真实 biological difference。':''};
    if(active==='deconvolution'){
      const ymax=lossAxisMax(r,reference),points=r.grid.map(v=>`${60+v.w*520},${280-v.loss/ymax*210}`).join(' ');
      return {visual:plot('Least-squares loss over all A fractions',text(28,28,'Loss profile: many similar fits can imply uncertain proportions')+`<path d="M60 60V280H580" fill="none" stroke="${C.gray}"/><polyline points="${points}" fill="none" stroke="${C.blue}" stroke-width="3"/>${referenceCurve(reference,w=>60+w*520,loss=>280-loss/ymax*210)}${reference ? text(78,55,'Green dashed: pinned loss') : ''}${r.fitted===null?'':`<circle cx="${60+r.fitted*520}" cy="${280-r.bestLoss/ymax*210}" r="4" fill="${C.blue}"/>`}<path d="M${60+r.truth*520} 60V280" stroke="${C.warm}" stroke-dasharray="6 4"/>`+text(12,78,f(ymax,1))+text(28,284,'0')+text(58,308,'0')+text(310,308,'0.5')+text(573,308,'1')+text(260,336,'A fraction w')+text(370,55,'Dashed: known w=0.65')),
        values:[['Fitted A fraction',f(r.fitted,3)],['Minimum squared loss',lossText(r.bestLoss)],
          ['Condition number',r.condition===null?'Infinite':f(r.condition,1)],['Near-fit weights',`${f(r.range[0])}–${f(r.range[1])}`]],
        equation:`y≈wA+(1−w)B; ŵ=clip((y₁−B₁)/c,0,1) when c>0; loss=Σg(predg−yg)²`,
        steps:[
          `Reference A=[${r.A.map(v=>f(v,3)).join(', ')}]，B=[${r.B.map(v=>f(v,3)).join(', ')}]。`,
          `已知 A fraction = 0.65，观测 y=[${r.y.map(v=>f(v,4)).join(', ')}]。ε=${f(r.noise)} 在 G1 上加，在 G2 上减。`,
          r.fitted===null?'c=0，所有 w 都预测 [5, 5]，没有唯一解。':
            `约束前 w = (${f(r.y[0],4)} − ${f(r.B[0],3)}) / ${f(r.contrast)} ≈ ${f(r.unconstrained,3)}。限制在 [0, 1] 后，ŵ = ${f(r.fitted,3)}。`,
          `逐基因计算残差（观测 − 预测）。最小 loss = ${r.residuals.map(v=>'('+residualText(v)+')²').join(' + ')} = ${lossText(r.bestLoss)}。`,
          `间隔 0.01 扫描 w。loss≤最小值+0.1 的区间是 ${f(r.range[0])}–${f(r.range[1])}。这是人为 loss tolerance 下的 sensitivity set，绝非统计区间。`
        ],
        numeric:table(['Gene','Reference A','Reference B','Observed','Best prediction','Residual'],
          r.y.map((v,i)=>[`G${i+1}`,f(r.A[i],3),f(r.B[i],3),f(v,4),f(r.prediction[i],4),residualText(r.residuals[i])])),
        warning:r.contrast===0?'两列 signatures 完全相同，所有 mixture weights 产生同一 prediction。不能报告唯一 cell-type fraction。':r.contrast<1?'Signatures 很接近，小的 measurement perturbation 会被放大为大的 weight change。':''
      };
    }
    if(active==='abundance'){
      const colors=[C.blue,C.teal,C.warm];return {visual:plot('Captured cell composition per paired donor',text(30,28,'Captured fractions · A blue / B teal / C orange')+r.rows.map((v,i)=>{let y=290;return v.captured.map((n,g)=>{const h=n/v.total*220;y-=h;return `<rect x="${60+i*90}" y="${y}" width="55" height="${h}" fill="${colors[g]}"/>`;}).join('')+text(52+i*90,317,`D${v.donor}-${v.condition}`);}).join('')+text(30,345,'Each bar has its own total; absolute A stays fixed in known truth.')),values:[['Known A count Δ','0'],['Mean A fraction Δ',`${f(r.fractionDelta*100,2)} pp`],['Mean Δ log2(A/B)',f(r.ratioDelta,3)],['Independent paired donors','3']],equation:`fractionA=A/(A+B+C); log-ratio=log₂(A/B); mean paired Δ averages donors, not all cells pooled`,steps:[`每位 donor 的真实 A/B 数量固定；T 中 C 扩增 ${f(r.expansion,1)} 倍。`,`T 的 A capture multiplier=${f(r.capture,1)}；观测数量是真实数量再乘 capture factor，表示 synthetic expected capture yield。`,`按 sample 算 A proportion 与 log₂(A/B)，然后在每位 donor 内取 T−C。`,`平均 proportion change=${f(r.fractionDelta*100)} percentage points，平均 log-ratio change=${f(r.ratioDelta,3)}。只有独立 absolute measurement 才能验证组织中真正数量。`],numeric:table(['Sample','True A','Captured A/B/C','Captured total','A fraction','log2(A/B)'],r.rows.map(v=>[`D${v.donor}-${v.condition}`,v.absolute[0],v.captured.map(x=>f(x,0)).join(' / '),f(v.total,0),f(v.fraction,3),f(v.logratio,3)])),warning:r.capture!==1?'Capture efficiency 对 condition 不同：ratio 变化也可能来自 selection bias，不能直接解释为 biological change。':''};
    }
    const ymax=18,px=x=>65+x*46,py=y=>300-y/ymax*250;
    return {visual:plot('Training signal, held-out truth and 1NN prediction',text(22,25,'Filled blue: train · hollow teal: test truth · orange ×: prediction')+`<path d="M65 45V300H600" fill="none" stroke="${C.gray}"/>`+r.train.map(v=>`<circle cx="${px(v.x)}" cy="${py(v.y)}" r="5" fill="${C.blue}"/>`).join('')+r.test.map(v=>`<path d="M${px(v.x)} ${py(v.y)}V${py(v.predicted)}" stroke="${C.pale}"/><circle cx="${px(v.x)}" cy="${py(v.y)}" r="6" fill="white" stroke="${C.teal}" stroke-width="2"/><path d="M${px(v.x)-4} ${py(v.predicted)-4}l8 8m-8 0l8 -8" stroke="${C.warm}" stroke-width="2"/>`).join('')+[0,6,12,18].map(v=>text(30,py(v)+5,v)).join('')+[0,3,6,9,11].map(v=>text(px(v)-5,325,v)).join('')+text(260,350,'Coordinate x')),values:[['Held-out MAE',f(r.mae,3)],['Mean nearest distance',f(r.distance,2)],['Train / test points',`${r.train.length} / ${r.test.length}`],['Test donor',s.strategy==='donor'?'B · unseen':'A · same donor']],equation:`ŷtest=ytrain(nearest x); MAE=mean(|ytest−ŷtest|)=${f(r.mae,3)}`,steps:[`先按目标划分：${s.strategy==='interleaved'?'奇数 x 测试、偶数 x 训练。':s.strategy==='block'?`x≥6 测试；移除距测试点≤${s.buffer} 的训练点。`:`全部 Donor A 训练，Donor B 测试；B signal=x+${f(s.shift)}。`}`,`仅在 training points 中找 nearest x；distance tie 选择较小的 x。`,`每个 test point 复制该 training neighbor 的 signal，下面表格保留真实值、预测和绝对误差。`,`MAE=${f(r.mae,3)}。Split 改变的是泛化问题；测试分布不同，不应把三个误差当成同一个 benchmark 上的算法排名。`],numeric:table(['Test x','Test donor','Truth','Nearest train x','Prediction','Absolute error'],r.test.map(v=>[v.x,v.donor,f(v.y),v.neighbor,f(v.predicted),f(v.error)])),warning:s.strategy==='donor'?'坐标相同不等于 donor 相同。距离可以为 0，而独立 donor 上仍有系统误差。':''};
  }
  function controls(c){return `<div class="ow-controls">${c.controls.map(([kind,key,label,a,b,step])=>kind==='select'?`<label>${esc(label)}<select data-param="${key}" aria-label="${esc(label)}">${a.map(([v,t])=>`<option value="${v}" ${String(state[active][key])===v?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`:`<label>${esc(key === 'noise' ? '扰动 ε（G1 加、G2 减）' : label)} <output data-value="${key}">${state[active][key]}</output><input type="range" data-param="${key}" aria-label="${esc(label)}" min="${a}" max="${b}" step="${step}" value="${state[active][key]}"></label>`).join('')}</div>`;}
  function syncPlayback() {
    const play = host.querySelector('[data-play]');
    if (!play) return;
    host.querySelector('[data-playback-hint]').textContent = reduced() ? '已开启减少动态效果，请用上一步或下一步。' : '';
    const steps = state.graph.steps;
    play.textContent = timer ? '暂停' : steps > 0 && steps < 8 ? '继续播放' : '播放';
    play.setAttribute('aria-pressed', String(timer !== null));
    play.disabled = reduced() || (!timer && steps >= 8);
    host.querySelector('[data-restart]').disabled = reduced();
    host.querySelector('.ow-readout').setAttribute('aria-live', timer ? 'off' : 'polite');
    host.querySelector('[data-comparison]').setAttribute('aria-live', timer ? 'off' : 'polite');
  }
  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
    syncPlayback();
  }
  function startPlayback(restart) {
    if (reduced()) return;
    stop();
    if (restart) {
      state.graph.steps = 0;
      updateExperiment();
    }
    if (state.graph.steps >= 8) return;
    timer = setInterval(() => {
      if (document.hidden || reduced()) { stop(); return; }
      state.graph.steps++;
      updateExperiment();
      if (state.graph.steps >= 8) stop();
    },800);
    syncPlayback();
  }
  function restoreNumberScroll() {
    host.querySelectorAll('.methods-numbers .ow-table').forEach((el,index) => {
      if (el.getClientRects().length) el.scrollLeft = chartViews[active].numbers?.[index] || 0;
    });
  }
  function updateNumbers(html) {
    const numbers = host.querySelector('.methods-numbers');
    // Keep the scroll wrappers and the matrix disclosure while the numbers change.
    if (!numbers.childElementCount) {
      numbers.innerHTML = html;
      const details = numbers.querySelector('details');
      if (details) {
        details.open = chartViews.graph.matrix === true;
        details.addEventListener('toggle', () => {
          if (!details.isConnected) return;
          chartViews.graph.matrix = details.open;
          restoreNumberScroll();
          saveExperiment();
        });
      }
    } else {
      const template = document.createElement('template');
      template.innerHTML = html;
      const updated = template.content.querySelectorAll('tbody');
      numbers.querySelectorAll('tbody').forEach((el,index) => el.replaceChildren(...updated[index].childNodes));
    }
    restoreNumberScroll();
  }
  function update() {
    syncInputs();
    const computed = compute();
    const reference = pins[active] ? compute(pins[active]) : null;
    const result = presentation(computed,reference);
    // Keep the scroll region (and its keyboard focus) while replacing the marks.
    const plotRegion = host.querySelector('.ow-plot');
    const svg = plotRegion.querySelector('svg');
    plotRegion.setAttribute('aria-label', `${result.visual.label}；可横向滚动`);
    svg.setAttribute('aria-label', result.visual.label);
    svg.setAttribute('viewBox', `0 0 640 ${result.visual.height}`);
    svg.innerHTML = result.visual.body;
    if (active === 'deconvolution') {
      host.querySelector('.methods-deconv-overview').innerHTML = deconvolutionOverview(computed,reference);
      host.querySelector('[data-loss-scale]').textContent = `Loss 纵轴 0–${f(lossAxisMax(computed,reference),1)}`;
      host.querySelector('[data-live-fraction]').textContent = computed.fitted === null ? '比例不可识别' : `A fraction ${f(computed.fitted,3)}`;
      host.querySelector('[data-live-loss]').textContent = `Loss ${lossText(computed.bestLoss)}`;
      host.querySelectorAll('[data-preset]').forEach(button => {
        const preset = deconvolutionPresets[button.dataset.preset];
        button.setAttribute('aria-pressed', String(computed.contrast === preset.contrast && computed.noise === preset.noise));
      });
    }
    host.querySelector('.ow-readout').innerHTML = result.values.map(([label, value]) =>
      `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`
    ).join('');
    host.querySelector('.ow-equation').textContent = result.equation;
    host.querySelector('.ow-steps').innerHTML = result.steps.map(value => `<li>${esc(value)}</li>`).join('');
    updateNumbers(result.numeric);
    updateComparison(computed,reference);
    if (active !== 'deconvolution') host.querySelector('[data-summary-plot]').innerHTML = summaryPlot(computed);
    host.querySelector('[data-change-explanation]').textContent = explainChange(computed);
    const warning = host.querySelector('.methods-warning');
    warning.textContent = result.warning;
    warning.hidden = !result.warning;
    host.querySelectorAll('[data-value]').forEach(output => {
      output.textContent = state[active][output.dataset.value];
    });
    if (active === 'graph') {
      const { steps, mode } = state.graph;
      host.querySelector('[data-graph-step]').textContent = steps;

      host.querySelector('[data-next]').disabled = steps >= 8;
      host.querySelector('[data-back]').disabled = steps === 0;
      host.querySelector('[data-param="radius"]').disabled = mode !== 'radius';
      host.querySelector('[data-param="k"]').disabled = mode !== 'knn';
      syncPlayback();
    }
    if (active === 'validation') {
      host.querySelector('[data-param="buffer"]').disabled = state.validation.strategy !== 'block';
      host.querySelector('[data-param="shift"]').disabled = state.validation.strategy !== 'donor';
    }
  }
  const desktopProfile = matchMedia('(min-width: 761px)');
  function placeLossChart() {
    if (active !== 'deconvolution') return;
    const chart = host.querySelector('.methods-deconv-overview');
    if (desktopProfile.matches) host.querySelector('.methods-graph-workspace').append(chart);
    else host.querySelector('.methods-loss-tools').after(chart);
  }
  desktopProfile.addEventListener('change', () => {
    placeLossChart();
    restoreChartScroll();
    restoreNumberScroll();
  });
  function render(focus) {
    stop();
    const c = config[active];
    const isGraph = active === 'graph';
    const isDeconvolution = active === 'deconvolution';

    const readout = '<dl class="ow-readout" aria-live="polite"></dl>';
    const warning = '<p class="methods-warning" role="status" hidden></p>';
    const presets = `<div class="ow-actions methods-presets" role="group" aria-label="Reference 预设">
      <button type="button" data-preset="distinguishable" aria-pressed="false">默认 reference</button>
      <button type="button" data-preset="identical" aria-pressed="false">相同 reference</button>
    </div>`;
    const liveFit = `<p class="methods-compact-fit" role="status"><strong data-live-fraction></strong><span data-live-loss></span></p>`;
    const view = chartViews[active];
    const parameterTools = `<div class="methods-parameter-tools">
      <label>切换实验<select data-switch-topic>${Object.entries(config).map(([id, option]) =>
        `<option value="${id}" ${id === active ? 'selected' : ''}>${esc(option.name)}</option>`
      ).join('')}</select></label>
      <button type="button" data-jump-chart>回到图 ↓</button>
    </div>`;
    const backToParameters = '<div class="methods-chart-tools"><button type="button" data-jump-parameters>回到参数 ↑</button></div>';
    const figure = `<div id="methods-chart" class="ow-figures${isDeconvolution?' methods-deconv-figures':''}" tabindex="-1" role="region" aria-label="实验图表" data-open="${view.open}">
      ${backToParameters}
      ${isDeconvolution?`<div class="methods-loss-tools">
        <label><input type="checkbox" data-loss-lock> 锁定 loss 刻度</label>
        <output data-loss-scale></output>
      </div><figure class="methods-deconv-overview"></figure>
        <button type="button" class="methods-figure-toggle" data-toggle-figure aria-expanded="${view.open}" aria-controls="methods-full-plot">${view.open?'收起完整图':'展开完整图'}</button>`:''}
      <div id="methods-full-plot">
        <p class="ow-scroll-hint">图较宽，可左右滑动；聚焦后也可用左右方向键。</p>
        <div class="ow-plot" role="region" tabindex="0"><svg role="img"></svg></div>
      </div>
      ${backToParameters}
    </div>`;
    const target = `id="${active}" class="methods-parameter-target" tabindex="-1" role="region" aria-label="${c.name} 参数"`;
    const graphControls = `
      <div class="ow-actions" role="group" aria-label="Smoothing 播放控制">
        <button type="button" data-back>上一步</button>
        <button type="button" data-next>下一步</button>
        <button type="button" data-play aria-pressed="false">播放</button>
        <button type="button" data-restart>从头播放</button>
      </div>
      <p data-playback-hint></p>
      <label class="methods-keep-step"><input type="checkbox" data-keep-step> 调参时保留当前步</label>
      <p class="methods-status">初始均值差为 10.00。取消勾选后调参会回到第 0 步。</p>`;
    tabs.innerHTML = Object.entries(config).map(([id, option]) =>
      `<button data-topic="${id}" aria-pressed="${id === active}">${option.name}</button>`
    ).join('');
    host.innerHTML = `<h3>${c.title}</h3><p class="ow-explain">${c.intro}</p><fieldset class="ow-check"><legend>先预测：${c.question}</legend>${c.options.map((v,i)=>`<label><input type="radio" name="method-answer" value="${i}" ${answers[active]===i?'checked':''}>${v}</label>`).join('')}<button data-check ${answers[active]===undefined?'disabled':''}>检查与解释</button><p class="ow-feedback" role="status">${checked[active]?(answers[active]===c.answer?'判断正确。':'再检查输入与推断边界。')+c.feedback:''}</p></fieldset><div ${target}><div class="methods-graph-workspace">
      <div class="methods-inputs">
        <div class="methods-parameter-heading"><h4 class="methods-parameter-title">${isGraph ? 'Spatial graph' : c.name} · 参数</h4>${compactReturnLink}<a data-guide-back href="#method-guide" hidden></a></div>
        ${parameterTools}${isDeconvolution ? presets : ''}${controls(c)}${isDeconvolution ? liveFit : ''}
      </div>
      <div class="methods-result-stack">
        <div class="methods-graph-result">
          ${isGraph ? '<p class="methods-graph-step">Smoothing · 第 <span data-graph-step>0</span> / 8 步</p>' : ''}
          ${readout}
          ${isGraph ? graphControls : ''}
          <p class="methods-fit-summary" data-change-explanation></p>
        </div>
        ${comparisonTools}
      </div>
      ${isDeconvolution ? '' : '<figure data-summary-plot class="methods-graph-overview"></figure>'}
    </div></div>${figure}
    ${returnLink}${warning}<p class="ow-equation"></p><h4>一步一步算</h4><ol class="ow-steps"></ol><div class="methods-numbers"></div><div class="ow-actions"><button data-reset>重置参数、对照与预测</button></div><div class="methods-columns"><section><h4>什么时候用</h4><p>${c.use}</p></section><section><h4>优势与代价</h4><p>${c.trade}</p></section></div><details class="ow-settings"><summary>怎样设置、排错和迁移到真实方法？</summary><p>${c.settings}</p></details><p class="ow-boundary">${c.boundary}</p><p class="ow-source">依据：<a target="_blank" rel="noopener noreferrer" href="${source[c.source][1]}">${source[c.source][0]}</a> · 深入章节：${c.links.map(id=>`<a href="textbook.html#${id}">${id.toUpperCase()}</a>`).join(' · ')}</p>`;
    syncGuideReturn();
    placeLossChart();
    update();
    restoreChartScroll();
    if (focus) document.querySelector(focus)?.focus({preventScroll:true});
  }
  function rememberPositions() {
    const view = chartViews[active];
    const plot = host.querySelector('.ow-plot');
    if (plot.getClientRects().length && plot.scrollWidth > plot.clientWidth) {
      view.left = plot.scrollLeft;
    }
    const details = host.querySelector('.methods-numbers details');
    if (details) view.matrix = details.open;
    host.querySelectorAll('.methods-numbers .ow-table').forEach((el,i) => {
      if (el.getClientRects().length && el.scrollWidth > el.clientWidth) {
        (view.numbers ||= [0,0])[i] = el.scrollLeft;
      }
    });
    saveExperiment();
  }
  function restoreChartScroll() {
    const plot = host.querySelector('.ow-plot');
    if (plot.getClientRects().length) plot.scrollLeft = chartViews[active].left;
  }
  function updateExperiment() {
    update();
    saveExperiment();
  }
  function jumpTo(target) {
    target.focus({preventScroll:true});
    target.scrollIntoView({behavior:'instant',block:'start'});
  }
  function switchTopic(id) {
    if (!Object.hasOwn(config, id)) return;
    if (active !== id) {
      rememberPositions();
      active = id;
      render();
    }
    history.replaceState(history.state,'',`#${active}`);
    jumpTo(document.getElementById(active));
  }
  function jumpToTopic() {
    const id = topicFromHash();
    if (!id) return;
    if (active !== id) {
      rememberPositions();
      active = id;
      render();
    }
    jumpTo(document.getElementById(id));
  }
  host.addEventListener('scroll', e => {
    const plot = e.target;
    if (plot.matches('.methods-numbers .ow-table') && plot.getClientRects().length && plot.scrollWidth > plot.clientWidth) {
      const view = chartViews[active];
      const index = [...host.querySelectorAll('.methods-numbers .ow-table')].indexOf(plot);
      if (index < 0 || view.numbers?.[index] === plot.scrollLeft) return;
      (view.numbers ||= [0,0])[index] = plot.scrollLeft;
      saveExperiment();
    }
    if (plot.matches('.ow-plot') && plot.getClientRects().length && plot.scrollWidth > plot.clientWidth) {
      const view = chartViews[active];
      if (view.left === plot.scrollLeft) return;
      view.left = plot.scrollLeft;
      view.full = true;
      saveExperiment();
    }
  },true);
  function rememberFullChart(event) {
    if (event.target.closest('.ow-plot') && !chartViews[active].full) {
      chartViews[active].full = true;
      saveExperiment();
    }
  }
  host.addEventListener('focusin', rememberFullChart);
  host.addEventListener('pointerdown', rememberFullChart);
  window.addEventListener('hashchange', jumpToTopic);
  window.addEventListener('pageshow', event => {
    // History traversal may restore native form values after pageshow.
    setTimeout(() => {
      if (event.persisted) {
        const previous = JSON.stringify([state[active], answers[active], checked[active], chartViews[active], pins[active]]);
        for (const id of Object.keys(config)) loadExperiment(id);
        const latest = JSON.stringify([state[active], answers[active], checked[active], chartViews[active], pins[active]]);
        if (previous !== latest) render();
      }
      syncInputs();
      restoreChartScroll();
      restoreNumberScroll();
    }, 0);
  });
  window.addEventListener('pagehide', () => {
    stop();
    rememberPositions();
  });
  host.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-pin') || button.hasAttribute('data-restore-pin') || button.hasAttribute('data-clear-pin')) {
      stop();
      if (button.hasAttribute('data-pin')) pins[active] = {...state[active]};
      if (button.hasAttribute('data-restore-pin') && pins[active]) state[active] = {...pins[active]};
      if (button.hasAttribute('data-clear-pin')) {
        pins[active] = null;
        host.querySelector('[data-pin]').focus({preventScroll:true});
      }
      updateExperiment();
    }
    if (button.hasAttribute('data-toggle-figure')) {
      rememberPositions();
      const figures = host.querySelector('.ow-figures');
      const open = figures.dataset.open !== 'true';
      chartViews[active].open = open;
      figures.dataset.open = String(open);
      button.setAttribute('aria-expanded', String(open));
      button.textContent = open ? '收起完整图' : '展开完整图';
      if (open) restoreChartScroll();
      saveExperiment();
    }
    if (button.hasAttribute('data-jump-chart')) {
      const plot = host.querySelector('.ow-plot');
      jumpTo(chartViews[active].full && plot.getClientRects().length ? plot : host.querySelector('#methods-chart'));
    }
    if (button.hasAttribute('data-jump-parameters')) {
      jumpTo(document.getElementById(active));
    }
    if (button.dataset.preset) {
      Object.assign(state.deconvolution, deconvolutionPresets[button.dataset.preset]);
      updateExperiment();
    }
  });
  tabs.addEventListener('click', e => {
    const button = e.target.closest('[data-topic]');
    if (button) switchTopic(button.dataset.topic);
  });
  host.addEventListener('change', e => {
    if (e.target.hasAttribute('data-switch-topic')) switchTopic(e.target.value);
    if (e.target.hasAttribute('data-keep-step')) {
      chartViews.graph.keepStep = e.target.checked;
      saveExperiment();
    }
    if (e.target.hasAttribute('data-loss-lock')) {
      chartViews.deconvolution.lockLoss = e.target.checked;
      updateExperiment();
    }
    if (e.target.name === 'method-answer') {
      answers[active] = Number(e.target.value);
      checked[active] = false;
      host.querySelector('[data-check]').disabled = false;
      host.querySelector('.ow-feedback').textContent = '';
      saveExperiment();
    }
  });
  host.addEventListener('input', e => {
    const key = e.target.dataset.param;
    if (!key) return;
    stop();
    state[active][key] = e.target.type === 'range' ? Number(e.target.value) : e.target.value;
    if (active === 'graph' && chartViews.graph.keepStep === false) state.graph.steps = 0;
    updateExperiment();
  });
  host.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-check')) {
      checked[active] = true;
      host.querySelector('.ow-feedback').textContent =
        (answers[active] === config[active].answer ? '判断正确。' : '再检查输入与推断边界。') + config[active].feedback;
      saveExperiment();
    }
    if (button.hasAttribute('data-reset')) {
      rememberPositions();
      state[active] = {...config[active].defaults};
      pins[active] = null;
      delete answers[active];
      checked[active] = false;
      saveExperiment();
      render('[data-reset]');
    }
    if (button.hasAttribute('data-next') || button.hasAttribute('data-back')) {
      stop();
      state.graph.steps = Math.max(0, Math.min(8, state.graph.steps + (button.hasAttribute('data-next') ? 1 : -1)));
      updateExperiment();
    }
    if (button.hasAttribute('data-play')) {
      if (timer) stop();
      else startPlayback(false);
    }
    if (button.hasAttribute('data-restart')) startPlayback(true);
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',stop);
  const guide=[
    ['Droplets 是否含 cell？','EmptyDrops · unfiltered UMI matrix','能保留低 RNA 的真实 cells；不等同于 doublet/ambient correction。','检查 ambient pool、FDR、knee 与 empty-droplet 假设。','sc13','ambient'],
    ['一个 barcode 是否混了两类 cells？','scDblFinder / Scrublet · per-capture counts','Artificial doublets 提供对照；homotypic doublets 更难辨认。','按 capture 建模、expected rate、threshold sensitivity；保留 markers 检查。','sc14'],
    ['怎样找到稳定的 cell states？','HVG → PCA → neighbors → Leiden','能压缩噪声；HVG、PC、k 与 resolution 都影响 graph。','比较 Jaccard / stability、rare markers、batch 与多 seeds。','sc15','graph'],
    ['Batch alignment 还是 biology correction？','Harmony / RPCA / scVI · embedding or counts','共享状态可对齐；完全混杂和缺失状态不能靠 mixing 解决。','输入层、batch covariate、latent dimensions、biology conservation。','sc16','integration'],
    ['Reference 没有这个类型怎么办？','Label transfer / scANVI · query + reference','快速复用 annotation；最高分也可能来自不完整 reference。','Score、margin、distance/OOD 与 abstain；验证 unseen donors。','sc17'],
    ['Composition / substate 丰度变了吗？','scCODA / Milo · sample × type/neighborhood','显式处理组成或连续状态；参考选择/重叠检验有代价。','Replicates、reference、neighborhood size、design 与 testing family。','sc18','abundance'],
    ['连续变化的方向是什么？','Slingshot / PAGA · embeddings + root','给出候选 trajectory；root 和 topology 决定排序。','Root evidence、branch stability、time points；不是直接 lineage。','sc19'],
    ['如何结合 RNA / ADT / ATAC？','WNN / TF-IDF + LSI · matched modalities','互补测量；modality quality、depth 与 batch 会主导距离。','各 modality 的 normalization、dimensions、weights 与 missingness。','sc20'],
    ['Mixed spots 中有哪些 cell types？','RCTD / Cell2location / Tangram','Reference 信息可解释；mapping 与 abundance 不是同一 output。','Gene overlap、reference completeness、priors、residual 与 uncertainty。','sp01','deconvolution'],
    ['图像和 transcripts 对齐了吗？','Rigid / affine / nonrigid registration','更复杂可拟合形变；也可能过拟合 landmarks。','单位、方向、held-out target registration error；不只看训练点。','sp02'],
    ['RNA 属于哪个 cell？','Cellpose / watershed / Baysor / Proseg','图像边界和分子证据互补；split、merge 与 unassigned 都重要。','Image channel、scale、priors、boundaries、assignment sensitivity。','sp03'],
    ['哪些 genes 有空间结构？','Moran / SPARK-X · counts + coordinates','检测空间模式；library size、density 与 cell composition 也能产生结构。','Coordinate units、spatial null、covariates、完整 FDR family。','sp05','graph'],
    ['组织里有哪些 domains？','BayesSpace / spatial smoothing · expression + graph','利用局部相似性；过度平滑会吞掉边界与 rare regions。','Neighborhood、resolution、smoothing strength 与 histology 对照。','sp06','graph'],
    ['哪些细胞可能传递信号？','CellChat / NicheNet · expression + context','生成候选 communication；共表达与空间共变不是传递证据。','Complex expression、可达距离、null、targets 与 perturbation。','sp07'],
    ['能否用于新 section / donor？','Spatial blocks / group holdout','贴近真实 deployment；样本少、shift 大时 uncertainty 更高。','先划分，再 fit preprocessing/调参；报告 coverage 与外部验证。','sp08','validation']
  ];
  // The experiments illustrate one related mechanism, not a full implementation
  // of every method in a row. Multiple chapters may share the same experiment.
  const demonstrations = {
    sc13:'Ambient RNA 残留', sc15:'邻域平滑', sc16:'批次混杂', sc18:'比例与计数',
    sp01:'去卷积误差', sp05:'Moran’s I', sp06:'跨界平滑', sp08:'验证划分'
  };
  const terms = {
    sc13:'空液滴 空滴 质控 quality control cell calling 环境RNA ambient RNA',
    sc14:'双细胞 双胞 质控 quality control doublet detection',
    sc15:'降维聚类 高变基因 graph clustering knn',
    sc16:'整合 批次校正 batch correction batch effect alignment',
    sc17:'参考映射 reference mapping 细胞注释 cell annotation',
    sc18:'差异丰度 differential abundance 细胞比例 组成',
    sc19:'轨迹分析 拟时序 pseudotime',
    sc20:'多组学 多模态 multiomics multimodal',
    sp01:'空间去卷积 细胞类型去卷积 deconvolution cell mapping 混合 细胞比例',
    sp02:'空间配准 图像配准 对齐 registration alignment',
    sp03:'细胞分割 细胞边界 segmentation transcript assignment 转录本分配',
    sp05:'空间变异基因 空间自相关 spatially variable genes SVG autocorrelation',
    sp06:'空间域 空间建图 空间图 spatial graph 区域划分',
    sp07:'细胞通讯 cell communication 配体受体 ligand receptor',
    sp08:'独立验证 数据切分 供体 数据泄漏 split validation leakage'
  };
  const panel = document.getElementById('method-guide');
  const query = document.getElementById('methods-query');
  const scope = document.getElementById('methods-scope');
  const clear = document.getElementById('methods-clear');
  const guideTable = panel.querySelector('.ow-table');
  const mobile = document.getElementById('methods-guide-mobile');
  const labLink = (id,topic) => topic ?
    `<a class="methods-lab-link" href="#${topic}">实验 · ${demonstrations[id]} →</a>` : '';
  document.querySelector('#methods-guide').innerHTML = guide.map(([question, method, tradeoff, setup, id, topic]) => `
    <tr data-method="${id}">
      <th scope="row"><a href="textbook.html#${id}"><small>${id.toUpperCase()}</small>${esc(question)}</a>${labLink(id,topic)}</th>
      <td>${esc(method)}</td><td>${esc(tradeoff)}</td><td>${esc(setup)}</td>
    </tr>`).join('');
  mobile.innerHTML = guide.map(([question, method, tradeoff, setup, id, topic]) => `
    <details data-method="${id}">
      <summary>${esc(question)}<span>${esc(method.split(' · ')[0])}</span></summary>
      <dl>
        <dt>候选方法 / 输入</dt><dd>${esc(method)}</dd>
        <dt>优势与代价</dt><dd>${esc(tradeoff)}</dd>
        <dt>先检查与调什么</dt><dd>${esc(setup)}</dd>
      </dl>
      <a href="textbook.html#${id}">阅读 ${id.toUpperCase()} 章节 →</a>
      ${labLink(id,topic)}
    </details>`).join('');
  const rows = guide.map(([question,method,tradeoff,setup,id,topic])=>({
    id,topic,desktop:guideTable.querySelector(`[data-method="${id}"]`),
    mobile:mobile.querySelector(`[data-method="${id}"]`),
    index:[id,id.startsWith('sc')?'Single-cell scRNA-seq':'Spatial transcriptomics',question,method,
      setup,terms[id],demonstrations[id],topic && config[topic].name].join(' ')
  }));
  const guideKey = 'biocs.method-guide.v1';
  let scrollLeft = 0;
  function guideSnapshot(row) {
    return {query:query.value,scope:scope.value,open:rows.filter(r=>r.mobile.open).map(r=>r.id),scrollLeft,row};
  }
  function saveGuide() {
    try { sessionStorage.setItem(guideKey,JSON.stringify(guideSnapshot())); } catch { /* optional */ }
  }
  function filterGuide() {
    const q = query.value.trim();
    const tokens = q.replace(/^(单细胞|空间)(?=\p{Script=Han}{2,})/u, '$1 ');
    let count = 0;
    for (const row of rows) {
      const inScope = scope.value==='all' || (scope.value==='lab' ? !!row.topic : row.id.startsWith(scope.value));
      // Negative comparisons (e.g. "not doublet correction") don't identify a method.
      const show = inScope && (window.BIOCS_SEARCH.matches(row.index,q) ||
        (tokens!==q && window.BIOCS_SEARCH.matches(row.index,tokens)));
      row.desktop.hidden = row.mobile.hidden = !show;
      if (show) count++;
    }
    clear.hidden = !q && scope.value==='all';
    guideTable.hidden = mobile.hidden = !count;
    document.getElementById('methods-empty').hidden = !!count;
    document.getElementById('methods-match-count').textContent = `${count} / ${rows.length} 项`;
  }
  function loadGuide(snapshot) {
    if (!snapshot) {
      try { snapshot=JSON.parse(sessionStorage.getItem(guideKey)); } catch { /* optional */ }
    }
    query.value = typeof snapshot?.query==='string' ? snapshot.query.slice(0,query.maxLength) : '';
    scope.value = [...scope.options].some(o=>o.value===snapshot?.scope) ? snapshot.scope : 'all';
    for (const row of rows) row.mobile.open = Array.isArray(snapshot?.open) && snapshot.open.includes(row.id);
    scrollLeft = Number.isFinite(snapshot?.scrollLeft) ? Math.max(0,snapshot.scrollLeft) : 0;
    filterGuide();
    guideTable.scrollLeft = scrollLeft;
  }
  const guideSource = () => rows.find(r=>r.id===history.state?.methodsGuide?.row);
  function syncGuideReturn() {
    const row = guideSource(), link = host.querySelector('[data-guide-back]');
    link.hidden = !(topicFromHash() && row && history.state?.fromMethodGuide);
    if (!link.hidden) link.textContent = `返回对照 · ${row.id.toUpperCase()}`;
  }
  function returnToRow() {
    syncGuideReturn();
    if (location.hash!=='#method-guide') return;
    const row = guideSource();
    if (!row) return;
    stop();
    loadGuide(history.state.methodsGuide);
    const target = desktopProfile.matches ? row.desktop : row.mobile;
    if (target.hidden) return;
    const link = target.querySelector(desktopProfile.matches ? 'th > a' : 'summary');
    link.focus({preventScroll:true});
    target.scrollIntoView({block:'start',behavior:'instant'});
    guideTable.scrollLeft = scrollLeft;
    saveGuide();
  }
  function changeFilter() {
    scrollLeft = guideTable.scrollLeft = 0;
    filterGuide();
    saveGuide();
    if (location.hash==='#method-guide' && guideSource()) {
      history.replaceState({...history.state,methodsGuide:null},'');
    }
  }
  query.addEventListener('input',changeFilter);
  scope.addEventListener('change',changeFilter);
  clear.addEventListener('click',()=>{
    query.value='';
    scope.value='all';
    changeFilter();
    query.focus({preventScroll:true});
  });
  guideTable.addEventListener('scroll',()=>{
    if (guideTable.clientWidth && guideTable.scrollWidth>guideTable.clientWidth) {
      scrollLeft = guideTable.scrollLeft;
      saveGuide();
    }
  });
  mobile.addEventListener('toggle',()=>{
    saveGuide();
    const row = guideSource();
    if (location.hash==='#method-guide' && row) {
      history.replaceState({...history.state,methodsGuide:guideSnapshot(row.id)},'');
    }
  },true);
  panel.addEventListener('click',event=>{
    const link=event.target.closest('a');
    if (!link || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey || event.button!==0) return;
    const row=link.closest('[data-method]')?.dataset.method;
    if (!row) return;
    const methodsGuide = guideSnapshot(row);
    // A desktop row is already expanded. Keep its details visible after rotation.
    if (!methodsGuide.open.includes(row)) methodsGuide.open.push(row);
    history.replaceState({...history.state,methodsGuide,fromMethodGuide:false},'','#method-guide');
    saveGuide();
    if (!link.classList.contains('methods-lab-link')) return;
    event.preventDefault();
    history.pushState({...history.state,fromMethodGuide:true},'',link.hash);
    jumpToTopic();
    syncGuideReturn();
  });
  host.addEventListener('click',event=>{
    const link=event.target.closest('[data-guide-back]');
    if (!link || !history.state?.fromMethodGuide || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    history.back();
  });
  window.addEventListener('popstate',()=>requestAnimationFrame(returnToRow));
  window.addEventListener('pageshow',()=>requestAnimationFrame(returnToRow));
  desktopProfile.addEventListener('change',()=>{if (desktopProfile.matches) guideTable.scrollLeft=scrollLeft;});
  loadGuide(history.state?.methodsGuide);
  render();
  if (topicFromHash()) requestAnimationFrame(jumpToTopic);
})();
