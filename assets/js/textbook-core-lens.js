/* Fill data bridges for core chapters added after the initial lens inventory. */
(() => {
  const details = {
    x01:['ATAC-seq 观察一段 DNA 的可及性，组蛋白修饰和 DNA 缠绕状态各有不同的测量方式。','对齐同一参考基因组上的区间，按独立样本和细胞类型比较信号。','平均信号升高也可能来自细胞比例改变，不能单凭峰高判断附近基因的转录。'],
    x02:['复制叉的速度看单位时间内前进的距离。区间覆盖量则会随 DNA 副本数变化。','先区分每个细胞的 DNA 份数、样本合计份数和测序读段数，再核对细胞周期组成。','早复制区间的信号偏高，既不能直接证明复制叉更快，也不能单独证明存在稳定扩增。'],
    x04:['DNA damage marker、修复产物和测序 variant 分别对应不同阶段。','把损伤发生、修复、保留下来的 mutation 与采样时间分开。','看到 mutation 不足以判定是哪条 repair pathway 失败。'],
    x05:['先看读数来自结合在 DNA 上的聚合酶、正在合成的 RNA，还是取样时积累的 RNA。','对齐基因、转录方向、转录本和取样时间。每个细胞有多少条 RNA，与每个细胞每分钟新合成多少条，单位不同。','跨过 A–B 接头的读段支持这处剪接。它无法告诉你整条 RNA 何时完成，也不能单独给出合成速率。'],
    x06:['先区分区域 E 的可及性、某个 TF 在 E 附近的占据信号，以及 X 和 Y 的 RNA 读数。','在同一种细胞、同一位供体内，把同一个基因在两个条件下的读数相除。两个供体得到两个比值。','X 离 E 更近，Y 在两位供体中都降到原来的一半。结果支持 Y 是候选靶基因，仍不足以认定某个 TF 直接调控了 Y。'],
    x08:['基因总计数把不同版本合在一起。A–B 和 A–C 的跨接头读段，分别支持保留和跳过 B。','按样本和剪接事件保留两种计数及对应的有效长度。比较转录本丰度估计时，还要对齐 Transcript ID 和注释版本。','PSI 估计这个事件中保留 B 的比例。它不告诉我们每个细胞有几条完整转录本，也不能直接推断蛋白活性。'],
    x09:['Pedigree 记录家庭关系、genotype 和 phenotype。','计算 Bayes 概率前写清先验频率、检测准确度和纳入方式。','一户家系的观察比例不是一般人群 penetrance；概率也非确定诊断。'],
    x10:['家系和 long-read/linked-read 数据可帮助判定 allele 位于哪条 homolog。','单个位点 GT、跨位点 haplotype 与群体 LD 是不同数据层。','两个杂合位点不自动告诉你它们是 cis 还是 trans。'],
    x14:['Tumor sequencing 给 ALT/REF reads，CNV assay 给 copy-number 估计。','在 case、sample、locus 层对齐 VAF、purity、total/minor CN 和 depth。','VAF 是 read 比例，不是 mutation cell fraction；多个参数可给同一 VAF。'],
    x15:['Repeat annotation、copy number 和比较基因组显示 mobile element 或 duplication 痕迹。','read 是否多重比对及 genome build 会改变重复区域的调用。','相似序列未必是近期移动；gene copy 增多也不保证新功能。'],
    e01:['化石、解剖与 DNA sequence 是重建共同历史的不同证据。','对齐的是 homologous feature 或 ortholog，而非只看同名标签。','相似功能可能独立出现；单一 gene tree 也不总等于 species tree。'],
    e03:['多代群体样本记录 allele count 的变化。','分母是采样个体的 allele copies，而非单份 DNA 的 reads。','频率变化可由选择、漂变、迁移和采样偏差等多种机制造成。'],
    h01:['体温、glucose 或 osmolarity 的时间序列可显示调节结果。','按 person、时间、环境与干预记录，不只保留平均值。','数值稳定可能来自持续的主动调节，并非系统没有活动。'],
    l01:['binding assay 测 ligand–receptor 接触，下游 assay 测功能响应。','同一条件下分别记录 ligand 浓度、occupancy、时间与 response。','结合不等于激活；receptor 存在也不等于通路正在运行。'],
    l04:['phospho-protein、转录 reporter 与 cell phenotype 观察 pathway 不同层。','JAK–STAT、TGF-β、Wnt 和 Notch 的输入与时间不能混成同一“活性”列。','一个 pathway marker 上升不证明它是最终 phenotype 的唯一原因。'],
    v01:['单细胞 RNA 与 lineage tracing 分别观察 cell state 和来源。','一个 cell type label 是分类；追踪分化需记录祖先与时间。','两个 cell 的 RNA 不同不自动说明它们的 genome 不同。'],
    i01:['屏障完整性、PAMP sensing 和 cytokine 各有独立 assay。','保留组织位置、刺激、时间及 cell 来源。','炎症 signal 高不能单独指出 pathogen，也不等于保护一定有效。'],
    i03:['HLA peptide、TCR 结合与 T-cell killing 分别处于证据链三段。','匹配 antigen、HLA allele、cell type 和实验时间。','预测 peptide–HLA 结合不等于实际呈递，更不等于杀伤。'],
    i04:['B-cell receptor sequence、antibody titer 与中和试验测不同能力。','按 donor、clone、antigen 与采样时间对齐。','antibody 能结合 antigen 不等于它能中和感染或保护患者。'],
    i05:['耐受、记忆和肿瘤免疫需不同时间点和功能读数。','把 antigen、反复暴露、T/B-cell clone 和临床状态分列。','观察到记忆 cell 不自动说明有保护；免疫活跃也可伴组织损伤。'],
    a01:['同一个 X ⇌ Y 反应中，换一组浓度可能让净方向反过来。只降低能垒会让两个方向都加速。','对齐条件和区室。浓度按单位体积计，ΔG 按每摩尔反应计，通量则要看单位时间内通过多少物质。','即使 RNA 增多，仍然不能据此判断净方向、反应速度或 ATP 消耗量。'],
    a02:['同一时刻的 NADH/NAD⁺ 比值反映载体状态。耗氧速率和同位素标记随时间的变化提供另外两种证据。','库存用 nmol，通量用 nmol/min，标记比例用百分数。比较前对齐细胞数量、时间和区室。','NADH 多可能来自生成快，也可能来自使用慢。仅凭它的量不能推算呼吸链传递电子的速度或 ATP 产量。'],
    a03:['葡萄糖和乳酸的浓度反映状态，乳酸中带标记的碳帮助追踪碳的来源。','分开记录浓度、标记比例和单位时间内通过的量。注明组织、细胞数量、培养条件与时间。','乳酸增加也可能因为清除变慢。有氧时，细胞同样可以形成乳酸。'],
    a05:['氧耗、ATP 和 TCA metabolite assay 测呼吸的不同环节。','OCR 是速率，代谢物 abundance 是库存，不能互换。','氧耗高不保证所有 ATP 都来自 oxidative phosphorylation。'],
    w01:['balance、pipette 和 standard curve 把材料量转换成记录数字。','每个数要带 unit、dilution factor、instrument 和 calibration。','小数位多不等于准确；technical replicate 也不能代替 biological replicate。'],
    w02:['pH 读数和 positive/negative/vehicle controls 检查实验环境与背景。','对照与 treatment 应来自可比较 sample 和相同流程。','没有合适对照时，signal 变化不一定来自目标处理。'],
    w03:['gel、colony PCR 与 Sanger read 依次检查构建的不同层。','保留 plasmid map、insert 方向、junction 和完整 sequence。','长出抗药 colony 或出现正确大小 band，不等于构建完全正确。'],
    w04:['RNA quality、Cq 曲线与 no-RT/no-template controls 检查 qPCR 各步。','按 biological sample 汇总；reference gene 和扩增效率要验证。','Cq 相差 1 仅在效率等条件合适时才近似两倍。'],
    w05:['gel band 和 antibody signal 是提取、上样、转膜与曝光后的结果。','记录 lane、分子量、曝光时间、loading control 和独立实验。','band 更黑不自动等于 protein 更多；饱和与抗体特异性会影响解释。'],
    w06:['显微图把 label 和光学系统输出为 pixels，再由分割变成 cell 表。','记录 pixel size、通道、曝光、field 和 biological sample。','两个亮点重叠不直接证明两种 protein 物理结合。'],
    w07:['培养皿读数来自在特定 media、密度与 passage 下的 cell model。','保留 cell line 身份、污染检查、transfection efficiency 与 plate/day。','同名 cell line 不保证状态一致；体外响应不能直接代表组织内响应。'],
    w09:['dose–response 与 knockout/rescue assay 检验候选因果路线。','把剂量、时间、guide、control 和独立模型都保留下来。','相关性或单一干预有效，尚不能证明特异性或患者疗效。']
  };
  const chapters = window.BIOCS_BOOK.flatMap(course => course.chapters);
  for (const [id, [signal, unit, limit]] of Object.entries(details)) {
    const chapter = chapters.find(item => item.id === id);
    if (!chapter) throw new Error(`Unknown chapter for core data lens: ${id}`);
    if (window.BIOCS_DATA_LENS[id]) throw new Error(`Duplicate data lens: ${id}`);
    const keys = id === 'x01' ? ['encodeATAC','accessReview']
      : id === 'x02' ? ['forkMechanism','phaseCopies']
      : id === 'x05' ? ['ncbiDnaToRna','velocityLimits']
      : id === 'x06' ? ['tfOccupancy','rbABC']
      : id === 'a03' ? ['lactateShuttle','tracingFlux']
      : id === 'a02' ? ['redoxCouples','tracingFlux']
      : id === 'a01' ? ['parkFlux','cellCatalysis']
      : id === 'x08' ? ['rmatsOfficial','singleCellIsoforms']
      : [...new Set(chapter.sections.flatMap(section => section[2] || []))].slice(0, 2);
    window.BIOCS_DATA_LENS[id] = [signal, unit, limit, keys, null];
  }
})();
