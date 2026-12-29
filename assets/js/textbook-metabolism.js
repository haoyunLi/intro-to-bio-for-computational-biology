/* UIUC MCB 354-aligned metabolism and project-facing metabolomics. */
(() => {
  const chapter = window.BIOCS_MAKE_BREADTH_CHAPTER;
  const term = window.BIOCS_TERM;
  const addCourse = course => window.BIOCS_BOOK.push(course);

  addCourse({
    code:'18',
    title:'Metabolism & Metabolomics',
    description:'从 energy coupling、redox 与 pathway regulation 走到糖、脂质、氨基酸的整合代谢，再学习 LC–MS/NMR 与 isotope tracing 怎样把代谢状态变成数据。',
    chapters:[
      {
        id:'a01', title:'Bioenergetics：为什么反应会向前走', subtitle:'同一种酶，换一组浓度，反应的净方向会变吗？',
        intro:'X08 讲了同一个基因可以产生不同版本的 RNA。假如其中一个版本编码的酶已经在细胞里工作，我们能据此判断它会把哪种分子变多吗？',
        intuition:[
          '把反应写成 X ⇌ Y。向右一次，消耗一个 X，生成一个 Y。向左一次，刚好反过来。假如某段时间向右 4 次、向左 1 次，Y 净增加 3 个。',
          '要预测净方向，先比较此刻两边的浓度与平衡时的浓度。要知道变化有多快，还要看分子跨过反应能垒有多容易。'
        ],
        prereq:['b02','b04'], core:'Energy & Matter / 能量与物质',
        goals:['给定 X 和 Y 的浓度，判断示例反应的净方向','区分酶促加速与平衡位置改变','判断什么时候能把 ATP 水解的 ΔG 算进合成反应'],
        flow:[['Reaction state','比较 X 和 Y 浓度'],['ΔG','判断净方向'],['Catalysis','比较反应速度'],['Coupling','重新看总反应']],
        sections:[
          ['怎样判断哪边更有利？',`<p>先把 X → Y 定为正向。回想 B04 的图，在温度和压力固定时，把两端的高度用<strong>吉布斯自由能（Gibbs free energy，G）</strong>表示。沿正向走一小步，系统的自由能会上升还是下降？按每摩尔反应来表示这个变化，记作 <strong>ΔG</strong>，常用单位是 kJ/mol。</p>
          <ul><li><strong>ΔG &lt; 0</strong>。向右走能降低系统的自由能，正向在热力学上有利。</li>
          <li><strong>ΔG &gt; 0</strong>。向左走更有利。把反应倒过来写，ΔG 的符号也会反过来。</li>
          <li><strong>ΔG = 0</strong>。这个反应处于平衡（Equilibrium）。两个方向仍可以都有分子通过，速率相等，净变化为零。</li></ul>
          <p>这里只看没有与其他过程耦合的一步。即使正向有利，反向转化也可以同时发生。说它能释放自由能，指的是反应前后的差值，产物本身仍然有能量。</p>`,['cellCatalysis','os6']],
          ['调换两边的浓度，箭头会反过来吗？',`<p>用方括号表示浓度。想象在同一温度下比较三份独立的稀溶液。假设这个虚构反应在 X 和 Y 浓度相等时平衡。现在第一份里 [X] = 4，[Y] = 1，单位相同。用产物浓度除以反应物浓度，得到 1 ÷ 4 = 0.25，比平衡时的 1 小，净反应会朝生成 Y 的方向走。</p>
          <p>用 k 表示速率常数，本例正、逆两个方向的 k 取相同值，单位是每分钟。选一组浓度，先比较两个方向的速率，再改变 k。哪一次改变了 ΔG 的符号？</p>
          <div data-reaction-direction></div>
          <p>看两个方向的<strong>瞬时速率</strong>。图中用最简单的模型，各方向的速率等于这一侧的浓度乘以速率常数 k。第一份溶液中，k 从 1 变成 3，正反两边的速率就从 4 和 1 变为 12 和 3，净速率从 3 变成 9。酶提供了能垒更低的路径，正反两个方向都加速。它没有改变同一组浓度下的 ΔG，也没有移动平衡位置。</p>
          <p>这里只比较各自的起始时刻。反应继续进行，X 和 Y 的浓度会变，速率也跟着变。真实酶还可能出现 B04 讲的饱和现象。</p>
          <details><summary>图里的 −3.44 是怎样算出来的？</summary>
          <p>写成 <code>ΔG = ΔG°′ + RT ln Q</code>。ΔG°′ 表示约定的生化标准条件下的自由能变化。反应商（Reaction quotient，Q）按各物质的有效浓度，也就是活度来算。在这里的稀溶液和一比一反应中，可近似取 Q = [Y]/[X]。</p>
          <p>R 是气体常数，T 是以开尔文表示的温度。在 25 °C，RT 约为 2.48 kJ/mol。ln 是自然对数。这里特意设 ΔG°′ = 0，所以 Q = 1/4 时，ΔG ≈ 2.48 × (−1.386) ≈ −3.44 kJ/mol。Q 变成 1 和 4 时，结果分别为 0 和约 +3.44 kJ/mol。</p>
          <p>平衡时的 Q 叫作平衡常数（Equilibrium constant，K）。本例特意设 K = 1。换成别的反应，K 可以不同。判断时把 Q 和该反应的 K 比较，Q 小于 K 时正向有利，大于 K 时逆向有利。</p></details>`,['parkFlux','cellCatalysis','osEnzyme']],
          ['RNA 更多，代谢通量就更大吗？',`<p>假如某组细胞里，编码这条酶的 RNA 增至原来的两倍，先分清四个读数。</p>
          <ol><li><strong>Gene expression</strong> 描述基因表达。基于 RNA 的通路评分（Pathway score）反映一组基因的表达特征。</li>
          <li><strong>Enzyme abundance</strong> 描述酶有多少。能参与反应的部分还受调控、辅助因子和所在细胞区室影响。</li>
          <li><strong>Metabolite pool</strong> 描述某一刻有多少代谢物。浓度还要考虑它们分布在多大的体积里。</li>
          <li><strong>Metabolic flux</strong> 描述单位时间有多少物质通过这一步。净通量要从正向通量中减去反向通量。</li></ol>
          <p>假设 Y 另有下游去路。一组细胞每分钟生成和消耗 Y 各 2 个单位，另一组各 10 个单位。两组的 Y 总量都保持不变，流过的量却相差 5 倍。这样的稳态（Steady state）允许持续流动，和第一节的单步平衡有区别。</p>
          <p><strong>回到 Spatial 的例子。</strong>假设切片上区域 A 的代谢通路 RNA 评分比区域 B 高。可能是同类细胞的表达改变，也可能只是区域 A 中本来就高表达的细胞更多。先在同一细胞类型内比较，再看独立供体中是否一致。即使重复看到了差异，也只能直接说明 RNA 层的变化。</p>
          <details><summary>读论文时，哪些证据能回答哪个问题？</summary><p>量热（Calorimetry）记录热量变化。平衡组成可以帮助估计平衡常数。代谢物随时间的变化可提示生成和消耗是否失衡，区分不同来源的通量还需要其他信息，例如同位素示踪（Isotope tracing）和相应模型。</p><p>若作者讨论能量压力，先核对 ATP、ADP 或 AMP 等读数、氧和营养供应、细胞区室与采样时间。样本离开原环境后，代谢变化仍可能继续。只有一张 RNA 表时，结论应限于表达层面。</p></details>`,['parkFlux','metabolomicsNumbers','spReplicate','uiucMcb354']],
          ['单独向前不利，怎样把两步连起来？',`<p>先想一种办法。下游反应持续消耗 Y，可以让 [Y]/[X] 保持较低，使上游 X → Y 在当前条件下有利。再想另一种情况。若所需的合成反应在当前条件下仍然不利，细胞还可以借助<strong>反应耦联（Reaction coupling）</strong>。</p>
          <p>三磷酸腺苷（ATP）水解可生成二磷酸腺苷（ADP）和无机磷酸（Pᵢ）。在细胞常见的浓度条件下，这步的 ΔG 为负。具体数值还取决于 ATP、ADP 和 Pᵢ 的实际浓度等条件。</p>
          <p>例如，酶把 ATP 的一个磷酸基团转移到底物上（Phosphoryl transfer），形成暂时的中间产物。下一步又要用掉这个中间产物。把两步按实际发生的份数合起来，中间产物一边生成、一边消耗，能从总反应里消掉。此时要判断的是整个过程的 ΔG。</p>
          <p>ATP 会不断消耗和再生。跨膜离子梯度也能驱动其他过程。下一节先算一次真正耦联的总反应，再到 A02 看代谢反应里电子从哪里来、又去了哪里。</p>`,['cellCatalysis','osAtpCoupling','membraneEnergy']]
        ],
        terms:[
          term('Gibbs free energy','在恒温恒压下，反应使系统自由能降低的方向在热力学上有利。','cellCatalysis'),
          term('Reaction coupling','通过共享中间产物或酶状态的改变，把不同过程按一定比例连接起来。','osAtpCoupling'),
          term('Activation energy','反应物到达过渡态（Transition state）时需要跨越的能垒。','osEnzyme'),
          term('ATP','可转移磷酸基团并参与反应耦联的核苷酸，细胞需要不断再生它。','osAtpCoupling'),
          term('Equilibrium','正反反应速率相等，净变化为零。','cellCatalysis')
        ],
        check:['编码酶的 RNA 增至两倍，能否断言反应的净通量也增至两倍？','不能。还要看有活性的酶、底物与产物的浓度、辅助因子、调控和所在区室。']
      },
      {
        id:'a02', title:'Redox、electron carrier 与 metabolic flux', subtitle:'NADH 多了，说明细胞传递电子更快了吗？',
        intuition:[
          '一个分子交出两个电子，另一个分子就得接走两个。先找电子从哪里来、去了哪里，就能判断谁被氧化、谁被还原。',
          '再看一分钟内交接了多少次。NADH 数量不变时，它可能一直没有参与反应，也可能每分钟生成很多、同时用掉同样多。'
        ],
        intro:'A01 里，合并两个反应时可以消去共享的中间产物。这里也要合并两步，看一个载体如何先接收电子，再把电子交出去，最后回到原来的状态。',
        prereq:['a01','b03'], core:'Energy & Matter / 能量与物质',
        goals:['指出两步反应里各自被氧化和被还原的分子','说明 NADH 和 NADPH 的常见分工','用两组不同的流入、流出值解释同一个库存变化'],
        flow:[['Donor','供体交出电子'],['Carrier','NAD⁺ 接收电子'],['Transfer','NADH 交出电子'],['Regeneration','重新得到 NAD⁺']],
        sections:[
          ['同一个载体，为什么先被还原、又被氧化？',`<p>失去电子叫<strong>氧化（Oxidation）</strong>，得到电子叫<strong>还原（Reduction）</strong>。两者配对发生，合称氧化还原（Redox）。交出电子的分子叫供体（Donor），接受电子的分子叫受体（Acceptor）。即使没有氧气参与，也可以发生氧化。</p>
          <p>先看一对可以互相转化的分子。<strong>NAD⁺</strong> 是这个电子载体（Electron carrier）的氧化态。它在酶的帮助下接收一个氢负离子（Hydride，H⁻），成为还原态 <strong>NADH</strong>。H⁻ 含一个质子和两个电子，所以只追踪电子时，我们数两个。</p>
          <p>图中 D 是最初的供体，A 是这两步中的最终受体。用 e⁻ 表示一个电子。先分两步看，再合起来看。箭头只表示电子的去向，圆点标出交接的两个电子。这里省略了质子和其他原子，也没有让电子在水中自由漂移。</p>
          <div data-electron-transfer></div>
          <p>把两步相加，第一步生成的 NADH 在第二步被用掉，第一步消耗的 NAD⁺ 在第二步重新出现。载体可以再用。净结果是 D 失去两个电子，A 得到两个电子。即使 D 的碳原子都留在原分子上，电子仍能转移。</p>`,['cellCatalysis','membraneEnergy','redoxNucleotides']],
          ['NADH 和 NADPH 为什么常用在不同地方？',`<p>它们都能把电子交给别的分子。这种能力叫还原力（Reducing power）。NADPH 比 NADH 多一个磷酸基团，许多酶能区分两者。不同细胞区室也可以分别维持不同的 NADH/NAD⁺ 和 NADPH/NADP⁺ 比值。</p>
          <ul><li><strong>NAD⁺ / NADH</strong>。分解营养物质时，NAD⁺ 常接收电子。在线粒体中，NADH 可把电子交给电子传递链（Electron transport chain），电子最终传给氧气。这一过程能帮助细胞合成 ATP。若接收电子的环节变慢，NADH 也可能积累。</li>
          <li><strong>NADP⁺ / NADPH</strong>。合成脂肪酸时常由 NADPH 提供电子。它也帮助谷胱甘肽（Glutathione）和硫氧还蛋白（Thioredoxin）系统恢复还原能力，参与抗氧化防御。</li>
          <li><strong>FAD / FADH₂</strong>。这类载体常与酶紧密结合。FAD 完全还原时共接受两个电子，也可以经过中间态一次转移一个电子。</li></ul>
          <p>读具体反应时，先看酶识别哪个载体，再看它的哪种形式被消耗。比如 NADPH 转为 NADP⁺，说明 NADPH 被氧化，它提供的电子用来还原另一个分子。</p>`,['redoxCouples','nadphRoles','flavinElectrons','membraneEnergy']],
          ['库存相同，一分钟里通过的量也相同吗？',`<p>某个区室内，一种代谢物在某时刻的总量叫<strong>库存（Pool size）</strong>。<strong>代谢通量（Metabolic flux）</strong>看每单位时间通过某个反应的物质量。假设库存是 12 纳摩尔（nmol），每分钟生成 2 nmol，又消耗 2 nmol。一分钟后仍是 12 nmol。</p>
          <p>下面只保留一个来源和一个去路，假设一分钟内生成和消耗的速率各自恒定。先比较两种稳态，再比较两种积累。哪两组的曲线重合，实际通过的量却不同？</p>
          <div data-pool-balance></div>
          <p>库存不变只要求总流入与总流出相等，这叫<strong>稳态（Steady state）</strong>。多步系统可以持续消耗原料、排出产物，各步仍有净通量。回想 A01，单个反应处于平衡时，它的正逆通量相等，这一步的净通量是零。</p>
          <p>即使知道整个库存曲线，也只能从斜率读出流入与流出的差。真实细胞还可把分子运进或运出这个区室，计算时要把这些路径也算上。</p>`,['tracingFlux','parkFlux','ebiMetabolomics']],
          ['论文里的哪个读数能回答你的问题？',`<p>柠檬酸（Citrate）是三羧酸循环（TCA cycle）里的一种中间物。读到 citrate pool 时，把它理解为某一刻有多少柠檬酸。读到 TCA-cycle flux 时，先找作者用循环中的哪一步来代表整个循环，再看单位里有没有时间。</p>
          <p>换一个例子。假设某个组织区域的乳酸（Lactate）增加。它可能生成得快，可能消耗得慢，也可能从邻近区域运进来。谷胱甘肽的总量变化同样有多种解释，还要分清氧化态和还原态。</p>
          <ul><li><strong>看状态。</strong>氧化还原传感器（Redox sensor）和辅因子测定（Cofactor assay）可反映特定分子或比值。先看测的是哪个区室。组织总量会混合不同细胞的信号。</li>
          <li><strong>看整体速率。</strong>耗氧速率（Oxygen consumption rate）记录氧的消耗。细胞外酸化速率（Extracellular acidification rate）记录环境酸化。两种读数都可能有多个来源，不能直接当成某一步反应的通量。</li>
          <li><strong>追踪来源。</strong>稳定同位素示踪（Stable-isotope tracing）用可辨认的原子标记追踪物质去向。若 12 nmol 中有 25% 的分子带标记，则带标记的是 3 nmol。这个量没有时间单位。要估计通量，还得考虑标记随时间的变化、来源、库存和模型假设。</li></ul>
          <p>如果只有 Single-cell 或 Spatial 的 RNA 数据，可以报告同一细胞类型中相关基因的表达差异。仅凭表达，还不能判定该区域中每分钟有多少电子经过呼吸链。下一章看 Glycolysis，亲自数一遍每分解一个葡萄糖要用多少 NAD⁺，又怎样把它补回来。</p>`,['redoxCouples','tracingFlux','acidSources','metabolomicsNumbers','uiucMcb354']]
        ],
        terms:[
          term('Oxidation','氧化是失去电子的过程。','cellCatalysis'),
          term('Reduction','还原是得到电子的过程。','cellCatalysis'),
          term('NADH','NAD⁺ 接受一个氢负离子后形成的还原态载体。','redoxNucleotides'),
          term('NADPH','由 NADP⁺ 还原形成的载体，常为分子合成和抗氧化防御提供电子。','nadphRoles'),
          term('Metabolic flux','单位时间内通过某个反应或通路的物质量。','tracingFlux')
        ],
        worked:['NADH 的量不变，载体还在工作吗？',[
          '在一个假想区室，开始时有 12 nmol NADH 和 8 nmol NAD⁺，总共 20 nmol。只允许两种形式互相转化。',
          '一分钟内，6 nmol NAD⁺ 变成 NADH，另有 6 nmol NADH 变回 NAD⁺。两种形式的库存都不变。',
          '每个 NADH 转移一个氢负离子，相当于交出两个电子。这一分钟内，NADH 共交出 6 × 2 = 12 nmol 电子。',
          '如果两边每分钟都只转化 2 nmol，最终的 NADH/NAD⁺ 仍为 12 ÷ 8 = 1.5，交出的电子却只有 4 nmol。单看这个比值分不出两种情况。']],
        check:['某细胞的 citrate pool 变大，能否说明 TCA-cycle flux 一定变快？','不能。假设柠檬酸每分钟生成 6 nmol、消耗 4 nmol，或生成 2 nmol、消耗 0 nmol，库存每分钟都增加 2 nmol。还可能有跨区室运输。单凭库存增加，无法判断整个循环的通量。']
      },
      {
        id:'a03', title:'Glycolysis、fermentation 与 gluconeogenesis', subtitle:'一个葡萄糖能生成 4 个 ATP，为什么最后只多出 2 个？',
        intuition:[
          '一个葡萄糖分子带有 6 个碳原子。把它拆成两个三碳分子之前，细胞先用了 2 个 ATP。两个三碳分子随后各带来 2 个 ATP。',
          '先算总共形成多少，再减去开头用掉的。接着回到上一章的电子载体，看看 NAD⁺ 在哪里消耗，又在哪里补回来。'
        ],
        intro:'先追踪碳原子，再数 ATP 和 NADH。每次先说明起点和终点，避免把终点以后的反应也算进来。',
        prereq:['a01','a02'], core:'Energy & Matter / 能量与物质',
        goals:['把十步反应分成投入、拆分和回收三段','区分 ATP 总生成量、净增量和 NAD⁺ 再生量','解释为什么乳酸升高可以有多种原因'],
        flow:[['Glucose','6 个碳'],['Investment','消耗 2 ATP'],['Payoff','形成 4 ATP 和 2 NADH'],['Pyruvate','两个三碳分子']],
        sections:[
          ['为什么后半段要算两次？',`<p><strong>糖酵解（Glycolysis）</strong>发生在细胞质基质（Cytosol）中。这里从一个游离的葡萄糖（Glucose）开始，走完十步，得到两个丙酮酸（Pyruvate）。假设没有分子在中途转去合成其他物质。</p>
          <ol><li><strong>投入（Investment），第 1–3 步。</strong>己糖激酶（Hexokinase，在肝脏也有 Glucokinase）把 ATP 的磷酸基团转到葡萄糖上，使它更容易留在细胞内。六碳分子重排后，磷酸果糖激酶（PFK-1）再用一个 ATP 加上第二个磷酸基团。PFK-1 能响应能量状态，调节进入后续步骤的流量。</li>
          <li><strong>拆分（Cleavage），第 4–5 步。</strong>一个六碳分子分成两种三碳分子。其中一种转化成另一种，得到两份甘油醛-3-磷酸（G3P）。</li>
          <li><strong>回收（Payoff），第 6–10 步。</strong>每份 G3P 氧化时将电子交给一个 NAD⁺，形成一个 NADH。第 7 步和第 10 步各把一个磷酸基团直接从底物转给 ADP，形成 ATP。这叫底物水平磷酸化（Substrate-level phosphorylation）。两份 G3P 都走完这一段。</li></ol>
          <div data-glucose-split></div>
          <p>按每个葡萄糖计算，碳从 6 变成 3 + 3，仍是 6。这段路径没有释放 CO₂。后半段每份产出 2 ATP，两份合计 4。前半段只走了一次，扣掉 2，净增 2 ATP。</p>`,['osGlycolysis','energyFood','uiucMcb354']],
          ['丙酮酸变成乳酸，细胞拿回了什么？',`<p>第 6 步需要氧化态的 NAD⁺ 接收电子。如果细胞里的 NAD⁺ 都变成了 NADH，又没有办法转回来，即使还有葡萄糖，这一步也无法持续。</p>
          <p>看乳酸发酵（Lactic acid fermentation）。乳酸脱氢酶（Lactate dehydrogenase，LDH）让 NADH 把电子交给丙酮酸。丙酮酸被还原成乳酸（Lactate），NADH 被氧化，重新形成 NAD⁺。</p>
          <p><strong>每次转化</strong>消耗一个丙酮酸、一个 NADH 和一个 H⁺，生成一个乳酸和一个 NAD⁺。这里没有 ADP 变成 ATP 的步骤。选定同样多的葡萄糖，只切换终点，看看哪项净值改变。</p>
          <div data-lactate-balance></div>
          <p>线粒体氧化受限时，这条路径能帮助补充 NAD⁺。有氧时，细胞也能产生乳酸，尤其当糖酵解很快时。其他出口还包括丙酮酸进入线粒体后进一步氧化，或参与合成。具体去向取决于细胞类型、供氧、线粒体功能和原料需求。</p>`,['energyFood','lactateShuttle']],
          ['一份乳酸还能变回葡萄糖吗？',`<p>单个乳酸只有 3 个碳，要凑够一个六碳葡萄糖，需要两份这样的碳骨架。肝脏等组织可以用乳酸、甘油（Glycerol）等原料合成葡萄糖，帮助维持血糖。这叫<strong>糖异生（Gluconeogenesis）</strong>。</p>
          <p>回想 A01。某些反应在细胞内的正向很有利，直接逆行就很不利。糖异生利用另一些酶绕过糖酵解中三个远离平衡的步骤。例如，PFK-1 在糖酵解中用 ATP 加上磷酸基团，对应的回程则由果糖-1,6-二磷酸酶（Fructose-1,6-bisphosphatase）水解去掉它，不会收回那一个 ATP。</p>
          <p>肌肉形成的乳酸可经血液到肝脏，肝脏重新合成葡萄糖，葡萄糖又可回到肌肉。这条跨组织的路线叫 <strong>Cori cycle</strong>。</p>
          <p>用同一个葡萄糖算一次往返。肌肉净得 2 ATP。肝脏把两个乳酸转为两个丙酮酸，得到 2 NADH，正好供后面的糖异生使用。由两个丙酮酸合成一个葡萄糖还需要 4 ATP 和 2 GTP。GTP 是另一种能提供能量的分子，这里把每个 GTP 按一个 ATP 当量计。只算这两段，合计净消耗 4 + 2 − 2 = <strong>4 个 ATP 当量</strong>。六个碳回到了葡萄糖里，能量却要另外补充。</p>`,['coriMetabolism','lactateShuttle','glucoseCost']],
          ['乳酸升高，能判断线粒体受损吗？',`<p>不能。沿用 A02 的库存例子。某区域每分钟生成 6 nmol 乳酸、移走 4 nmol，和每分钟生成 2 nmol、没有移走，都会让库存每分钟增加 2 nmol。实际还可能有别处运来的乳酸。</p>
          <ul><li><strong>看测了什么。</strong>细胞外葡萄糖和乳酸浓度描述某一时刻的状态。摄取、释放或耗氧速率都有时间单位。细胞外酸化还受 CO₂ 水合和缓冲条件影响。酶活性、ATP 和氧化还原状态可补充背景。</li>
          <li><strong>看碳从哪里来。</strong>若一个葡萄糖的六个碳全是 ¹³C，在上述直接路径中，两个乳酸各有三个 ¹³C。这样的同位素形式（Isotopologue）称为 M+3。带标记的比例能提示来源，单个时点的比例不能直接换算成通量。</li>
          <li><strong>看比较是否公平。</strong>读肿瘤或免疫细胞研究时，核对组织和培养体系的差异，尤其是葡萄糖、谷氨酰胺、血清、细胞密度及供氧背景。对照或扰动结果能否排除运输和清除的变化？</li></ul>
          <p>Single-cell 或 Spatial 的糖酵解基因评分升高，只能直接说明相关 RNA 的表达特征改变。要讨论线粒体功能，还得看呼吸等独立读数。下一章从丙酮酸进入线粒体开始，跟踪碳和电子的去向。</p>`,['tracingFlux','acidSources','lactateShuttle','os6']]
        ],
        terms:[
          term('Glycolysis','在细胞质基质中把一个葡萄糖转成两个丙酮酸的十步反应。','osGlycolysis'),
          term('Substrate-level phosphorylation','底物把磷酸基团直接转给 ADP 形成 ATP。','energyFood'),
          term('Fermentation','发酵可用有机分子接收电子，再生 NAD⁺，使糖酵解得以继续。','energyFood'),
          term('Gluconeogenesis','利用乳酸、甘油等前体合成葡萄糖。','coriMetabolism'),
          term('Cori cycle','乳酸和葡萄糖在外周组织与肝脏之间循环的过程。','coriMetabolism')
        ],
        check:['按上述完整路径，3 glucose 全经 glycolysis 后都转为 lactate。glycolysis 共形成多少 ATP、净增多少？lactate step 额外生成多少 ATP？',
    '共形成 3 × 4 = 12 ATP，先用掉 3 × 2 = 6 ATP，净增 12 − 6 = 6 ATP。转成乳酸这一步额外形成 0 ATP，消耗 6 NADH，再生 6 NAD⁺。这里只算指定路径。']
      },
      chapter({
        id:'a04', title:'Pentose phosphate pathway、NADPH 与 biosynthesis', subtitle:'Glucose 的价值不只在 ATP；它也能提供 nucleotide 原料和 antioxidant reducing power。',
        intuition:'Pentose phosphate pathway 是 glucose 交通环岛：oxidative branch 产生 NADPH，non-oxidative branch 调整不同 carbon-number 的 sugar，并把它们接回 glycolysis。',
        mental:'画两个输出旋钮：一个控制 NADPH，一个控制 ribose-5-phosphate。Cell 可根据 antioxidant 与 nucleotide demand 让 carbon 在支路和 glycolysis 间重排。',
        mechanism:'Oxidative phase 由 glucose-6-phosphate dehydrogenase 开始，生成 NADPH 与 ribulose-5-phosphate；non-oxidative phase 通过 transketolase/transaldolase 重排 sugar phosphate，可产生 ribose-5-phosphate 或返回 fructose-6-phosphate/glyceraldehyde-3-phosphate。NADPH 支持 fatty-acid/cholesterol synthesis 与 reduced glutathione regeneration。G6PD deficiency 展示 tissue context：red blood cell 高度依赖此 pathway 抵抗 oxidative stress。',
        evidence:'NADPH/NADP⁺、glutathione redox ratio、ROS probe 和 isotope pattern 测的是不同环节。ROS dye 易受 probe chemistry 与 cell handling 影响；G6PD RNA 也不等于 oxidative PPP flux。13C tracer 的位置标记能帮助区分 carbon 进入支路还是沿 glycolysis 前进。',
        project:'遇到 oxidative-stress signature 时同时考虑 ROS production 与 detoxification capacity。代谢模型要写清 compartment 和 cofactor；把 NADH 与 NADPH 合并会破坏可解释性。',
        pitfall:'Pentose phosphate pathway 不是一条只为 nucleotide 服务的旁路；NADPH、carbon rearrangement 与 redox defense 在不同 cell state 下可成为主要目的。',
        terms:[term('Pentose phosphate pathway','从 glucose-6-phosphate 产生 NADPH 与 pentose phosphate 的 network。','uiucMcb354'),term('Glucose-6-phosphate dehydrogenase','oxidative branch 的起始 enzyme。','uiucMcb354'),term('Ribose-5-phosphate','nucleotide synthesis 所需的 pentose precursor。','uiucMcb354'),term('Glutathione','参与 cellular redox buffering 的 tripeptide system。','uiucMcb354'),term('Oxidative stress','oxidant production 超过 antioxidant capacity 的状态。','uiucMcb354')],
        check:['G6PD expression 高是否等于 cell 里的 ROS 一定较低？','不等于。它可能是补偿反应；ROS 取决于产生、清除、enzyme activity 与 substrate/cofactor。'],
        sources:['uiucMcb354','reactome'], prereq:['a02','a03'], core:'Energy & Matter / 能量与物质',
        flow:[['Glucose-6-P','共同入口'],['Oxidative branch','NADPH'],['Sugar rearrangement','不同碳数'],['Cell need','redox 或 nucleotide']]
      }),
      {
        id:'a05', title:'TCA cycle 与 oxidative phosphorylation', subtitle:'一个葡萄糖拆成两个丙酮酸。它们进入线粒体后，碳和电子各去哪里？',
        intuition:['碳可以作为 CO₂ 离开，电子先交给载体，再经一系列蛋白传给氧。两条路线相连，去向不同。','传电子释放的能量把质子推到线粒体内膜的另一侧。质子沿梯度通过 ATP 合酶回流时，才把这部分能量用于合成 ATP。'],
        intro:'沿用 A03 的六个碳。这次让两个丙酮酸都进入线粒体，先只看入口和循环，再到内膜上追踪电子。',
        prereq:['a02','a03'], core:'Energy & Matter / 能量与物质',
        goals:['分别按一个丙酮酸和一个葡萄糖计算产物','指出电子、质子与氧各自的去向','解释氧耗上升时 ATP 合成为何可能下降'],
        flow:[['Pyruvate','三碳原料'],['TCA cycle','电子交给载体'],['ETC','转移电子并泵出质子'],['ATP synthase','利用质子回流']],
        sections:[
          ['入口和循环各放出几个碳？',`<p>先看线粒体内膜包围的空间，叫基质（Matrix）。一个三碳的丙酮酸（Pyruvate）经丙酮酸脱氢酶复合体（Pyruvate dehydrogenase complex）转化，放出 1 个 CO₂，形成 1 个 NADH。剩下两个碳作为乙酰基，连到辅酶 A 上，成为乙酰辅酶 A（Acetyl-CoA）。<strong>这一步在循环之前。</strong></p>
          <p>三羧酸循环（Tricarboxylic acid cycle，TCA cycle）从两个碳的乙酰基与四碳的草酰乙酸（Oxaloacetate）结合开始。六碳的柠檬酸（Citrate）经过异柠檬酸变成五碳的 α-Ketoglutarate，再变成四碳的 Succinyl-CoA。两次各放出 1 个 CO₂。四碳骨架经过 Succinate、Fumarate、Malate，重新得到草酰乙酸。</p>
          <p>每转一圈，净产生 2 CO₂、3 NADH、1 FADH₂ 和 1 GTP 或 ATP。GTP 和 ATP 在此各按一个能量单位计。FADH₂ 表示酶上 FAD 接到的一对电子。下图只计入口与循环，按每个丙酮酸进入一次、对应一圈来算。</p>
          <div data-tca-balance></div>
          <p>注意，碳的数量守恒不代表你知道每一个碳的身份。第一圈释放的两个 CO₂ 来自原有的四碳骨架。刚进入的乙酰基碳会留到后续循环。</p>`,['osTca','energyFood']],
          ['除了葡萄糖，还有哪些物质进出循环？',`<p>脂肪酸分解也能提供乙酰基，部分氨基酸可以转为循环的中间物。反过来，细胞可以取出柠檬酸用于脂质合成，取出 α-Ketoglutarate 用于氨基酸合成，或利用 Succinyl-CoA 合成血红素（Heme）。</p>
          <p>如果四碳中间物一直被取走，下一圈就可能缺少接收乙酰基的草酰乙酸。补充这些中间物的反应叫<strong>回补反应（Anaplerosis）</strong>。例如，丙酮酸可以通过加入一个碳直接补成草酰乙酸。此时不能再把这份丙酮酸同时算作入口的乙酰基来源。</p>`,['energyFood','osTca']],
          ['内膜两侧，什么在移动？',`<p>先看<strong>电子</strong>。电子传递链（Electron transport chain，ETC）位于线粒体内膜。NADH 把电子交给 Complex I，Succinate 氧化时的电子经 Complex II 上的 FAD 进入。两路汇入辅酶 Q，再经 Complex III、细胞色素 c 和 Complex IV，最终交给氧，生成水。氧在这里接收电子，循环中释放 CO₂ 的步骤并不直接消耗氧气。</p>
          <p>再看<strong>质子（H⁺）</strong>。Complex I、III、IV 利用电子传递释放的能量把质子从基质泵到膜间隙。Complex II 传电子但不泵质子。膜两侧的电压差和质子浓度差共同形成质子驱动力（Proton-motive force）。</p>
          <p>质子经过 ATP 合酶（ATP synthase）回到基质，驱动 ADP 与无机磷酸合成 ATP。用氧化释放的能量建立梯度，再利用梯度合成 ATP，这叫氧化磷酸化（Oxidative phosphorylation）。若部分质子绕过 ATP 合酶回流，就会发生解偶联（Uncoupling），部分能量以热的形式散失。</p>`,['osOxPhos','membraneEnergy']],
          ['氧耗、ATP 与代谢物分别能说明什么？',`<p>读呼吸测量（Respirometry）或 Seahorse 图时，先找耗氧速率（Oxygen consumption rate，OCR）按细胞数还是蛋白量归一化。基础呼吸、与 ATP 合成相关的呼吸、最大呼吸和非线粒体耗氧回答不同的问题。各项估算取决于抑制条件、底物和读数时间。</p>
          <p>膜电位染料反映电压这一部分。ATP 含量受合成和消耗共同影响。线粒体数量更多，也不保证每个线粒体工作更快。回想 A02，代谢组学（Metabolomics）测到柠檬酸增多，还需考虑合成、消耗与回补。稳定同位素示踪（Isotope tracing）能补充碳来源的信息。</p>
          <p>若 Single-cell 或 Spatial 数据只显示呼吸链相关基因的 RNA 较多，结论应停在表达层面。需要区分耗氧、梯度和 ATP 合成时，先对照下面三个读数的方向。</p>`,['osOxPhos','tracingFlux','uiucMcb354']]
        ],
        terms:[term('Tricarboxylic acid cycle','乙酰基进入循环，草酰乙酸再生，同时形成还原态载体。','osTca'),term('Electron transport chain','传递电子并借部分复合体泵出质子的内膜系统。','osOxPhos'),term('Proton-motive force','膜电压和质子浓度差共同产生的驱动力。','osOxPhos'),term('Oxidative phosphorylation','用电子传递建立质子梯度，再利用质子回流合成 ATP。','osOxPhos'),term('Anaplerosis','补充循环中被取走的中间物。','energyFood')],
        check:['沿用表中的短时模型，ETC inhibition 与 uncoupling 都使 mitochondrial ATP synthesis 下降。哪项 readout 有望区分两者，方向是什么？',
          '比较耗氧速率。直接抑制电子传递链使耗氧下降。若底物、氧和 ADP 充足，呼吸未达上限且系统未受损，解偶联时耗氧反而可能上升。两者的质子驱动力都可能降低。总 ATP 还受糖酵解补偿和消耗影响。']
      },
      chapter({
        id:'a06', title:'Lipid metabolism：storage、β-oxidation 与 synthesis', subtitle:'Fatty acid 同时是高密度 fuel、membrane material 和 signaling precursor。',
        intuition:'脂质系统像仓库与建筑材料供应链。Triacylglycerol 适合长期、无水储存；phospholipid 构成 membrane；cholesterol 调节 membrane 并提供 steroid precursor。',
        mental:'把 fatty-acid fate 画成三叉路：esterify 储存、oxidize 供能、elongate/desaturate 或装进 membrane。每条路都要标 cellular compartment 与 transport gate。',
        mechanism:'Fatty acid 被 activated 为 acyl-CoA；long-chain acyl group 经 carnitine shuttle 进入 mitochondrial matrix，β-oxidation 每轮释放 acetyl-CoA 并产生 NADH/FADH₂。Fatty-acid synthesis 多在 cytosol，以 acetyl-CoA/malonyl-CoA 和 NADPH 为原料。Malonyl-CoA 抑制 CPT1 的 acyl-group transfer，限制 long-chain acyl group 进入 mitochondrial oxidation，帮助减少同一 cell 同时大量 synthesis 与 oxidation。Liver 在 fasting 可由 acetyl-CoA 生成 ketone body。Cholesterol 来自 synthesis 与 uptake，并经 feedback 受控。',
        evidence:'Acylcarnitine profile、ketone、lipidomics、tracer 和 oxidation assay 可定位不同环节。Lipid droplet 增多可能代表 synthesis/uptake 增加，也可能是 oxidation/export 下降或 protective sequestration；染色面积不等于单一 pathway flux。',
        project:'Lipidomics 必须保留 molecular species 层级：chain length、double bond 和 isomer 可能有不同 biology。Extraction 与 ionization 对 lipid class 有强偏差；比较组间 total intensity 前检查 internal standard、batch 与 tissue amount。',
        pitfall:'“Fat” 不是一个分子类别。Free fatty acid、triacylglycerol、phospholipid、sphingolipid 与 cholesterol ester 的位置和功能不同。',
        terms:[term('β-oxidation','逐轮缩短 fatty acyl-CoA 并生成 acetyl-CoA 与 reduced carrier 的 pathway。','uiucMcb354'),term('Carnitine shuttle','把 long-chain acyl group 转入 mitochondrial matrix 的 transport system。','uiucMcb354'),term('Fatty-acid synthesis','由 acetyl-derived carbon 与 NADPH 合成 fatty acid 的 pathway。','uiucMcb354'),term('Ketone body','fasting 等状态下 liver 生成并供其他 tissue 使用的 water-soluble fuel。','uiucMcb354'),term('Lipidomics','系统测量 sample 中 lipid species 的方法集合。','ebiMetabolomics')],
        check:['Lipid droplet 变多能否证明 fatty-acid synthesis 增强？','不能。Uptake、esterification、lipolysis、oxidation 和 export 的任一变化都可能改变库存。'],
        sources:['uiucMcb354','ebiMetabolomics'], prereq:['a02','a05'], core:'Energy & Matter / 能量与物质',
        flow:[['Fatty acid','activate/transport'],['Storage','triacylglycerol'],['Oxidation','acetyl-CoA + carriers'],['Synthesis','membrane/signaling']]
      }),
      chapter({
        id:'a07', title:'Amino acid、nitrogen 与 nucleotide metabolism', subtitle:'拆解 amino acid 时，carbon skeleton 可回收，但 toxic nitrogen 必须被安全转运与排出。',
        intuition:'Amino acid 像同时带着“可再利用的 carbon 骨架”和“需要特别处理的 nitrogen 标签”。Cell 会先转移 nitrogen，再决定 carbon 进入 TCA、gluconeogenesis、ketogenesis 或 synthesis。',
        mental:'为每个 amino acid 画两条出口：amino group → glutamate/glutamine → urea 或其他 nitrogen product；carbon skeleton → central metabolism。Nucleotide 则拆成 base、sugar 与 phosphate 分别处理。',
        mechanism:'Transaminase 把 amino group 在 amino acid 与 α-keto acid 间转移，glutamate 常作为 nitrogen hub；glutamine 在 tissue 间安全携带 ammonia-related nitrogen。Liver urea cycle 把 nitrogen 转为 urea，且与 TCA intermediate 连接。Amino acid carbon skeleton 可成为 pyruvate、acetyl-CoA 或 TCA intermediate。两类 nucleotide 都需 sugar-phosphate 与含氮 precursor；purine ring 构建使用一碳供体，pyrimidine ring 的原子主要来自 glutamine、bicarbonate 与 aspartate。由 dUMP 生成 dTMP 的 thymidylate synthase 步骤则另需 5,10-methylene-THF 作为一碳供体；salvage pathway 回收 base，降低 de novo synthesis 成本。Nucleotide pool imbalance 会影响 DNA replication 与 mutation risk。',
        evidence:'Plasma amino acid、urea/ammonia、enzyme assay、tracer 与 nucleotide pool 测量覆盖不同层级。Circulating metabolite 同时受 organ exchange、diet、microbiome 与 renal clearance 影响，不能直接指定 cellular source。',
        project:'研究 one-carbon 或 nucleotide metabolism 时记录 culture folate、serine/glycine、cell-cycle state 与 proliferation。以 isotope tracing 区分 de novo 与 salvage，并避免把 total nucleotide abundance 直接解释为 DNA synthesis rate。',
        pitfall:'Amino acid 不是只有“合成 protein”这一种命运；它们也是 carbon/nitrogen donor、neurotransmitter precursor 与 signaling input。',
        terms:[term('Transamination','在 amino acid 与 α-keto acid 间转移 amino group 的 reaction。','uiucMcb354'),term('Urea cycle','在 liver 将 excess nitrogen 转成 urea 的 pathway。','uiucMcb354'),term('Glutamine','常运输 nitrogen 并支持 nucleotide 等 biosynthesis 的 amino acid。','uiucMcb354'),term('De novo nucleotide synthesis','从小分子 precursor 重新构建 nucleotide 的 pathway。','uiucMcb354'),term('Salvage pathway','回收已有 base 或 nucleoside 再生成 nucleotide 的 pathway。','uiucMcb354')],
        check:['血浆 glutamine 下降能否直接说明 tumor cell 消耗增加？','不能。Diet、liver/muscle production、immune cells、kidney 与 tumor uptake 都会影响 circulating pool。'],
        sources:['uiucMcb354','reactome'], prereq:['a04','a05'], core:'Energy & Matter / 能量与物质',
        flow:[['Amino acid','carbon + nitrogen'],['Nitrogen transfer','glutamate/glutamine'],['Urea/export','安全排出'],['Carbon skeleton','TCA/glucose/ketone']]
      }),
      chapter({
        id:'a08', title:'Metabolic integration：fed、fasted 与 diabetes', subtitle:'全身代谢不是一张 cell pathway 图；它是 liver、muscle、adipose、brain 等 tissue 的分工与交换。',
        intuition:'把 body 想成多部门城市。Fed state 适合储存与合成；fasted state 要动员 fuel 并把有限 glucose 留给特定需求。Insulin 与 glucagon 是协调信号，不是简单的“降糖/升糖按钮”。',
        mental:'画 liver、muscle、adipose、brain 四个盒，再画 glucose、fatty acid、lactate、alanine、ketone 的箭头。对每个 state 标出 source、sink 与 hormone context。',
        mechanism:'Fed state 中 insulin 促进部分 tissue 的 glucose uptake、glycogen/lipid synthesis，并抑制 hepatic glucose output 与 adipose lipolysis。Fasting 时 glucagon/low insulin 支持 liver glycogenolysis、gluconeogenesis、fatty-acid oxidation 与 ketogenesis；muscle 与 adipose 提供 substrate。Type 1 diabetes 以 insulin deficiency 为核心，type 2 diabetes 常涉及 insulin resistance、β-cell compensation/failure 与 organ-specific dysfunction。Chronic hyperglycemia 是系统结果，同时可造成 downstream damage。',
        evidence:'Fasting glucose、HbA1c、insulin、C-peptide、clamp 与 tolerance test 衡量的时间窗和 mechanism 不同。Blood concentration 是 appearance 与 clearance 的平衡，不等于 production rate。Single time point 也可能错过 meal/circadian dynamics。',
        project:'临床代谢数据先对齐 fasting status、time of day、medication、recent exercise 与 sample tube/processing。比较 diabetes group 时 obesity、kidney/liver function 与 treatment 都是重要 context；不要从相关 metabolite 直接推断 causal pathway。',
        pitfall:'Insulin resistance 不是“完全没有 insulin effect”；它可 tissue-specific，且早期 insulin level 可能因 compensation 而升高。',
        terms:[term('Fed state','进食后 nutrient 丰富、以利用和储存为主的 integrated state。','uiucMcb354'),term('Fasted state','无近期 nutrient intake、以维持 blood fuel 与动员储存为主的 state。','uiucMcb354'),term('Insulin resistance','target tissue 对给定 insulin signal 的 response 降低。','uiucMcb354'),term('Glycogenolysis','把 glycogen 分解为可利用 glucose unit 的过程。','uiucMcb354'),term('Ketogenesis','liver 由 acetyl-CoA 生成 ketone body 的过程。','uiucMcb354')],
        check:['空腹 insulin 高是否意味着 insulin signaling 很强、代谢一定健康？','不一定。它可能反映对 insulin resistance 的 compensation；需结合 glucose、C-peptide、tissue context 与动态 test。'],
        sources:['uiucMcb354','hmdb'], prereq:['a03','a06','a07','h03'], core:'Systems / 系统',
        flow:[['Nutrient state','fed / fasted'],['Hormone signal','insulin / glucagon'],['Organ exchange','liver/muscle/adipose'],['Blood homeostasis','fuel supply 与 clearance']]
      }),
      chapter({
        id:'a09', title:'Cancer & immune metabolism', subtitle:'Rapid growth、activation 与 tissue competition 会重排 carbon、nitrogen、redox 和 oxygen 的使用方式。',
        intuition:'Tumor 与 activated immune cell 都像临时扩建的城市：它们不仅需要 ATP，还要 building block、redox control 与快速 signal response。谁能取得 nutrient、位于什么 oxygen zone，会改变功能。',
        mental:'不要用 “glycolysis high” 一句话概括。分别画 energy、biomass、redox、signaling 四个需求，再把 tumor cell、T cell、myeloid cell 与 stromal cell 放进同一 nutrient/oxygen environment。',
        mechanism:'Warburg effect 描述许多 proliferating cell 即使有 oxygen 仍保持高 glucose uptake 与 lactate production，但 mitochondria 往往仍然工作。Glutamine 可提供 TCA anaplerosis、nitrogen 与 redox support。Hypoxia 通过 HIF program 改变 glycolysis、angiogenesis 与 transport。Activated lymphocyte 会进行 state-dependent metabolic remodeling；tumor microenvironment 中 low glucose、low oxygen、acidic pH 与 suppressive metabolite 可限制 effector function。不同 tumor、region 和 treatment 下依赖并不相同。',
        evidence:'FDG-PET、bulk metabolomics、spatial metabolite imaging、tracer、flux model 与 ex vivo functional assay 各有盲区。Culture media 的 nutrient concentration 常远离 human tissue；cell-line dependency 不等于 patient tumor dependency。',
        project:'做 tumor metabolomics 时至少记录 pathology region、ischemia time、tumor purity、diet/fasting 与 treatment。若研究 immune metabolism，按 donor/tissue/state 分层，避免把 cell proportion change 当 intracellular metabolic change。把 therapeutic target 的 selectivity 问题写进结论。',
        pitfall:'Warburg effect 不等于 mitochondria 缺失，也不等于所有 cancer 使用同一种 fuel。Metabolic phenotype 是 genotype、cell state、tissue supply 与 competition 的共同结果。',
        terms:[term('Warburg effect','有 oxygen 时仍保持较高 glucose uptake 与 lactate production 的常见 proliferative phenotype。','uiucMcb354'),term('Metabolic reprogramming','cell state 改变伴随的 pathway use 与 nutrient allocation 重排。','reactome'),term('Hypoxia-inducible factor','low-oxygen context 下调节 gene program 的 transcription factor family。','reactome'),term('Nutrient competition','同一 microenvironment 中不同 cell 对有限 nutrient 的竞争。','nciCancer'),term('Anaplerosis','补充 central-cycle intermediate 以维持 oxidation 或 biosynthesis。','uiucMcb354')],
        check:['Tumor 中 glycolysis gene 高，能否断言 cancer cell 抢走了 T cell 的 glucose？','不能。Bulk signal 混合 cell type；competition 还需 cell-specific uptake、空间 supply 与功能 perturbation。'],
        sources:['uiucMcb354','nciCancer','reactome'], prereq:['a03','a05','i01','t03'], core:'Systems / 系统',
        flow:[['Cell demand','ATP/biomass/redox'],['Tissue supply','oxygen/nutrient'],['Competition','tumor/immune/stroma'],['Phenotype','growth/effector/suppression']]
      }),
      chapter({
        id:'a10', title:'Metabolomics 与 isotope tracing', subtitle:'Metabolite abundance 是一个快速变化的状态快照；flux 需要时间与 label 才能直接逼近。',
        intuition:'Metabolomics 像在繁忙路网拍一张航拍照：能看到哪些路口堆了多少车，却不知道车从哪里来、往哪里走。Isotope tracing 给一批车涂上可追踪颜色，时间序列才开始揭示路线。',
        mental:'把 workflow 分成六格：question → quench/sample → separation/detection → feature table → identification/normalization → pathway/inference。每一格都写一个可能产生 bias 的因素。',
        mechanism:'NMR 根据信号环境识别 molecule，reproducibility 高但 sensitivity 相对有限；LC–MS/GC–MS 通过 separation、mass-to-charge 与 fragmentation 检测更广 metabolite。Untargeted study 先得到 feature，再做 annotation；同一 m/z 可对应 isomer/adduct，identification 需 standard 与 MS/MS 等 evidence。Targeted assay 用 calibrated method 定量指定 analyte。Stable-isotope tracer（如 13C）通过 isotopologue distribution 追踪 atom fate；label enrichment 与 flux 仍需 model、time course 和 pool size。',
        evidence:'QC pool、blank、internal standard、randomized run order、batch correction 与 replicate 各捕获不同误差。Peak area 通常是 instrument response，不天然等于 concentration。Pathway enrichment 受 database coverage、ambiguous ID 与 correlated metabolite 影响。',
        project:'在分析前固定 biological matrix、collection tube、quench、storage、freeze–thaw 与 covariate。先画 PCA/QC drift 与 missingness，再做 group model。报告 metabolite identification confidence；未知 feature 可作为 reproducible signal，但不能给它编造具体 molecule mechanism。数据与 metadata 可参考 MetaboLights 的 study-level organization。',
        pitfall:'Metabolomics 不会自动测到“全部 metabolome”。Extraction、chromatography、ionization、library 与 abundance range 决定哪些 molecule 可见。',
        terms:[term('Metabolome','特定 biological system 在给定时间与条件下的 small-molecule 集合。','ebiMetabolomics'),term('Untargeted metabolomics','广泛检测 feature、随后进行 annotation 的 discovery strategy。','ebiMetabolomics'),term('Targeted metabolomics','针对预先指定 analyte 进行优化和校准的 measurement strategy。','ebiMetabolomics'),term('Isotopologue','元素组成相同但 isotope 组合不同的 molecule form。','ebiMetabolomics'),term('MetaboLights','存放 metabolomics study、metadata 与 data 的公共 repository。','metabolights')],
        check:['Untargeted LC–MS 中一个 feature 在病例组升高，能否立即称它为某已知 metabolite 并断言该 pathway flux 上升？','不能。先确认 identification；abundance 也不是 flux，需 tracer/time-course 或其他 mechanistic evidence。'],
        sources:['ebiMetabolomics','metabolights','hmdb'], prereq:['a02','d01','d06','k06'], core:'Science Practice / 科学实践',
        flow:[['Sample/quench','冻结 biological state'],['NMR/MS','产生 spectrum/feature'],['Identify/normalize','建立可比表'],['Infer/test','pathway 与 tracer validation']]
      })
    ]
  });
})();
