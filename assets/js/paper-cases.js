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
    practice: {
      clue: "把 G 的 4∶1 和 H 的 1∶4 分开看。一个面积比例能同时满足两种分配吗？",
      see: 2,
      tasks: [
        {
          prompt: "让按面积和按基因分配给 A 的 G 相同。",
          answer: 80,
          step: 1,
          hint: "看 A 的 G。基因权重是 4 / (4 + 1)，面积决定另一条柱子的长度。",
          why: "面积达到 80% 时，两种方法都给 A 8 个 G。再看 H，两个估计相差 6。",
        },
        {
          prompt: "让 A 得到的 G + H 总数相同，但两个基因的分配都不同。",
          answer: 50,
          step: 3,
          hint: "按基因分配给 A 共 8 + 2 个。按面积给 A 的总数是 20 × 面积比例。",
          why: "各给 A 10 个总计数，一种是 5 G + 5 H，另一种是 8 G + 2 H。总数相同仍可能改变 marker 比例。",
        },
      ],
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
    practice: {
      clue: "分别检查第 1 步的中心项和第 3 步的邻域项。哪一项提供了独立验证标签？",
      see: 2,
      tasks: [
        {
          prompt: "找到让偏 A 和偏 B 两种总 loss 打平的 β。",
          answer: 1,
          step: 3,
          hint: "一项偏向中心，一项偏向邻域。找两种偏好的差距刚好抵消的那一格。",
          why: "这里两项的差距大小相同、方向相反。β = 1 时相互抵消，这是这个例子的对称性。",
        },
        {
          prompt: "从 0 开始，哪一格第一次让偏 B 的总 loss 严格更低？",
          answer: 1.1,
          step: 3,
          hint: "看两项相等的地方，再增加最小的一格。打平还不算偏 B。",
          why: "β = 1.1 是这个滑块上第一个超过 1 的刻度。中心没有变化，邻域却改变了胜负。",
        },
      ],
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
    practice: {
      clue: "先圈出 G+ 的 40 个，再圈所有 100 个。两个比率的分子和分母各是什么？",
      see: 1,
      tasks: [
        {
          prompt: "固定两种边际检出率，让二元相关 φ 恰好为 0。",
          answer: 12,
          step: 0,
          hint: "独立时，100 个 cell 中同时检出的期望数是两个检出率的乘积再乘 100。",
          why: "共同检出 12 个时，12 / 40 = 30%，与总体 H+ 占比相同。这个二元表与独立分布吻合。",
        },
        {
          prompt: "让 G+ 中一半也是 H+，同时保持总体 H+ 为 30%。",
          answer: 20,
          step: 1,
          hint: "分母是 40 个 G+，再检查剩下的 H+ 都落在哪一格。",
          why: "共同检出 20 个，另有 10 个只检出 H。总体仍有 30 个 H+，但条件检出率升至 50%。",
        },
      ],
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
    practice: {
      clue: "相邻 spot 可能共享患者和组织信息。测试误差是否来自没见过的患者，要检查哪一层的划分？",
      see: 3,
      tasks: [
        {
          prompt: "让加权预测与等权基线完全相同。",
          answer: 0.6,
          step: 1,
          hint: "基线把 A 与 B 各算一半。相似度归一化后，哪种情形给它们相等的权重？",
          why: "同为 0.60 时两项各占一半。两种预测都是 5，都比留出值 6 少 1。",
        },
        {
          prompt: "在可选范围内，把绝对误差降到 0.40。",
          answer: 0.9,
          step: 3,
          hint: "留出值是 6，预测还偏低。哪一个参考值更高，怎样能把它的权重调大？",
          why: "B 占 60% 时得到 5.60，误差为 0.40。用已知答案倒推是练习，正式评估应在接触测试标签前冻结设置。",
        },
      ],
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
  const columns = (window.BIOCS_BOUNDARY_G = [
    0, 1, 0, 1, 1, 3, 2, 0, 1, 1, 1, 1,
  ]);
  const boundary = {
    id: "boundary",
    name: "CSGO",
    year: "2025",
    bio: "sp03",
    ai: "segmentation-task-metrics",
    keywords: ["whole-cell segmentation", "H&E", "CSGO", "Mesmer", "细胞边界"],
    question: "边界只移动一列，多少个 transcript 会换 cell？",
    source: {
      title: "Cell Segmentation With Globally Optimized Boundaries (CSGO)",
      url: "https://doi.org/10.1016/j.labinv.2024.102184",
      where: "Fig. 1 · Nuclei、membrane 与 watershed",
      finding:
        "CSGO 从 H&E 提取核与膜线索，交给 watershed 划分实例。核提供起点，膜预测帮助决定在哪里停止。这个演示只移动最终边界，用合成计数检查下游敏感性。",
    },
    input:
      "A 在左，B 在右。黑框是核，每个圆点是一个 G transcript。参考在第 6 列后，预测由竖实线决定。圆点只用于事后查错。",
    control: {
      label: "A 占左侧几列",
      min: 3,
      max: 9,
      step: 1,
      initial: 5,
      unit: " 列",
      hint: "先固定第 5 列，再换到第 7 列。两次都只差一列，穿过的圆点一样多吗？",
    },
    presets: [
      { label: "参考边界", value: 6 },
      { label: "右移一列", value: 7 },
    ],
    run(cut) {
      const a = columns.slice(0, cut).reduce((s, n) => s + n, 0),
        b = 12 - a,
        delta = a - 6,
        moved = Math.abs(delta);
      const swept = columns.slice(Math.min(cut, 6), Math.max(cut, 6));
      return {
        headline: moved
          ? "有 " +
            moved +
            " 个 G 从 " +
            (delta > 0 ? "B 换到 A" : "A 换到 B") +
            "，总量仍是 12"
          : "与参考一致，A 和 B 各有 6 个 G",
        metrics: [
          { label: "Cell A · G", value: String(a) },
          { label: "Cell B · G", value: String(b) },
        ],
        plot: {
          title: "把 G 写入两行表达矩阵",
          unit: "counts",
          max: 12,
          legend: ["参考边界", "预测边界"],
          rows: [
            { label: "Cell A", a: 6, b: a },
            { label: "Cell B", a: 6, b: b },
          ],
        },
        steps: [
          {
            title: "固定同一批 transcript",
            body: "参考边界左侧是前 6 列。把每列的 G 计数相加，得到参考矩阵中 A 的一行。",
            math: "A　0 + 1 + 0 + 1 + 1 + 3 = 6",
            row: 0,
          },
          {
            title: "数边界扫过的点",
            body: "改变边界，只重分配经过的列。核位置和 RNA 坐标都没变。",
            math: swept.length
              ? "经过 " +
                swept.length +
                " 列　" +
                swept.join(" + ") +
                " = " +
                moved +
                " 个 G"
              : "边界重合，重分配 0 个 G",
            row: 0,
          },
          {
            title: "同一批点，一增一减",
            body: "按列整体分配。转出去的每个 G 必须在另一行出现一次。",
            math:
              "A = 6 " +
              (delta >= 0 ? "+" : "−") +
              " " +
              moved +
              " = " +
              a +
              "　B = 12 − " +
              a +
              " = " +
              b,
            row: 1,
          },
          {
            title: "查守恒，再查错配",
            body: "这里的边界只朝一个方向移动，所有 G 都有归属。两行误差相加会算两遍，所以除以 2。若两边各错换 1 个 G，两行计数都不变，这个公式只能看出净转移。",
            math: "(|" + a + " − 6| + |" + b + " − 6|) / 2 = " + moved,
            row: 1,
          },
        ],
        explain:
          cut === 6
            ? "两侧都是 6。若边界左右各偏一列，哪边会吞入更多 G？"
            : "参考左邻列有 3 个 G，右邻列只有 2 个。一样大的几何位移可以改变不同数量的 transcript。只有面积误差还不能推断表达偏差。",
      };
    },
    decision: {
      use: "需要把 transcript 汇总成 cell × gene 时，先确认有坐标一致的实例边界。只有核时，给核扩张保留单独的基线名称。",
      tune: "固定核和坐标系，先按物理距离做向内与向外扰动。分开汇报边界附近和内部的计数变化，并记录待定与背景比例。",
      failure:
        "总数没变仍可能串到邻居。查配准偏移、相邻细胞的交界处和独立标注。不要用参与画边界的同一组 marker 单独证明归属正确。",
    },
    practice: {
      clue: "比较第 6 列和第 7 列分别有几个点。相同的面积变化是否意味着相同的转移量？",
      see: 1,
      tasks: [
        {
          prompt: "只移动一列，让 A 丢掉 3 个 G。",
          answer: 5,
          step: 1,
          hint: "缩小 A，先看参考线左边紧挨着的那一列。",
          why: "第 6 列有 3 个 G。分界改在第 5 列后，A 从 6 变成 3，B 从 6 变成 9。",
        },
        {
          prompt: "向右移动，找到第一处让 A 恰好有 8 个 G 的边界。",
          answer: 7,
          step: 2,
          hint: "A 原有 6 个。逐列扩张，注意有的列一个点也没有。",
          why: "第 7 列增加 2 个，第 8 列增加 0 个。两处读数都是 8，但第 7 列是第一次达到。计数相同也无法证明几何边界相同。",
        },
      ],
    },
    check: {
      prompt:
        "预测边界落在第 7 或第 8 列后，A 都有 8 个 G。能选定更准确的边界吗？",
      options: [
        "仅凭 G 不能，需要独立边界证据",
        "两张 mask 一定完全相同",
        "总数守恒就说明两个结果都正确",
      ],
      correct: 0,
      why: "第 8 列没有 G，越过它不会改变这一个基因的计数。独立实例标注或留出的膜信号能进一步约束边界。",
    },
  };
  window.BIOCS_PAPERS = [enact, sthd, scdesign3, omiclip, boundary];
})();
