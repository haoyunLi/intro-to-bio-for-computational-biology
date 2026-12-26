window.BIOCS_PAIRS = {
  boundary: {
    name: "Mesmer",
    title:
      "Whole-cell segmentation of tissue images with human-level performance using large-scale data annotation and deep learning",
    url: "https://doi.org/10.1038/s41587-021-01094-0",
    where: "TissueNet · 配对核与完整细胞标注 · Fig. 2",
    contrast:
      "CSGO 针对 H&E 构造核与膜线索。Mesmer 采用核通道与膜或细胞质信号。即使输出都称为 cell mask，输入证据和验证域也不同。",
    prompt: "假设你有两个细胞，能用哪种标注检验细胞质的分界？",
    options: [
      {
        label: "只标了核",
        math: "2 / 2 个核正确　·　边界未知",
        why: "即使两个核都命中，核外区域仍可能交换。不能把核命中率填进 whole-cell 评价栏。",
      },
      {
        label: "另有完整实例",
        math: "A 的参考 6 列，预测 5 列 → IoU = 5 / 6",
        why: "在这个左侧对齐的例子里，交集 5 列、并集 6 列。实际数据先确认配准和匹配，报告拆分、合并及未匹配实例。",
      },
    ],
    lesson: "sp03",
  },
  enact: {
    name: "Bin2cell",
    title: "Bin2cell reconstructs cells from high resolution Visium HD data",
    url: "https://doi.org/10.1093/bioinformatics/btae546",
    where: "Fig. 1a · §2.3",
    contrast:
      "ENACT 可以把一个 bin 的计数分给多个细胞。Bin2cell 从核标签向外扩张，每个 bin 至多归给一个细胞。",
    prompt:
      "假设边界 bin 距 A、B 的最近核标签都为 2 格。目标、A、B 的 PC1 值分别是 3、0、4。扩张半径从 1 格调到 2 格，目标会平分吗？",
    options: [
      {
        label: "扩张 1 格",
        math: "最近距离 2 格 > 半径 1 格 → 未分配",
        why: "每格宽 2 μm。只扩张 2 μm，两个核都够不到它。即使它的表达很像 B，这一步也不会把它交给 B。",
      },
      {
        label: "扩张 2 格",
        math: "PC1 距离　A |3 − 0| = 3，B |3 − 4| = 1 → B",
        why: "两个核都够得到且等距，才用 PCA 表达距离打破平局。示例只看第一主成分，整格归 B。推断出的边界仍需图像核实。",
      },
    ],
    lesson: "sc09",
  },
  sthd: {
    name: "Cellpose",
    title: "Cellpose: a generalist algorithm for cellular segmentation",
    url: "https://doi.org/10.1038/s41592-020-01018-x",
    where: "Fig. 1a–f · Fig. 4d–e",
    contrast:
      "STHD 判断一个位置属于哪种 cell type。原版 Cellpose 让前景像素沿预测的 flow 移动，按汇聚位置分出细胞实例。",
    prompt:
      "假设相邻两个细胞各占 3 个像素。6 个前景像素全对，能保证分出两个细胞吗？用 IoU ≥ 0.75 判断单个细胞是否匹配。",
    options: [
      {
        label: "两个汇聚点",
        math: "→ ● ←　→ ● ←　每个 IoU = 3/3 = 1",
        why: "每组三个像素各自汇聚，恰好对应两个真实细胞。前景 Dice = 1，两个实例都匹配。",
      },
      {
        label: "一个汇聚点",
        math: "→ → ● ← ← ←　每个 IoU = 3/6 = 0.5",
        why: "六个像素被合成一个实例。前景 Dice 仍为 1，但与任一真实细胞的重叠都没过阈值。检查相邻细胞有没有被合并，要看实例匹配。",
      },
    ],
    lesson: "sp03",
  },
  scdesign3: {
    name: "CellPhoneDB",
    title:
      "CellPhoneDB: inferring cell–cell communication from combined expression of multi-subunit ligand–receptor complexes",
    url: "https://doi.org/10.1038/s41596-020-0292-x",
    where: "Fig. 2b–d · 2020 protocol",
    contrast:
      "scDesign3 能模拟基因间的依赖关系。CellPhoneDB 先算每个受体亚基的群平均表达，再取最小值代表复合物。",
    prompt:
      "假设两个接收细胞的亚基 R1 表达为 [10, 0]。把 R2 的 10 从第一个细胞移到第二个，复合物的表达估计会变吗？",
    options: [
      {
        label: "R2 = [10, 0]",
        math: "min(5, 5) = 5　共同检出 1/2",
        why: "两个亚基在群内的平均表达都是 10 ÷ 2 = 5。第一个细胞同时检出两种 RNA，但这还不能证明受体蛋白已组装。",
      },
      {
        label: "R2 = [0, 10]",
        math: "min(5, 5) = 5　共同检出 0/2",
        why: "各亚基仍有一半细胞检出，两个亚基却出现在不同细胞。群均值掩盖了这个差别。这里仅示范表达汇总，完整的置换检验评估细胞群特异性。",
      },
    ],
    lesson: "rb07",
  },
  omiclip: {
    name: "PathLUPI",
    title:
      "Genome-anchored foundation model embeddings improve molecular prediction from histology images",
    url: "https://doi.org/10.1038/s41467-026-78947-2",
    where:
      "Jin et al. · Fig. 1B · Methods, Multi-level alignment and Inference",
    contrast:
      "PredEx 查询时需要训练参考库。PathLUPI 在训练时用配对的 bulk RNA 和全切片图像（WSI），推理只运行图像分支。前者预测 spot 表达，后者面向病例级任务。",
    prompt:
      "同一病例有两个图块，取一个图像特征分量 [1, 6]。某条通路的 Attention 权重在图像分支为 [0.6, 0.4]，在图像加 RNA 的分支为 [0.75, 0.25]。去掉 RNA 后还能算什么？",
    options: [
      {
        label: "训练 · 双分支",
        math: "|0.60 − 0.75| + |0.40 − 0.25| = 0.30",
        why: "训练时用真实通路信息指导图像分支。这是单行 Attention 的 L1 对齐损失，完整训练还包括基因重建、表示对齐和任务损失。",
      },
      {
        label: "推理 · 只有图像",
        math: "0.6 × 1 + 0.4 × 6 = 3",
        why: "图像分支自己产生查询和权重。这里的 3 是加权后的图像特征分量，还要经过池化和任务头才能得到病例预测。不能把它解读成某个基因的实测表达。",
      },
    ],
    lesson: "s08",
  },
};
