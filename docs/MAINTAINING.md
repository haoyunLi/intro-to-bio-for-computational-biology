# 维护与发布

[文档导航](README.md) · [文件分工](REPOSITORY.md)

## 预览

在仓库根目录运行 `python3 -m http.server 5176`，打开 <http://localhost:5176/>。站点没有构建依赖；HTTP 用于让数据快照的 `fetch` 正常工作。

## 自动检查

安装 Node.js 后运行 `node scripts/check.mjs`。该命令执行课程/术语审计、全部 `test-*.mjs` 和资源引用检查。没有自动下载依赖。

可分别运行：

```bash
node scripts/audit-zero-background.mjs
node scripts/test-chapter-navigation.mjs
node scripts/test-regulation-math.mjs
node scripts/check-site-links.mjs
```

`recipes/` 中的 R 脚本是可复算教学流程。使用前查看脚本中的包要求；包级分析模板与实际运行过的算术示例分别标注，JS 测试不代表完整 R 分析已执行。

## 增加或修改内容

1. 在 `assets/js/` 修改课程或专题。保持章节 ID 和来源 key 唯一，保留 intuitive explanation、mechanism、worked steps、使用条件、设置、限制和 understanding check。
2. 新专题按依赖顺序加入 `index.html`、`textbook.html` 和 `glossary.html`，并注册到审计脚本。
3. 新数值实验给出 synthetic inputs、单位、分母、假设与证据边界，并为计算加入独立预期值检查。
4. 样式放在 `assets/css/`。资源路径更新后运行链接检查；不要把 CSS 的相对路径误当成页面相对路径。
5. 运行完整检查，再用浏览器核对受影响的页面、交互、手机布局和控制台。

课程数量、术语数量与材料映射由审计/生成脚本核对。更新数量时同步当前 README；旧审查记录保留原日期与当时计数。

## 发布

Pages Source 为 `main` 分支的 `/ (root)`；`.nojekyll` 保持原样。推送后查看 GitHub 的 `pages build and deployment` 结果，核对线上页面和对应提交。

现有 HTML 文件、章节 ID 与进度键是公开兼容边界。JS/CSS 已归档到资源子目录，增加文件时直接使用新目录。文档入口为根 README，维护说明放在 `docs/`，历史资料放在 `docs/archive/` 或带日期的审查记录中。
