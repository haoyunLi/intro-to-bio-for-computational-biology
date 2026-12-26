// Small input diagrams paired with the quantitative result plots in paper-cases.js.
(() => {
  const ink = "#14284b",
    teal = "#087369",
    rust = "#aa4a1a";
  const mint = "#d9f0eb",
    peach = "#fbe5d6";
  const text = (x, y, label, color = ink, bold = false) =>
    `<text x="${x}" y="${y}" fill="${color}" font-weight="${bold ? 700 : 500}">${label}</text>`;
  const rect = (x, y, w, h, fill, stroke = "none", sw = 1) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const svg = (description, contents) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 116" width="100%" role="img" aria-label="${description}"
      style="display:block;width:100%;height:auto;background:#fff;font:15px system-ui,sans-serif;font-variant-numeric:tabular-nums;text-anchor:middle">${contents}</svg>`;

  function enact(share, step) {
    const split = 120 + share * 0.8;
    const evidence = (cx, name, color, g, h) =>
      text(cx, 17, `${name} 独占区`, color, true) +
      rect(
        cx - 40,
        27,
        80,
        28,
        step === 1 ? mint : "white",
        step === 1 ? teal : "none",
      ) +
      rect(
        cx - 40,
        57,
        80,
        28,
        step === 2 || step === 3 ? peach : "white",
        step === 2 || step === 3 ? rust : "none",
      ) +
      text(cx, 46, `G　${g}`, ink, step === 1) +
      text(cx, 76, `H　${h}`, ink, step >= 2);
    return svg(
      `跨界 bin 内 G、H 各 10 个计数，A 占 ${share}%，B 占 ${100 - share}%。独占区 A 有 4 G、1 H，B 有 1 G、4 H。`,
      evidence(51, "A", teal, 4, 1) +
        evidence(269, "B", rust, 1, 4) +
        rect(120, 5, split - 120, 80, mint) +
        rect(split, 5, 200 - split, 80, peach) +
        rect(120, 5, 80, 80, "none", ink, step === 0 ? 2 : 1) +
        `<path d="M${split} 5v80" stroke="${ink}" stroke-width="2" stroke-dasharray="4 3"/>` +
        text(51, 107, `A 占 ${share}%`, teal, true) +
        text(269, 107, `B 占 ${100 - share}%`, rust, true) +
        text(160, 107, "10 G、10 H", ink, true),
    );
  }

  function sthd(beta, step) {
    const result =
      beta === 1 ? "两组同分" : beta < 1 ? "偏 A 更优" : "偏 B 更优";
    const stroke = beta === 0 ? "#8598ac" : ink;
    const edge = beta === 0 ? 'stroke-dasharray="4 4"' : "";
    return svg(
      `中心有 2 G、0 H，与偏 B 的邻居双向连接。β 为 ${beta}，两候选比较结果为${result}。`,
      text(55, 17, "中心 spot", ink, true) +
        text(265, 17, "固定邻居", ink, true) +
        rect(10, 28, 90, 52, mint, teal, step === 0 ? 2.5 : 1) +
        rect(220, 28, 90, 52, peach, rust, step === 1 ? 2.5 : 1) +
        text(55, 60, "2 G、0 H", ink, true) +
        text(265, 60, "P(B) = 0.8", ink, true) +
        text(160, 37, `β = ${beta}`, ink, step === 2) +
        `<path d="M109 49h91 M211 69h-91" fill="none" stroke="${stroke}" ${edge} stroke-width="${(1 + 3 * beta).toFixed(1)}"/>
       <path d="M199 43l12 6-12 6Z M121 63l-12 6 12 6Z" fill="${stroke}"/>` +
        text(160, 103, `比较中心的总 loss　${result}`, ink, step === 3),
    );
  }

  function scdesign3(both, step) {
    const cells = [both, 40 - both, 30 - both, 30 + both];
    const active = [[0], [1, 2], [3], [0, 1]][step] || [];
    const mark = (value, index) => {
      const x = index % 2 === 0 ? 112 : 191;
      const y = index < 2 ? 37 : 69;
      const selected = active.includes(index);
      return (
        rect(
          x - 38,
          y - 15,
          76,
          30,
          selected ? mint : "#f0f5fa",
          selected ? teal : "none",
          1.5,
        ) + text(x, y + 5, value, selected ? teal : ink, selected)
      );
    };
    return svg(
      `100 个细胞。G+ H+ 有 ${both} 个，只检出 G 有 ${cells[1]} 个，只检出 H 有 ${cells[2]} 个，双阴 ${cells[3]} 个。G+ 共 40 个，H+ 共 30 个。`,
      text(112, 16, "H+", ink, true) +
        text(191, 16, "H−", ink, true) +
        text(274, 16, "合计") +
        text(39, 42, "G+", ink, true) +
        text(39, 74, "G−", ink, true) +
        text(39, 106, "合计") +
        cells.map(mark).join("") +
        text(274, 42, 40, rust, true) +
        text(274, 74, 60, rust, true) +
        text(112, 106, 30, rust, true) +
        text(191, 106, 70, rust, true) +
        text(274, 106, 100, ink, true),
    );
  }

  function loki(v, step) {
    const w = v / (v + 0.6),
      pred = (0.6 * 2 + v * 8) / (0.6 + v);
    return svg(
      "库中参考 A 和 B 的表达为 2 与 8。新 spot 的预测值为 " +
        pred.toFixed(2) +
        "，实测值 6 留到评分。",
      rect(2, 5, 95, 43, mint, teal) +
        text(49, 22, "参考 A", teal, true) +
        text(49, 40, "表达 2") +
        rect(2, 68, 95, 43, peach, rust) +
        text(49, 85, "参考 B", rust, true) +
        text(49, 103, "表达 8") +
        `<path d="M98 30 L177 52" stroke="${teal}" stroke-width="${(2 + 7 * (1 - w)).toFixed(2)}"/><path d="M98 86 L177 64" stroke="${rust}" stroke-width="${(2 + 7 * w).toFixed(2)}"/>` +
        text(138, 23, "0.60", teal, true) +
        text(138, 105, v.toFixed(2), rust, true) +
        rect(178, 33, 139, 50, "#eef3f8", ink) +
        text(248, 52, "留出图像", ink, true) +
        text(248, 73, "预测 " + pred.toFixed(2), teal, true) +
        text(
          248,
          104,
          step === 3 ? "评分 · 实测 6" : "实测值留到评分",
          ink,
          step === 3,
        ),
    );
  }
  function cellBoundary(cut, step) {
    const offset = 16,
      w = 24,
      edge = offset + w * cut;
    const points = window.BIOCS_BOUNDARY_G;
    const label = (x, y, s, color = ink) =>
      `<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="13" font-weight="600">${s}</text>`;
    const sketch = points
      .map((count, i) => {
        const x = offset + w * i;
        const changed = i < cut !== i < 6;
        return (
          `<rect x="${x}" y="23" width="${w}" height="58" fill="${i < cut ? "#d8efeb" : "#fbe6d6"}" stroke="white"/>` +
          (i === 1 || i === 10
            ? `<rect x="${x + 2}" y="29" width="20" height="46" rx="8" stroke="${ink}" stroke-width="${step === 0 ? 2.4 : 1.5}" fill="none"/>`
            : "") +
          Array.from(
            { length: count },
            (_, j) =>
              `<circle cx="${x + 12}" cy="${52 + (j - (count - 1) / 2) * 16}" r="4.1" fill="${i < cut ? "#006c65" : "#993805"}" stroke="white"/>`,
          ).join("") +
          (changed
            ? `<rect x="${x + 1}" y="24" width="${w - 2}" height="56" stroke="${ink}" stroke-width="${step === 1 ? 1.9 : 1.1}" stroke-dasharray="4 3" fill="none"/>`
            : "") +
          label(x + 12, 97, String(i + 1), changed ? ink : "#52677c")
        );
      })
      .join("");
    return svg(
      "参考分界在第 6 列后，预测在第 " +
        cut +
        " 列后。A 在左，B 在右，虚框内是归属改变的列。各列 G 计数为 " +
        points.join("、"),
      sketch +
        label(35, 16, "A", "#006c65") +
        label(285, 16, "B", "#993805") +
        `<path d="M160 18V81" stroke="${ink}" stroke-dasharray="3 3" stroke-width="2"/><path d="M${edge} 18V81" stroke="${ink}" stroke-width="2.5"/><path d="M${edge - 5} 18h10l-5 6z" fill="${ink}"/>` +
        label(edge, 14, "预测 " + cut) +
        label(
          160,
          114,
          cut === 6 ? "与参考重合" : "虚框内换归属 · 参考在第 6 列后",
        ),
    );
  }
  window.BIOCS_PAPER_SKETCH = function (id, value, step = 0) {
    if (!Number.isFinite(value)) return "";
    if (
      id === "boundary" &&
      Number.isInteger(value) &&
      value >= 3 &&
      value <= 9
    )
      return cellBoundary(value, step);
    if (id === "omiclip" && value >= 0.2 && value <= 0.9)
      return loki(value, step);
    if (id === "enact" && value >= 5 && value <= 95) return enact(value, step);
    if (id === "sthd" && value >= 0 && value <= 2)
      return sthd(+value.toFixed(1), step);
    if (
      id === "scdesign3" &&
      Number.isInteger(value) &&
      value >= 0 &&
      value <= 30
    )
      return scdesign3(value, step);
    return "";
  };
})();
