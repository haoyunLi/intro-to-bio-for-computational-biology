(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const profiles = {
    other: {
      title:'先确定数据代表什么',
      observed:'选一行或一个数，倒查它来自哪个 organism、patient、sample 与 assay。',
      analysis:'先明确要比较的 biological unit、数据类型和问题；方法名应该最后出现。',
      boundary:'如果不知道分母、对照或独立重复，先不要把统计显著写成机制。',
      links:[['从对象开始','textbook.html#b01'],['读懂实验测量','textbook.html#w01']]
    },
    bulk: {
      title:'Bulk RNA-seq：比较的是混合样本的 RNA signal',
      observed:'FASTQ reads 经 alignment 与 gene assignment 形成每个 sample 的 gene-level raw counts；TPM 是另一种经过变换的相对尺度。',
      analysis:'若问题是组间 differential expression，常从 raw counts、sample metadata 和与配对/batch 相符的 count-based design 出发；DESeq2 是一种选择，不是自动答案。',
      boundary:'biological replicate 通常是独立生物材料或个体；cell composition、library size 与 RNA→protein 的断层仍需另外考虑。',
      links:[['数值与分母','textbook.html#d04'],['统计比较','textbook.html#k04'],['GDC RNA pipeline','https://docs.gdc.cancer.gov/Data/Bioinformatics_Pipelines/Expression_mRNA_Pipeline/'],['DESeq2 vignette','https://bioconductor.org/packages/release/bioc/vignettes/DESeq2/inst/doc/DESeq2.html']]
    },
    variant: {
      title:'Tumor DNA-seq：先相信 reads，再讨论 clone',
      observed:'比对后的 reads 为 REF/ALT 提供支持；VCF 中的 variant call 是 caller 与 filtering 产生的推断。',
      analysis:'先核对 matched normal、depth、mapping、artifact 与 contamination；解释 VAF 时再加入 purity、copy number、allele state 和 clone 假设。',
      boundary:'18% VAF 不是 18% tumor cells。单一 variant 也不能独立证明 driver 或 resistance mechanism。',
      links:[['VAF 手算与限制','textbook.html#x14'],['可操作模型','genetics-lab.html#vaf'],['GATK Mutect2','https://gatk.broadinstitute.org/hc/en-us/articles/360037438791-Mutect2']]
    },
    spatial: {
      title:'Single-cell / spatial：cell 不是自动独立的 patient',
      observed:'transcripts 或 image signal 经捕获、segmentation 与 assignment，才形成 cell × gene 和空间位置表。',
      analysis:'先检查 cell boundary、cell type 标注、donor/sample 层级与 batch；跨条件比较需保留 biological replicate，可考虑 donor-level aggregation 或合适的层级模型。',
      boundary:'邻近不等于细胞在通信，cluster 不等于 cell type；错误 segmentation 能同时改变表达和空间距离。',
      links:[['空间测量边界','textbook.html#s01'],['分割误差练习','data-lab.html#segmentation'],['Xenium outputs','https://www.10xgenomics.com/support/software/xenium-onboard-analysis/latest/analysis/xoa-output-understanding-outputs'],['单细胞差异分析研究','https://www.nature.com/articles/s41467-021-25960-2']]
    },
    binCell: {
      title:'Spatial bin → cell：归属是推断，不是原始观测',
      observed:'Visium HD 的 bin 有坐标和 expression counts；Xenium 可提供 transcript 坐标、cell-feature matrix 与估计的 cell boundaries。两者的单位与测量方式不同。',
      analysis:'先固定坐标、单位和切片配准，再分开评估 candidate matching、bin-to-cell assignment、cell-type annotation。若有参考数据，必须写明它只用于验证，还是也进入了建模。',
      boundary:'一个 bin、一个 nucleus、一个 cell 不能互换。用同一份参考信息既指导预测又评估预测，会高估独立验证；polygon IoU 也只评价几何重合，不独自证明 expression 正确。',
      mini:['一个 2 × 2 µm bin 有 6 个 RNA counts，它等于一个 cell 吗？','不能。bin 是捕获网格；它可能跨越两颗 cell，也可能只覆盖一颗 cell 的一小部分。先看组织图像、边界、坐标和计数来源，再讨论如何分配。'],
      links:[['测量单位','textbook.html#s01'],['空间文件与坐标','textbook.html#k08'],['分割误差练习','data-lab.html#segmentation'],['Xenium outputs','https://www.10xgenomics.com/support/software/xenium-onboard-analysis/2.0/tutorials/outputs/xoa-output-understanding-outputs']]
    },
    pathwayAge: {
      title:'Pseudobulk + pathway：预测年龄前先数清 patient',
      observed:'single-cell counts 按 patient（必要时再按 cell type）汇总成 pseudobulk；gene set score 又把多个 gene 的数值压成一个特征。每一步都改变了单位。',
      analysis:'按 patient 拆训练与测试；只在训练数据内做任何依赖数据的特征筛选。比较真实 gene set、合适的随机对照与简单基线，并检查 batch、cell composition 和检测率。',
      boundary:'年龄预测准确，不代表某条 pathway 造成衰老。若随机 gene sets 也能预测，需追问随机化保留了哪些整体信号，而不是直接说真实 pathway 无意义。',
      mini:['20 位 patient 共贡献 20,000 个 cell，预测年龄时样本量是多少？','如果年龄标签和独立性在 patient 层，独立单位通常是 20 位 patient；把同一人的 cell 分到训练和测试两边，会让测试成绩虚高。'],
      links:[['pseudobulk 与伪重复','textbook.html#k07'],['效应、混杂与验证','textbook.html#r03'],['GSVA / ssGSEA 文档','https://bioconductor.org/packages/release/bioc/manuals/GSVA/man/GSVA.pdf'],['AUCell 文档','https://bioconductor.org/packages/release/bioc/manuals/AUCell/man/AUCell.pdf']]
    },
    methylationAge: {
      title:'DNA methylation + age：β value 先回到原始强度',
      observed:'methylation array 的一个 probe 在一个 specimen 中给出 methylated 与 unmethylated intensity；处理后的 β value 通常在 0–1 之间。',
      analysis:'先对齐 patient/sample 与采样时年龄，核对平台、probe QC、缺失和 batch；在训练集内完成高变异 probe 选择与调参，再按 patient 在独立测试集评估。',
      boundary:'β = 0.72 不是“72% 的细胞被甲基化”的直接计数。预测年龄的 probe 或模型系数，也不自动说明它们导致生物学衰老。',
      mini:['某 probe 的 β value 是 0.72，是否表示 72% 的 cell 都在该位点甲基化？','不能直接这样说。它是 bulk array 上 methylated intensity 占总强度的比例；混合细胞、probe 行为与技术处理都影响这个数。'],
      links:[['methylation 与 gene regulation','textbook.html#d05'],['样本 ID 与跨表连接','textbook.html#k02'],['预测与验证边界','textbook.html#r03'],['GDC methylation pipeline','https://docs.gdc.cancer.gov/Data/Bioinformatics_Pipelines/Methylation_Pipeline/']]
    },
    clinical: {
      title:'Clinical outcome：先定 time zero 和事件',
      observed:'每行首先应代表 patient 或明确的随访区间；event、follow-up time 与 censoring 来自临床记录规则。',
      analysis:'明确入组时间、结局定义和右删失后，才决定用描述性曲线或生存模型；如果治疗或特征随时间改变，设计也要相应处理。',
      boundary:'hazard ratio 是特定模型下的关联量，不是某位患者的因果治疗收益；缺失随访与选择偏差仍可能改变解释。',
      links:[['真实 cohort 与临床连接','real-cohort-lab.html'],['生存问题入门','textbook.html#r04'],['R survival 文档','https://stat.ethz.ch/R-manual/R-devel/library/survival/html/Surv.html']]
    }
  };
  const prompts = {
    question:['transfer-question','把研究问题写成可比较或可检验的一句话。'],
    object:['transfer-object','分开 patient、sample、取样位置/时间与独立 replicate。'],
    measurement:['transfer-measurement','写出 assay 直接观察到的 signal，而不只是处理后文件名。'],
    value:['transfer-value','选一个结果，解释它的单位、分母与处理步骤。'],
    method:['transfer-method','说明方法接受什么输入、估计什么，以及为什么适合这个设计。'],
    design:['transfer-design','检查 control、batch、重复测量、missingness 与数据拆分。'],
    claim:['transfer-claim','把结论限制在数据支持的 observation / association / prediction / mechanism 层。'],
    alternative:['transfer-alternative','至少写出一个替代解释与能区分它的下一项实验。']
  };
  const inputs = [...document.querySelectorAll('[data-transfer]')];
  const storageKey = 'biocs-project-transfer-v1';
  const clearButton = $('#transfer-clear');
  function resetClear() {
    clearButton.dataset.pending = '';
    clearButton.textContent = original?'删除当前项目':'清空当前表单';
  }
  function renderGuide() {
    const profile = profiles[$('#transfer-profile').value] || profiles.other;
    $('#transfer-method-guide').innerHTML = `<section class="transfer-method-guide"><h4>${escape(profile.title)}</h4><dl><div><dt>实验或文件给什么</dt><dd>${escape(profile.observed)}</dd></div><div><dt>分析为何这样选</dt><dd>${escape(profile.analysis)}</dd></div><div><dt>结论不能跨哪一步</dt><dd>${escape(profile.boundary)}</dd></div></dl>${profile.mini?`<details class="transfer-mini"><summary>先猜：${escape(profile.mini[0])}</summary><p>${escape(profile.mini[1])}</p></details>`:''}<div class="transfer-method-links">${profile.links.map(([label,url]) => `<a href="${escape(url)}" ${url.startsWith('http')?'target="_blank" rel="noopener noreferrer"':''}>${escape(label)} ↗</a>`).join('')}</div></section>`;
  }
  function values() { return Object.fromEntries(inputs.map(input => [input.name,input.value.trim()])); }
  function updateProgress() {
    const done = inputs.filter(input => input.value.trim()).length;
    $('#transfer-progress').textContent = `${done} / ${inputs.length} 个问题已有草稿`;
  }
  function check() {
    const draft = values();
    const missing = Object.entries(prompts).filter(([key]) => !draft[key]);
    document.querySelectorAll('.transfer-field').forEach(field => field.classList.remove('is-empty'));
    for (const [key] of missing) document.getElementById(prompts[key][0]).classList.add('is-empty');
    if (missing.length) {
      $('#transfer-feedback').innerHTML = `<p>目前是 ${inputs.length - missing.length} / ${inputs.length}。先补这些环节，避免方法与结论悬空：</p><ul>${missing.map(([key,[id,hint]]) => `<li><a href="#${id}">${escape(hint)}</a></li>`).join('')}</ul>`;
    } else {
      $('#transfer-feedback').innerHTML = '<p>结构上已经覆盖八个关键问题。接下来请自己再检验三件事：独立单位是否与统计模型一致？数值分母是否写对？下一项实验真的能区分替代解释吗？填写完整不等于科学判断已被验证。</p>';
    }
  }
  const profile = $('#transfer-profile');
  const picker = $('#draft-list');
  const title = $('#draft-title');
  const feedback = $('#transfer-feedback');
  const prefix = storageKey + ':';
  let key = storageKey, original = null, baseline = '', dirty = false;
  let stale = false;
  const warn = event => { event.preventDefault(); event.returnValue = ''; };
  const snapshot = () => JSON.stringify({
    profile:profile.value,
    title:title?.value || '',
    fields:Object.fromEntries(inputs.map(input=>[input.name,input.value]))
  });
  const blank = () => document.querySelectorAll('.transfer-field').forEach(field=>field.classList.remove('is-empty'));
  function message(text) {
    feedback.textContent=text;
    if (picker) $('#draft-note').textContent=text;
  }
  function status() {
    const changed=snapshot()!==baseline;
    if (changed!==dirty) {
      dirty=changed;
      if (dirty) globalThis.addEventListener?.('beforeunload',warn);
      else globalThis.removeEventListener?.('beforeunload',warn);
    }
    if (!picker) return;
    $('#draft-status').textContent=stale?'本机版本已变动':dirty?'有未保存的修改':original?'已保存在此浏览器':'尚未保存';
    $('#draft-status').classList.toggle('needs-save',dirty || stale);
    $('#draft-reload').hidden=!stale;
    $('#draft-alert').hidden=!stale;
    $('#draft-copy-bottom').hidden=!stale;
    $('#transfer-save').textContent=original?'保存当前项目':'保存新项目';
    $('#draft-bottom-status').textContent=(title.value.trim() || (original?'旧版草稿':'空白项目'))+' · '+$('#draft-status').textContent;
    clearButton.disabled=stale;
  }
  function decode(raw) {
    try {
      const item=JSON.parse(raw);
      if (!item || !item.fields || typeof item.fields!=='object' || Array.isArray(item.fields)) return null;
      if (inputs.some(el=>item.fields[el.name]!=null && typeof item.fields[el.name]!=='string')) return null;
      return item;
    } catch (_) { return null; }
  }
  function refreshList() {
    if (!picker) return;
    const keys=new Set([storageKey]);
    try {
      for(let i=0;i<localStorage.length;i++){
        const k=localStorage.key(i);
        if (k?.startsWith(prefix)) keys.add(k);
      }
      const entries=[];
      for(const k of keys) {
        const data=decode(localStorage.getItem(k));
        if (!data) continue;
        const desc=typeof data.title==='string' && data.title.trim() || '旧版草稿';
        const label=Array.from(profile.options).find(o=>o.value===data.profile)?.text || '其他';
        const name=desc+' · '+label;
        let unique=name, n=1;
        while (entries.some(entry=>entry.text===unique)) unique=name+' ('+(++n)+')';
        entries.push(new Option(unique,k));
      }
      if (!entries.some(entry=>entry.value===key)) entries.unshift(new Option(original?'原项目已移除':'未保存的新项目',key));
      picker.replaceChildren(...entries);
      picker.value=key;
    } catch (_) { message('无法读取本机存储。可继续填写，请另行保留内容。'); }
  }
  const newKey = () => prefix+crypto.randomUUID();
  function remember() {
    if (!picker) return;
    try { sessionStorage.setItem('biocs-active-project',key); } catch (_) {}
  }
  function load(k) {
    let raw;
    try { raw=localStorage.getItem(k); }
    catch (_) { message('无法读取本机内容。请检查浏览器的站点存储设置。'); return false; }
    const item=decode(raw);
    if (raw!==null && !item) { message('此草稿格式无法读取。已保留原始内容，请另起一份。'); return false; }
    key=k;
    original=raw;
    stale=false;
    profile.value=Object.hasOwn(profiles,item?.profile)?item.profile:'other';
    if (title) title.value=typeof item?.title==='string'?item.title:'';
    for (const input of inputs) input.value=item?.fields[input.name] || '';
    baseline=snapshot();
    blank(); resetClear(); renderGuide(); updateProgress(); status(); refreshList();
    if (original) remember();
    return true;
  }
  function conflict() {
    stale=true;
    resetClear();
    status();
    message('另一页已更新或删除这份草稿。当前文字仍在，请另存副本，或载入本机版本。');
  }
  function compare() {
    try { if (localStorage.getItem(key)!==original) conflict(); }
    catch (_) { message('无法核对本机版本。请先另行保留文本。'); }
    refreshList();
  }
  function write(action) {
    const before=snapshot(), target=key, expected=original;
    const commit=()=>{
      if (key!==target || before!==snapshot() || original!==expected) return;
      try {
        if (action!=='copy' && localStorage.getItem(key)!==expected) { conflict(); return; }
        if (action==='delete') {
          localStorage.removeItem(key);
          load(picker?newKey():storageKey);
          message('当前项目已清空。其他本机草稿不受影响。');
          return;
        }
        const record=JSON.parse(before);
        const destination=action==='copy'?newKey():target;
        record.title=record.title.trim() || '项目 '+new Date().toLocaleString('zh-CN');
        if (action==='copy') record.title=Array.from(record.title).slice(0,40).join('')+' · 副本';
        record.updated=Date.now();
        const raw=JSON.stringify(record);
        localStorage.setItem(destination,raw);
        key=destination;
        original=raw;
        stale=false;
        if (title) title.value=record.title;
        baseline=snapshot();
        resetClear(); status(); refreshList(); remember();
        message(action==='copy'?'已另存副本，当前正在编辑副本。原项目未修改。':'已保存当前项目的名称、资料类型和八项回答，仅留在此浏览器。');
      } catch (_) { message('本机存储未能完成操作。表单仍在，请先另行保留文字。'); }
    };
    // Serialize same-origin tabs and recheck the exact saved version inside the lock.
    if (globalThis.navigator?.locks) navigator.locks.request(storageKey,commit).catch(()=>message('暂时无法锁定草稿，请稍后再试。'));
    else commit();
  }
  function save(copy=false) {
    resetClear();
    if (!Object.values(values()).some(Boolean)) {
      message('还没有可保存的内容。先写一个不含身份信息的研究问题。');
      return;
    }
    write(copy?'copy':'save');
  }
  function switchTo(k) {
    resetClear();
    if (dirty && !confirm('当前项目有未保存的修改。确定放弃这些修改吗？选择取消即可返回保存。')) {
      picker.value=key;
      return;
    }
    if (load(k)) message(original?'已打开本机草稿。':'已另起一份空白项目。');
    else picker.value=key;
  }
  function edited() {
    resetClear();
    if (!stale) message('');
    status(); updateProgress();
  }
  profile.addEventListener('change',()=>{ renderGuide(); edited(); });
  $('#transfer-form').addEventListener('input',event=>{
    if (event.target.matches('[data-transfer]')) {
      event.target.closest('.transfer-field')?.classList.remove('is-empty');
      edited();
    }
  });
  $('#transfer-check').addEventListener('click',()=>{ resetClear(); check(); });
  $('#transfer-save').addEventListener('click',()=>save());
  clearButton.addEventListener('click',()=>{
    if (clearButton.dataset.pending!=='true') {
      clearButton.dataset.pending='true';
      clearButton.textContent='再点一次确认删除';
      message('再次点击将删除当前项目的本机草稿与未保存内容，其他项目不受影响。此操作不可撤销。');
      return;
    }
    write('delete');
  });
  if (picker) {
    title.addEventListener('input',edited);
    picker.addEventListener('change',()=>switchTo(picker.value));
    $('#draft-new').addEventListener('click',()=>switchTo(newKey()));
    $('#transfer-form').addEventListener('submit',event=>event.preventDefault());
    $('#draft-reload').addEventListener('click',()=>switchTo(key));
    $('#draft-save').addEventListener('click',()=>save());
    $('#draft-copy').addEventListener('click',()=>save(true));
    $('#draft-copy-bottom').addEventListener('click',()=>save(true));
    window.addEventListener('storage',e=>{
      if (!e.key || e.key===storageKey || e.key.startsWith(prefix)) compare();
    });
    window.addEventListener('pageshow',e=>{ if(e.persisted){status();compare();} });
  }
  let first=storageKey;
  if (picker) {
    try {
      const last=sessionStorage.getItem('biocs-active-project');
      if (last?.startsWith(prefix) && localStorage.getItem(last)!==null) first=last;
      else if (!localStorage.getItem(storageKey)) {
        for (let i=0;i<localStorage.length;i++) {
          const k=localStorage.key(i);
          if (k?.startsWith(prefix) && decode(localStorage.getItem(k))) {first=k;break;}
        }
      }
    } catch (_) {}
  }
  if (!load(first)) {
    key=newKey(); baseline=snapshot();
    renderGuide(); updateProgress(); refreshList(); status();
  }
})();
