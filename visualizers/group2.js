/* Interactive Visualizers — Puzzles #11 through #20 */
(function () {
  const V = (window.PuzzleHub.visualizers = window.PuzzleHub.visualizers || {});
  const h = (html) => html;
  function makeTimer() {
    let id = null;
    return {
      isRunning: () => id !== null,
      start: (fn, ms) => { if (id) clearInterval(id); id = setInterval(fn, ms); },
      stop: () => { if (id) { clearInterval(id); id = null; } }
    };
  }

  /* =========================================================================
     #11 — A Stack of Fake Coins
     ========================================================================= */
  V[11] = function (el) {
    let fakeStack = 3;
    let weighed = false;

    function render() {
      const actual = 550 + fakeStack;
      const stacks = Array.from({length: 10}, (_, i) => {
        const k = i + 1;
        const isFake = k === fakeStack;
        return `
          <button data-st="${k}" style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:7px 6px;border-radius:8px;border:1.5px solid ${weighed && isFake ? "var(--accent)" : "var(--border-strong)"};background:${weighed && isFake ? "var(--accent-soft)" : "var(--bg-elevated)"};cursor:pointer;min-width:44px;">
            <span style="display:flex;flex-direction:column-reverse;gap:1.5px;">
              ${Array.from({length: k}, () => `<span style="width:24px;height:4px;border-radius:2px;background:${weighed && isFake ? "var(--accent)" : "#d6a63e"};border:0.5px solid ${weighed && isFake ? "#7a141f" : "#8e6919"}"></span>`).join("")}
            </span>
            <span style="font-family:var(--font-mono);font-size:11px;font-weight:700;color:var(--text);">S${k}</span>
            <span style="font-size:10px;color:var(--text-soft);">+${k}</span>
          </button>`;
      }).join("");

      el.innerHTML = h(`
        <div class="vz-controls">
          <button class="vz-btn vz-primary" id="p11-weigh">⚖️ Weigh Sample (1+2+…+10 = 55 coins)</button>
          <button class="vz-btn" id="p11-rand">Randomize Fake Stack</button>
          <button class="vz-btn" id="p11-reset">Reset</button>
        </div>
        <div class="vz-stage">
          <div style="font-size:11px;font-weight:700;letter-spacing:.07em;color:var(--text-soft);text-align:center;margin-bottom:8px;">CLICK ANY STACK TO HIDE THE 11g FAKE COINS (CURRENT: S${fakeStack})</div>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-bottom:16px;">${stacks}</div>
          <div style="max-width:340px;margin:0 auto;padding:14px 18px;border-radius:12px;background:var(--bg-code);color:#e4e9f2;text-align:center;font-family:var(--font-mono);border:2px solid var(--border-strong);">
            <div style="font-size:10px;letter-spacing:.12em;color:#8fa0b5;margin-bottom:4px;">DIGITAL ANALYTICAL SCALE</div>
            <div style="font-size:32px;font-weight:700;color:${weighed ? "#6ee7a0" : "#64748b"};">${weighed ? `${actual}.0 g` : "---.- g"}</div>
            <div style="font-size:11.5px;color:#a0aec0;margin-top:4px;">${weighed ? `550g genuine + ${fakeStack}g excess = ${actual}g` : "Expected if all 55 genuine: 550.0 g"}</div>
          </div>
        </div>
        <div class="vz-status ${weighed ? "ok" : "info"}">
          ${weighed
            ? `One single weighing! <code>${actual} − 550 = ${fakeStack}</code> → <strong>Stack #${fakeStack}</strong> holds the 11g counterfeit coins!`
            : `Pull <em>k</em> coins from stack <em>k</em> (total 55 coins). Click <strong>Weigh Sample</strong> to reveal the exact fake stack in 1 weighing!`}
        </div>
      `);
      el.querySelectorAll("[data-st]").forEach(b => b.onclick = () => { fakeStack = Number(b.dataset.st); weighed = false; render(); });
      el.querySelector("#p11-weigh").onclick = () => { weighed = true; render(); };
      el.querySelector("#p11-rand").onclick = () => { fakeStack = 1 + Math.floor(Math.random() * 10); weighed = false; render(); };
      el.querySelector("#p11-reset").onclick = () => { weighed = false; render(); };
    }
    render();
  };

  /* =========================================================================
     #12 — Questionable Tiling (Forced Dominoes #1–#13 → Contradiction)
     ========================================================================= */
  V[12] = function (el) {
    const DOMS = [
      { id: 1, cells: [[0,0],[0,1]], o: "H", why: "Assume (WLOG by symmetry) domino #1 is horizontal in top-left corner." },
      { id: 2, cells: [[1,0],[2,0]], o: "V", why: "Cell (1,0) MUST be vertical—horizontal would make a 2×2 square with #1!" },
      { id: 3, cells: [[1,1],[1,2]], o: "H", why: "Cell (1,1) MUST be horizontal—vertical would make a 2×2 square with #2!" },
      { id: 4, cells: [[2,1],[3,1]], o: "V", why: "Forced vertical to avoid 2×2 with #3." },
      { id: 5, cells: [[2,2],[2,3]], o: "H", why: "Forced horizontal to avoid 2×2 with #4." },
      { id: 6, cells: [[3,2],[4,2]], o: "V", why: "Forced vertical to avoid 2×2 with #5." },
      { id: 7, cells: [[3,3],[3,4]], o: "H", why: "Forced horizontal to avoid 2×2 with #6." },
      { id: 8, cells: [[4,3],[5,3]], o: "V", why: "Forced vertical to avoid 2×2 with #7." },
      { id: 9, cells: [[4,4],[4,5]], o: "H", why: "Forced horizontal to avoid 2×2 with #8." },
      { id: 10, cells: [[5,4],[6,4]], o: "V", why: "Forced vertical to avoid 2×2 with #9." },
      { id: 11, cells: [[5,5],[5,6]], o: "H", why: "Forced horizontal to avoid 2×2 with #10." },
      { id: 12, cells: [[6,5],[7,5]], o: "V", why: "Forced vertical to avoid 2×2 with #11." },
      { id: 13, cells: [[6,6],[6,7]], o: "H", why: "Forced horizontal at (6,6)–(6,7). Look at the two trapped cells below it!" },
      { id: 14, cells: [[7,6],[7,7]], o: "H", bad: true, why: "CONTRADICTION! Cells (7,6) & (7,7) force domino #14 right beneath #13, forming a forbidden 2×2 square!" }
    ];
    let step = 0;
    const timer = makeTimer();

    function render() {
      const cellMap = {};
      DOMS.slice(0, step).forEach(d => d.cells.forEach(([r, c]) => cellMap[`${r},${c}`] = d));
      let cells = "";
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const d = cellMap[`${r},${c}`];
          const isBad = d && d.bad;
          const isPair = step === 14 && d && (d.id === 13 || d.id === 14);
          let bg = "var(--bg-elevated)";
          if (isPair) bg = "#c53030";
          else if (d) bg = d.o === "H" ? "var(--blue-soft)" : "var(--gold-soft)";
          const txt = d ? (isBad ? "⊥" : d.id) : "";
          const tc = isPair ? "#fff" : (d ? (d.o === "H" ? "var(--blue)" : "var(--gold)") : "transparent");
          cells += `<div class="cg-cell sm" style="background:${bg};color:${tc};border:1px solid ${isPair ? "#7a141f" : "var(--border-strong)"};font-weight:700;">${txt}</div>`;
        }
      }
      const cur = step > 0 ? DOMS[step - 1] : null;
      el.innerHTML = h(`
        <div class="vz-controls">
          <button class="vz-btn" id="p12-prev" ${step === 0 ? "disabled" : ""}>← Prev</button>
          <button class="vz-btn vz-primary" id="p12-play">${timer.isRunning() ? "⏸ Pause" : "▶ Animate Forced Chain"}</button>
          <button class="vz-btn" id="p12-next" ${step === 14 ? "disabled" : ""}>Next →</button>
          <button class="vz-btn" id="p12-end">Jump to Contradiction</button>
          <button class="vz-btn" id="p12-reset">Reset</button>
        </div>
        <div class="vz-stage">
          <div class="chess-grid" style="grid-template-columns:repeat(8,32px);">${cells}</div>
        </div>
        <div class="vz-status ${step === 14 ? "err" : "info"}">
          ${cur ? `<strong>Domino #${cur.id} (${cur.o}):</strong> ${cur.why}` : "Click Next or Animate to watch every domino from #1 through #13 get logically forced."}
        </div>
      `);
      el.querySelector("#p12-prev").onclick = () => { timer.stop(); step = Math.max(0, step - 1); render(); };
      el.querySelector("#p12-next").onclick = () => { timer.stop(); step = Math.min(14, step + 1); render(); };
      el.querySelector("#p12-end").onclick = () => { timer.stop(); step = 14; render(); };
      el.querySelector("#p12-reset").onclick = () => { timer.stop(); step = 0; render(); };
      el.querySelector("#p12-play").onclick = () => {
        if (timer.isRunning()) { timer.stop(); render(); return; }
        if (step >= 14) step = 0;
        timer.start(() => {
          step++;
          if (step >= 14) { step = 14; timer.stop(); }
          render();
        }, 480);
        render();
      };
    }
    render();
    return () => timer.stop();
  };

  /* =========================================================================
     #13 — Blocked Paths (Dynamic Programming 4×5 grid)
     ========================================================================= */
  V[13] = function (el) {
    const ROWS = 4, COLS = 5;
    let blocked = new Set(["2,2"]); // 0-indexed (row 3, col 3)
    let revealCount = 20;
    let hover = null;
    const timer = makeTimer();

    function computeDP() {
      const dp = Array.from({length: ROWS}, () => Array(COLS).fill(0));
      dp[0][0] = 1;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (r === 0 && c === 0) continue;
          if (blocked.has(`${r},${c}`)) { dp[r][c] = 0; continue; }
          dp[r][c] = (r > 0 ? dp[r - 1][c] : 0) + (c > 0 ? dp[r][c - 1] : 0);
        }
      }
      return dp;
    }

    function render() {
      const dp = computeDP();
      const order = [];
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) order.push([r, c]);
      const px = c => 50 + c * 80;
      const py = r => 46 + r * 72;

      let lines = "";
      for (let r = 0; r < ROWS; r++) {
        lines += `<line x1="${px(0)}" y1="${py(r)}" x2="${px(COLS-1)}" y2="${py(r)}" stroke="var(--border-strong)" stroke-width="2"/>`;
      }
      for (let c = 0; c < COLS; c++) {
        lines += `<line x1="${px(c)}" y1="${py(0)}" x2="${px(c)}" y2="${py(ROWS-1)}" stroke="var(--border-strong)" stroke-width="2"/>`;
      }
      // Draw blocked gray boxes
      let blocks = "";
      blocked.forEach(k => {
        const [r, c] = k.split(",").map(Number);
        blocks += `<rect x="${px(c)-34}" y="${py(r)-30}" width="68" height="60" rx="6" fill="var(--border-strong)" fill-opacity="0.7" stroke="var(--text-soft)" stroke-width="1.5"/>`;
      });
      // Hover parent arrows
      let arrows = "";
      if (hover && !blocked.has(`${hover[0]},${hover[1]}`)) {
        const [hr, hc] = hover;
        if (hr > 0) arrows += `<line x1="${px(hc)}" y1="${py(hr-1)}" x2="${px(hc)}" y2="${py(hr)}" stroke="var(--accent)" stroke-width="4" opacity="0.85"/>`;
        if (hc > 0) arrows += `<line x1="${px(hc-1)}" y1="${py(hr)}" x2="${px(hc)}" y2="${py(hr)}" stroke="var(--blue)" stroke-width="4" opacity="0.85"/>`;
      }
      const nodes = order.map(([r, c], idx) => {
        const isB = blocked.has(`${r},${c}`);
        const isStart = r === 0 && c === 0;
        const isEnd = r === ROWS - 1 && c === COLS - 1;
        const shown = idx < revealCount;
        const isCur = idx === revealCount - 1;
        const fill = isB ? "transparent" : (isEnd && shown ? "var(--green)" : (isCur ? "var(--accent)" : (isStart ? "var(--blue)" : "var(--bg-elevated)")));
        const tc = (isEnd && shown) || isCur || isStart ? "#fff" : "var(--text)";
        return `
          <g class="dp-node" data-r="${r}" data-c="${c}" style="cursor:pointer;">
            ${!isB ? `<circle cx="${px(c)}" cy="${py(r)}" r="19" fill="${fill}" stroke="${isCur ? "var(--accent)" : "var(--text-muted)"}" stroke-width="${isCur ? 2.5 : 1.5}"/>` : ""}
            <text x="${px(c)}" y="${py(r)}" text-anchor="middle" dominant-baseline="central" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700" fill="${isB ? "var(--text-muted)" : tc}">${isB ? "✕" : (shown ? dp[r][c] : "?")}</text>
            ${isStart ? `<text x="${px(c)-24}" y="${py(r)-22}" font-size="12" font-weight="700" fill="var(--blue)">A</text>` : ""}
            ${isEnd ? `<text x="${px(c)+20}" y="${py(r)+24}" font-size="12" font-weight="700" fill="var(--green)">B</text>` : ""}
          </g>`;
      }).join("");

      el.innerHTML = h(`
        <div class="vz-controls">
          <button class="vz-btn" id="p13-prev" ${revealCount <= 1 ? "disabled" : ""}>← Step</button>
          <button class="vz-btn vz-primary" id="p13-play">${timer.isRunning() ? "⏸ Pause" : "▶ Animate DP Fill"}</button>
          <button class="vz-btn" id="p13-next" ${revealCount >= 20 ? "disabled" : ""}>Step →</button>
          <button class="vz-btn" id="p13-all">Fill All</button>
          <button class="vz-btn" id="p13-reset">Reset to Book Grid</button>
        </div>
        <div class="vz-stage">
          <svg class="vz-svg" viewBox="0 0 420 310" width="440">${lines}${blocks}${arrows}${nodes}</svg>
        </div>
        <div class="vz-status ${revealCount === 20 ? "ok" : "info"}">
          ${hover && !blocked.has(`${hover[0]},${hover[1]}`) && !(hover[0]===0&&hover[1]===0)
            ? `<code>P[${hover[0]+1},${hover[1]+1}] = P_up(${hover[0]>0?dp[hover[0]-1][hover[1]]:0}) + P_left(${hover[1]>0?dp[hover[0]][hover[1]-1]:0}) = ${dp[hover[0]][hover[1]]}</code>`
            : `Total shortest paths from A to B: <strong>${dp[ROWS-1][COLS-1]}</strong> (book grid = <strong>17</strong>). Hover any intersection to see its parents; click to toggle extra obstacles!`}
        </div>
      `);

      el.querySelector("#p13-prev").onclick = () => { timer.stop(); revealCount = Math.max(1, revealCount - 1); render(); };
      el.querySelector("#p13-next").onclick = () => { timer.stop(); revealCount = Math.min(20, revealCount + 1); render(); };
      el.querySelector("#p13-all").onclick = () => { timer.stop(); revealCount = 20; render(); };
      el.querySelector("#p13-reset").onclick = () => { timer.stop(); blocked = new Set(["2,2"]); revealCount = 20; hover = null; render(); };
      el.querySelector("#p13-play").onclick = () => {
        if (timer.isRunning()) { timer.stop(); render(); return; }
        revealCount = 1; render();
        timer.start(() => {
          revealCount++;
          if (revealCount >= 20) { revealCount = 20; timer.stop(); }
          render();
        }, 260);
      };
      el.querySelectorAll(".dp-node").forEach(g => {
        g.onmouseenter = () => { hover = [Number(g.dataset.r), Number(g.dataset.c)]; render(); };
        g.onclick = () => {
          const r = Number(g.dataset.r), c = Number(g.dataset.c);
          if ((r === 0 && c === 0) || (r === ROWS - 1 && c === COLS - 1)) return;
          const k = `${r},${c}`;
          if (blocked.has(k)) blocked.delete(k); else blocked.add(k);
          revealCount = 20; render();
        };
      });
    }
    render();
    return () => timer.stop();
  };

  /* =========================================================================
     #14 — Chessboard Reassembly (25 pieces)
     ========================================================================= */
  V[14] = function (el) {
    // stage: 0 = original miscolored, 1 = show 4+4 cut lines, 2 = highlight rotations, 3 = reassembled standard chessboard
    let stage = 0;

    function origColor(r, c) {
      // Alternating 2×2 blocks: (0,0) block is white (0), (0,2) is dark (1)
      return (Math.floor(r / 2) + Math.floor(c / 2)) % 2;
    }
    function targetColor(r, c) {
      return (r + c) % 2;
    }
    // Check which of the 25 pieces (cuts at 1,3,5,7 -> spans [0..0],[1..2],[3..4],[5..6],[7..7]) need rotation
    const spans = [[0,0],[1,2],[3,4],[5,6],[7,7]];

    function render() {
      let pieceHighlight = "";
      let cutLines = "";
      const S = 38;
      if (stage >= 1 && stage <= 2) {
        [1, 3, 5, 7].forEach(idx => {
          cutLines += `<line x1="${idx*S}" y1="0" x2="${idx*S}" y2="${8*S}" stroke="#c53030" stroke-width="3.2"/>`;
          cutLines += `<line x1="0" y1="${idx*S}" x2="${8*S}" y2="${idx*S}" stroke="#c53030" stroke-width="3.2"/>`;
        });
      }
      if (stage === 2) {
        spans.forEach(([r0, r1], pr) => {
          spans.forEach(([c0, c1], pc) => {
            const mismatch = origColor(r0, c0) !== targetColor(r0, c0);
            if (!mismatch) return;
            const x = c0 * S, y = r0 * S, w = (c1 - c0 + 1) * S, hh = (r1 - r0 + 1) * S;
            const label = (r1 - r0 === 1 && c1 - c0 === 1) ? "↻90°" : "↻180°";
            pieceHighlight += `<rect x="${x+2}" y="${y+2}" width="${w-4}" height="${hh-4}" fill="rgba(217,119,6,0.28)" stroke="#d97706" stroke-width="2.5" rx="3"/><text x="${x+w/2}" y="${y+hh/2}" text-anchor="middle" dominant-baseline="central" font-size="11" font-family="JetBrains Mono, monospace" font-weight="700" fill="#7c2d12" style="paint-order:stroke;stroke:#fff;stroke-width:3px;">${label}</text>`;
          });
        });
      }
      let squares = "";
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const col = stage === 3 ? targetColor(r, c) : origColor(r, c);
          squares += `<rect x="${c*S}" y="${r*S}" width="${S}" height="${S}" fill="${col ? "#8a8275" : "#f4f1ea"}" stroke="#5c564d" stroke-width="0.6"/>`;
        }
      }

      const msgs = [
        "Miscolored 8×8 board: sixteen 2×2 monochromatic blocks. Every 2×2 block MUST be cut both horizontally and vertically!",
        "4 horizontal + 4 vertical cuts slice the board into <strong>25 pieces</strong>: four 1×1 corners, twelve 1×2 border dominoes, and nine 2×2 squares.",
        "Rotate the <strong>8 border 1×2 rectangles by 180°</strong> and the <strong>4 highlighted 2×2 squares by 90°</strong> in place!",
        "Reassembled! Every adjacent pair of squares now alternates color—a valid standard 8×8 chessboard."
      ];

      el.innerHTML = h(`
        <div class="vz-controls">
          <button class="vz-btn ${stage===0?"vz-active":""}" data-s="0">1. Miscolored Board</button>
          <button class="vz-btn ${stage===1?"vz-active":""}" data-s="1">2. Show 25 Pieces</button>
          <button class="vz-btn ${stage===2?"vz-active":""}" data-s="2">3. Show Rotations</button>
          <button class="vz-btn ${stage===3?"vz-primary":""}" data-s="3">4. Standard Board</button>
        </div>
        <div class="vz-metrics">
          <span class="vz-metric">Cuts<strong>4 H + 4 V = 8</strong></span>
          <span class="vz-metric">Pieces<strong>25 (minimum)</strong></span>
          <span class="vz-metric">Rotated<strong>8 (1×2) + 4 (2×2)</strong></span>
        </div>
        <div class="vz-stage">
          <svg class="vz-svg" viewBox="-2 -2 ${8*S+4} ${8*S+4}" width="316">${squares}${cutLines}${pieceHighlight}</svg>
        </div>
        <div class="vz-status ${stage===3?"ok":"info"}">${msgs[stage]}</div>
      `);
      el.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { stage = Number(b.dataset.s); render(); });
    }
    render();
  };

  /* =========================================================================
     #15 — Tromino Tilings (3ⁿ×3ⁿ, 5ⁿ×5ⁿ, 6ⁿ×6ⁿ)
     ========================================================================= */
  V[15] = function (el) {
    let tab = "a";
    let exp = 2;

    function renderA() {
      const cases = [
        [[[0,0],[1,0],[1,1]], [[0,1],[0,2],[1,2]]],
        [[[0,0],[1,0],[0,1]], [[1,1],[2,1],[2,2]]],
        [[[0,0],[0,1],[1,1]], [[1,0],[2,0],[2,1]]]
      ];
      return `
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:18px;">
          ${cases.map((cs, idx) => {
            let cells = "";
            for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
              const in1 = cs[0].some(p => p[0] === r && p[1] === c);
              const in2 = cs[1].some(p => p[0] === r && p[1] === c);
              const bg = in1 ? "var(--accent-soft)" : (in2 ? "var(--blue-soft)" : "var(--bg-elevated)");
              const txt = in1 ? "L1" : (in2 ? "L2" : "✗");
              const tc = in1 ? "var(--accent)" : (in2 ? "var(--blue)" : "var(--amber)");
              cells += `<div class="cg-cell" style="background:${bg};color:${tc};border:1px solid var(--border-strong);font-size:12px;">${txt}</div>`;
            }
            return `<div><div class="chess-grid" style="grid-template-columns:repeat(3,38px);">${cells}</div><div style="text-align:center;font-size:11.5px;color:var(--text-muted);margin-top:5px;">Case ${idx+1}: 3 stranded ✗</div></div>`;
          }).join("")}
        </div>`;
    }

    function renderB() {
      const area = Math.pow(5, exp) ** 2;
      const rem = area % 3;
      return `
        <div class="vz-controls">
          <label class="vz-slider-group">
            <span>Exponent <strong>n = ${exp}</strong></span>
            <input type="range" id="p15-exp" min="1" max="5" value="${exp}" />
          </label>
        </div>
        <div style="text-align:center;padding:18px;font-family:var(--font-mono);">
          <div style="font-size:18px;font-weight:700;">5<sup>${exp}</sup> × 5<sup>${exp}</sup> = ${Math.pow(5, exp)} × ${Math.pow(5, exp)} = ${area.toLocaleString()}</div>
          <div style="margin-top:10px;font-size:15px;color:var(--accent);font-weight:600;">${area.toLocaleString()} mod 3 = <strong>${rem}</strong> ≠ 0</div>
          <div style="margin-top:6px;font-size:12.5px;color:var(--text-muted);">(Because 5 ≡ 2 (mod 3), so 25 ≡ 1 (mod 3), so 25<sup>n</sup> ≡ 1<sup>n</sup> ≡ 1 (mod 3) always!)</div>
        </div>`;
    }

    function renderC() {
      const colors = ["#faeaec","#e9f0fa","#e7f5ed","#f8f1e1","#e6f4f3","#f1ecf9","#fef3e2","#dbeafe","#dcfce7","#fce7f3","#fef9c3","#ede9fe"];
      const map = {};
      let tid = 0;
      for (let br = 0; br < 6; br += 2) {
        for (let bc = 0; bc < 6; bc += 3) {
          [[br,bc],[br+1,bc],[br+1,bc+1]].forEach(([r,c]) => map[`${r},${c}`] = tid);
          tid++;
          [[br,bc+1],[br,bc+2],[br+1,bc+2]].forEach(([r,c]) => map[`${r},${c}`] = tid);
          tid++;
        }
      }
      let cells = "";
      for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
        const id = map[`${r},${c}`];
        cells += `<div class="cg-cell" style="background:${colors[id % colors.length]};color:#1e293b;border:1px solid #475569;font-size:11px;">T${id+1}</div>`;
      }
      return `<div class="chess-grid" style="grid-template-columns:repeat(6,38px);">${cells}</div>
        <div style="text-align:center;font-size:12px;color:var(--text-muted);margin-top:8px;">6 × 6 split into six 2×3 blocks → 12 right trominoes! (Same works for every 6ⁿ × 6ⁿ.)</div>`;
    }

    function render() {
      el.innerHTML = h(`
        <div class="vz-subtabs">
          <button class="vz-subtab ${tab==="a"?"active":""}" data-t="a">(a) 3ⁿ × 3ⁿ — NO</button>
          <button class="vz-subtab ${tab==="b"?"active":""}" data-t="b">(b) 5ⁿ × 5ⁿ — NO</button>
          <button class="vz-subtab ${tab==="c"?"active":""}" data-t="c">(c) 6ⁿ × 6ⁿ — YES</button>
        </div>
        <div class="vz-stage">${tab==="a"?renderA():(tab==="b"?renderB():renderC())}</div>
        <div class="vz-status ${tab==="c"?"ok":"err"}">
          ${tab==="a" ? "Disproved by smallest case n = 1 (3×3): all 3 ways to cover a corner leave 3 squares that do NOT form an L-tromino."
            : tab==="b" ? "Disproved by mod-3 invariant: every L-tromino covers 3 squares, yet 25ⁿ mod 3 is ALWAYS 1."
            : "Proved by Divide-and-Conquer: 6ⁿ is divisible by both 2 and 3, so it tiles cleanly with 2×3 rectangles (2 L-trominoes each)."}
        </div>
      `);
      el.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { tab = b.dataset.t; render(); });
      const expIn = el.querySelector("#p15-exp");
      if (expIn) expIn.oninput = (e) => { exp = Number(e.target.value); render(); };
    }
    render();
  };

  /* =========================================================================
     #16 — Making Pancakes (2-slot skillet)
     ========================================================================= */
  V[16] = function (el) {
    let n = 3;
    let minute = 0;
    const timer = makeTimer();

    function buildSchedule(cnt) {
      if (cnt === 1) return [[{ p: 1, side: "A" }], [{ p: 1, side: "B" }]];
      const sched = [];
      let start = 1;
      if (cnt % 2 === 1) {
        sched.push([{ p: 1, side: "A" }, { p: 2, side: "A" }]);
        sched.push([{ p: 1, side: "B" }, { p: 3, side: "A" }]);
        sched.push([{ p: 2, side: "B" }, { p: 3, side: "B" }]);
        start = 4;
      }
      for (let i = start; i <= cnt; i += 2) {
        sched.push([{ p: i, side: "A" }, { p: i + 1, side: "A" }]);
        sched.push([{ p: i, side: "B" }, { p: i + 1, side: "B" }]);
      }
      return sched;
    }

    function render() {
      const sched = buildSchedule(n);
      const total = sched.length;
      if (minute > total) minute = total;
      const doneState = Array.from({length: n}, () => ({ A: false, B: false }));
      for (let m = 0; m < minute; m++) sched[m].forEach(it => doneState[it.p - 1][it.side] = true);
      const curPan = minute > 0 ? sched[minute - 1] : [];

      const panHtml = [0, 1].map(slot => {
        const it = curPan[slot];
        return `<div style="width:128px;height:78px;border-radius:14px;border:2px dashed ${it ? "var(--gold)" : "var(--border-strong)"};background:${it ? "var(--gold-soft)" : "var(--bg-elevated)"};display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:var(--font-mono);">
          ${it ? `<span style="font-size:20px;">🥞</span><strong style="font-size:12.5px;">P${it.p} · Side ${it.side}</strong>` : `<span style="font-size:11.5px;color:var(--text-soft)">Empty slot</span>`}
        </div>`;
      }).join("");

      const gridHtml = doneState.map((s, i) => `
        <div style="padding:6px 10px;border-radius:8px;border:1px solid ${s.A&&s.B?"var(--green)":"var(--border)"};background:${s.A&&s.B?"var(--green-soft)":"var(--bg-elevated)"};font-family:var(--font-mono);font-size:11.5px;text-align:center;">
          <strong>P${i+1}</strong><br/>
          <span style="color:${s.A?"var(--green)":"var(--text-soft)"}">A:${s.A?"✓":"○"}</span>
          <span style="color:${s.B?"var(--green)":"var(--text-soft)"}"> B:${s.B?"✓":"○"}</span>
        </div>`).join("");

      el.innerHTML = h(`
        <div class="vz-controls">
          <label class="vz-slider-group">
            <span>Pancakes <strong>n = ${n}</strong></span>
            <input type="range" id="p16-n" min="1" max="10" value="${n}" />
          </label>
          <button class="vz-btn" id="p16-prev" ${minute === 0 ? "disabled" : ""}>← Prev</button>
          <button class="vz-btn vz-primary" id="p16-play">${timer.isRunning() ? "⏸ Pause" : "▶ Fry!"}</button>
          <button class="vz-btn" id="p16-next" ${minute === total ? "disabled" : ""}>Next Min →</button>
          <button class="vz-btn" id="p16-reset">Reset</button>
        </div>
        <div class="vz-metrics">
          <span class="vz-metric">Minute<strong>${minute} / ${total} min</strong></span>
          <span class="vz-metric">Formula<strong>${n===1 ? "2 (special case)" : `${n} min`}</strong></span>
        </div>
        <div class="vz-stage">
          <div style="text-align:center;font-size:11px;font-weight:700;letter-spacing:.07em;color:var(--text-soft);margin-bottom:8px;">2-PANCAKE SKILLET (${minute === 0 ? "COLD" : `MINUTE ${minute}`})</div>
          <div style="display:flex;justify-content:center;gap:14px;padding:12px;border-radius:999px;background:var(--bg-subtle);border:3px solid var(--slate);max-width:340px;margin:0 auto 14px;">${panHtml}</div>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;">${gridHtml}</div>
        </div>
        <div class="vz-status ${minute === total ? "ok" : "info"}">
          ${minute === total
            ? `All ${n} pancakes cooked on both sides in <strong>${total} minutes</strong>! ${n===3 ? "The famous 3-pancake interleaving keeps both skillet slots full every single minute!" : ""}`
            : minute === 0 ? "Press <strong>Fry!</strong> or <strong>Next Min →</strong> to step through each minute."
            : `Minute ${minute}: frying ${curPan.map(x => `P${x.p}(${x.side})`).join(" & ")}.`}
        </div>
      `);
      el.querySelector("#p16-n").oninput = (e) => { timer.stop(); n = Number(e.target.value); minute = 0; render(); };
      el.querySelector("#p16-prev").onclick = () => { timer.stop(); minute = Math.max(0, minute - 1); render(); };
      el.querySelector("#p16-next").onclick = () => { timer.stop(); minute = Math.min(total, minute + 1); render(); };
      el.querySelector("#p16-reset").onclick = () => { timer.stop(); minute = 0; render(); };
      el.querySelector("#p16-play").onclick = () => {
        if (timer.isRunning()) { timer.stop(); render(); return; }
        if (minute >= total) minute = 0;
        timer.start(() => {
          minute++;
          if (minute >= total) { minute = total; timer.stop(); }
          render();
        }, 850);
        render();
      };
    }
    render();
    return () => timer.stop();
  };

  /* =========================================================================
     #17 — A King's Reach
     ========================================================================= */
  V[17] = function (el) {
    let n = 3;
    let mode = "a"; // a = standard, b = orthogonal only

    function render() {
      const size = 2 * n + 1;
      const cellPx = size > 9 ? 24 : (size > 7 ? 28 : 34);
      let count = 0;
      let cells = "";
      for (let r = -n; r <= n; r++) {
        for (let c = -n; c <= n; c++) {
          const isStart = r === 0 && c === 0;
          const distM = Math.abs(r) + Math.abs(c);
          let reachable = false;
          if (mode === "a") {
            reachable = (n === 1) ? !isStart : true;
          } else {
            reachable = (distM <= n) && (distM % 2 === n % 2);
          }
          if (reachable) count++;
          const light = (r + c) % 2 === 0;
          const bg = light ? "var(--board-light)" : "var(--board-dark)";
          const mark = isStart
            ? `<span style="color:${reachable ? "var(--accent)" : "var(--text)"};font-size:${cellPx*0.58}px;">♚</span>`
            : (reachable ? `<span style="width:${cellPx*0.36}px;height:${cellPx*0.36}px;border-radius:50%;background:var(--accent);display:block;border:1.5px solid #fff;"></span>` : "");
          cells += `<div style="width:${cellPx}px;height:${cellPx}px;background:${bg};display:grid;place-items:center;border:0.5px solid rgba(128,128,128,.2);">${mark}</div>`;
        }
      }
      const formula = mode === "a" ? (n === 1 ? "8 (special case: center unreachable!)" : `(2·${n}+1)² = ${count}`) : `(${n}+1)² = ${count}`;

      el.innerHTML = h(`
        <div class="vz-subtabs">
          <button class="vz-subtab ${mode==="a"?"active":""}" data-m="a">(a) Standard King</button>
          <button class="vz-subtab ${mode==="b"?"active":""}" data-m="b">(b) Orthogonal Only (No Diagonals)</button>
        </div>
        <div class="vz-controls">
          <label class="vz-slider-group">
            <span>Moves <strong>n = ${n}</strong></span>
            <input type="range" id="p17-n" min="1" max="5" value="${n}" />
          </label>
        </div>
        <div class="vz-metrics">
          <span class="vz-metric">Reachable squares<strong>${count}</strong></span>
          <span class="vz-metric">Formula<strong>${formula}</strong></span>
        </div>
        <div class="vz-stage">
          <div style="display:grid;grid-template-columns:repeat(${size},${cellPx}px);margin:0 auto;width:fit-content;border:2px solid var(--border-strong);border-radius:4px;overflow:hidden;">${cells}</div>
        </div>
        <div class="vz-status ok">
          ${mode === "a" && n === 1
            ? "Watch the edge case! After <strong>n = 1</strong> move, the king cannot stay on its starting square, so only <strong>8</strong> squares are reachable (not 9)."
            : mode === "a"
              ? `After <strong>${n}</strong> moves, every single square in the ${(2*n+1)}×${(2*n+1)} box is reachable: <strong>${count}</strong> squares.`
              : `Every orthogonal move flips checkerboard color, forming a parity-filtered diamond of <strong>(${n}+1)² = ${count}</strong> squares!`}
        </div>
      `);
      el.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { mode = b.dataset.m; render(); });
      el.querySelector("#p17-n").oninput = (e) => { n = Number(e.target.value); render(); };
    }
    render();
  };

  /* =========================================================================
     #18 — A Corner-to-Corner Journey (Knight Color Parity)
     ========================================================================= */
  V[18] = function (el) {
    let pos = [7, 0]; // bottom-left a1 (dark since (7+0)%2 === 1? Let's make a1 Dark: (r+c)%2 === 1 when r=7,c=0)
    let moves = 0;
    let history = [[7, 0]];
    const KNIGHT_DIRS = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];

    function isDark(r, c) { return (r + c) % 2 === 1; }
    function legalMoves(r, c) {
      return KNIGHT_DIRS.map(([dr, dc]) => [r+dr, c+dc]).filter(([nr, nc]) => nr>=0 && nr<8 && nc>=0 && nc<8);
    }

    function render() {
      const legal = legalMoves(pos[0], pos[1]);
      const legalSet = new Set(legal.map(([r,c]) => `${r},${c}`));
      let cells = "";
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const dark = isDark(r, c);
          const isCur = pos[0] === r && pos[1] === c;
          const isStart = r === 7 && c === 0;
          const isEnd = r === 0 && c === 7;
          const canGo = legalSet.has(`${r},${c}`);
          const visited = history.some(p => p[0] === r && p[1] === c);
          let bg = dark ? "var(--board-dark)" : "var(--board-light)";
          if (isStart || isEnd) bg = dark ? "#7a1c26" : "#f8d7da";
          const content = isCur ? `<span style="font-size:20px;">♞</span>` : (isEnd ? `<span style="font-size:10px;font-weight:700;color:#fff">h8</span>` : (isStart ? `<span style="font-size:10px;font-weight:700;color:#fff">a1</span>` : (canGo ? `<span style="width:10px;height:10px;border-radius:50%;background:var(--green);display:block;border:1.5px solid #fff;"></span>` : (visited ? "•" : ""))));
          cells += `<button class="cg-cell sm ${canGo ? "highlight" : ""}" data-r="${r}" data-c="${c}" style="background:${bg};cursor:${canGo?"pointer":"default"};border:0.5px solid rgba(128,128,128,.2);padding:0;color:${dark?"#fff":"var(--text)"};">${content}</button>`;
        }
      }
      const curColor = isDark(pos[0], pos[1]) ? "DARK" : "LIGHT";
      el.innerHTML = h(`
        <div class="vz-controls">
          <button class="vz-btn" id="p18-rand">Make Random Knight Jump</button>
          <button class="vz-btn" id="p18-reset">Reset to a1</button>
        </div>
        <div class="vz-metrics">
          <span class="vz-metric">Moves made<strong>${moves} (${moves%2===0?"even":"odd"})</strong></span>
          <span class="vz-metric">Current square color<strong>${curColor}</strong></span>
          <span class="vz-metric">Target h8 color<strong>DARK (same as a1)</strong></span>
        </div>
        <div class="vz-stage">
          <div class="chess-grid" style="grid-template-columns:repeat(8,32px);">${cells}</div>
        </div>
        <div class="vz-status err">
          After <strong>${moves}</strong> moves (${moves%2===0?"even":"odd"}), knight is on <strong>${curColor}</strong>.
          To visit all 64 squares once requires <strong>63 moves (odd)</strong> → MUST end on <strong>LIGHT</strong>.
          But <strong>h8 is DARK</strong> → <strong>IMPOSSIBLE!</strong>
        </div>
      `);
      el.querySelectorAll("button[data-r]").forEach(b => b.onclick = () => {
        const r = Number(b.dataset.r), c = Number(b.dataset.c);
        if (!legalSet.has(`${r},${c}`)) return;
        pos = [r, c]; moves++; history.push([r, c]); render();
      });
      el.querySelector("#p18-rand").onclick = () => {
        const pick = legal[Math.floor(Math.random() * legal.length)];
        pos = pick; moves++; history.push(pick); render();
      };
      el.querySelector("#p18-reset").onclick = () => { pos = [7, 0]; moves = 0; history = [[7, 0]]; render(); };
    }
    render();
  };

  /* =========================================================================
     #19 — Page Numbering (Piecewise digit counter)
     ========================================================================= */
  V[19] = function (el) {
    let totalDigits = 1578;

    function solve(D) {
      let rem = D, digits = 1, bandCount = 9, pages = 0, bands = [];
      while (rem > bandCount * digits) {
        const used = bandCount * digits;
        bands.push({ range: `${pages + 1}–${pages + bandCount}`, d: digits, count: bandCount, used, full: true });
        rem -= used;
        pages += bandCount;
        digits++;
        bandCount *= 10;
        if (digits > 8) break;
      }
      const exact = rem % digits === 0;
      const inBand = rem / digits;
      bands.push({ range: `${pages + 1}–${pages + Math.floor(inBand)}`, d: digits, count: exact ? inBand : inBand.toFixed(2), used: rem, full: false });
      return { exact, n: pages + inBand, bands };
    }

    function render() {
      const D = Math.max(1, Math.min(10000000, totalDigits || 1));
      const res = solve(D);
      const rows = res.bands.map(b => `
        <tr style="${!b.full ? "font-weight:700;" : ""}">
          <td>${b.range}</td><td>${b.d}-digit</td><td>${b.count}</td><td>${b.used.toLocaleString()}</td>
        </tr>`).join("");

      el.innerHTML = h(`
        <div class="vz-controls">
          <label class="vz-slider-group">
            <span>Total digits D</span>
            <input type="number" class="vz-input" id="p19-d" min="1" max="10000000" value="${D}" style="width:110px;" />
          </label>
          <button class="vz-btn vz-primary" id="p19-1578">Book Example (1578)</button>
          <button class="vz-btn" id="p19-189">189</button>
          <button class="vz-btn" id="p19-2893">2893</button>
        </div>
        <div class="vz-stage">
          <table class="num-table" style="width:100%;max-width:440px;">
            <tr><th>Pages</th><th>Width</th><th>Count</th><th>Digits Used</th></tr>
            ${rows}
            <tr><th colspan="3" style="text-align:right;">Total Digits</th><th>${D.toLocaleString()}</th></tr>
          </table>
        </div>
        <div class="vz-status ${res.exact ? "ok" : "warn"}">
          ${res.exact
            ? `Exact match! <strong>${D.toLocaleString()} digits = ${res.n.toLocaleString()} pages</strong>. (${D === 1578 ? "189 + 3(n − 99) = 1578 ⟹ n = 562!" : `Solved in ${res.bands.length} bands.`})`
            : `Not an exact page count! Remainder leaves a fractional page (${res.n.toFixed(2)}). Try 1578, 189, or 2893.`}
        </div>
      `);
      el.querySelector("#p19-d").onchange = (e) => { totalDigits = parseInt(e.target.value, 10) || 1; render(); };
      el.querySelector("#p19-1578").onclick = () => { totalDigits = 1578; render(); };
      el.querySelector("#p19-189").onclick = () => { totalDigits = 189; render(); };
      el.querySelector("#p19-2893").onclick = () => { totalDigits = 2893; render(); };
    }
    render();
  };

  /* =========================================================================
     #20 — Maximum Sum Descent (Triangle DP)
     ========================================================================= */
  V[20] = function (el) {
    let tri = [[2],[5,4],[3,4,7],[1,6,9,6]];
    let step = 10; // 1..10 nodes
    const timer = makeTimer();

    function solveDP(T) {
      const M = T.map(r => [...r]);
      const parent = T.map(r => r.map(() => null));
      for (let r = 1; r < T.length; r++) {
        for (let c = 0; c <= r; c++) {
          if (c === 0) { M[r][c] = M[r-1][0] + T[r][0]; parent[r][c] = 0; }
          else if (c === r) { M[r][c] = M[r-1][r-1] + T[r][r]; parent[r][c] = r - 1; }
          else {
            if (M[r-1][c-1] >= M[r-1][c]) { M[r][c] = M[r-1][c-1] + T[r][c]; parent[r][c] = c - 1; }
            else { M[r][c] = M[r-1][c] + T[r][c]; parent[r][c] = c; }
          }
        }
      }
      let bestC = 0;
      for (let c = 1; c < M[M.length - 1].length; c++) if (M[M.length-1][c] > M[M.length-1][bestC]) bestC = c;
      const path = new Set();
      let curC = bestC;
      for (let r = M.length - 1; r >= 0; r--) {
        path.add(`${r},${curC}`);
        if (r > 0) curC = parent[r][curC];
      }
      return { M, parent, best: M[M.length-1][bestC], path };
    }

    function render() {
      const { M, parent, best, path } = solveDP(tri);
      const pos = (r, c) => [190 + (c - r / 2) * 68, 42 + r * 62];
      const totalNodes = 10;
      let idx = 0;
      let edges = "", nodes = "";
      for (let r = 0; r < tri.length; r++) {
        for (let c = 0; c <= r; c++) {
          if (r > 0) {
            const [x1, y1] = pos(r-1, parent[r][c]);
            const [x2, y2] = pos(r, c);
            const onPath = step === totalNodes && path.has(`${r},${c}`) && path.has(`${r-1},${parent[r][c]}`);
            if (idx < step) edges += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${onPath ? "var(--accent)" : "var(--border-strong)"}" stroke-width="${onPath ? 3.5 : 2}"/>`;
          }
          idx++;
        }
      }
      idx = 0;
      for (let r = 0; r < tri.length; r++) {
        for (let c = 0; c <= r; c++) {
          const [x, y] = pos(r, c);
          const shown = idx < step;
          const isCur = idx === step - 1;
          const onPath = step === totalNodes && path.has(`${r},${c}`);
          const fill = onPath ? "var(--accent)" : (isCur ? "var(--blue)" : "var(--bg-elevated)");
          const tc = onPath || isCur ? "#fff" : "var(--text)";
          nodes += `
            <g>
              <circle cx="${x}" cy="${y}" r="22" fill="${fill}" stroke="${onPath ? "var(--accent)" : (isCur ? "var(--blue)" : "var(--border-strong)")}" stroke-width="2"/>
              <text x="${x}" y="${y-5}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700" fill="${tc}">${shown ? M[r][c] : tri[r][c]}</text>
              <text x="${x}" y="${y+11}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="${onPath||isCur?"rgba(255,255,255,.85)":"var(--text-soft)"}">${shown ? `(+${tri[r][c]})` : "raw"}</text>
            </g>`;
          idx++;
        }
      }

      el.innerHTML = h(`
        <div class="vz-controls">
          <button class="vz-btn" id="p20-prev" ${step <= 1 ? "disabled" : ""}>← Step</button>
          <button class="vz-btn vz-primary" id="p20-play">${timer.isRunning() ? "⏸ Pause" : "▶ Animate DP"}</button>
          <button class="vz-btn" id="p20-next" ${step >= totalNodes ? "disabled" : ""}>Step →</button>
          <button class="vz-btn" id="p20-rand">Random Triangle</button>
          <button class="vz-btn" id="p20-book">Book Example</button>
        </div>
        <div class="vz-stage">
          <svg class="vz-svg" viewBox="0 0 380 265" width="400">${edges}${nodes}</svg>
        </div>
        <div class="vz-status ${step === totalNodes ? "ok" : "info"}">
          ${step === totalNodes
            ? `Maximum sum descent = <strong>${best}</strong> (highlighted crimson path)! Only <strong>10 table entries</strong> computed instead of all 8 paths.`
            : `Computing node ${step} / ${totalNodes}: <code>DP[r][c] = raw + max(parentLeft, parentRight)</code>.`}
        </div>
      `);
      el.querySelector("#p20-prev").onclick = () => { timer.stop(); step = Math.max(1, step - 1); render(); };
      el.querySelector("#p20-next").onclick = () => { timer.stop(); step = Math.min(totalNodes, step + 1); render(); };
      el.querySelector("#p20-book").onclick = () => { timer.stop(); tri = [[2],[5,4],[3,4,7],[1,6,9,6]]; step = totalNodes; render(); };
      el.querySelector("#p20-rand").onclick = () => {
        timer.stop();
        tri = [1,2,3,4].map(len => Array.from({length: len}, () => 1 + Math.floor(Math.random() * 9)));
        step = totalNodes; render();
      };
      el.querySelector("#p20-play").onclick = () => {
        if (timer.isRunning()) { timer.stop(); render(); return; }
        step = 1; render();
        timer.start(() => {
          step++;
          if (step >= totalNodes) { step = totalNodes; timer.stop(); }
          render();
        }, 420);
      };
    }
    render();
    return () => timer.stop();
  };
})();
