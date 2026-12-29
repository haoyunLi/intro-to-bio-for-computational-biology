/* Molecular genetics deep dive, placed immediately after the introductory genetics course. */
(() => {
  const chapter = window.BIOCS_MAKE_BREADTH_CHAPTER;
  const term = window.BIOCS_TERM;
  const course = {code:'01B',title:'分子遗传学精讲 Molecular Genetics',description:'16 章深入连接 chromosome、replication、repair、transcription、enhancer、chromatin、splicing、inheritance、GWAS 与肿瘤克隆。',chapters:[
    {
      id:'x01',title:'染色质、核小体与 DNA 超螺旋',subtitle:'两米 DNA 怎样装进细胞核，又保持局部可用？',
      intro:'想象一根绕在线轴上的线。把缠绕的位置往旁边移一点，线的总长度和露在外面的那一段，哪一个会变？',
      intuition:[
        '上一章的 Gene X 要被转录，相关蛋白得先接触到 DNA。同一段序列，缠在蛋白表面和露在外面时，被接触的机会可能不同。',
        '先数一段 DNA 有多少对碱基，再看其中哪一段容易被接触。前一个问题看长度，后一个问题还要看它在细胞里怎样折叠。'
      ],
      core:'Structure & Function / 结构与功能',prereq:['g01','g02','m06'],
      goals:['算出一段染色质包含多少对碱基','区别双链自身的扭转和整条双螺旋的盘绕','从 ATAC-seq 读数判断可及性并考虑细胞组成'],
      flow:[['DNA helix','双链上的碱基对'],['Nucleosome','DNA 绕组蛋白'],['Loop / domain','远处片段可接近'],['Accessibility','局部能否被接触']],
      sections:[
        ['两米指哪一种长度？',`<p>以一个还没复制 DNA 的普通人类二倍体细胞为例。把核内 46 条染色体的 DNA 分别拉直，长度再相加，合计约 60 亿个碱基对。一个碱基对（<strong>base pair，bp</strong>）横跨两条链，所以这里不用乘 2。</p>
          <p>沿常见 DNA 双螺旋的轴，每对碱基约占 0.34 纳米。60 亿 × 0.34 纳米 ≈ 20 亿纳米，也就是约 2 米。一个细胞核的直径通常只有几微米。</p>
          <p>核内的 DNA 会缠绕在组蛋白（<strong>Histone</strong>）上，连同其他相关蛋白组成染色质（<strong>Chromatin</strong>）。把线绕到线轴上，两端可以更近，沿着线量的长度却没变。DNA 的折叠也能缩小它占据的空间，同时保留原来的碱基数。</p>`,['ncbiChromatin','coreLinker']],
        ['三个核小体之间有几段连接 DNA？',`<p>沿着同一条双链走，先遇到一个核小体（<strong>Nucleosome</strong>）。它的核心由 8 个组蛋白和绕在外面的约 <strong>147 bp</strong> DNA 组成。8 个蛋白合称组蛋白八聚体（Histone octamer），DNA 在上面绕了约 1.65 圈。</p>
          <p>离开这个核心，到下一个核心之前的那段双链叫 <strong>Linker DNA</strong>。它的长度可以不同。下面从第一个核心的起点数到第三个核心的终点，两端都不另加 DNA。</p>
          <div data-packing-example></div>
          <p><strong>如果 DNA 总长度固定呢？</strong>想象 Gene X 的一个结合位点原本贴在核心表面。染色质重塑复合物（Chromatin remodeler）可利用 ATP 提供的能量，让核小体沿 DNA 滑动。位点露出来后，转录因子可能更容易接触它，整段 DNA 却一个碱基对也没增加。</p>
          <details><summary>核小体只能滑动吗？</summary><p>重塑复合物还可能移走或重组核小体。组蛋白的不同版本和化学修饰也会影响局部结构以及哪些蛋白能结合。常染色质（Euchromatin）通常较疏松，异染色质（Heterochromatin）通常较紧密。具体位点的可及性还随细胞类型、等位基因和细胞周期而变。</p></details>`,['coreLinker','ncbiChromatin','accessReview']],
        ['双链互相缠绕，和整条双螺旋盘绕有何区别？',`<p>把双螺旋画成一架扭转的绳梯。沿梯子看，两条边绳绕着中央轴转了多少圈，描述的是 <strong>Twist</strong>。再把整架梯子看成一根线，看它的中轴在空间里怎样盘绕，描述的是 <strong>Writhe</strong>。</p>
          <p>正常的双螺旋本来就有 Twist。若两端不能自由转动，又把这一段拧得比放松时更紧或更松，多出来或缺少的缠绕可以体现在双链的扭转上，也可以体现在中轴的盘绕上。这就涉及 DNA 超螺旋（<strong>Supercoiling</strong>）。拓扑异构酶（Topoisomerase）能暂时切开再接回 DNA，改变这种缠绕状态。</p>
          <p>再把观察范围放大。沿序列相隔很远的两段 DNA，在细胞核里可以靠近，形成环（Loop）。有些区间内部的接触更频繁，可在接触图上形成一个区域（Domain）。群体中常见的接触，在单个细胞里可能只短暂出现。</p>`,['twistWrithe','ncbiChromatin']],
        ['一个峰能告诉我 Gene X 的什么信息？',`<p>先看纵轴测的是什么。不同图上同一个基因组位置的高信号，含义可能完全不同。</p>
          <ul><li><strong>MNase-seq</strong> 观察哪些 DNA 片段受到保护，用来估计核小体可能在哪些位置。</li>
          <li><strong>ATAC-seq</strong> 利用转座酶较容易接触暴露的 DNA 这一特点。一个区域的信号高于周围背景，就可能形成峰（Peak），提示这里较易被接触。</li>
          <li><strong>Hi-C</strong> 的一个格子对应两段 DNA，表示它们在样本中发生空间接触的频率。比较两张图要留意细胞类型、细胞周期、测序深度和归一化方法。</li></ul>
          <p>假设一个 ATAC 峰离 Gene X 最近。它可能与 Gene X 调控有关，也可能影响更远的基因。接触图可以帮助筛选候选目标。匹配的 RNA 数据可以检验表达是否一起变化。要说这段 DNA 作为增强子（Enhancer）改变了 Gene X 的转录，还要有能区分其他解释的功能证据。</p>
          <p>下一章回到双链本身。复制时两条链要分开，为什么细胞沿两条模板合成 DNA 的方式会不同？</p>`,['encodeATAC','accessReview','encodeProject']]
      ],
      worked:['一个 ATAC 峰从 4 升到 8，每个细胞都变得更容易接触了吗？',[
        '先固定同一个 DNA 区间。假设模拟样本中每个 A 类细胞贡献 10 个相对信号单位，每个 B 类细胞贡献 2 个。这里比较每个细胞的平均贡献。',
        '样本一有 1 个 A、3 个 B，平均信号为 (10 + 3 × 2) ÷ 4 = 4。',
        '样本二有 3 个 A、1 个 B，平均信号为 (3 × 10 + 2) ÷ 4 = 8。',
        '平均值翻倍了，两类细胞各自贡献的信号却都没变。单是两类细胞所占的比例改变，就能产生这个结果。',
        '读真实数据时，先核对峰所在区间、参考基因组版本和测序深度。再比较同类细胞在不同独立样本中的信号。上面的算术只演示混合效应，不能替代真实数据的归一化。'
      ]],
      terms:[
        term('Chromatin','DNA 与组蛋白等相关蛋白共同组成的物质。','ncbiChromatin'),
        term('Nucleosome','染色质的基本结构单位，核心含 8 个组蛋白和约 147 bp DNA。','coreLinker'),
        term('Linker DNA','连接两个相邻核小体核心的 DNA，长度可变。','coreLinker'),
        term('Supercoiling','DNA 超螺旋指受约束的 DNA 相对放松状态过度或不足缠绕的现象。','twistWrithe')
      ],
      check:['ATAC-seq peak 变高，能直接证明附近 gene 被 enhancer 激活了吗？','不能。例子里两类细胞的比例改变，平均信号就从 4 升到 8。即使排除了细胞组成和测量差异，更高的峰也只支持该区域可及性增加。还要确认目标基因、核对转录读数，并用功能证据检验增强子的作用。']
    },
    {
      id:'x02',title:'DNA replication：复制叉的分工',subtitle:'同一条旧链，为什么在起点两侧承担不同的角色？',
      intro:'M01 画了一个向右推进的复制叉。把视野往左拉，回到复制开始的地方，看看另一侧正在发生什么。',
      intuition:[
        '上一章把 DNA 从核小体上展开来看。现在选定一小段双链，从中间打开。开口向左右两边扩大，每一边都有两条新链在长。',
        '先指向双链正在打开的方向，再找新链正在延长的 3′ 端。这个端能一直跟着开口前进吗？'
      ],
      core:'Information Flow / 信息流',prereq:['m01','x01'],
      goals:['在左右两个复制叉分别找出领先链','用新链的生长方向解释冈崎片段','区分复制中的暂时剂量差异和稳定的拷贝数变化'],
      flow:[['Origin','双链开始打开'],['Primer','提供可延长的 3′ 端'],['Polymerase','沿 5′→3′ 合成'],['Ligase','封好片段间的缺口']],
      sections:[
        ['从一个起点向两边看',`<p>先只看一条染色体上的一个复制起点（<strong>Origin</strong>）。这里的两条旧链逐渐分开，各自作为模板，决定与它配对的新链上该放哪些碱基。每份产物都含一条旧链和一条新链，这就是 M01 讲的半保留复制（Semiconservative replication）。</p>
          <p>已打开与仍成对的双链之间有一个 Y 形交界，叫<strong>复制叉（Replication fork）</strong>。起点左右各有一个，左侧的向左移，右侧的向右移。两个复制叉之间已经打开的区域逐渐扩大。</p>
          <p>先认清两个方向。图上的左右取决于你怎样放这条 DNA。5′ 和 3′ 则标出一条链化学结构不同的两端。DNA 聚合酶（DNA polymerase）只能给新链的 3′ 端加上下一颗核苷酸，所以新链都沿 5′→3′ 延长。</p>`,['osReplication','forkMechanism']],
        ['换到左侧复制叉，哪条新链能跟上？',`<p>两条旧模板反向平行。把图固定住，从左往右读。上方模板是 <strong>3′→5′</strong>，下方模板是 <strong>5′→3′</strong>。每条新链和对应模板方向相反，因此上方新链向右长，下方新链向左长。</p>
          <p>在任一复制叉，能跟着开口相对连续延长的新链叫<strong>领先链（Leading strand）</strong>。另一条新链的生长端朝向已打开的区域，越长离复制叉越远。每当叉边露出更多模板，就要在靠近叉的位置另起一段。这条分段合成的新链叫<strong>后随链（Lagging strand）</strong>。</p>
          <p>在图中先看右侧复制叉，再切到左侧。保持上下两条旧模板的位置不动，比较新链生长方向和复制叉移动方向。</p>
          <div data-fork-example></div>
          <details><summary>用两边的 3′ 端核对答案</summary><p>右侧复制叉向右，上方新链的 3′ 端向右延长，能跟上。左侧复制叉向左，能跟上的是下方新链。上方模板在右半边指导连续合成，在左半边指导分段合成。只有选定一个复制叉，才能说清这里哪条新链是领先链。</p></details>`,['forkMechanism','osFork']],
        ['一段段短链怎样连成一条？',`<p>把视线放回右侧的后随链。它刚合成的一段正向左长，右边又露出了一段空模板。要从这里开始下一段，先得有一个可供延长的 3′ 端。</p>
          <ol><li>解旋酶（Helicase）打开双链，单链结合蛋白（Single-strand binding protein）帮助稳定已经分开的模板。</li>
          <li>引物酶（Primase）合成一小段 RNA，作为引物（Primer）提供 3′ 端。领先链起步也需要引物，后随链则需要反复起步。</li>
          <li>DNA 聚合酶从引物末端继续延长。后随链上这样形成的短片段叫冈崎片段（Okazaki fragment）。</li>
          <li>引物被移除，空出的部分由 DNA 补齐。相邻两段之间还差一个连接，DNA 连接酶（Ligase）把这个缺口封好。</li></ol>
          <p>分段是正常的复制方式。若加错碱基，聚合酶的校对（Proofreading）和随后进行的错配修复（Mismatch repair）能减少遗留的错误。测序时读错碱基又是另一种来源。</p>`,['forkMechanism','osReplication','ncbiRecombination']],
        ['一个区域的 DNA 较多，能说明什么？',`<p>真核染色体上有许多潜在起点。复制开始前的许可（Licensing）让起点具备启动条件。到了合成 DNA 的 S 期，只有一部分起点实际启动，邻近复制叉也能复制经过的区域。许可和启动在时间上分开，有助于避免同一区域在一个周期内重复复制。</p>
          <p>有些区间通常较早完成复制，有些较晚。这种时间安排叫<strong>复制时序（Replication timing）</strong>。在 S 期中途，早复制区间可能已经有了新副本，而晚复制区间还没有。不同细胞使用的起点和具体时刻也会有差异。</p>
          <ul><li>问<strong>复制叉走得快不快</strong>，要看一段时间内前进了多远。带有时间标记的 DNA 纤维图可以提供线索。</li>
          <li>问<strong>某处有几份 DNA</strong>，要数这个区间的副本。测序读段覆盖量可以间接反映份数，还会受到测序深度和比对难度影响。</li></ul>
          <p>肿瘤样本中出现局部覆盖量升高时，先考虑细胞周期组成。要判断是否存在稳定的拷贝数变化，还要看这种差异在未开始复制的同类细胞中是否也存在。仅凭峰高也无法定位复制压力发生在哪一步，或区分生殖系（Germline）和体细胞（Somatic）来源。</p>
          <p>下一章转向转录。复制时两条旧链都要当模板，转录一个基因时又如何决定读取哪一条？</p>`,['originActivity','phaseCopies','osCycle']]
      ],
      worked:['早复制区间有 12 份，晚复制区间有 8 份，多出来的 4 份从哪来？',[
        '假设有 4 个正常二倍体细胞，观察同一条常染色体上的两个区间。E 较早复制，L 较晚复制。这里直接数 DNA 份数。',
        '其中 2 个细胞处于复制前的 G1 期。每个细胞在 E 和 L 各有 2 份，两处分别贡献 2 × 2 = 4 份。',
        '另 2 个处于 S 期中途。假设每个细胞的 E 两份都复制完了，L 两份都还没开始复制。于是每个细胞有 4 份 E 和 2 份 L。',
        '合在一起，E 有 4 + 2 × 4 = 12 份，L 有 4 + 2 × 2 = 8 份。E/L = 12 ÷ 8 = 1.5。多出来的 4 份都来自正在复制的细胞。',
        '如果这两个细胞完成复制但尚未分裂，L 也会补到总计 12 份，比值回到 1。刚才的差异无需假设发生了稳定的基因组扩增。'
      ]],
      terms:[
        term('Replication fork','复制叉是旧双链逐渐打开并合成新链的 Y 形交界。','osReplication'),
        term('Leading strand','领先链的生长端跟随当前复制叉，相对连续地延长。','forkMechanism'),
        ['Lagging strand','后随链也叫滞后链，在新露出的模板上分段合成，每段的生长端都远离当前复制叉。','forkMechanism','右侧复制叉向右移动，后随链上的各段新 DNA 向左延长。','每段仍然沿 5′→3′ 合成，切换复制叉也不会改变这条规则。'],
        term('Okazaki fragment','冈崎片段是后随链上逐段合成、随后连接起来的短片段。','osFork')
      ],
      check:['为什么 lagging strand 不能像另一条链一样连续合成？','两条模板反向平行，新链只能沿 5′→3′ 合成。看右侧复制叉，开口向右移动，下方新链却只能向左延长。它的 3′ 端够不到右边新露出的模板，因此需要从靠近复制叉的位置反复起步，再把片段连起来。']
    },
    chapter({id:'x03',title:'Telomere 与 chromosome end problem',subtitle:'线性染色体末端为什么需要专门维护？',intuition:'常规复制机器无法完整复制 lagging strand 的最末端；telomere 提供可损耗的重复缓冲区，telomerase 在特定细胞中补充它。',mental:'把 chromosome end 想成鞋带头：若末端不断磨损，重要序列会受损。Telomere repeat 像可替换保护段，telomerase 带着 RNA template 延长末端。',mechanism:'去除最末端 RNA primer 后缺少上游 3′ OH，产生 end-replication problem。Telomere 由重复序列和 shelterin 等蛋白形成特殊结构，避免末端被误认作 double-strand break。Telomerase 是 reverse transcriptase，利用自身 RNA template 延长 3′ end。多数 somatic cell 活性有限，stem/germ cell 及很多 cancer 重新维持 telomere；少数肿瘤使用 ALT。',evidence:'Southern blot、qPCR、short/long-read sequencing 与 telomere FISH 可估计长度或结构，但不同方法的 absolute value 不可直接混合。平均 telomere length 会掩盖最短的关键 chromosome end 和 cell mixture。',project:'研究 aging 或 cancer 时避免把“平均 telomere 短”写成简单分子时钟。Cell type composition、clonal expansion、inflammation 和 assay batch 都影响测量。Telomerase RNA/TERT expression 与真实 enzymatic activity 也不同。',pitfall:'Telomerase 不是普遍“抗衰老开关”。提高它可能改善某些细胞的复制能力，也可能为异常细胞持续分裂提供条件。',terms:[term('Telomere / 端粒','保护线性染色体末端的重复 DNA–protein 结构。','nhChrom'),term('Telomerase / 端粒酶','利用内置 RNA template 延长 chromosome 3′ end 的逆转录酶。','ncbiRecombination'),term('Replicative senescence / 复制性衰老','细胞在多轮分裂后进入长期停止增殖状态。','osCheckpoint')],check:['TERT RNA 升高，是否等于所有 chromosome telomere 都已经变长？','不等于。还需 enzyme activity、复制历史与直接 telomere 测量；不同末端长度也不一致。'],sources:['ncbiRecombination','osCheckpoint','nciCancer'],prereq:['x02','c05'],core:'Structure & Function / 结构与功能',flow:[['Replication','末端难复制'],['Telomere','重复缓冲'],['Telomerase','延长 3′ end'],['Cell fate','继续/停滞/不稳定']]}),
    chapter({id:'x04',title:'DNA damage、mutation 与 repair pathway',subtitle:'损伤是结构异常，mutation 是已经形成的 DNA 序列改变。',intuition:'DNA 每天会受损；repair 像多套针对不同故障的维修系统。损伤可被准确修好、经复制转成序列改变，也可在错误修复时直接形成 mutation。',mental:'先区分“纸张被弄脏”与“复印件把污点当成字”。Damage 是分子结构异常，mutation 是序列信息已经改变；同一种 damage 可被修复，也可造成不同 mutation。',mechanism:'Base excision repair 处理许多小型 base lesion；nucleotide excision repair 移除造成 helix distortion 的片段；mismatch repair 修正复制后的错配。Double-strand break 可由 <strong>homologous recombination</strong>使用同源模板较精确修复，或由 <strong>non-homologous end joining</strong>直接连接并可能引入 indel；这种修复产生的序列改变不必等到下一次 chromosome replication 才形成。Pathway choice 依赖 cell cycle、end structure 与 protein state。Damage checkpoint 可暂停周期或触发 apoptosis。',evidence:'Comet assay、γH2AX、mutation spectrum、reporter 和 repair-deficient genotype 观察不同层级。γH2AX 表示损伤反应相关 chromatin，不等于精确 double-strand break 数；mutation signature 是历史过程的统计线索，不是单个样本中的确定原因。',project:'肿瘤变异分析要先通过 normal sample 区分 germline/somatic，再考虑 purity、coverage 与 artifact。研究 repair defect 时结合 biallelic status、expression/protein、genomic scar 与 functional assay，不要仅凭一个 heterozygous variant。',pitfall:'Mutation 不必然有害；很多发生在功能影响很小的位置。相反，DNA damage 也可杀死细胞而未留下可测 mutation。',terms:[term('DNA damage / DNA 损伤','DNA 化学结构或完整性的异常。','ncbiRepair'),term('Mismatch repair / 错配修复','修正复制后不匹配碱基和部分小 indel 的系统。','ncbiRepair'),term('Homologous recombination / 同源重组修复','利用同源模板修复断裂的途径。','ncbiRecombination')],check:['样本 γH2AX 很高，能断定 mutation burden 一定很高吗？','不能。它们分别是当前损伤反应和已固定序列改变；repair、死亡与时间会改变两者关系。'],sources:['ncbiRepair','ncbiRecombination','nhMutation'],prereq:['x02','c05'],core:'Information Flow / 信息流',flow:[['Damage','化学/物理异常'],['Sense','检测并暂停'],['Repair','按损伤选路径'],['Outcome','原序列/序列改变/死亡']]}),
    {
      id:'x05',title:'Transcription：细菌与真核的共同逻辑和关键差异',subtitle:'沿着转录箭头找模板，再追踪一条 RNA 从合成到降解的过程。',
      intro:'复制 DNA 时，两条旧链都要当模板。转录 Gene X 时，一台 RNA 聚合酶会读哪一条？',
      intuition:[
        '同一份 DNA 可以多次转录。每次只读其中一段，用一条链作模板，合成一条 RNA。转录结束后，这段 DNA 仍然可以再用。',
        '假设一段时间后，细胞里 Gene X 的 RNA 从 100 条变成 200 条。可能是新合成的多了，也可能是旧的留下来更多。先跟一条 RNA 走一遍，再回头算这笔账。'
      ],
      core:'Information Flow / 信息流',prereq:['m03','x01','x02'],
      goals:['根据转录方向找出模板链和 RNA 生长端','解释细菌和真核细胞里翻译最早可以何时开始','区分正在合成的 RNA、成熟 RNA 和转录速率'],
      flow:[['Promoter','定位起点和方向'],['Initiation','接起最初的核苷酸'],['Elongation','延长 RNA 的 3′ 端'],['Termination','聚合酶离开 DNA']],
      sections:[
        ['箭头向右，聚合酶读哪条链？',`<p>先找启动子（<strong>Promoter</strong>）。这是转录所需的蛋白装配的 DNA 区域。它们的装配方向决定 RNA 聚合酶（<strong>RNA polymerase</strong>）从起点往哪边走。图上用箭头表示这次转录的方向。</p>
          <p>和复制时一样，新链只能在 <strong>3′ 端</strong>加上下一颗核苷酸。新 RNA 沿 5′→3′ 延长，和它配对的模板链（<strong>Template strand</strong>）方向相反。因此，顺着箭头走，找一条能从 <strong>3′ 读向 5′</strong> 的 DNA 链。</p>
          <p>这张图把上链的 5′ 端放在左边，下链的 3′ 端放在左边。先猜向右走会读哪一条。再看另一个向左转录的例子，DNA 两端的标记保持不变。</p>
          <div data-transcript-direction></div>
          <details><summary>为什么 RNA 看起来像另一条 DNA 链？</summary><p>向右走时读下链，向左走时读上链。刚合成的 RNA 与模板互补，另一条 DNA 链也与模板互补。把两者都沿 5′→3′ 比较，未经加工的 RNA 在对应位置用 U 代替 T。对编码蛋白的基因，这条非模板链常叫编码链（Coding strand）。</p></details>`,['ncbiDnaToRna','nhTrans']],
        ['细菌的 mRNA 还没合成完，为什么就能开始翻译？',`<p>先看一条携带蛋白质编码信息的信使 RNA（<strong>mRNA</strong>）。转录（Transcription）把 DNA 的信息写进 RNA，翻译（Translation）则由核糖体读取 mRNA，接出一条氨基酸链。</p>
          <ol><li><strong>起始（Initiation）</strong>。在细菌中，σ 因子（Sigma factor）帮助 RNA 聚合酶识别启动子。DNA 局部打开，聚合酶能直接连接最初的核苷酸，无需像复制 DNA 那样先有一段引物。</li>
          <li><strong>延长（Elongation）</strong>。聚合酶继续前进，RNA 的 5′ 端先露出来。细菌没有核膜把这两个过程隔开。当核糖体需要的起始区域已经露出，它就有机会开始翻译，此时 RNA 的 3′ 端可能还在延长。</li>
          <li><strong>终止（Termination）</strong>。聚合酶响应终止信号，释放转录产物并离开 DNA。已经开始的翻译仍可继续。</li></ol>
          <p>细菌的几个相邻基因还可能共用一个启动子，组成<strong>操纵子（Operon）</strong>。例如，一条 RNA 上有两个各自能起始翻译的编码区，就可能产生两种蛋白质。这样的 RNA 叫多顺反子 RNA（Polycistronic RNA）。</p>`,['ncbiDnaToRna','nhPromoter']],
        ['换成真核细胞，RNA 离开细胞核前经历了什么？',`<p>以真核细胞核里一个含内含子的蛋白编码基因为例。通用转录因子（General transcription factors）和 <strong>RNA polymerase II</strong> 在核心启动子附近组装，准备开始转录。在染色质一章里见过的核小体会影响蛋白能否接触 DNA。调控蛋白也能通过结合另一段 DNA，影响这个基因的转录。在下一章，你会看到增强子（Enhancer）怎样参与调控。</p>
          <p>跟着一条正在合成的<strong>新生 RNA（Nascent RNA）</strong>往前走。聚合酶的尾部（CTD）能招募加工所需的蛋白，所以聚合酶还没走到终点，一部分加工就可以开始。</p>
          <ul><li>先露出的 5′ 端通常会戴上一顶分子帽（5′ cap），有助于保护 RNA。</li>
          <li>假设初始产物依次含有外显子 A、内含子、外显子 B。剪接（<strong>Splicing</strong>）移除这段内含子（Intron），把两个外显子（Exon）接成 A–B。后半段还在转录时，前面的接头就可能已经形成。</li>
          <li>靠近末端时，RNA 在特定位置被切开，通常再加上 Poly(A) tail。切口决定这条 mRNA 的 3′ 末端，聚合酶还可以继续往下游走一段才终止。</li></ul>
          <p>完成加工的<strong>成熟 mRNA（Mature mRNA）</strong>通常要先输出到细胞质，核糖体才开始翻译它。细胞核把转录和翻译分隔开了。</p>`,['osTranscription','ncbiDnaToRna']],
        ['看到 A–B 接头，能知道这条 RNA 有多新吗？',`<p>假设一条测序读段跨过 A–B 接头。它支持这个位置发生过剪接。前面已经看到，剪接可以和转录重叠，所以仅凭这个接头，无法判断整条 RNA 是否已经合成完、是否已离开细胞核。</p>
          <p>把问题换成“Gene X 最近是否合成了更多 RNA”，先看手里的数据记录了什么。</p>
          <ul><li><strong>聚合酶在哪儿？</strong> ChIP 或 CUT&amp;RUN 能提示哪些位置有聚合酶或调控蛋白结合。聚合酶在某处停留较久也可能形成高峰，仅凭结合还无法判断每分钟完成多少条 RNA，或这个调控蛋白是否必需。</li>
          <li><strong>哪些地方还在合成？</strong> 新生 RNA 测序（Nascent RNA-seq）关注正在形成的产物。例如，Run-on 类信号能提示哪些位置有能继续延长 RNA 的聚合酶。解释时要看记录的时间窗口和基因上的位置。</li>
          <li><strong>取样时还剩多少？</strong> 常规 RNA-seq 的丰度信号受合成、加工和降解共同影响。即使两个样本的测量尺度可比，看到两倍信号也无法确定是哪一步变了。</li></ul>
          <details><summary>Single-cell 中 Unspliced 较多，能预测表达一定会上升吗？</summary><p>含有内含子序列的读段可为尚未剪接的 RNA 提供线索。新合成加快和剪接放慢，都可能让这类 RNA 积累。RNA velocity 用 Unspliced 和 Spliced 等计数，在合成、剪接与降解速率的假设下估计短期变化方向。模型若不合适，方向也可能判断错。比较数据前，还要核对基因注释、非翻译区（UTR）和内含子的计数规则。细菌中多个基因可能共用一条转录产物，也会影响按基因解释计数。</p></details>
          <p>先把剪接等环节放到一边，只留下合成和降解。下面试算两种情况，看看为什么数到的 RNA 可以一样多。</p>`,['polPause','velocityLimits','ncbiGeneExpression']]
      ],
      terms:[
        term('Promoter / 启动子','转录所需蛋白装配的 DNA 区域，帮助确定转录起点和方向。','nhPromoter'),
        term('Template strand','RNA 聚合酶沿 3′→5′ 读取的 DNA 链，新 RNA 与它互补。','ncbiDnaToRna'),
        term('Operon / 操纵子','可由同一启动子共同转录的一组基因，常见于细菌。','ncbiDnaToRna'),
        term('Nascent RNA / 新生 RNA','正在合成的 RNA，已有部分片段完成剪接也可能仍在延长。','ncbiDnaToRna')
      ],
      check:['总 RNA-seq 中某 gene 增加两倍，能断定 RNA polymerase initiation 加倍吗？','不能。先分清每分钟启动几次和取样时还剩多少条 RNA。在稳态例子里，合成速率保持每分钟 10 条，降解常数从每分钟 0.1 减到 0.05，RNA 也会从 100 条增至 200 条。要判断起始是否改变，还要区分延长、加工和降解的影响。']
    },
    {
      id:'x06',title:'Promoter、enhancer 与 transcription factor',subtitle:'同一段 DNA 在两类细胞里都能被接触，为什么只有一类能看到转录因子的结合信号？',
      intro:'上一章从启动子出发，跟着聚合酶合成 RNA。这一次往前追一步，是什么让一个基因更容易开始转录？',
      intuition:[
        '想象同一条染色体上的一小段 DNA，叫区域 E。沿着 DNA 量距离，基因 X 离它近，基因 Y 离它远。假如 E 能影响转录，你会先想到谁？',
        '先分开两个问题。哪种蛋白可能在 E 附近结合？当 E 的活性改变时，哪个基因的 RNA 也跟着变？这两道题需要看不同的证据。'
      ],
      core:'Information Flow / 信息流',prereq:['x01','x05','m06'],
      goals:['区分启动子、增强子和转录因子','解释序列匹配、染色质可及性与蛋白占据各能说明什么','用两个供体的配对读数比较候选靶基因，说明结论的局限'],
      flow:[['Motif','序列是否匹配'],['Accessibility','区域是否可及'],['Occupancy','有无结合信号'],['Perturbation','改变后谁响应']],
      sections:[
        ['启动子、增强子和转录因子，哪一个是蛋白？',`<p>先找两段 DNA。在基因的转录起点附近，<strong>启动子（Promoter）</strong>帮助 RNA 聚合酶和通用转录因子装配。另一段 DNA 如果能在特定条件下提高某个基因的转录，就具有<strong>增强子（Enhancer）</strong>活性。它可以离起点很远，也可能位于一个基因的内含子里。</p>
          <p>再找蛋白。<strong>转录因子（Transcription factor，TF）</strong>能影响转录。这里看一类能识别特定 DNA 序列的 TF。它靠接触 DNA 的部分（DNA-binding domain）识别偏好的序列模式，结合后可以招募其他蛋白一起作用。比如，辅助蛋白（Cofactor）可以帮助改变局部染色质，Mediator 复合物可以帮助调控蛋白和启动子附近的转录机器协同工作。</p>
          <p>启动子和增强子都属于<strong>顺式调控元件（Cis-regulatory element）</strong>，意思是调控序列和受它影响的基因位于同一条 DNA 分子上。一个基因可能受多个增强子影响，一个增强子也可能影响多个基因。下面先把 E 当作候选区域，它对哪个基因有什么作用仍待判断。</p>
          <details><summary>为什么换一种细胞，调控效果可能不同？</summary><p>不同细胞里，激活转录的蛋白和抑制转录的蛋白（Repressor）数量、活性和组合可能不同。发育阶段、刺激时间、结合位点的组合、间距和方向也可能影响结果。研究这些排列规律时常用 Regulatory grammar 这个词。能降低转录的 DNA 元件称为 Silencer，有些 Insulator 则会限制增强子影响的范围。</p></details>`,['ncbiGeneExpression','encodeProject','encodeGlossary']],
        ['两类细胞都有相同的序列，TF 都会结合吗？',`<p>把同一个 TF 偏好的多段短序列放在一起比较，常会发现有些位置相似，有些位置允许变化。这种模式叫<strong>序列基序（Motif）</strong>。在 DNA 上寻找相似片段叫 Motif scan。匹配意味着值得进一步看，多个 TF 也可能偏好相似的模式。</p>
          <ol><li><strong>序列匹配吗？</strong> 假设 A、B 两类细胞在 E 的 DNA 序列完全相同，用同一个 Motif 模型评分，结果也相同。</li>
          <li><strong>这段 DNA 容易接触吗？</strong> 回到染色质一章。ATAC-seq 信号在某个区间明显高于周围背景，形成一个峰（ATAC peak），提示这里有较高的染色质可及性（Accessibility）。这个信号没有指定哪一种 TF 在场。</li>
          <li><strong>能检测到这个 TF 吗？</strong> 针对某个 TF 的 ChIP-seq 或 CUT&amp;Tag 信号能为它在这一区域的占据（Occupancy）提供证据。TF 也可能通过别的蛋白与这段 DNA 关联。仅凭一个峰，无法确认它直接接触了哪几个碱基。</li></ol>
          <div data-tf-evidence></div>
          <p>假如 B 类细胞只有可及性信号，可能是活跃的 TF 较少、缺少协作蛋白，或有其他蛋白竞争。也要考虑检测灵敏度。读图时把“没有检出结合信号”和“确定没有结合”分开。</p>`,['tfOccupancy','encodeATAC','accessReview']],
        ['如何从区域 E 找到候选靶基因？',`<p>沿 DNA 量出的距离和细胞核里的空间距离可能不同。染色体折叠后，E 可能经常靠近远处的 Y 启动子。染色质接触（Contact）数据能提示两段 DNA 在一群细胞中接近的频率。即使接触频繁，也还要问 Y 的表达是否受 E 影响。</p>
          <p>读论文时，先看作者把什么当作“有作用”的依据。</p>
          <ul><li><strong>报告基因（Reporter）</strong>的读数告诉你，在给定的测试环境中，这段 DNA 能否影响报告基因的表达。换回原来的染色体位置，周围染色质和相邻元件可能不同。这个结果也没有指定天然靶基因。</li>
          <li><strong>原位扰动（Perturbation）</strong>的数据来自原来的基因组位置。论文中的 CRISPRi 表示抑制某个区域的活性，Deletion 表示缺失某段 DNA。与相应对照比较，如果 Y 的 RNA 发生变化，就多了一条支持 E 参与调控 Y 的功能证据。仍要检查对邻近区域的影响、间接作用和细胞状态变化。</li></ul>
          <details><summary>在数据库中看到一条 E 到 Y 的连线，先看什么？</summary><p>先看连线是根据最近距离（Nearest）、共同变化（Correlation）、两个区域在不同细胞中一起开放（Co-accessibility），还是空间接触推断的。表达数量性状位点（eQTL）描述遗传变异与基因表达的统计关联。Perturb-seq 则能将扰动和单细胞表达响应联系起来。证据可以互相补充，若都来自同一批读数，就要留意重复使用数据。</p><p>ENCODE SCREEN 中的候选元件、基因调控网络（GRN）的预测连线和 NicheNet 给出的信号分子与靶基因关联，各自回答的问题不同。看到预测连线时，先查两端代表什么，别直接当成蛋白与 DNA 的物理结合。</p></details>`,['rbABC','reporterContext','encodeScreen','gtex','rbPerturb','rbNichenet']],
        ['X 更近，Y 更远。哪一个的 RNA 变化了？',`<p>回到 A 类细胞。假设有两位独立供体（Donor），每人都有一个对照条件和一个 E 活性降低的条件。下图的 RNA 数值是虚构的相对表达量，已放在可比较的尺度上。先看位置和接触，再在同一供体内比较同一基因的两次读数。</p>
          <div data-target-evidence></div>
          <p>把两位供体分开看，可以发现结果是否只由其中一人带动。两人方向一致也只说明这两个例子一致。判断结果能否推广到更多人，还需要更多独立样本和不确定性估计。</p>
          <details><summary>Single-cell 图中有几千个点，算几次独立重复？</summary><p>若这些细胞来自两位供体，供体层面的独立样本仍只有两位。单细胞染色质可及性测量（scATAC-seq）很稀疏，某个细胞在 E 没有读段也可能是没有采到。按供体、细胞类型和条件分别汇总计数，称为 Pseudobulk。比较时仍要核对测序深度、批次和可比的细胞状态，保留供体配对关系。</p></details>
          <p>还记得上一章吗？测到的 RNA 数量也受降解和加工影响。即使 X 的总量不变，细胞里不同版本的 X RNA 比例也可能改变。下一章跟着剪接过程看这些版本怎样产生。</p>`,['rbABC','singleCellAccessibility','spReplicate','rnaKinetics']]
      ],
      worked:['同一基因在两个条件下相差多少？',[
        '把同一供体、同一基因的两次读数放在一起。用 E 活性降低时的读数除以对照读数。比值 1 表示不变，0.5 表示只剩一半。',
        '供体 1 的 X 为 10 ÷ 10 = 1，Y 为 4 ÷ 8 = 0.5。Y 减少了 4 个相对单位。',
        '供体 2 的 X 为 12 ÷ 12 = 1，Y 为 6 ÷ 12 = 0.5。Y 减少了 6 个相对单位。两人减少的量不同，比例都是 50%。',
        '在这两位供体的 A 类细胞中，Y 的响应得到更多支持。X 在这里未见变化，其他条件下仍可能响应。现有读数无法确认是哪种 TF 直接作用，也无法排除间接调控。'
      ]],
      terms:[
        term('Transcription factor / 转录因子','能通过结合 DNA 或参与调控复合物来影响转录的蛋白。','ncbiGeneExpression'),
        term('Enhancer / 增强子','能在特定细胞和条件下提高靶基因转录的顺式调控元件。','encodeGlossary'),
        term('Motif / 序列基序','概括一组序列中不同位置的偏好。匹配一个基序可以提示候选结合区域。','tfOccupancy'),
        term('Cis-regulatory element / 顺式调控元件','与受它调控的基因位于同一条 DNA 分子上的调控序列。','encodeProject')
      ],
      check:['一个 ATAC peak 含 TF motif 且靠近 gene X，是否证明 TF 通过该 enhancer 调控 X？','不能。峰提示这段 DNA 可及，Motif 提示有匹配的序列，距离近让 X 成为候选。还缺这个 TF 的占据证据、该区域与 X 的联系，以及区域活性改变时 X 是否响应的功能证据。即使有响应，也要区分直接作用和间接影响。']
    },
    chapter({id:'x07',title:'Chromatin remodeling、histone mark 与 DNA methylation',subtitle:'Epigenetic regulation 是状态维持机制，不是神秘的基因外开关。',intuition:'同一 genome 在不同 cell type 中被组织成不同可访问状态；这些状态通过 protein–DNA network 在分裂和环境响应中维持或改变。',mental:'把 genome 想成同一份乐谱。Cell type 不是换了乐谱，而是用书签、折页、占位和指挥网络让不同段落更容易或更难演奏。',mechanism:'ATP-dependent remodeler 改变 nucleosome placement。Histone acetylation 常降低正电荷并招募 reader，许多 active region 富集特定 mark；histone methylation 的效果依 residue 与 context。DNA methylation 多发生在 CpG，promoter CpG island 的高 methylation 常与 repression 相关，但 gene body 与 enhancer 的关系更复杂。Writer、eraser、reader 与 TF 构成 feedback。Replication 后 maintenance machinery 帮助复制部分状态。',evidence:'ChIP-seq/CUT&Tag 测 mark enrichment，bisulfite sequencing 读 methylation，ATAC 测 accessibility。Correlation 不能给出顺序：TF 可先结合并招募 chromatin change，chromatin 也可限制 TF。药物全局改变 epigenome 时副作用很广，不能把下游都归给一个 locus。',project:'做 methylation array 时先区分 beta value、M value、probe context 和 cell mixture。差异 methylation 不等于差异 expression；应做 matched sample、cis distance、direction 与 perturbation 验证。单细胞多组学整合要保留 donor replicate。',pitfall:'“Epigenetic”不等于永久、跨世代或不涉及 DNA sequence。很多状态可逆，只在 somatic cell division 中维持，且受 genotype 影响。',terms:[term('Epigenetics / 表观遗传学','在不改变 DNA sequence 的前提下形成和维持 gene activity 状态的机制领域。','nhEpigen'),term('Histone modification / 组蛋白修饰','histone residue 上的共价修饰，可影响 chromatin interaction。','ncbiChromatin'),term('DNA methylation / DNA 甲基化','DNA base 上的甲基修饰，哺乳动物中常见于 CpG。','nhEpigen')],check:['Promoter methylation 与低 expression 相关，能断定 methylation 是最初原因吗？','不能。它可能是原因、结果或共同状态的一部分；需要时间与 locus-specific perturbation。'],sources:['nhEpigen','encodeProject','ncbiChromatin'],prereq:['x01','x06'],core:'Information Flow / 信息流',flow:[['Writer/Eraser','建立或移除 mark'],['Reader','识别状态'],['Chromatin','改变访问与招募'],['Expression','上下文依赖输出']]}),
    {
      id:'x08',title:'RNA processing、alternative splicing 与 regulatory RNA',subtitle:'基因 X 的 RNA 总量没变，为什么其中一段却变少了？',
      intro:'上一章把基因 X 的 RNA 合在一起数。现在接着 M04 的例子往下想。如果每次只能读到 RNA 的一小段，怎样分辨不同版本？',
      intuition:[
        '想象两个样本中各有 10 条成熟的 X RNA。第一个样本里有 7 条带着片段 B，第二个只有 2 条。两份样本各有几条不带 B？',
        '从 10 条里分别减去 7 条和 2 条，就得到 3 条和 8 条。带 B 的少了 5 条，不带 B 的多了 5 条。只看总数，两个变化刚好抵消。'
      ],
      core:'Information Flow / 信息流',prereq:['m04','x05','x06'],
      goals:['画出保留和跳过 B 的两种 RNA','根据一条读段判断它支持哪一种连接','用有效长度解释读段比例和外显子纳入比例的区别'],
      flow:[['Pre-mRNA','找到 A、B、C'],['Splicing','是否保留 B'],['RNA isoforms','两种连接方式'],['Junction reads','寻找跨接头的读段']],
      sections:[
        ['两条 RNA 来自同一个基因，为什么长短不同？',`<p>沿着一条刚转录出来的前体 RNA（<strong>Pre-mRNA</strong>）读。假设基因 X 的三个外显子（<strong>Exon</strong>）依次叫 A、B、C，对应 M04 的 E1、E2、E3。每两个相邻外显子之间各有一段内含子（<strong>Intron</strong>）。下面用横线表示剪接后直接相连的两段。</p>
          <p>剪接体（<strong>Spliceosome</strong>）由 RNA 和蛋白质组成。它识别剪接位点（Splice site）和内含子中的分支点（Branch point），催化去除中间片段、连接两侧外显子的反应。这个过程叫剪接（Splicing）。</p>
          <ul><li><strong>A–B–C</strong> 分别去掉两段内含子，保留 B。对应第一个样本里的 7 条。</li>
          <li><strong>A–C</strong> 把包含 B 及其两侧内含子的整段移走，从 A 直接接到 C。对应另外 3 条。DNA 中的 B 仍在原处。</li></ul>
          <p>同一基因转录出的不同前体分子可以选用不同的连接方式，这叫<strong>可变剪接（Alternative splicing）</strong>。这里产生了两种转录本异构体（RNA isoform）。细胞中参与剪接的调控蛋白会影响 B 被保留的机会。</p>
          <details><summary>除了跳过整个外显子，还有什么变化？</summary><p>本例的 B 是可选外显子（Alternative exon）。改变内含子起点或终点的选择（Alternative donor 或 acceptor）可以让相邻外显子变长或变短。原本可能切掉的内含子也可能留在转录本中（Intron retention）。只看到内含子上的信号时，还应考虑尚未加工完的 RNA。</p></details>`,['nhSplice','ncbiDnaToRna','spliceMechanisms']],
        ['只读到一小段，能判断 B 还在吗？',`<p>开头的例子能直接数完整分子。看 RNA 测序（RNA-seq）数据时，往往只能看到来自分子局部的读段（Read）。一个外显子和下一个外显子连起来的地方叫<strong>剪接接头（Splice junction）</strong>。横跨接头的读段（Junction read）能同时告诉我们左右两边是谁。</p>
          <p>先假设读段都能准确找到来源，X 也只有图中两种版本。试着用手遮住其他部分，只看一条读段经过的地方。它能放进哪一条路径？</p>
          <div data-exon-path></div>
          <p>核对一下。跨 A–B 或 B–C 的读段支持保留 B（Inclusion），跨 A–C 的支持跳过 B（Skipping）。完全落在 A 里的读段可以给基因 X 的总计数提供信息，却不能区分这两种版本。</p>
          <p>保留 B 的路径有两个相关接头，跳过 B 的只有一个。即使两种分子一样多，也可能收集到更多支持保留的读段。到底多多少，取决于哪些位置能被读到并计入分析。第 5 节会把这种机会差异算进去。</p>`,['rmats','rmatsOfficial','singleCellIsoforms']],
        ['保留 B 就一定会多出一段蛋白质吗？',`<p>先看 B 在哪里。即使在外显子里，也可能有一段 RNA 不被翻译成氨基酸，叫<strong>非翻译区（UTR）</strong>。如果 B 完全在这一区域，蛋白质的氨基酸序列可以不变，RNA 的稳定性、位置或翻译效率却可能改变。</p>
          <p>如果 B 位于编码区，回想核糖体每三个碱基读一组。假设 B 含 30 个编码碱基，跳过它会少读 10 组，后面的分组方式不变，仍可能影响蛋白的结构域（Domain）。若跳过 31 个，后面的阅读框（Reading frame）就变了，可能提前遇到终止信号。部分这样的 RNA 会被无义介导的降解（Nonsense-mediated decay，NMD）清除。</p>
          <details><summary>剪接之外，RNA 两端怎样加工？</summary><p>许多真核前体 RNA 还在转录时就开始加工。5′ 端加帽（Capping）能帮助保护 RNA、从细胞核输出和启动翻译。多数真核 mRNA 的 3′ 端经过切割（Cleavage）后再加上多聚腺苷酸尾（Polyadenylation）。选择不同的末端加工位置（Alternative polyadenylation）也能产生不同版本，例如带有不同长度的 3′ UTR。</p></details>
          <details><summary>为什么 UTR 变短也可能影响蛋白产量？</summary><p>有些调控 RNA（Regulatory RNA）本身就能参与调节。比如，微小 RNA（miRNA）引导 RNA 诱导的沉默复合物（RISC）识别靶 RNA，可能抑制翻译或加快 RNA 降解。如果一段 3′ UTR 缩短，原有的识别位置可能随之丢失。小干扰 RNA（siRNA）也能引导序列特异性的沉默，属于 RNA 干扰（RNA interference）。只凭 UTR 长短，还无法判断哪些调控实际发生了。</p></details>`,['ncbiRNA','spliceMechanisms','rnaSilencing']],
        ['如果 Single-cell 数据里找不到 A–B 呢？',`<p>先问这种数据有没有机会读到 A–B。假设两个版本都以 C 结尾，而读段只覆盖 C 末端。即使每条 RNA 都带 B，也看不到 A–B。一张每个细胞只报基因总量的表，无法还原各个接头的计数。</p>
          <ul><li><strong>问 B 有没有接到 A 上</strong>。短读段（Short read）只要跨过 A–B 就能提供局部证据。但很多只读 3′ 端的单细胞 RNA 测序（scRNA-seq）数据很少覆盖远端接头。覆盖不足时，没读到的接头仍然可能存在。</li>
          <li><strong>问同一条 RNA 上还有哪些外显子</strong>。两个相距很远的接头各有短读段支持，可能来自不同分子。长读段（Long read）有机会一次跨过多个接头，甚至覆盖完整转录本。判断时还要看读段是否完整、测序错误和覆盖深度。针对某个接头的 RT-PCR 结果也能提供局部佐证。</li></ul>
          <details><summary>论文中两个样本的剪接比例能直接比吗？</summary><p>先对齐转录本编号（Transcript ID）、注释版本和剪接事件定义。再核对文库是否区分转录方向（Strandedness）、读长和比对是否可靠。最后检查每个事件的有效读段是否充足，在同类细胞内按独立供体比较，保留生物学重复（Biological replicate）。来自同一人的许多细胞共享供体，不能把它们都算成独立的人。</p></details>
          <p>如果有足够的读段，下一步才是估计这次剪接中 B 的纳入比例（Percent spliced in，<strong>PSI</strong>）。开头已知完整分子，所以能直接算出 7/10 和 2/10。换成 rMATS 软件报告的读段数，该怎样算？</p>
          <p>算完后再想一步。即使确认了两种 RNA 的比例，也不能推出活性蛋白的数量。假如它编码一种酶，反应会往哪个方向走？主线下一章 Bioenergetics 会接着讨论。</p>`,['singleCellIsoforms','spReplicate','rmats']]
      ],
      terms:[
        term('Spliceosome / 剪接体','由 RNA 和蛋白质组成的复合物，识别剪接信号并催化内含子移除及外显子连接。','spliceMechanisms'),
        term('Isoform / 异构体','同一基因产生的不同 RNA 或蛋白质形式。例如保留和跳过外显子 B 的两种转录本。','ncbiRNA'),
        term('RNA interference / RNA 干扰','由小 RNA 引导、通过序列配对使特定靶标表达降低的机制。','rnaSilencing')
      ],
      check:['Gene-level RNA count 不变，能否排除重要表达变化？','不能。总数都是 10 条，带 B 的却从 7 条降到了 2 条。不同版本的比例、UTR 或翻译效率都可能改变，功能还需另看证据。']
    },
    chapter({id:'x09',title:'Mendelian probability、pedigree 与 Bayes',subtitle:'遗传概率来自条件事件，不是背 1/2 和 1/4。',intuition:'家系题的核心是隐藏 genotype 如何通过 inheritance 与 imperfect phenotype observation 产生已知家庭信息。',mental:'把每个人的 genotype 当 latent state，亲子关系给 transition probability，phenotype 给 observation probability。沿 pedigree 更新 belief，而不是看到一个性状就直接定 genotype。',mechanism:'Autosomal dominant/recessive、X-linked、mitochondrial inheritance 给出不同 transmission。Punnett square 只适用于已知 parental genotype 的简单交叉。现实中，penetrance 可能小于 1；phenocopy、de novo mutation 和 testing error 也会使 phenotype 无法完整揭示 genotype。Bayes rule 用 prior × likelihood 更新 posterior。例如罕见 recessive disease 的 unaffected sibling carrier risk 要先排除患病 genotype 再重新归一化。',evidence:'Pedigree segregation、population frequency、functional assay 与 molecular test 共同更新 variant–disease relation。小家系中“共分离”证据有限；ascertainment 往往因为家庭已有患者而非随机抽样。',project:'实现 pedigree likelihood 时记录 sex、relationship、founder allele frequency、penetrance model 与 missing phenotype。不要把 relatives 当独立 row 训练模型。Genetic counseling 的概率涉及伦理，应区分研究估计与临床解释。',pitfall:'Dominant 不等于常见、强或更严重；recessive 也不等于会跳过每一代。Dominance 描述 heterozygote phenotype 关系。',terms:[term('Pedigree / 家系图','用标准符号记录亲缘与 phenotype 的图。','osMendel'),term('Penetrance / 外显率','给定 genotype 的个体表现指定 phenotype 的概率。','nhPenetrance'),term('Posterior probability / 后验概率','结合新证据后更新的概率。','osMendel')],check:['两个健康父母有一个 recessive disease 孩子，下一胎一定有 1/4 风险吗？','在父母均为 carrier、同一位点、完全外显等模型下是 1/4；现实解释还需确认诊断与遗传模型。'],sources:['osMendel','nhPenetrance','nciGenetics'],prereq:['g03'],core:'Information Flow / 信息流',flow:[['Prior','可能 genotype'],['Inheritance','亲子转移概率'],['Phenotype/Test','观察证据'],['Posterior','更新风险']]}),
    chapter({id:'x10',title:'Linkage、recombination、LD 与 phasing',subtitle:'同一条 chromosome 上不等于永远一起遗传。',intuition:'靠得近的 variant 较少被 crossover 分开，因此 allele combination 能保留统计关联；phasing 决定哪些 allele 在同一条 homolog 上。',mental:'画两条 homolog，每条放两个 locus。Meiosis 中 crossover 在两位点之间发生时，原本的 allele pairing 被重排。距离越远，至少一次 crossover 的机会通常越高，但观察上限接近 50%。',mechanism:'Recombination fraction 可用于 linkage map，单位 centimorgan 是统计距离而非固定 bp。<strong>Linkage disequilibrium</strong>是群体中 allele combination 偏离独立的统计关联，受距离、人口历史、selection 和 recombination hotspot 影响。<strong>Phasing</strong>把 diploid genotype 的 alleles 分配到两条 haplotype；没有亲本信息时，haplotype 1/2 不自动对应 paternal/maternal origin；可用 family、population reference 或 long read 推断。Compound heterozygous variants 是否 in trans 会改变 recessive disease 解释。',evidence:'Family recombination 提供 meiotic event；population genotype 给 LD；read-backed phasing 连接同一 molecule 上的 allele。Statistical phase 带概率且对祖源 reference 敏感。D′ 与 r² 衡量不同性质，不应只报“高 LD”。',project:'GWAS fine-mapping 必须查看 LD block，而不是把 lead SNP 当 causal。Tumor variant phasing 还受 purity、CNV 与 subclone 干扰。做 allele-specific expression 时排除 mapping bias，并确认 heterozygous site 的 phase。',pitfall:'Genetic linkage 与物理距离相关但不相同；centromere 周围和 hotspot 让每 Mb recombination rate 不均匀。',terms:[term('Linkage / 连锁','同一 chromosome 上位点倾向共同遗传的现象。','osLinkage'),term('Linkage disequilibrium / 连锁不平衡','群体中 allele combination 偏离独立的统计关联。','nhHaplotype'),term('Phasing / 定相','确定 diploid allele 分别位于哪条 homolog/haplotype。','nhHaplotype')],check:['两个 SNP 的 r² 很高，能断定其中一个导致 phenotype 吗？','不能。高 LD 表示统计关联；causal variant 可能是其中任一位点或同 block 的未测位点。'],sources:['osLinkage','nhHaplotype','ebiGwas'],prereq:['g04','e03'],core:'Information Flow / 信息流',flow:[['Homologs','allele 分在两条链'],['Crossover','重排组合'],['Haplotype','共同遗传片段'],['LD','群体统计关联']]}),
    chapter({id:'x11',title:'Penetrance、expressivity、epistasis 与 pleiotropy',subtitle:'Genotype 到 phenotype 不是一对一查表。',intuition:'一个 variant 的效果要经过其他 gene、cell state、environment 和时间；同一 genotype 可有不同表现，一个 gene 也可影响多个 phenotype。',mental:'把 phenotype 写成函数：genotype + genetic background + environment + age + stochastic process。不是为了精确计算，而是提醒每个观察结果有多条输入。',mechanism:'<strong>Penetrance</strong>描述 genotype 是否表现指定 phenotype 的概率；<strong>expressivity</strong>描述表现程度。<strong>Epistasis</strong>指一个 locus 的效果依赖另一个 locus；<strong>pleiotropy</strong>指一个 gene 影响多个 trait。Modifier gene、sex、developmental stage 与 exposure 可改变 effect。Canalization 使系统对部分扰动保持稳定。',evidence:'Large pedigree、biobank、isogenic perturbation 与 factorial cross 可估计 context-dependent effect。病例富集 cohort 会高估 penetrance；年龄未到发病窗的未患病个体不能简单算“无外显”。Interaction test 需要更大样本并谨慎处理 multiple testing。',project:'Variant interpretation 不要把数据库中 pathogenic 当成个体确定命运。报告 condition、inheritance、age-dependent penetrance 和 evidence level。ML phenotype prediction 若缺失 ancestry、environment 和 ascertainment，会把人群相关性误作分子规则。',pitfall:'Reduced penetrance 不表示 variant “有时不存在”；DNA variant 存在，但 phenotype 未达到定义阈值或尚未出现。',terms:[term('Expressivity / 表现度','同一 genotype 在表现 phenotype 时的程度差异。','nhPenetrance'),term('Epistasis / 上位性','一个 locus 的 phenotype effect 依赖另一个 locus。','os13'),term('Pleiotropy / 多效性','一个 gene 或 variant 影响多个 phenotype。','os13')],check:['Pathogenic variant carrier 当前没有症状，能称为 false positive 吗？','不能直接这样称呼。可能是不完全或年龄相关 penetrance，也需确认 variant、condition 与检测质量。'],sources:['nhPenetrance','os13','clingenValidity'],prereq:['g03','x09'],core:'Systems / 系统',flow:[['Variant','分子改变'],['Background','其他 gene'],['Environment/Time','情境输入'],['Phenotype','概率与程度']]}),
    chapter({id:'x12',title:'Quantitative trait、heritability 与 polygenic model',subtitle:'连续性状来自许多小效应和环境共同作用。',intuition:'身高、血压或表达量像许多旋钮共同决定的输出；heritability 量化特定群体环境中的变异来源，不是个人“由基因决定的百分比”。',mental:'把 population phenotype variance 分成 genetic、environment 与 interaction 等组成。换一个环境或人群，每部分比例都会改变，即使 biology 没有突然换规则。',mechanism:'Additive model 把 allele effect 近似相加，是统计基线而非完整机制。Dominance、epistasis 与 gene–environment interaction 增加复杂度。Broad-sense heritability 包含所有 genetic variance；narrow-sense 关注 additive variance 并关联对选择的短期响应。Polygenic trait 的 risk distribution 连续，临床阈值可把连续 liability 切成 case/control。',evidence:'Twin/family、animal breeding、GREML 和 SNP-based method 用不同 relatedness 估计 variance component，假设不同。Heritability 高不表示环境干预无效；统一环境反而可让剩余差异更大比例来自 genetics。',project:'做 expression QTL 或 phenotype model 时区分 biological replicate、technical noise 和 repeated measure。PRS 是所用 GWAS effect 的加权和，受 ancestry transfer、LD、phenotype definition 与 selection bias 限制。不要把 score 当机制。',pitfall:'“Heritability 80%”不表示某个人的 trait 有 80% 来自 gene，也不表示 trait 无法改变。',terms:[term('Quantitative trait / 数量性状','呈连续或多级变化、通常受多个因素影响的性状。','os13'),term('Heritability / 遗传率','特定群体环境中 phenotype variance 可归因于 genetic variance 的比例。','osPopulationEvolution'),term('Polygenic score / 多基因评分','按 GWAS effect 汇总多个 allele 的统计评分。','nhGWAS')],check:['某 trait heritability 很高，是否说明改善环境不会改变平均 trait？','不是。Heritability 描述当前群体的变异来源，环境干预仍可整体移动分布。'],sources:['os13','osPopulationEvolution','nhGWAS'],prereq:['g06','x11'],core:'Systems / 系统',flow:[['Many loci','多个小效应'],['Environment','共同输入'],['Variance','群体分布'],['Prediction','概率而非命运']]}),
    chapter({id:'x13',title:'Population structure、GWAS 与 fine-mapping',subtitle:'Association 是定位线索，不是自动得到 causal gene。',intuition:'GWAS 扫描 genome，寻找 allele frequency 与 phenotype 同步变化的位置；人口结构和 LD 会让真正信号周围出现一片相关 variant。',mental:'想象在地图上找与温度相关的房价。若北部人群 ancestry 和 disease rate 都不同，位置本身会产生假关联；即使找到街区，也还没找到具体房屋和机制。',mechanism:'GWAS 对每个 variant 拟合 association，并用 covariate/kinship 控制 structure。Genome-wide threshold 处理大量测试。Lead SNP 标记 association region，LD 使 credible set 含多个候选。Fine-mapping 结合 association 与 LD 分配 posterior；colocalization 比较两个 trait 是否可能共享 causal signal；eQTL 将 genotype 与 expression 连接，但 target tissue/context 关键。',evidence:'Replication cohort、ancestry diversity、conditional analysis、functional annotation 与 perturbation 逐步收窄。Population stratification、cryptic relatedness、phenotype misclassification 与 winner’s curse 都能扭曲 effect。Catalog association 不是临床因果证据。',project:'下载 GWAS summary statistics 时核对 genome build、effect allele、frequency、sample overlap 与 ancestry。做 PRS train/test 要避免 cohort overlap。把 “mapped gene” 与 “causal gene” 分列；nearest gene、eQTL gene 和 perturbation-supported gene 是不同证据等级。',pitfall:'P value 小不等于 effect 大，也不等于机制已知；大样本能让极小 effect 非常显著。',terms:[term('GWAS / 全基因组关联研究','在 genome 范围检验 variant 与 phenotype 统计关联。','nhGWAS'),term('Fine-mapping / 精细定位','在关联区域中量化候选 causal variant 的过程。','ebiGwas'),term('Population stratification / 群体分层','ancestry structure 同时关联 genotype 与 phenotype 所致混杂。','nhGWAS')],check:['GWAS lead SNP 位于 gene X 附近，能直接说 X 导致 disease 吗？','不能。LD、远端调控和多个候选都可能存在；需 fine-mapping 与功能证据。'],sources:['nhGWAS','ebiGwas','gnomad'],prereq:['g06','x10','x12'],core:'Information Flow / 信息流',flow:[['Cohort','genotype + phenotype'],['Association','控制 structure'],['LD region','多个相关 variant'],['Function','定位 gene/机制']]}),
    chapter({id:'x14',title:'Somatic genetics：VAF、purity、CNV 与 clone',subtitle:'Tumor VAF 是多个比例混合后的观测，不是“有多少癌细胞突变”的直接读数。',intuition:'一个 locus 的 ALT read fraction 同时受 tumor purity、local copy number、mutation multiplicity、subclone fraction 和 sampling noise 决定。',mental:'先画样本里的 normal cell 与 tumor cell，再画每类细胞有几份该 chromosome segment、其中几份带 mutation。最后把所有 DNA copy 汇总，才得到测序中 expected VAF。',mechanism:'简单 diploid、heterozygous、clonal mutation 在纯肿瘤中期望 VAF 约 0.5；若 purity 50% 且 normal diploid，常接近 0.25。但 copy gain、loss、LOH、whole-genome doubling 和 subclonality 会改变。<strong>Cancer cell fraction</strong>需要模型反推，且常有多个兼容解。Copy-number caller 结合 depth 与 allelic imbalance；aneuploid tumor 的 baseline 不一定是 2。Multi-region/time sample 才能更好重建 clone tree。',evidence:'Matched normal 帮区分 germline，deep sequencing 提高低 VAF 检测，SNP allele balance 辅助 allele-specific CNV，single-cell DNA 可提供更直接 clone 组合但 dropout 高。一个 bulk sample 的两个 mutation VAF 相似不证明它们在同一 clone。',project:'对每个 somatic variant 保留 ref/alt depth、purity estimate、total/minor copy、segment QC 与 caller filter。Clone inference 做 sensitivity analysis，报告 uncertainty。不要把 mutation row 或 cell 当 patient-level replicate。',pitfall:'VAF ≠ cancer cell fraction；它首先是 reads 中 ALT 的比例。只有在明确 ploidy、purity、multiplicity 和 sampling model 后才能转换。',terms:[term('Variant allele fraction / 变异等位基因分数','覆盖位点的 reads 中支持 ALT 的比例。','gdcVCF'),term('Cancer cell fraction / 癌细胞分数','肿瘤细胞中携带某 mutation 的细胞比例模型估计。','vafPurityPaper'),term('Loss of heterozygosity / 杂合性缺失','原有两个不同 allele 的状态丢失一个 allele 贡献。','nhCNV')],check:['肿瘤样本 VAF=0.25，能断定 25% 癌细胞带 mutation 吗？','不能。若 purity=50%、diploid 且 clonal heterozygous，反而可约为全部癌细胞携带；还需 CNV 等信息。'],sources:['vafPurityPaper','gdcVCF','nhCNV'],prereq:['g05','x10'],core:'Information Flow / 信息流',flow:[['Purity','癌/正常混合'],['Copy number','每细胞 allele 数'],['Clonality','多少癌细胞携带'],['VAF','read-level 观测']]}),
    chapter({id:'x15',title:'Transposable element、gene duplication 与 genome evolution',subtitle:'Genome 不是静态说明书，而是不断复制、移动和重写的历史记录。',intuition:'新 gene 和新调控结构常不是从零创造，而是复制旧部件后逐渐分化；transposable element 也会移动并重塑 genome。',mental:'把 genome 想成长期维护的代码库：function 被复制后，一份保持原任务，另一份可积累改动；mobile element 像能复制或搬家的片段，既可能破坏，也可能被系统重新利用。',mechanism:'DNA transposon 常通过 cut-and-paste，retrotransposon 经 RNA intermediate copy-and-paste。Insertion 可改变 coding sequence、splicing 或 regulation。Gene duplication 后可能 pseudogenization、subfunctionalization 或 neofunctionalization。Unequal crossing over 可产生 duplication/deletion。Immune receptor 的 V(D)J recombination 是受控的 somatic DNA rearrangement，不应与 meiotic recombination 或 transposition 混为一谈。',evidence:'Repeat annotation、long-read、split read、copy-number 与 comparative genomics 发现 mobile insertion 和 duplication。Short-read 在 repeat region 容易 mapping ambiguity；reference genome 也不含所有人群 insertion。跨物种 gene family tree 需区分 ortholog 与 paralog。',project:'分析 repeat expression 先处理 multi-mapping policy 与 family/locus level。Gene family count 跨 genome build 和 annotation 会变。免疫 repertoire 数据的 clonotype 是 rearranged receptor sequence 单位，不是 germline gene count。',pitfall:'Transposable element 不是纯“junk DNA”；许多被沉默，但部分贡献 enhancer、promoter 或新 exon。反过来，检测到转录也不自动表示有功能。',terms:[term('Transposable element / 转座元件','能在 genome 中移动或复制到新位置的 DNA sequence。','ncbiTransposons'),term('Paralog / 旁系同源基因','由同一 genome lineage 内 gene duplication 产生的相关 gene。','osPhylogeny'),term('V(D)J recombination / V(D)J 重排','免疫细胞发育中组装 receptor gene 的 somatic DNA rearrangement。','osAdaptiveImmune')],check:['某 repeat RNA 在 tumor 升高，能直接说该 transposon 正在产生新 insertion 吗？','不能。转录与真正反转录、整合是不同步骤；需 insertion-specific DNA 证据。'],sources:['ncbiTransposons','osPhylogeny','osAdaptiveImmune'],prereq:['x04','x10'],core:'Evolution / 演化',flow:[['Duplicate/Move','复制或移动'],['Variation','改变 sequence/context'],['Selection/Drift','保留或丢失'],['Innovation','新 gene/regulation']]}),
    chapter({id:'x16',title:'Functional genetics：CRISPR、screen、rescue 与因果证据',subtitle:'最有力的问题不是“相关吗”，而是“改变它会发生什么”。',intuition:'Genetic perturbation 把候选 gene 或 regulatory element 当系统输入；观察 phenotype 变化，再用 rescue 与正交方法排除 off-target 和非特异效应。',mental:'按因果链画四格：perturb target → molecular change → cellular process → phenotype。每一步都设 measurement；若末端改变但中间没按预测改变，原机制需要修正。',mechanism:'CRISPR knockout 通过 double-strand break 与 repair 造成 indel；CRISPRi/a 用 dCas9 fusion 抑制或激活；base/prime editor 可做更定向 sequence change。Pooled screen 用 guide barcode 追踪 selection，Perturb-seq 把 perturbation 与单细胞 transcriptome 连接。Essential gene、cell viability、guide efficiency 与 copy-number toxicity 会影响 readout。<strong>Rescue</strong>重新提供 resistant wild-type 或特定 allele，测试 phenotype 是否被恢复。',evidence:'高质量因果证据通常需要多条独立 guide、target engagement、dose/time response、rescue、orthogonal perturbation 与 matched control。Screen hit 是候选，不是完成机制。Variant assay 还要证明测试 context 与 disease tissue 相关。',project:'Pooled screen 分析保留 guide-level count、library bottleneck、batch 与 replicate。Perturb-seq 不把每个 cell 当独立实验；guide assignment、multiplet 和 donor/batch 需建模。做 enhancer CRISPRi 时注意 repression window 可能影响邻近 element。',pitfall:'在已确认 target engagement 与特异性的条件下，loss-of-function 导致指定 phenotype 丢失，可支持该 gene 在这个 context 中的必要性；仅执行 knockout 不能自动得出必要性，也不等于它单独充分；overexpression 显示可能驱动，也可能是非生理剂量伪影。',terms:[term('CRISPR interference / CRISPRi','用失活 Cas 融合抑制结构在指定区域降低 transcription。','crisprScreen'),term('Genetic screen / 遗传筛选','系统 perturb 多个 gene/element 并按 phenotype 识别候选。','crisprScreen'),term('Rescue experiment / 救援实验','重新提供预期功能以检验 phenotype 能否恢复。','clingenValidity')],check:['一个 CRISPR guide 造成 phenotype，就能断定 target gene 是原因吗？','不能。需多 guide、target engagement、off-target 控制和 rescue/正交方法。'],sources:['crisprScreen','encodeScreen','clingenValidity'],prereq:['d01','x06','x11'],core:'Systems / 系统',flow:[['Perturb','改变 gene/element'],['Measure','确认 target engagement'],['Phenotype','观察系统输出'],['Rescue','检验特异因果']]} )
  ]};
  // Teach the VAF denominator before naming every variable in the full model.
  const vafChapter = course.chapters.find(item => item.id === 'x14');
  vafChapter.intuition = [
    'ALT reads 占 25%，不等于只有 25% 的 tumor cells 带 mutation。样本混有 normal cells，而且每个 tumor cell 的 DNA copy 数也可能不同。',
    '先数样本一共贡献多少份 DNA，再数其中多少份带 ALT；两者的比值才是 VAF。'
  ];
  vafChapter.worked = [
    '为什么 25% VAF 也可能是所有 tumor cells 都带 mutation？',
    [
      '假设取到 100 个 cells：50 个 normal cells、50 个 tumor cells。每个 cell 在这个位置都有两份 DNA。',
      '假设每个 tumor cell 的两份 DNA 中恰好一份带 ALT，normal cells 都不带 ALT。',
      '总共有 200 份 DNA，其中 50 份带 ALT，所以 expected VAF = 50 / 200 = 25%。',
      '这里 100% 的 tumor cells 都带 mutation。只要 purity、copy number 或 clone composition 变了，同一个 VAF 就可能有另一种解释。'
    ]
  ];
  window.BIOCS_BOOK.splice(2,0,course);
})();
