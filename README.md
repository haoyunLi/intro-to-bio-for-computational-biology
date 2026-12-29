# Bio/CS · 从代码到细胞

**在线网站：[点击打开 Bio/CS 生物学习网站](https://haoyunli.github.io/intro-to-bio-for-computational-biology/)**

面向没有系统生物学背景的计算研究者，用中文直觉解释和 English technical terms，把 biological mechanism、assay signal、数据单位与推断边界连接起来。内容由基础生物学进入 Genetics、Cell Signaling、实验设计、Bulk RNA-seq、Single-cell 与 Spatial。

## 从哪里开始

| 你想做什么 | 在线入口 |
| --- | --- |
| 从一张切片分清个体、组织、细胞和分子 | [第 1 课 · 观察尺度](https://haoyunli.github.io/intro-to-bio-for-computational-biology/textbook.html#b01) |
| 从基础按顺序学习 | [连续学习主线](https://haoyunli.github.io/intro-to-bio-for-computational-biology/#guided-route) |
| 读图后判断能得出什么结论 | [6 道读图自测](https://haoyunli.github.io/intro-to-bio-for-computational-biology/evidence-practice.html) · [Soft assignment](https://haoyunli.github.io/intro-to-bio-for-computational-biology/evidence-practice.html#weight) |
| 看边界误差怎么改变表达矩阵 | [CSGO 与 Mesmer · 逐列数 transcript](https://haoyunli.github.io/intro-to-bio-for-computational-biology/paper-lab.html?case=boundary&cut=5) |
| 按问题、数据和验证条件选方法 | [Single-cell / Spatial 方法对照表](https://haoyunli.github.io/intro-to-bio-for-computational-biology/singlecell-spatial-lab.html#method-guide) |
| 搜索和阅读完整教材 | [系统教材](https://haoyunli.github.io/intro-to-bio-for-computational-biology/textbook.html) |
| 查 English term、例子和误区 | [术语解释](https://haoyunli.github.io/intro-to-bio-for-computational-biology/glossary.html) |
| 看哪些 RNA 可用于预测与独立评分 | [OmiCLIP 与 PathLUPI](https://haoyunli.github.io/intro-to-bio-for-computational-biology/paper-lab.html?case=omiclip) |
| 手算 bin 归属、空间分型与基因共现 | [论文实验 · ENACT、STHD 与 scDesign3](https://haoyunli.github.io/intro-to-bio-for-computational-biology/paper-lab.html) |
| 从课程材料走到组学方法 | [Omics Workbench](https://haoyunli.github.io/intro-to-bio-for-computational-biology/omics-workbench.html) |
| 理解参数、方法选择和失败情形 | [Single-cell / Spatial 方法实验](https://haoyunli.github.io/intro-to-bio-for-computational-biology/singlecell-spatial-lab.html) |
| 理解 Model Systems、Somatic / Germline、TF 与 LR | [实验模型与调控专题](https://haoyunli.github.io/intro-to-bio-for-computational-biology/#regulation-route) · [互动实验](https://haoyunli.github.io/intro-to-bio-for-computational-biology/regulation-lab.html) |
| 观察两个 bin 在 Hard 和 Soft assignment 下的计数变化 | [SC09 · Bin-to-cell 实验](https://haoyunli.github.io/intro-to-bio-for-computational-biology/textbook.html?focus=bin-counts&bin=80#sc09) |
| 比较组内和总体的变化 | [Simpson’s paradox · 细胞构成实验](https://haoyunli.github.io/intro-to-bio-for-computational-biology/textbook.html?focus=composition&mix=20#r03) |
| 把知识用于自己的项目 | [Project Lab](https://haoyunli.github.io/intro-to-bio-for-computational-biology/project-lab.html#your-project) |

当前有 **24 门课、245 章、789 个带例子与误区的术语**。13 个连续单元包含 78 个核心步骤；拓展内容按项目问题选读。主线和调控专题的“下一步”各自沿对应顺序继续，完整目录用于查阅。

[Project Lab](https://haoyunli.github.io/intro-to-bio-for-computational-biology/project-lab.html) 会在同一标签页保留案例、各 assay 的回答、推理展开状态和读图位置。可在[个人项目](https://haoyunli.github.io/intro-to-bio-for-computational-biology/project-lab.html#your-project)另起草稿或另存副本。切换资料类型保留当前回答，只有手动保存才会把项目内容写入本机浏览器。

互动实验展示参数、中间量和结果的关系；synthetic teaching examples 与真实 GDC 文件摘录分别标注。真实数据保留来源与查询日期。阅读与练习记录保存在当前浏览器，项目工作页支持本机保存。

搜「去卷积」进入 SP01，从「方法实验」固定一组参数作对照，再切换到相同 reference。比较 loss 曲线与可行比例，想一想为什么误差小仍可能无法识别比例。另可用 [D01 读图练习](https://haoyunli.github.io/intro-to-bio-for-computational-biology/textbook.html?focus=batch-design-exercise#d01) 比较完全混杂和批次内交叉设计。

首页搜「TF」「GSEA」或「去卷积」，点首条结果旁的「调参数」可以直接做实验。切换实验后，点原课程链接可回到该章入口，保留搜索词。

首页的「接着读」与主线已读进度分开。同一浏览器打开多章时，标记或撤销已读会同步更新首页和其余教材标签页。同一标签页保留最近主动选择的段落、短答草稿、信心和实验设置。短答需要自己核对理由，没有自动评分。关闭标签页或限制浏览器存储时，这些临时记录可能丢失。

在同一标签页回到首页，点「接着算」可回到上次操作的练习。即使同时展开几个问题，也会优先定位到最后用过的控件。

[Reference mapping 实验](https://haoyunli.github.io/intro-to-bio-for-computational-biology/textbook.html?focus=reference#sc17)。调整同一对参考标签的距离，观察相对分数相同的两个细胞为何只有一个通过筛选。

[实例匹配与 Panoptic Quality](https://haoyunli.github.io/intro-to-bio-for-computational-biology/textbook.html?focus=instances#sp03)。移动 6 个像素之间的分界，分别检查前景 Dice、逐对 IoU、对象配对和 RNA 计数。

[Risk–Coverage 练习](https://haoyunli.github.io/intro-to-bio-for-computational-biology/textbook.html?focus=coverage#sp08)。用同一批 10 个预测，改变拒答阈值，再交换 1 号和 10 号的分数。比较内部和边界各有多少点进入了评分。

[比较两种 MAE](https://haoyunli.github.io/intro-to-bio-for-computational-biology/paper-lab.html?case=omiclip&part=donor)。把 10 个 spot 分给两位 donor，看看按 spot 和按 donor 选出的模型为何不同。再加入训练见过的 donor，判断结论能否成立。

[先试 RNA 错配练习](https://haoyunli.github.io/intro-to-bio-for-computational-biology/paper-lab.html?case=omiclip&similarity=90&part=pairing)。权重固定时，把两行表达值接反，预测会升高、降低还是不变？再试相似度 0.30 和 0.60，看看为什么单个 spot 的误差不能证明配对正确。

首页搜 `OmiCLIP` 进入论文实验。新 spot 的 RNA 应该用来评分还是做预测？先看等权基线和加权结果，再用「带入」去 AI 图谱算参考权重。练习采用合成数字，原文链接和公式位置随题列出。当前标签页分别保存参数、计算步骤、对照选择和自测答案。

## 对照、读图与复习

[边界实验](https://haoyunli.github.io/intro-to-bio-for-computational-biology/paper-lab.html?case=boundary&cut=5) 中，先固定第 5 列，再把预测边界移到第 7 列。总计数都是 12，但 Cell A 的 G 从 3 变成 8。带入 [AI 图谱](https://haoyunli.github.io/deep-learning-atlas/#/papers?case=boundary&cut=7) 比较两个实例的 IoU，再判断平均分能说明什么。

打开[计数阈值练习](https://haoyunli.github.io/intro-to-bio-for-computational-biology/paper-lab.html?case=boundary&cut=7&ref=5&part=threshold)，找出让 Cell A 两次判断不同的最小整数 T。再试第 7 和第 8 列，解释为什么换阈值也分不开。Cell mask 与 OmiCLIP 实验都会把当前值和已固定的对照带到另一站，判题和阈值练习记录保留在本站标签页。

两站各有 5 个论文实验，每个都能对照、逐步计算和反推两个参数目标。合成练习与原文结论分开标明。

[读图自测](https://haoyunli.github.io/intro-to-bio-for-computational-biology/evidence-practice.html) 练习转录、测序深度、独立来源、UMI、Soft assignment 和 Radius graph。每道题可返回教材查依据，答对后在原图上核对结果。重练用过提示的题目不会改动教材的已读标记。

章末短答可以「留待复习」。首页能直接进入待复习题目，重答时先收起上次的理由。30 章另有具体的读图或计算提示。D01 的批次题组与本章短答分开记录。方法表支持按主题和关键词筛选，材料展开后可直达相关实验，再返回原行。

## 本地预览与检查

网站使用静态 HTML、CSS 和 JavaScript，无构建步骤和第三方运行时依赖。

```bash
python3 -m http.server 5176
```

打开 <http://localhost:5176/>。使用 HTTP 预览可以正常加载 `data/` 中的公开数据快照。

内容与资源检查需要 Node.js：

```bash
node scripts/check.mjs
```

检查包含课程/术语结构、学习顺序、计算例子、互动模型和站内文件引用。具体检查与可运行的 R recipes 见 [维护说明](docs/MAINTAINING.md)。

安装 Playwright 和 Chrome 后，可用 `node scripts/verify-papers-browser.mjs <预览站根地址>` 复查论文实验的手机和电脑布局、滑块、浏览器返回与答案恢复。

以下脚本分别检查读图与教材之间的往返、方法表筛选与恢复，以及错题返回原图后继续作答。

```bash
node scripts/verify-pairing-browser.mjs http://localhost:5176/
node scripts/verify-donor-browser.mjs http://localhost:5176/
node scripts/verify-paper-threshold-browser.mjs http://localhost:5176/
node scripts/verify-reference-browser.mjs http://localhost:5176/
node scripts/verify-start-browser.mjs http://localhost:5176/
node scripts/verify-instances-browser.mjs http://localhost:5176/
node scripts/verify-coverage-browser.mjs http://localhost:5176/
node scripts/verify-paper-resume-browser.mjs http://localhost:5176/
node scripts/verify-paper-history-browser.mjs http://localhost:5176/ http://localhost:4173/
node scripts/verify-project-learning-browser.mjs http://localhost:5176/
node scripts/verify-project-draft-browser.mjs http://localhost:5176/
node scripts/verify-evidence-browser.mjs http://localhost:5176/
node scripts/verify-method-guide-browser.mjs http://localhost:5176/
node scripts/verify-design-browser.mjs http://localhost:5176/
```

## 仓库结构

```text
*.html          网站入口与兼容页面，保留已有网页地址
assets/js/      课程、术语、导航、数值模型与交互逻辑
assets/css/     页面与组件样式
assets/*.svg    原创教学示意图与图标
data/           公开数据摘录和来源快照
recipes/        可复算的 R 教学流程
scripts/        内容、数值与链接检查
docs/           学习指南、维护说明、审查与历史资料
```

- [文档导航](docs/README.md)：维护、学习辅助和历史记录。
- [文件分工](docs/REPOSITORY.md)：找到需要修改的课程、图解或实验。
- [维护与发布](docs/MAINTAINING.md)：预览、验证、增加内容和 GitHub Pages。
- [组学数据阅读卡](docs/guides/data-reading-card.md)：把同样的读法用于陌生文件。
- [Deep Learning Atlas](https://haoyunli.github.io/deep-learning-atlas/)：进一步学习对应 AI / ML 算法。

GitHub Pages 使用 `main` 分支的根目录；推送后由 Pages 发布。完整旧说明保存在 [历史 README](docs/archive/README-2026-11-04.md)，课程范围与来源记录见 [文档目录](docs/README.md)。
