// All counts, profiles and graph edges below are synthetic teaching examples.
(() => {
  const enact = {
    id: "enact",
    name: "ENACT",
    year: "2025",
    question: "两个细胞各占半个 bin，每个基因的计数也该平分吗？",
    bio: "sc09",
    ai: "spatial-assignment",
    keywords: [
      "Visium HD",
      "bin-to-cell",
      "assignment",
      "segmentation",
      "分配",
      "跨界",
      "面积",
      "基因权重",
    ],
    source: {
      title: "ENACT: End-to-End Analysis of Visium High Definition (HD) Data",
      url: "https://doi.org/10.1093/bioinformatics/btaf094",
      where: "Fig. 1 · §2.2 · §4.1 · Supplementary S1, Figs. S18–19",
      finding:
        "在基于 Xenium 构造的模拟数据中，用完整细胞边界评估时，按面积分配的 F1 在四种方法中最高。只评估细胞核时，丢弃跨界 bin 的方法与加权方法之间差距缩小。",
    },
    input:
      "一个 bin 刚好被 A、B 两个细胞分完，G 和 H 各有 10 个计数。另有只落在单个细胞内的 bins，汇总后 A 的 (G, H) 为 (4, 1)，B 为 (1, 4)。",
    control: {
      label: "A 占 bin 的面积",
      min: 5,
      max: 95,
      step: 5,
      initial: 50,
      unit: "%",
      hint: "只移动边界，固定两侧独占 bins 的计数。试试让两种算法对 G 达成一致。",
    },
    presets: [
      { label: "A 占两成", value: 20 },
      { label: "A 占八成", value: 80 },
    ],
    run(share) {
      const a = share / 10;
      const b = (100 - share) / 10;
      const diff = (v) =>
        a === v ? "持平" : `${a > v ? "多" : "少"} ${Math.abs(a - v)}`;
      return {
        headline:
          share === 50
            ? "A 共得 10 个计数，G 和 H 的配比却不同"
            : `改按面积分，A 的 G ${diff(8)}、H ${diff(2)}`,
        metrics: [
          { label: "按面积给 A", value: `${a} G ＋ ${a} H` },
          { label: "按基因给 A", value: "8 G ＋ 2 H" },
        ],
        plot: {
          title: "跨界 bin 分给每个细胞的计数",
          max: 10,
          unit: "counts",
          legend: ["按面积", "按基因"],
          rows: [
            { label: "A · G", a, b: 8 },
            { label: "A · H", a, b: 2 },
            { label: "B · G", a: b, b: 2 },
            { label: "B · H", a: b, b: 8 },
          ],
        },
        steps: [
          {
            title: "先按面积分",
            body: "交叠面积除以整格面积。A 对两种基因用同一个权重。",
            math: `G、H 各给 A 10 × ${share}% = ${a}`,
            row: 0,
          },
          {
            title: "单看 G 的证据",
            body: "换成按基因分。两侧独占 bins 共有 5 个 G，A 占了 4 个。",
            math: "A 得 G = 10 × 4 / (4 + 1) = 8",
            row: 0,
          },
          {
            title: "给 H 重算权重",
            body: "这回 B 的证据更强。分母仍只加同一种基因。",
            math: "A 得 H = 10 × 1 / (1 + 4) = 2",
            row: 1,
          },
          {
            title: "用 B 核对总量",
            body: "本例没有背景或未覆盖面积，两种算法都应把 H 分完。",
            math: `H 总量　${a} + ${b} = 2 + 8 = 10`,
            row: 3,
          },
        ],
        explain:
          share === 50
            ? "若只核对总数，会漏掉 G 在 A 中的占比从 50% 变成了 80%。这个差别会传到依赖 G 的分型。"
            : `按面积给 B 的 G 和 H 各有 ${b} 个。无论怎么移边界，一个面积比例都无法同时给 A 分到 80% 的 G 和 20% 的 H。`,
      };
    },
    decision: {
      use: "边界可信、独占 bins 稀少时，先看按面积分的结果。有足够独占计数时再比较按基因分配。",
      tune: "先固定分割结果换分配规则，再小幅移动边界。分别记录每个 marker 的变化和分型翻转率。",
      failure:
        "若某基因两侧独占计数都为 0，比例无定义。单列缺失的分配量，再检查背景、配准与漏分的细胞。",
    },
    check: {
      prompt: "A 占 80% 面积时，两种方法都分给 A 8 个 G。它们对 H 也一致吗？",
      options: [
        "一致，H 和 G 的原始计数相同",
        "不一致，按面积得 8 个 H，按基因得 2 个 H",
        "不一致，按基因得 1 个 H",
      ],
      correct: 1,
      why: "跨界 bin 有 10 个 H。独占 bins 的 1 和 4 只用来算权重 1/5，于是 A 从跨界 bin 分到 2 个 H。",
    },
  };

  // One observed spot (G=2, H=0) and one fixed neighbor, connected in both directions.
  // Remove the common Poisson depth and factorial terms. Both probabilities stay positive.
  const crossEntropy = (p, q) => -p * Math.log(q) - (1 - p) * Math.log(1 - q);
  const cost = (p, beta) => {
    const data = 2 * crossEntropy(p, 0.8);
    const spatial = beta * (crossEntropy(p, 0.2) + crossEntropy(0.2, p));
    return { data, spatial, total: data + spatial };
  };
  const sthd = {
    id: "sthd",
    name: "STHD",
    year: "2025",
    question: "一个 spot 的计数和邻居意见相反，哪边会赢？",
    bio: "sc08",
    ai: "bio-gcn-propagation",
    keywords: [
      "spot",
      "cell typing",
      "spatial",
      "Visium HD",
      "邻居",
      "分型",
      "Poisson",
      "cross-entropy",
      "平滑",
      "beta",
    ],
    source: {
      title:
        "STHD: probabilistic cell typing of single spots in whole transcriptome spatial data with high definition",
      url: "https://doi.org/10.1186/s13059-025-03608-4",
      where: "Fig. 1a · Methods, pp. 16–18 · STHD algorithm",
      finding:
        "STHD 联合优化各 spot 的类型概率，邻域项能补充稀疏的计数信息。这里固定一个邻居，只比较两个候选分布。",
    },
    input:
      "中心 spot 检出 2 个 G、0 个 H。参考中 G 占 A 型表达的 80%，占 B 型的 20%。候选「偏 A」的 (A, B) 概率为 (0.8, 0.2)，「偏 B」为 (0.2, 0.8)。邻居固定偏 B。",
    control: {
      label: "邻域权重 β",
      min: 0,
      max: 2,
      step: 0.1,
      initial: 0.5,
      hint: "从 β = 0 开始，观察哪一项随 β 变大。总 loss 越小，候选越受模型支持。",
    },
    presets: [
      { label: "只看计数", value: 0 },
      { label: "强邻域", value: 1.5 },
    ],
    run(value) {
      const beta = Number(value.toFixed(1));
      const a = cost(0.8, beta);
      const b = cost(0.2, beta);
      const fmt = (n) => n.toFixed(3);
      const pair = (label, key) => ({
        label,
        a: +fmt(a[key]),
        b: +fmt(b[key]),
      });
      const gap = Math.abs(a.total - b.total);
      const winner = a.total < b.total ? "偏 A" : "偏 B";
      return {
        headline:
          gap < 1e-9
            ? "两组候选的总 loss 相同"
            : `「${winner}」的总 loss 低 ${fmt(gap)}`,
        metrics: [
          { label: "偏 A · 总 loss", value: fmt(a.total) },
          { label: "偏 B · 总 loss", value: fmt(b.total) },
        ],
        plot: {
          title: "两组候选的代价，越低越好",
          max: 7,
          unit: "loss",
          legend: ["偏 A", "偏 B"],
          rows: [
            pair("计数", "data"),
            pair("β × 邻域", "spatial"),
            pair("总 loss", "total"),
          ],
        },
        steps: [
          {
            title: "只看两个 G",
            body: "从 Poisson 代价中去掉两候选共有的常数，用候选概率加权。偏 B 时交换两个权重。",
            math: "−2(0.8 ln 0.8 + 0.2 ln 0.2) ≈ 1.001",
            row: 0,
          },
          {
            title: "把邻接边算两次",
            body: "偏 A 到邻居的 Cross-Entropy 是 −(0.8 ln 0.2 + 0.2 ln 0.8)。反方向恰好相同，偏 B 时两端分布一致。",
            math: "偏 A ≈ 2 × 1.332　偏 B ≈ 2 × 0.500",
            row: 1,
          },
          {
            title: "只给邻域项加权",
            body: "β 乘在两方向之和上。调整它不会改变中心的观测计数。",
            math: `偏 A　${beta} × 2.664 ≈ ${fmt(a.spatial)}　偏 B　${beta} × 1.001 ≈ ${fmt(b.spatial)}`,
            row: 1,
          },
          {
            title: "比较总 loss",
            body: "每组把计数项与加权邻域项相加，计算时保留全部小数。这个分界点只适用于当前数据与图。",
            math: `偏 A ${fmt(a.total)} ${gap < 1e-9 ? "=" : a.total < b.total ? "<" : ">"} ${fmt(b.total)} 偏 B`,
            row: 2,
          },
        ],
        explain:
          beta === 1
            ? "计数项给偏 A 的优势，刚好被邻域项抵消。两候选打平，不能据此断言这个 spot 两种细胞各占一半。"
            : beta < 1
              ? "G 在 A 型参考中更常见。当前邻域惩罚还不足以抵消这条证据。把 β 调到 1，再看两条总 loss。"
              : "邻居改变了候选的排序。若这条边跨过组织边界，增大 β 可能把小区域的真实差异抹掉。",
      };
    },
    decision: {
      use: "有匹配的 Single-cell 参考、spot 计数稀疏时，可借助邻域分型。输出是类型概率，无法直接给出细胞轮廓。",
      tune: "固定邻域和迭代预算，从 β = 0 开始，逐档比较计数拟合、邻域一致性和独立标注的边界。再单独调邻域范围。",
      failure:
        "小群体消失时，先去掉跨界边或减小 β。若 β = 0 也错，回查参考是否缺少该类型、计数深度是否足够。",
    },
    check: {
      prompt: "增大 β 后地图变得连贯，中心计数没有变。能由此判断分型更准确吗？",
      options: [
        "不能，需用独立边界或标注核对",
        "能，同类邻居更多就表示准确率提高",
        "能，β 会增加中心的测序深度",
      ],
      correct: 0,
      why: "邻域一致性本来就是优化目标。即使错误连接边界两侧，模型也可能画出更连贯的图。",
    },
  };

  const scdesign3 = {
    id: "scdesign3",
    name: "scDesign3",
    year: "2023",
    question: "每个基因的检出率都对，模拟数据就像真的吗？",
    bio: "sc12",
    ai: "model-evaluation",
    keywords: [
      "模拟",
      "联合分布",
      "相关性",
      "检出率",
      "共现",
      "copula",
      "marginal",
      "simulation",
      "benchmark",
      "Single-cell",
    ],
    source: {
      title:
        "scDesign3 generates realistic in silico data for multimodal single-cell and spatial omics",
      url: "https://doi.org/10.1038/s41587-023-01772-1",
      where: "Fig. 2d · Methods, PDF pp. 7–9 · Online 2023",
      finding:
        "scDesign3 用 copula 连接给定细胞状态和实验设计下的各个边缘分布。这里用二元表解释依赖关系，不拟合论文中的 copula。",
    },
    input:
      "同一状态的 100 个模拟细胞中，40 个检出 G，30 个检出 H。只记录检出（+）与未检出（−）。让两种信号落在不同的细胞组合里。",
    control: {
      label: "同时检出 G 和 H",
      min: 0,
      max: 30,
      step: 1,
      initial: 22,
      unit: " 个",
      hint: "固定两种基因各自的检出率。试着让当前表和独立基线的四组柱子全部重合。",
    },
    presets: [
      { label: "相互独立", value: 12 },
      { label: "从不共现", value: 0 },
    ],
    run(both) {
      const gOnly = 40 - both;
      const hOnly = 30 - both;
      const neither = 30 + both;
      const phi = (100 * both - 40 * 30) / Math.sqrt(40 * 60 * 30 * 70);
      const conditional = (100 * both) / 40;
      return {
        headline:
          both === 12
            ? "四格都与独立基线一致"
            : `比独立时${both > 12 ? "多" : "少"} ${Math.abs(both - 12)} 个双阳细胞`,
        metrics: [
          { label: "G+ 中 H+ 占比", value: `${conditional}%` },
          { label: "二元相关 φ", value: phi.toFixed(2) },
        ],
        plot: {
          title: "100 个细胞的四种检出组合",
          max: 60,
          unit: "cells",
          legend: ["独立基线", "当前组合"],
          rows: [
            { label: "G+ H+", a: 12, b: both },
            { label: "只检出 G", a: 28, b: gOnly },
            { label: "只检出 H", a: 18, b: hOnly },
            { label: "都未检出", a: 42, b: neither },
          ],
        },
        steps: [
          {
            title: "算独立时的共现数",
            body: "若检出 G 不改变检出 H 的概率，40 个 G+ 中也应有三成 H+。",
            math: "100 × 0.40 × 0.30 = 12",
            row: 0,
          },
          {
            title: "扣掉双阳细胞",
            body: "双阳细胞已经同时计入 G+ 和 H+。分别减一次，得到两种单阳细胞数。",
            math: `40 − ${both} = ${gOnly}　30 − ${both} = ${hOnly}`,
            row: 1,
          },
          {
            title: "补上都未检出的细胞",
            body: "四种组合互不重叠，总和必须为 100。双阳多一个，双阴也会多一个。",
            math: `100 − ${both} − ${gOnly} − ${hOnly} = ${neither}`,
            row: 3,
          },
          {
            title: "换个分母比较",
            body: `G+ 中的 H 检出率是 ${both}/40 = ${conditional}%，总体是 30%。用二元变量的 Pearson 相关 φ 衡量偏离独立的程度。`,
            math: `φ = (${both} − 12) / √(40 × 60 × 30 × 70 / 100²) ≈ ${phi.toFixed(2)}`,
            row: 0,
          },
        ],
        explain:
          both === 12
            ? "知道某个细胞检出了 G，仍有 30% 的机会检出 H。这张表恰好独立，有限样本中有小偏差也很常见。"
            : `H 的总体检出率仍是 30%，在 G+ 中却是 ${conditional}%。只检查单个基因会漏掉这种${both > 12 ? "正" : "负"}相关。共现本身不足以证明调控关系。`,
      };
    },
    decision: {
      use: "模拟数据适合检验方法在已知条件下的表现。若目标依赖共表达，还要核对同一细胞中的基因组合。",
      tune: "固定 cell type、批次和样本量，比较独立抽样与 Gaussian copula。检查零比例、分位数、成对相关和下游方法排名。",
      failure:
        "总体相关吻合但组内不符时，先按 cell type 和 donor 分层。只用训练 donor 拟合，再用留出的真实 donor 检查。",
    },
    check: {
      prompt:
        "若 30 个 H+ 全在 G+ 中，H 的总体检出率和 G+ 中的检出率各是多少？",
      options: ["30% 和 30%", "30% 和 100%", "30% 和 75%"],
      correct: 2,
      why: "总体分母为 100，G+ 分母为 40。30/40 = 75%。等于 100% 的是反过来的条件概率 P(G+ | H+)。",
    },
  };

  const omiclip = {
    id: "omiclip",
    name: "OmiCLIP · Loki PredEx",
    year: "2025",
    bio: "sp08",
    ai: "clip",
    question: "只看 H&E 预测基因表达，实测 RNA 该放在哪一步？",
    keywords: ["OmiCLIP", "Loki PredEx", "H&E", "空间表达预测", "跨模态验证"],
    source: {
      title:
        "A visual–omics foundation model to bridge histopathology with spatial transcriptomics",
      url: "https://doi.org/10.1038/s41592-025-02707-1",
      where: "Chen et al. · Fig. 1 · Methods, Loki PredEx, Eq. 16",
      finding:
        "Loki PredEx 用图像在训练集的转录组中找相似信息，按相似度加权预测验证 spot 的表达。原文使用十折交叉验证。这里另设一个留出患者的例子，只用一个基因检查预测误差。",
    },
    input:
      "留出患者的一个 spot。训练库 A、B 的同一基因表达为 2 和 8。新 H&E 图块与 A 的相似度固定为 0.60。新 spot 的实测表达 6 只留到评分时用。",
    control: {
      label: "与 B 的相似度",
      min: 0.2,
      max: 0.9,
      step: 0.05,
      initial: 0.5,
      hint: "观察相似度变化时哪一根柱子不动。真实分析不能根据测试误差来调相似度。",
    },
    presets: [
      { label: "两者并列", value: 0.6 },
      { label: "更像 B", value: 0.9 },
    ],
    run(x) {
      const w = Number(x.toFixed(2)),
        total = 0.6 + w,
        f = (n) => n.toFixed(2);
      const pred = (0.6 * 2 + w * 8) / total,
        error = Math.abs(6 - pred);
      return {
        headline: `预测比实测低 ${f(error)}，等权基线低 1`,
        metrics: [
          { label: "预测表达", value: f(pred) },
          { label: "绝对误差", value: f(error) },
        ],
        plot: {
          title: "同一个留出 spot 的表达",
          max: 8,
          unit: "",
          legend: ["实测", "预测"],
          rows: [
            { label: "等权基线", a: 6, b: 5 },
            { label: "PredEx", a: 6, b: +f(pred) },
          ],
        },
        steps: [
          {
            title: "先把新患者留出来",
            body: "训练库只放其他患者的配对图像和 RNA。先不看新 spot 的实测值，试一个不依赖相似度的等权预测。",
            math: "基线 = (2 + 8) ÷ 2 = 5",
            row: 0,
          },
          {
            title: "用图像查询两个参考",
            body: "把新图像和参考 RNA 分别编码，在共同空间比较它们。这里假设两项 Cosine Similarity 均为正值。",
            math: `B 的权重 = ${f(w)} ÷ ${f(total)} ≈ ${f((w / total) * 100)}%`,
            row: 1,
          },
          {
            title: "加权预测",
            body: "按相似度给训练参考的表达加权。这个权重描述参考怎样参与预测，不能解读为细胞比例。",
            math: `(0.60 × 2 + ${f(w)} × 8) ÷ ${f(total)} ≈ ${f(pred)}`,
            row: 1,
          },
          {
            title: "最后才打开实测值",
            body: "此时计算绝对误差。不能把这个 spot 的实测值回填到训练库或据此选参数。",
            math: `|6 − ${f(pred)}| ≈ ${f(error)}，基线误差 = 1`,
            row: 1,
          },
        ],
        explain:
          w === 0.6
            ? "当两个相似度相等时，预测和等权基线一样。试试 0.9，看误差能否降为 0。"
            : w < 0.6
              ? "此时更像低表达的 A，预测被拉低，反而比等权基线偏得更多。"
              : "此时更像高表达的 B，这个 spot 的误差变小。一个位置的变化还不能证明模型能泛化到新患者。",
      };
    },
    decision: {
      use: "有 Spatial 参考库，希望从 H&E 估算 spot 表达时使用。图像中看不见的状态可能无法区分，预测的位置也不等于单细胞边界。",
      tune: "先定要推广到新区域还是新患者。按相应单位分组留出，用验证组比较等权、最近邻与相似度加权，最后只在独立测试组评分。",
      failure:
        "相关性高却整体偏低时，按患者检查绝对误差和表达尺度。若相似度含负值，检查权重和是否接近零。",
    },
    check: {
      prompt: "随机拆分 spot 的误差很低，但换患者就变差。下一步应优先做什么？",
      options: [
        "按患者分组重做训练和评估",
        "按测试患者的实测表达选择权重",
        "把所有相邻 spot 都放到训练库",
      ],
      correct: 0,
      why: "同一切片的相邻位置可能相似。按患者分组可以检验跨患者泛化。只有完成拟合与模型选择后，才用独立测试组作最终评价。",
    },
  };
  window.BIOCS_PAPERS = [enact, sthd, scdesign3, omiclip];
})();
