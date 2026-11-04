# 文件分工

[文档导航](README.md) · [维护与发布](MAINTAINING.md)

根目录的 15 个 HTML 页面是公开入口。课程、脚本和样式统一归入 `assets/`；页面名称、章节 ID、hash 路由和浏览器进度键保持稳定。

| 任务 | 主要位置 |
| --- | --- |
| 课程内容和来源 | `assets/js/textbook-data.js`、`textbook-part-*.js` 与专题文件 |
| Single-cell / Spatial 方法课程 | `assets/js/textbook-singlecell-methods.js`、`textbook-spatial-methods.js` |
| 连续学习主线与专题导航 | `assets/js/guided-path.js`、`chapter-navigation.js` |
| 教材渲染和搜索 | `assets/js/textbook.js`、`biology-search.js` |
| 术语库与例子/误区 | `assets/js/glossary-data.js`、`glossary-expansion-*.js` |
| 机制图与课内练习 | `assets/js/textbook-flows.js`、`bio-motion*.js`、`chapter-practice.js` |
| 互动实验和数值模型 | `assets/js/*-lab.js`、`*-workbench.js`、`*-math.js` |
| 页面与组件样式 | `assets/css/` |
| 原创图、图标 | `assets/*.svg` |
| 公开数据摘录和 provenance | `data/` |
| 可复算 R 教学脚本 | `recipes/` |
| 内容和数值测试 | `scripts/` |
| 学习指南、审查与历史 | `docs/` |

专题脚本是按顺序加载的浏览器脚本，不能随意改变 `index.html`、`textbook.html`、`glossary.html` 的加载顺序。数值模型中兼容 Node.js 的导出供测试使用。

HTML 资源引用从页面根目录解析；CSS 的 `@import` 从 `assets/css/` 解析；JS 的 `fetch` 使用页面位置，因此 `data/` 地址维持页面相对路径。`data-reading-card.md` 在根目录保留轻量入口，完整阅读卡位于 `docs/guides/`。

`PRODUCT.md` 与 `DESIGN.md` 保留在根目录供维护工具读取。预览截图、临时压缩包和系统文件由 `.gitignore` 排除。
