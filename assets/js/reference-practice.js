(() => {
  const key = "bio:reference-practice:v1";
  // Synthetic example from SC17. A is always nearest or tied with B.
  const presets = {
    near: { nearest: 0.1, gap: 1 },
    far: { nearest: 10, gap: 1 },
    tie: { nearest: 0.1, gap: 0 },
  };
  function read() {
    const initial = { ...presets.near, answer: "" };
    try {
      const saved = JSON.parse(sessionStorage.getItem(key));
      const valid = (n, low, high) =>
        Number.isInteger(n * 10) && n >= low && n <= high;
      if (valid(saved?.nearest, 0.1, 10) && valid(saved?.gap, 0, 3)) {
        return {
          nearest: saved.nearest,
          gap: saved.gap,
          answer: ["unknown", "label"].includes(saved.answer)
            ? saved.answer
            : "",
        };
      }
    } catch {}
    return initial;
  }

  function mountReference(root) {
    let state = read();
    const q = (selector) => root.querySelector(selector);
    root.innerHTML = `
      <h2 id="reference-title">同样得 0.731，都能标成 A 吗？</h2>
      <p>切换两个合成细胞。离 A 和 B 都更远时，哪个数字没变？</p>
      <div class="ref-grid">
        <div>
          <div class="ref-actions" role="group" aria-label="距离示例">
            <button type="button" data-ref-case="near">Q-near</button>
            <button type="button" data-ref-case="far">Q-far</button>
            <button type="button" data-ref-case="tie">等距</button>
          </div>
          <div class="ref-chart" role="img">
            <div class="ref-scale"><span>0</span><span>2 上限</span><span>13</span></div>
            <b>A</b><div class="ref-track"><i></i></div><span id="ref-a"></span>
            <b>B</b><div class="ref-track"><i></i></div><span id="ref-b"></span>
          </div>
          <div class="ref-label"><label for="ref-nearest">最近距离 dA</label><output for="ref-nearest" aria-live="off"></output></div>
          <input type="range" id="ref-nearest" min="0.1" max="10" step="0.1" autocomplete="off">
          <div class="ref-label"><label for="ref-gap">距离差 Δ = dB − dA</label><output for="ref-gap" aria-live="off"></output></div>
          <input type="range" id="ref-gap" min="0" max="3" step="0.1" autocomplete="off">
          <div class="ref-status" role="status" aria-atomic="true">
            <div>A score <b id="ref-score"></b> <strong id="ref-decision"></strong></div>
            <p class="ref-reason"></p>
          </div>
        </div>
        <div class="ref-math">
          <h3>把距离换成权重</h3>
          <p>离得越近，权重越大。先算 w = exp(−d)，再看 A 占总权重的多少。</p>
          <div class="ref-calc">
            <div id="ref-wa"></div><div id="ref-wb"></div>
            <div>A score = wA / (wA + wB)</div>
            <div id="ref-ratio"></div>
          </div>
          <p>同时把两个距离加上 c，权重都会乘以 exp(−c)。分子和分母约掉这个因子，留下的只有距离差 Δ。</p>
          <h3>再看两条规则</h3>
          <p>这道题要求 A score ≥ 0.70 且最近距离 ≤ 2。只要有一条没过，就保留 Unknown，等待复核。</p>
        </div>
      </div>
      <div class="ref-check">
        <h3>换一个细胞。它离 A 和 B 分别为 8 和 11，A 得 0.953。按这两条规则怎么选？</h3>
        <div class="ref-actions" role="group" aria-label="判断新细胞的归属">
          <button type="button" data-ref-answer="label">候选 A</button>
          <button type="button" data-ref-answer="unknown">保留 Unknown</button>
        </div>
        <p class="ref-feedback" role="status"></p>
      </div>
      <button class="ref-up" type="button" data-ref-up>↑ 回到距离图，调整参数</button>
      <p class="ref-note">分数只衡量 A 相对 B 的优势。Unknown 也可能源于数据质量或批次差异，不能据此认定发现了新类型。这套公式与阈值仅供练习。使用 Seurat 或 scANVI 时，需按方法核对分数含义，用独立 donor 的已标注细胞校准规则，再到未参与校准的数据上检验。</p>
      <p id="reference-transfer" class="ref-note" tabindex="-1">换到 Spatial，<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12272986/" target="_blank" rel="noopener noreferrer">STHD ↗</a> 用单细胞参考表达谱给 spot 分型，还会考虑邻域信息。若参考里缺少某一类，邻近 spot 的预测一致也不能证明标签正确。试试<a href="textbook.html?focus=coverage#sp08">拒答阈值实验</a>，看边界点会不会被全部排除。</p>
    `;
    const nearest = q("#ref-nearest");
    const gap = q("#ref-gap");
    const one = (n) => n.toFixed(1);
    function draw() {
      const { nearest: a, gap: delta, answer } = state;
      const b = a + delta;
      const wa = Math.exp(-a),
        wb = Math.exp(-b);
      const score = wa / (wa + wb);
      const close = a <= 2,
        clear = score >= 0.7;

      nearest.value = one(a);
      gap.value = one(delta);
      q('output[for="ref-nearest"]').textContent = one(a);
      q('output[for="ref-gap"]').textContent = one(delta);
      for (const el of root.querySelectorAll("[data-ref-case]")) {
        const p = presets[el.dataset.refCase];
        el.setAttribute(
          "aria-pressed",
          String(a === p.nearest && delta === p.gap),
        );
      }
      for (const el of root.querySelectorAll("[data-ref-answer]")) {
        el.setAttribute(
          "aria-pressed",
          String(answer === el.dataset.refAnswer),
        );
      }
      const plot = q(".ref-chart");
      plot.setAttribute(
        "aria-label",
        `距离轴从 0 到 13，距 A 为 ${one(a)}，距 B 为 ${one(b)}。最近距离上限为 2。`,
      );
      plot.style.setProperty("--ref-a", (100 * a) / 13 + "%");
      plot.style.setProperty("--ref-b", (100 * b) / 13 + "%");
      q("#ref-a").textContent = one(a);
      q("#ref-b").textContent = one(b);
      q("#ref-wa").textContent = `wA = exp(−${one(a)}) ≈ ${wa.toPrecision(4)}`;
      q("#ref-wb").textContent = `wB = exp(−${one(b)}) ≈ ${wb.toPrecision(4)}`;
      q("#ref-ratio").textContent =
        `= 1 / (1 + exp(−${one(delta)})) ≈ ${score.toFixed(3)}`;
      q("#ref-score").textContent = score.toFixed(3);
      q("#ref-decision").textContent = close && clear ? "候选 A" : "Unknown";
      q("#ref-decision").toggleAttribute("data-review", !(close && clear));
      q(".ref-reason").textContent =
        (clear ? "分数 ≥ 0.70" : "分数 < 0.70") +
        `，最近距离 ${one(a)} ${close ? "≤" : ">"} 2。`;
      q(".ref-feedback").textContent = answer
        ? (answer === "unknown" ? "判断正确。" : "再看最近距离。") +
          "距离差为 3，A 的相对优势很大。但 8 超过上限 2，所以仍保留 Unknown。试着把 Δ 设成 3，再把最近距离从 8 拖到 2，观察判断怎样改变。"
        : "";
    }
    function update(values) {
      state = { ...state, ...values };
      draw();
      try {
        sessionStorage.setItem(key, JSON.stringify(state));
      } catch {}
    }
    const events = new AbortController();
    const config = { signal: events.signal };
    nearest.addEventListener(
      "input",
      () => update({ nearest: nearest.valueAsNumber }),
      config,
    );
    gap.addEventListener(
      "input",
      () => update({ gap: gap.valueAsNumber }),
      config,
    );
    root.addEventListener(
      "click",
      (event) => {
        const button = event.target.closest("button");
        if (!button) return;
        const { refCase, refAnswer } = button.dataset;
        if (button.hasAttribute("data-ref-up")) {
          q("[data-ref-case]").focus({ preventScroll: true });
          root.scrollIntoView({ block: "start", behavior: "instant" });
        }
        if (refCase) update(presets[refCase]);
        if (refAnswer) update({ answer: refAnswer });
      },
      config,
    );
    window.addEventListener(
      "pageshow",
      () => {
        state = read();
        draw();
      },
      config,
    );
    draw();
    return () => events.abort();
  }
  window.BIOCS_REFERENCE = { mountReference };
})();
