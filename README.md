# Bio/CS · 从代码到细胞

**在线网站：[点击打开 Bio/CS 生物学习网站](https://haoyunli.github.io/intro-to-bio-for-computational-biology/)**

一个面向**没有系统生物学背景**的计算研究者的学习网站。核心目标是先建立可以推理的 biology mental model，再把模型接到真实项目里的材料、实验、行列、单位、分母、ID 关系和 inference boundary。主教材现有 **24 门课、245 章、1089 个教学小节、364 个去重来源条目**。解释使用 Chinese，biological technical terms 统一使用 English。全站以 [UIUC 2026–2027 MCB BSLAS](https://catalog.illinois.edu/undergraduate/las/molecular-cellular-biology-bslas/) 的先修结构为骨架：共同生物基础 → MCB 250/251 Molecular Genetics → MCB 252/253 Cells, Tissues & Development → MCB 354 Biochemical Basis → advanced MCB / research；再用 [IB BSLAS](https://catalog.illinois.edu/undergraduate/las/integrative-biology-bslas/) 的 non-plant organismal core 与 [MCB + Data Science](https://catalog.illinois.edu/undergraduate/las/molecular-cellular-biology-data-science-bslas/) 补全完整 organism 和计算项目视角。

内容重点为 24 章 **Molecular Genetics**、8 章 **Cell Signaling**、10 章 **Metabolism & Metabolomics** 和 10 章 **Immunology**。本轮再按 UIUC laboratory 与 advanced-course 结构加入 10 章 **Experimental Cell & Molecular Biology**、7 章 **Structural Biology & Biophysics**、8 章 **Infection, Virology & Pharmacology**、6 章 **Organismal Biology & Behavior**。本科广度还覆盖 evolution、microbiology、physiology、development、neuroscience 和 ecology；按当前学习目标不纳入 Plant Biology。

`index.html` 是唯一课程导航：先显示 **13 个连续单元、78 个先修顺序核对过的核心步骤**，每个单元末尾再给一个“换成自己的数据”的迁移问题；Deep Genetics、Immune × Metabolism 与 MCB + Data Science 是选读主题，UIUC 五阶段课程对照与完整 245 章目录是参考层。旧 `uiuc-path.html` 只负责保留旧链接并重定向到首页。教材侧栏默认显示同一条主线，“下一步”沿主线移动；全部 245 章都保留在可展开目录和搜索中，旧进度不丢失。`glossary.html` 提供可搜索的 779 个 English terms；**全部 779 个**都有简明释义、具体例子、常见误区及相关章节，其中 93 个核心概念默认先展示。正文首次遇到的关键术语可直接点开解释。每章增加 zero-background map，先拆清 object、mechanism、evidence 与 inference boundary；167 个拓展章节现有各章专属的逐步例题，全部 245 章都给出 assay signal、data unit 与 inference boundary 的桥接卡。`project-lab.html` 先用 fictional composite patient 的四个 longitudinal specimens，把 Genetics、raw assay、signaling dynamics、tumor immunity、metabolism 与 claim building 串成一条证据链；最后用“自己的项目”工作页把 biological question、sample、assay、数值分母、analysis design、有限结论和替代解释写成一个可检查的草稿。方法提示还包括 spatial bin-to-cell、pseudobulk pathway age 与 methylation age 三类分析场景，用来练习独立单位、原始测量、数据泄漏和结论边界，不代表本站知道读者当前的真实数据。这个检查只验证结构是否覆盖关键问题，不会替读者判定科学正确性，也不上传真实数据。`genetics-lab.html` 提供 chromatin/TF/enhancer contact、purity/CNV/CCF→VAF 和 signaling dynamics 三个可操作因果模型；`motion-lab.html` 只保留 **16 个有明确机制状态变化的原创图解、79 个步骤**。

零基础段包括测量信号与生物对象、DNA/RNA、数量/浓度/通量、物理尺度、基因结构、蛋白结构、酶动力学、复制叉、细胞周期、实验对照、PCR/RT-qPCR、遗传概率、单倍型、Hardy–Weinberg 和肿瘤纯度下的 VAF。B01–B05 与 G01–G06 另加 11 个“先猜再揭示”数据对象/分母练习。具体增补和后续缺口见 [`coverage-audit.md`](coverage-audit.md)。

## 本地预览

全站现有 15 个 HTML 页面、245 章教材与 12 课复习。教材侧栏默认按 13 个连续单元分组，课程对照和拓展章节按需展开；每章标明所在 UIUC 阶段，并提供 intuition、English term anchors、zero-background map、worked example、understanding check 与 sources。

建议用本地 HTTP 服务打开 `index.html`；真实队列页通过 `fetch` 读取随站点保存的 JSON 快照，直接以 `file://` 打开会被浏览器拦截。可在本目录运行：

```bash
npx serve .
```

网站是纯静态 HTML/CSS/JavaScript，没有构建步骤或第三方运行时依赖。原有内容保存在 `textbook-part-*.js`，本科广度、Molecular Genetics 和直觉入口分别保存在 `textbook-undergrad-*.js`、`textbook-genetics-deep.js` 与 `textbook-intuition.js`。

## 发布到 GitHub Pages

1. 新建 GitHub 仓库，将此目录中的文件复制到仓库根目录并提交。
2. 在仓库 **Settings → Pages → Build and deployment** 选择 **Deploy from a branch**。
3. 选择 `main` 分支和 `/ (root)`，保存。
4. 等待 GitHub 提供网站地址；访问页面并检查导航和外部资料链接。

如果你希望把这些文件保留在仓库的 `docs/` 文件夹，也可以在第 3 步选择 `/docs`。所有站内资源使用相对路径，两种方式都适用。

## 内容与来源

- 系统教材按知识依赖排成 24 门课、245 章。原有 chemistry、cell biology、cancer、omics、TCGA、spatial biology 和 sequencing 路线完整保留；Genetics、Metabolism、Immunology、laboratory reasoning、biophysics、infection/pharmacology 与 organismal behavior 做了重点加深。全章使用“intuition → object/scale → mechanism → evidence → project use → inference boundary”的读法。
- Data Lab 使用虚构的教学数据，交互展示 case/sample join、raw count/CPM、VCF/BED 坐标、tile/患者级拆分、SBS 循环、三条 FASTQ read 的质量/比对/计数路径、五种表达尺度、四种缺失状态，以及 nucleus-only、5 µm-style、过度扩张和配准偏移下的空间细胞分割误差。每种表达尺度都显示数值含义、适用问题、不能直接回答的问题和下一步；分割练习逐点列出 true assignment → observed assignment。每个练习都链接官方格式或方法文档。
- Foundations Lab 的序列和数字是虚构教学模型；它展示改变序列、细胞组成和文库深度如何改变可观察值。页面写明模型假设、零值与证据边界，并链接原始论文或官方文档。
- 机制图解只在章节拥有专属 causal process 时出现：复制、转录、剪接、翻译、细胞周期、受体信号、膜运输、enhancer、测序、read→count、归一化、bulk 混合、spatial binning、细胞分割、cohort join 和数据泄漏。播放器仍提供播放/暂停、逐步查看和 reduced-motion；没有专属机制图的章节不再出现泛化装饰动效。
- 真实文件练习选用 [NCI GDC 公开文件 UUID `ead53b27-6ad9-4b96-b5d4-0d4f06fb2d13`](https://api.gdc.cancer.gov/files/ead53b27-6ad9-4b96-b5d4-0d4f06fb2d13?expand=cases,cases.samples,analysis)。站内仅附九行非连续真实摘录与精简元数据快照；完整文件由 GDC 提供。下载内容的 MD5 与 API 记录一致（`0948d5b1ea684cd62a6ec7dafbeda026`）。此页训练单文件语义，不声称一份文件可完成组间比较。
- 真实队列练习先展示 2026-09-21 通过 GDC API 查询得到的 TCGA-BRCA 公开 STAR Counts 库存：1,231 个文件、1,226 个样本、1,095 个病例，其中 113 个病例在当前元数据中同时有 Primary Tumor 与 Solid Tissue Normal；113 还不是经过唯一文件选择、QC 与排除规则的最终分析配对数。页面区分人类可读的 `case.submitter_id` 与 GDC UUID `case_id`，再用 UUID 把 2 个示例病例的临床表与 4 个已核验 assay 文件连接，并逐例说明 `vital_status`、随访时间与右删失。四份完整 TSV 的 file size 与 MD5 均经下载核验；[站内快照](data/gdc-tcga-brca-paired-star-counts-snapshot.json)保存 API 筛选条件、查询时间、聚合数、临床字段、文件元数据和每份文件 4 个真实基因行。两病例子集只用于逐行核验，不支持统计、因果或临床推断。
- 12 课快速复习仍从 Genetics、DNA、染色体、遗传、变异进入 Central Dogma、细胞、实验、组学和 TCGA。第 6 课逐步推演转录、RNA 加工、密码子翻译、变异后果与组学读数；第 8 课补充细胞器、细胞周期和信号通路。完成进度只保存在当前浏览器。
- 学习路径中的课程映射链接 UIUC 官方来源；详细课程的 technical terms 和本章来源直接链接到维护机构。
- 页面中的科学图、矩阵与细胞对比图均为本站绘制的教学示意，并在相关图注或正文标明参考资料；没有复制外部图像。
- 数据集介绍来自维护机构的官方文档。研究前请核对当前数据 release、权限与条款。
- TCGA 是主案例；专题课程进一步拆解 Visium HD、Xenium、CODEX / PhenoCycler、MERFISH、CosMx、IMC 的测量原理、输出和限制，以及 enhancer 与 alternative splicing 的证据链。具体癌种、基因和研究问题可在真实课题确定后补入。

## 文件

- `index.html`、`guided-path.js`、`guided-path.css`、`uiuc-path.css`、`uiuc-path.js`：13 单元连续学习主线、选读主题与 UIUC 课程对照
- `uiuc-path.html`：兼容旧链接的重定向页
- `uiuc-curriculum.js`：UIUC 课程结构、阶段、advanced clusters 与 supporting sciences 元数据
- `textbook.html`、`learning-support.css`：系统教材；默认连续主线，完整 24 门课、245 章可搜索、可展开
- `glossary.html`、`glossary.js`、`glossary.css`、`glossary-data.js`、`glossary-expansion-*.js`：779 个带例子与误区的 English term 索引与章内解释
- `textbook-data.js`、`textbook-part-*.js`：来源库与原创章节内容
- `textbook-undergrad-*.js`、`textbook-genetics-deep.js`、`textbook-genetics-extension.js`、`textbook-metabolism.js`、`textbook-immunology-deep.js`、`textbook-uiuc-expansion.js`：本科广度、22 章 Molecular Genetics、10 章 Metabolism、10 章 Immunology，以及 UIUC laboratory、biophysics、infection/pharmacology 与 organismal behavior 扩展
- `textbook-intuition.js`、`textbook-terminology.js`、`legacy-terminology.js`：全章 intuition 与全站 English technical-term display policy
- `textbook-extension-worked-*.js`：把拓展章的通用模板替换为该章专属的逐步例题
- `textbook-data-lens.js`、`textbook-extension-lens-*.js`、`textbook-core-lens.js`：全部 245 章的生物概念→数据语义卡片
- `textbook.css`、`textbook.js`：教材布局、搜索、导航与本地进度
- `genetics-lab.html`、`.css`、`.js`：enhancer 调控、VAF 分母与 signaling dynamics 三个因果模型
- `project-lab.html`、`.css`、`.js`、`project-transfer.css`、`project-transfer.js`：一位 fictional composite patient 的四时间点、六层证据链、四种 raw assay 判读、resistance dynamics、tumor–immune–metabolism 假说检验，以及读者自己项目的八问工作页
- `motion-lab.html`、`bio-motion.css`、`bio-motion.js`、`bio-motion-biology.js`、`bio-motion-data.js`：16 个机制图解、79 个步骤
- `foundations-lab.html`、`.css`、`.js`：三个互动生物与数据模型；新增序列逐碱基/逐 codon 播放与 bulk 比例扫描
- `data-lab.html`、`data-lab.css`、`data-lab.js`、`data-lab-mapping.js`、`data-lab-missingness.js`、`data-lab-segmentation.js`：九个交互式数据练习；SBS 逐轮加入/成像/解除阻断、空间分割边界与 cell × gene 矩阵误差，以及柱和 tile 变化动效
- `real-data-walkthrough.html`、`.css`、`.js`：真实 GDC 文件五步练习
- `real-cohort-lab.html`、`.css`、`.js`、`cohort-workbench.js`：完整 GDC 库存漏斗、case 级临床连接、八步分析管线，以及四份真实文件组成的六步配对练习
- `data/*.tsv`、`data/*.json`：真实文件摘录和来源快照
- `data-reading-card.md`：可复用的陌生组学文件阅读卡，附真实 GDC 填写示例
- `course.html`：从 Genetics 开始的 12 课快速复习
- `course.css`、`course.js`：课程布局、导航与本地进度
- `styles.css`：布局与响应式样式
- `script.js`：移动导航和数据集多选筛选
- `assets/*.svg`：原创示意图与图标
- `coverage-audit.md`、`teaching-design-roadmap.md`：从零基础复查后的已补内容、逐章扩写与教学设计清单

本次 Omics 扩展核对日期：2026-10-28；既有材料的数据快照保留原查询日期。可运行 `node scripts/audit-zero-background.mjs` 检查课程结构、779 个术语解释、167 个拓展例题、245 张数据语义卡及学习顺序，运行 `node scripts/test-project-transfer.mjs` 检查项目工作页。主线解决“下一步读什么”，术语库解决“遇到词时在哪里解释”；自动检查与代理模拟阅读不等同于零基础真人可理解性验证，更不能保证每位读者仅靠本站就掌握每个专题。

## Mechanism Workbench · 2026-10-28

在 [Foundations Lab](https://haoyunli.github.io/intro-to-bio-for-computational-biology/foundations-lab.html#mechanism-workbench) 新增 Enzyme kinetics、Receptor occupancy/Hill response、RNA/Protein turnover 和 Genetic drift/Selection。每组含参数、定量图、计算读数、四步机制与判断反馈。数值均为 synthetic examples，图支持局部滚动和 reduced motion。

教材新增六章：RNA velocity、Lineage tracing、Compositional abundance、Perturb-seq、Pseudobulk 和 Cell–cell communication inference。每章增加定量机制图、worked example、参数/对照、证据与边界。与 [Deep Learning Atlas](https://haoyunli.github.io/deep-learning-atlas/#/practice?lab=bayes) 的 Bayesian、Threshold、Sinkhorn、Bootstrap 实验互相连接。

新增验证：`node scripts/test-mechanism-workbench.mjs` 与 `node scripts/test-mechanism-curriculum.mjs`；继续运行 scripts 中现有 audit 与 tests。

## CB_592 → Bulk → Single-cell → Spatial

[Omics Workbench](omics-workbench.html) 将 18 份 CB_592 PDF（394 页）与 demo 的三条教学流程映射到 35 章原创内容：13 章 R/Statistics、10 章 Bulk/Functional analysis、12 章 Single-cell/Spatial。附 35 张机制图、六个计算实验，以及三份可运行的 synthetic-data R recipes。材料覆盖表有 61 条教学/支持文件记录；重复生成副本合并，原始课件与私人路径不公开。Lecture 16 未在所提供目录中出现；详细 Spatial workflow 是在课程基础上的扩展。

六个实验依次解释 Sample ID/design、median-ratio normalization、ORA background、GSEA running sum、Cells→Donors 和 Bin→Cell assignment。控制参数会重新计算图、数值表和手算步骤；GSEA 支持逐 gene 播放、暂停及 reduced-motion。示例均标明合成数据、方法假设与推断边界。

验证：`node scripts/test-omics-workbench.mjs` 交叉核对 R 的 hypergeometric/BH 数值及完整参数域内的守恒、rank、边界；`node scripts/test-omics-curriculum.mjs` 检查章节、35 张 SVG、来源映射和代码换行；`node scripts/test-singlecell-spatial.mjs` 检查 donor aggregation/spatial 数值。三份 R recipes 已实际运行：base-R 与 Single-cell/Spatial 脚本通过；Bulk recipe 在默认库执行 edgeR/limma，并在已有额外库执行 DESeq2/edgeR/limma、ORA/GSEA 全流程。脚本在缺包时明确记录，未自动安装依赖。STAR 等外部工具示例是命令模板，并未运行真实测序流程。

## Single-cell and Spatial methods lab

[方法实验](singlecell-spatial-lab.html) 新增六个参数实验：Ambient RNA mixture、neighbors/smoothing、Integration identifiability、Deconvolution sensitivity、Cell composition 与 held-out validation。每个实验都有预测题、数值图、中间计算、设置、优缺点、真实方法链接与推断边界。新课程 sc13–sc20 与 sp01–sp08 增加 16 章、81 sections 和 16 张定量图；Omics 库现共有 51 章。

方法覆盖 EmptyDrops、SoupX/CellBender、scDblFinder/Scrublet、HVG/graph sensitivity、Harmony/Seurat/scVI、reference mapping/abstain、Milo/scCODA、Slingshot/PAGA、WNN/Signac、RCTD/Cell2location/Tangram、registration、Cellpose/Baysor/Proseg、spatial graphs、SPARK-X、domains、CellChat/NicheNet 和 spatial block/donor validation。模型名称不能替代输入、测量单位和统计假设。

`node scripts/test-methods-math.mjs` 覆盖六个实验的独立预期值和参数域内不变量；`node scripts/test-singlecell-methods.mjs`、`node scripts/test-spatial-methods.mjs` 核对新章节与例题。`Rscript recipes/singlecell-spatial-methods-checks.R` 独立复核六个实验的算术。新章八个 Base R examples 与 Python 坐标变换已运行；完整包级分析模板有明确标注，未声称运行真实单细胞/空间数据。

本轮同时修复 Omics 材料搜索的空格/连字符匹配、实验切换时的路径一致性和旧资源入口的失效 anchor。

## Model systems, lineages and regulation

新增八章 RB01–RB08：In vivo / In vitro / Ex vivo / In silico、culture models、Somatic / Germline / Mosaicism、TF evidence、Enhancer–Gene linking、Receptor complexes、Ligand–Receptor inference 和 Perturbation Logic。每章有六个教学小节、六步数值例题、原创机制图、参数与排错、术语解释和 primary sources。全站现有 **24 courses、245 chapters、1089 sections、364 source entries、779 searchable English terms**。

[Regulation Lab](regulation-lab.html) 用六个四阶段实验展示 donor clustering、lineage/VAF、PWM、ABC、receptor capacity/occupancy 和 donor-paired LR score。每个实验都有可调参数、完整中间数值、预测题、设置与限制；可手动或播放，支持 reduced motion，并在隐藏或离开图区时暂停。原始课程、项目与进度保留；新知识路径同时连接 AI/ML 的六课算法实验。搜索支持 TF、LR、GRN、invivo、invitro 和 enhancer 拼写桥接，展示名称始终使用正确 English term。

验证：`node scripts/test-regulation-math.mjs` 使用独立预期值与1,963个参数组合；`node scripts/test-regulation-curriculum.mjs` 检查章节内容与算术；`node scripts/test-regulation-integration.mjs` 检查245章加载、路由和搜索。全站结构审计为 `node scripts/audit-zero-background.mjs`。这些是教学模型与网站验证，不是对真实生物数据的实证验证。

## Learning-flow review

连续主线现在先于选读专题显示；RB01–RB08 的前后按钮按这八章的专题顺序前进，到最后一章返回专题目录。其余拓展章明确标注目录顺序。新章先修要求与例题到沙盘的说明经过复核；旧章节若在正文开头精确重复已显示的 intuition，会仅展示一次，原始内容保留。范围见 [阅读连贯性审查](docs/2026-10-29-editorial-review.md)；导航与去重验证为 `node scripts/test-chapter-navigation.mjs`。
