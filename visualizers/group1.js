/* Interactive Visualizers — Puzzles #1 through #10 */
(function () {
  const V = (window.PuzzleHub.visualizers = window.PuzzleHub.visualizers || {});
  const h = (html) => html;
  const ICON = { M: "👨‍🌾", W: "🐺", G: "🐐", C: "🥬" };
  const NAME = { M: "Man", W: "Wolf", G: "Goat", C: "Cabbage" };

  /* Helper: simple auto-play timer manager */
  function makeTimer() {
    let id = null;
    return {
      isRunning: () => id !== null,
      start: (fn, ms) => { if (id) clearInterval(id); id = setInterval(fn, ms); },
      stop: () => { if (id) { clearInterval(id); id = null; } }
    };
  }

  /* =========================================================================
     #1 — A Wolf, a Goat, and a Cabbage
     ========================================================================= */
  V[1] = function (el) {
    const SOLS = [
      [
        { left: ["M","W","G","C"], right: [], boat: "left", cargo: [], msg: "Initial state: everyone on the left bank." },
        { left: ["W","C"], right: ["M","G"], boat: "right", cargo: ["M","G"], msg: "Trip 1: Man takes Goat across (W + C are safe together)." },
        { left: ["M","W","C"], right: ["G"], boat: "left", cargo: ["M"], msg: "Trip 2: Man returns alone." },
        { left: ["C"], right: ["M","W","G"], boat: "right", cargo: ["M","W"], msg: "Trip 3 (Branch A): Man takes Wolf across." },
        { left: ["M","G","C"], right: ["W"], boat: "left", cargo: ["M","G"], msg: "Trip 4: Man brings Goat back (so Wolf won't eat it)." },
        { left: ["G"], right: ["M","W","C"], boat: "right", cargo: ["M","C"], msg: "Trip 5: Man takes Cabbage across (W + C safe)." },
        { left: ["M","G"], right: ["W","C"], boat: "left", cargo: ["M"], msg: "Trip 6: Man returns alone." },
        { left: [], right: ["M","W","G","C"], boat: "right", cargo: ["M","G"], msg: "Trip 7: Man takes Goat across. Solved in 7 trips!" }
      ],
      [
        { left: ["M","W","G","C"], right: [], boat: "left", cargo: [], msg: "Initial state: everyone on the left bank." },
        { left: ["W","C"], right: ["M","G"], boat: "right", cargo: ["M","G"], msg: "Trip 1: Man takes Goat across." },
        { left: ["M","W","C"], right: ["G"], boat: "left", cargo: ["M"], msg: "Trip 2: Man returns alone." },
        { left: ["W"], right: ["M","G","C"], boat: "right", cargo: ["M","C"], msg: "Trip 3 (Branch B): Man takes Cabbage across." },
        { left: ["M","W","G"], right: ["C"], boat: "left", cargo: ["M","G"], msg: "Trip 4: Man brings Goat back (so Goat won't eat Cabbage)." },
        { left: ["G"], right: ["M","W","C"], boat: "right", cargo: ["M","W"], msg: "Trip 5: Man takes Wolf across." },
        { left: ["M","G"], right: ["W","C"], boat: "left", cargo: ["M"], msg: "Trip 6: Man returns alone." },
        { left: [], right: ["M","W","G","C"], boat: "right", cargo: ["M","G"], msg: "Trip 7: Man takes Goat across. Solved in 7 trips!" }
      ]
    ];

    let mode = "sol0"; // sol0, sol1, play
    let step = 0;
    let timer = makeTimer();
    let pState = { left: ["M","W","G","C"], right: [], boat: "left", selected: null, trips: 0, msg: "Click a passenger (or 'Row Alone') on the boat's bank to cross.", status: "info" };

    function danger(bank) {
      if (bank.includes("M")) return null;
      if (bank.includes("W") && bank.includes("G")) return "Wolf ate the Goat!";
      if (bank.includes("G") && bank.includes("C")) return "Goat ate the Cabbage!";
      return null;
    }

    function render() {
      const cur = mode === "play" ? pState : SOLS[mode === "sol0" ? 0 : 1][step];
      const boatSide = cur.boat;
      const bankHtml = (items, side) => items.map(k => {
        const clickable = mode === "play" && side === boatSide && k !== "M";
        const sel = mode === "play" && pState.selected === k ? "selected" : "";
        return `<button class="entity-chip ${sel}" ${clickable ? `data-pick="${k}"` : "disabled"} style="${!clickable ? "cursor:default;opacity:.96" : ""}">${ICON[k]} ${NAME[k]}</button>`;
      }).join("") || `<span style="font-size:12px;color:var(--text-soft)">Empty</span>`;

      const statusCls = mode === "play"
        ? pState.status
        : (step === 7 ? "ok" : "info");
      const msg = mode === "play" ? pState.msg : cur.msg;
      const trips = mode === "play" ? pState.trips : step;

      el.innerHTML = h(`
        <div class="vz-subtabs">
          <button class="vz-subtab ${mode === "sol0" ? "active" : ""}" data-mode="sol0">Solution 1 (Wolf first)</button>
          <button class="vz-subtab ${mode === "sol1" ? "active" : ""}" data-mode="sol1">Solution 2 (Cabbage first)</button>
          <button class="vz-subtab ${mode === "play" ? "active" : ""}" data-mode="play">Try Manually</button>
        </div>
        <div class="vz-controls">
          ${mode !== "play" ? `
            <button class="vz-btn" id="p1-prev" ${step === 0 ? "disabled" : ""}>← Prev</button>
            <button class="vz-btn vz-primary" id="p1-play">${timer.isRunning() ? "⏸ Pause" : "▶ Play"}</button>
            <button class="vz-btn" id="p1-next" ${step === 7 ? "disabled" : ""}>Next →</button>
            <button class="vz-btn" id="p1-reset">Reset</button>
          ` : `
            <button class="vz-btn vz-primary" id="p1-row">Row Boat ${boatSide === "left" ? "→" : "←"}</button>
            <button class="vz-btn" id="p1-reset-play">Restart</button>
          `}
        </div>
        <div class="vz-metrics">
          <span class="vz-metric">Trips made<strong>${trips} / 7 optimal</strong></span>
          <span class="vz-metric">Boat bank<strong>${boatSide.toUpperCase()}</strong></span>
        </div>
        <div class="river-scene">
          <div class="bank">
            <span class="bank-label">Left Bank</span>
            <div class="bank-items">${bankHtml(cur.left, "left")}</div>
          </div>
          <div class="river-water ${boatSide === "right" ? "has-boat-right" : "has-boat-left"}">
            <div class="boat">🛶 ${mode === "play" ? (pState.selected ? `${ICON.M} ${ICON[pState.selected]}` : `${ICON.M} alone`) : (cur.cargo.length ? cur.cargo.map(x => ICON[x]).join(" ") : `${ICON.M}`)}</div>
          </div>
          <div class="bank">
            <span class="bank-label">Right Bank</span>
            <div class="bank-items">${bankHtml(cur.right, "right")}</div>
          </div>
        </div>
        <div class="vz-status ${statusCls}">${msg}</div>
      `);

      el.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => {
        timer.stop(); mode = b.dataset.mode; step = 0; render();
      });
      if (mode !== "play") {
        el.querySelector("#p1-prev").onclick = () => { timer.stop(); step = Math.max(0, step - 1); render(); };
        el.querySelector("#p1-next").onclick = () => { timer.stop(); step = Math.min(7, step + 1); render(); };
        el.querySelector("#p1-reset").onclick = () => { timer.stop(); step = 0; render(); };
        el.querySelector("#p1-play").onclick = () => {
          if (timer.isRunning()) { timer.stop(); render(); return; }
          if (step === 7) step = 0;
          timer.start(() => {
            step++;
            if (step >= 7) { timer.stop(); step = 7; }
            render();
          }, 1100);
          render();
        };
      } else {
        el.querySelectorAll("[data-pick]").forEach(b => b.onclick = () => {
          const k = b.dataset.pick;
          pState.selected = pState.selected === k ? null : k;
          render();
        });
        el.querySelector("#p1-row").onclick = () => {
          if (pState.status === "err" || pState.status === "ok") return;
          const from = pState.boat === "left" ? "left" : "right";
          const to = from === "left" ? "right" : "left";
          const passengers = ["M"];
          if (pState.selected) passengers.push(pState.selected);
          pState[from] = pState[from].filter(x => !passengers.includes(x));
          pState[to] = [...pState[to], ...passengers];
          pState.boat = to;
          pState.selected = null;
          pState.trips++;
          const d = danger(pState[from]);
          if (d) {
            pState.msg = `Game over! On the ${from} bank: ${d} Click Restart to try again.`;
            pState.status = "err";
          } else if (pState.right.length === 4) {
            pState.msg = `Success! All 4 crossed safely in ${pState.trips} trips${pState.trips === 7 ? " (optimal!)" : ""}.`;
            pState.status = "ok";
          } else {
            pState.msg = `Crossed with ${passengers.map(x => NAME[x]).join(" + ")}. Now boat is on the ${to} bank.`;
            pState.status = "info";
          }
          render();
        };
        el.querySelector("#p1-reset-play").onclick = () => {
          pState = { left: ["M","W","G","C"], right: [], boat: "left", selected: null, trips: 0, msg: "Click a passenger (or 'Row Alone') on the boat's bank to cross.", status: "info" };
          render();
        };
      }
    }
    render();
    return () => timer.stop();
  };

  /* =========================================================================
     #2 — Glove Selection
     ========================================================================= */
  V[2] = function (el) {
    let part = "a";
    let drawn = [];
    const timer = makeTimer();
    const COLOR_HEX = { Black: "#24292f", Brown: "#8b5a2b", Gray: "#8c96a4" };
    // Build canonical worst-case draw orders
    const buildDrawer = () => {
      const all = [];
      [["Black", 5], ["Brown", 3], ["Gray", 2]].forEach(([color, count]) => {
        for (let i = 0; i < count; i++) all.push({ color, hand: "L", id: `${color}-L-${i}` });
        for (let i = 0; i < count; i++) all.push({ color, hand: "R", id: `${color}-R-${i}` });
      });
      return all;
    };
    const worstOrderA = [
      ...Array.from({length: 5}, (_, i) => ({ color: "Black", hand: "L", id: `Black-L-${i}` })),
      ...Array.from({length: 3}, (_, i) => ({ color: "Brown", hand: "L", id: `Brown-L-${i}` })),
      ...Array.from({length: 2}, (_, i) => ({ color: "Gray", hand: "L", id: `Gray-L-${i}` })),
      { color: "Gray", hand: "R", id: "Gray-R-0" }
    ];
    const worstOrderB = [
      ...Array.from({length: 5}, (_, i) => ({ color: "Black", hand: "L", id: `Black-L-${i}` })),
      ...Array.from({length: 5}, (_, i) => ({ color: "Black", hand: "R", id: `Black-R-${i}` })),
      ...Array.from({length: 3}, (_, i) => ({ color: "Brown", hand: "L", id: `Brown-L-${i}` })),
      ...Array.from({length: 3}, (_, i) => ({ color: "Brown", hand: "R", id: `Brown-R-${i}` })),
      ...Array.from({length: 2}, (_, i) => ({ color: "Gray", hand: "L", id: `Gray-L-${i}` })),
      { color: "Gray", hand: "R", id: "Gray-R-0" }
    ];

    function pairsCount(list) {
      const res = { Black: 0, Brown: 0, Gray: 0 };
      ["Black", "Brown", "Gray"].forEach(c => {
        const l = list.filter(g => g.color === c && g.hand === "L").length;
        const r = list.filter(g => g.color === c && g.hand === "R").length;
        res[c] = Math.min(l, r);
      });
      return res;
    }

    function isSolved(list) {
      const pc = pairsCount(list);
      return part === "a"
        ? (pc.Black + pc.Brown + pc.Gray >= 1)
        : (pc.Black >= 1 && pc.Brown >= 1 && pc.Gray >= 1);
    }

    function render() {
      const all = buildDrawer();
      const target = part === "a" ? 11 : 19;
      const pc = pairsCount(drawn);
      const solved = isSolved(drawn);
      const drawnIds = new Set(drawn.map(d => d.id));

      const glovePill = (g) => {
        const isD = drawnIds.has(g.id);
        return `<span style="display:inline-flex;align-items:center;gap:4px;padding:4px 8px;border-radius:6px;font-size:11.5px;font-family:var(--font-mono);font-weight:600;border:1px solid ${isD ? COLOR_HEX[g.color] : "var(--border-strong)"};background:${isD ? COLOR_HEX[g.color] : "var(--bg-elevated)"};color:${isD ? "#fff" : "var(--text-muted)"};opacity:${isD ? 1 : 0.45}">🧤 ${g.color[0]}${g.hand}</span>`;
      };

      el.innerHTML = h(`
        <div class="vz-subtabs">
          <button class="vz-subtab ${part === "a" ? "active" : ""}" data-part="a">Part (a): Any 1 Pair (Ans: 11)</button>
          <button class="vz-subtab ${part === "b" ? "active" : ""}" data-part="b">Part (b): 1 Pair Each Color (Ans: 19)</button>
        </div>
        <div class="vz-controls">
          <button class="vz-btn vz-primary" id="p2-step">Draw Next Worst-Case Glove</button>
          <button class="vz-btn" id="p2-auto">${timer.isRunning() ? "⏸ Pause" : "▶ Auto-Draw"}</button>
          <button class="vz-btn" id="p2-reset">Reset</button>
        </div>
        <div class="vz-metrics">
          <span class="vz-metric">Drawn<strong>${drawn.length} / 20</strong></span>
          <span class="vz-metric">Pairs (Bk/Br/Gy)<strong>${pc.Black} / ${pc.Brown} / ${pc.Gray}</strong></span>
          <span class="vz-metric">Guarantee at<strong>${target} gloves</strong></span>
        </div>
        <div class="vz-stage">
          <div style="font-size:11px;font-weight:700;letter-spacing:.07em;color:var(--text-soft);margin-bottom:8px;">DRAWER (20 GLOVES: 5B, 3Br, 2Gy × LEFT/RIGHT)</div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:14px;">${all.map(glovePill).join("")}</div>
          <div style="font-size:11px;font-weight:700;letter-spacing:.07em;color:var(--text-soft);margin-bottom:6px;">YOUR DRAWN HAND (${drawn.length})</div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;min-height:30px;">${drawn.length ? drawn.map(glovePill).join("") : `<span style="font-size:12.5px;color:var(--text-soft)">Click "Draw Next Worst-Case Glove" to simulate an adversarial draw.</span>`}</div>
        </div>
        <div class="vz-status ${solved ? "ok" : (drawn.length === target - 1 ? "warn" : "info")}">
          ${solved
            ? `Goal guaranteed on glove #${drawn.length}! ${part === "a" ? "All 10 Left-hand gloves failed, so the 11th MUST complete a pair." : "After 18 gloves (all 10 Black, all 6 Brown, 2 Left Gray), the 19th MUST complete the Gray pair."}`
            : drawn.length === target - 1
              ? `Adversary reached ${drawn.length} gloves with NO solution yet! Watch the very next draw force success.`
              : `Adversary hands out non-matching gloves first (${part === "a" ? "all Left hand" : "exhaust Black & Brown, then Left Gray"}).`}
        </div>
      `);

      const seq = part === "a" ? worstOrderA : worstOrderB;
      el.querySelectorAll("[data-part]").forEach(b => b.onclick = () => {
        timer.stop(); part = b.dataset.part; drawn = []; render();
      });
      el.querySelector("#p2-step").onclick = () => {
        timer.stop();
        if (drawn.length < seq.length) { drawn.push(seq[drawn.length]); render(); }
      };
      el.querySelector("#p2-auto").onclick = () => {
        if (timer.isRunning()) { timer.stop(); render(); return; }
        if (drawn.length >= seq.length) drawn = [];
        timer.start(() => {
          if (drawn.length < seq.length) { drawn.push(seq[drawn.length]); render(); }
          else { timer.stop(); render(); }
        }, 320);
        render();
      };
      el.querySelector("#p2-reset").onclick = () => { timer.stop(); drawn = []; render(); };
    }
    render();
    return () => timer.stop();
  };

  /* =========================================================================
     #3 — Rectangle Dissection
     ========================================================================= */
  V[3] = function (el) {
    let n = 7;
    let method = 1;

    function splitByAltitude(tri) {
      // Find the right-angle vertex
      const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
      const d01 = dist2(tri[0], tri[1]), d12 = dist2(tri[1], tri[2]), d20 = dist2(tri[2], tri[0]);
      let C, A, B;
      if (d01 >= d12 && d01 >= d20) { A = tri[0]; B = tri[1]; C = tri[2]; }
      else if (d12 >= d01 && d12 >= d20) { A = tri[1]; B = tri[2]; C = tri[0]; }
      else { A = tri[2]; B = tri[0]; C = tri[1]; }
      // Project C onto AB
      const abx = B.x - A.x, aby = B.y - A.y;
      const t = ((C.x - A.x) * abx + (C.y - A.y) * aby) / (abx * abx + aby * aby);
      const H = { x: A.x + t * abx, y: A.y + t * aby };
      return [[A, C, H], [B, C, H]];
    }

    function buildTriangles(targetN, m) {
      const W = 420, H = 220;
      const rect = (x0, y0, x1, y1) => [
        [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }],
        [{ x: x0, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }]
      ];
      if (m === 1) {
        let tris = rect(0, 0, W, H);
        while (tris.length < targetN) {
          // Always split the largest triangle for clean visibility
          let bestI = 0, bestA = -1;
          tris.forEach((t, i) => {
            const a = Math.abs((t[1].x - t[0].x) * (t[2].y - t[0].y) - (t[2].x - t[0].x) * (t[1].y - t[0].y));
            if (a > bestA) { bestA = a; bestI = i; }
          });
          const [t1, t2] = splitByAltitude(tris[bestI]);
          tris.splice(bestI, 1, t1, t2);
        }
        return tris;
      } else {
        const evenN = targetN % 2 === 0 ? targetN : targetN - 1;
        const strips = evenN / 2;
        const sw = W / strips;
        let tris = [];
        for (let i = 0; i < strips; i++) tris.push(...rect(i * sw, 0, (i + 1) * sw, H));
        if (targetN % 2 === 1) {
          const [t1, t2] = splitByAltitude(tris[0]);
          tris.splice(0, 1, t1, t2);
        }
        return tris;
      }
    }

    function render() {
      const tris = buildTriangles(n, method);
      const fills = ["#faeaec","#e9f0fa","#e7f5ed","#f8f1e1","#e6f4f3","#f1ecf9","#fef3e2"];
      const polys = tris.map((t, i) => {
        const pts = t.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
        const cx = ((t[0].x + t[1].x + t[2].x) / 3).toFixed(1);
        const cy = ((t[0].y + t[1].y + t[2].y) / 3).toFixed(1);
        return `<polygon points="${pts}" fill="${fills[i % fills.length]}" stroke="#334155" stroke-width="1.5"/><text x="${cx}" y="${cy}" font-size="11" font-family="JetBrains Mono, monospace" font-weight="600" fill="#1e293b" text-anchor="middle" dominant-baseline="central">${i + 1}</text>`;
      }).join("");

      el.innerHTML = h(`
        <div class="vz-subtabs">
          <button class="vz-subtab ${method === 1 ? "active" : ""}" data-m="1">Method 1: Incremental Altitude Cuts</button>
          <button class="vz-subtab ${method === 2 ? "active" : ""}" data-m="2">Method 2: Strips (Odd → Even)</button>
        </div>
        <div class="vz-controls">
          <label class="vz-slider-group">
            <span>Right triangles <strong>n = ${n}</strong></span>
            <input type="range" id="p3-n" min="2" max="16" value="${n}" />
          </label>
        </div>
        <div class="vz-stage">
          <svg class="vz-svg" viewBox="-4 -4 428 228" width="460">${polys}</svg>
        </div>
        <div class="vz-status ok">
          Successfully dissected into <strong>${tris.length} right triangles</strong>!
          ${method === 1
            ? `1 diagonal cut → 2 right triangles, then <strong>${n - 2}</strong> altitude-to-hypotenuse cuts (+1 each).`
            : (n % 2 === 0 ? `${n / 2} parallel strips × 2 diagonal triangles = ${n}.` : `Reduced odd ${n} → even ${n - 1} (${(n - 1) / 2} strips × 2), then 1 altitude cut on triangle #1.`)}
        </div>
      `);
      el.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { method = Number(b.dataset.m); render(); });
      el.querySelector("#p3-n").oninput = (e) => { n = Number(e.target.value); render(); };
    }
    render();
  };

  /* =========================================================================
     #4 — Ferrying Soldiers
     ========================================================================= */
  V[4] = function (el) {
    let totalSoldiers = 25;
    let trip = 0;
    const timer = makeTimer();

    function stateAt(t) {
      const done = Math.floor(t / 4);
      const phase = t % 4;
      let leftBoys = 2, rightBoys = 0, leftSold = totalSoldiers - done, rightSold = done, boat = "left", label = "Ready: all soldiers and both boys on left bank.";
      if (phase === 1) { leftBoys = 0; rightBoys = 2; boat = "right"; label = `Cycle ${done + 1} · Step 1/4: Both boys cross L → R.`; }
      else if (phase === 2) { leftBoys = 1; rightBoys = 1; boat = "left"; label = `Cycle ${done + 1} · Step 2/4: Boy 1 returns R → L.`; }
      else if (phase === 3) { leftBoys = 1; rightBoys = 1; leftSold--; rightSold++; boat = "right"; label = `Cycle ${done + 1} · Step 3/4: Soldier #${done + 1} crosses L → R.`; }
      else if (t > 0 && phase === 0) { label = `Cycle ${done} complete! Soldier #${done} is across, both boys & boat are back on Left.`; }
      if (t === totalSoldiers * 4) label = `Done! All ${totalSoldiers} soldiers crossed in ${t} trips (boys left with boat on Left).`;
      return { leftBoys, rightBoys, leftSold, rightSold, boat, label, phase };
    }

    function render() {
      const maxTrips = totalSoldiers * 4;
      if (trip > maxTrips) trip = maxTrips;
      const s = stateAt(trip);
      const boatText = s.phase === 1 ? "👦👦" : (s.phase === 2 ? "👦" : (s.phase === 3 ? "🪖" : (trip > 0 ? "👦" : "🛶")));

      el.innerHTML = h(`
        <div class="vz-controls">
          <label class="vz-slider-group">
            <span>Soldiers <strong>n = ${totalSoldiers}</strong></span>
            <input type="range" id="p4-n" min="1" max="25" value="${totalSoldiers}" />
          </label>
          <button class="vz-btn" id="p4-prev" ${trip === 0 ? "disabled" : ""}>← 1 Trip</button>
          <button class="vz-btn vz-primary" id="p4-next" ${trip === maxTrips ? "disabled" : ""}>1 Trip →</button>
          <button class="vz-btn" id="p4-cycle" ${trip + 4 > maxTrips ? "disabled" : ""}>+1 Cycle (4)</button>
          <button class="vz-btn" id="p4-play">${timer.isRunning() ? "⏸ Pause" : "▶ Play"}</button>
          <button class="vz-btn" id="p4-reset">Reset</button>
        </div>
        <div class="vz-metrics">
          <span class="vz-metric">Trip<strong>${trip} / ${maxTrips} (4n)</strong></span>
          <span class="vz-metric">Soldiers left<strong>${s.leftSold}</strong></span>
          <span class="vz-metric">Soldiers across<strong>${s.rightSold}</strong></span>
        </div>
        <div class="river-scene">
          <div class="bank">
            <span class="bank-label">Left Bank</span>
            <div style="font-size:15px;font-weight:700">🪖 × ${s.leftSold}</div>
            <div style="font-size:14px">${"👦".repeat(s.leftBoys) || '<span style="font-size:12px;color:var(--text-soft)">No boys</span>'}</div>
          </div>
          <div class="river-water ${s.boat === "right" ? "has-boat-right" : "has-boat-left"}">
            <div class="boat">${boatText}</div>
          </div>
          <div class="bank">
            <span class="bank-label">Right Bank</span>
            <div style="font-size:15px;font-weight:700">🪖 × ${s.rightSold}</div>
            <div style="font-size:14px">${"👦".repeat(s.rightBoys) || '<span style="font-size:12px;color:var(--text-soft)">No boys</span>'}</div>
          </div>
        </div>
        <div class="vz-status ${trip === maxTrips ? "ok" : "info"}">${s.label}</div>
      `);

      el.querySelector("#p4-n").oninput = (e) => { timer.stop(); totalSoldiers = Number(e.target.value); trip = 0; render(); };
      el.querySelector("#p4-prev").onclick = () => { timer.stop(); trip = Math.max(0, trip - 1); render(); };
      el.querySelector("#p4-next").onclick = () => { timer.stop(); trip = Math.min(maxTrips, trip + 1); render(); };
      el.querySelector("#p4-cycle").onclick = () => { timer.stop(); trip = Math.min(maxTrips, trip + 4); render(); };
      el.querySelector("#p4-reset").onclick = () => { timer.stop(); trip = 0; render(); };
      el.querySelector("#p4-play").onclick = () => {
        if (timer.isRunning()) { timer.stop(); render(); return; }
        if (trip >= maxTrips) trip = 0;
        timer.start(() => {
          trip++;
          if (trip >= maxTrips) { trip = maxTrips; timer.stop(); }
          render();
        }, 420);
        render();
      };
    }
    render();
    return () => timer.stop();
  };

  /* =========================================================================
     #5 — Row and Column Exchanges
     ========================================================================= */
  V[5] = function (el) {
    const INIT = [[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16]];
    const TARGET = [[12,10,11,9],[16,14,5,13],[8,6,7,15],[4,2,3,1]];
    let grid = INIT.map(r => [...r]);
    let selRow = null, selCol = null, showProof = false, swaps = 0;

    function tbl(mat, interactive) {
      let out = `<table class="num-table">`;
      if (interactive) {
        out += `<tr><th></th>${[0,1,2,3].map(c => `<th style="cursor:pointer;${selCol === c ? "background:var(--blue);color:#fff" : ""}" data-col="${c}" title="Swap column">C${c+1}</th>`).join("")}</tr>`;
      } else {
        out += `<tr><th></th>${[0,1,2,3].map(c => `<th>C${c+1}</th>`).join("")}</tr>`;
      }
      mat.forEach((row, r) => {
        out += `<tr><th style="${interactive ? "cursor:pointer;" : ""}${interactive && selRow === r ? "background:var(--accent);color:#fff" : ""}" ${interactive ? `data-row="${r}" title="Swap row"` : ""}>R${r+1}</th>`;
        row.forEach(val => {
          let cls = "";
          if (showProof) {
            if (val === 5) cls = "hl-a";
            else if (val === 6) cls = "hl-b";
          }
          out += `<td class="${cls}">${val}</td>`;
        });
        out += `</tr>`;
      });
      return out + `</table>`;
    }

    function render() {
      const r5 = grid.findIndex(r => r.includes(5));
      const r6 = grid.findIndex(r => r.includes(6));
      el.innerHTML = h(`
        <div class="vz-controls">
          <button class="vz-btn ${showProof ? "vz-active" : "vz-primary"}" id="p5-proof">${showProof ? "Hide Proof" : "Highlight Invariant Proof (5 & 6)"}</button>
          <button class="vz-btn" id="p5-reset">Reset Matrix</button>
        </div>
        <div class="vz-stage">
          <div style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:22px;">
            <div>
              <div style="font-size:11px;font-weight:700;letter-spacing:.07em;color:var(--text-soft);text-align:center;margin-bottom:6px;">INITIAL (click R/C headers to swap)</div>
              ${tbl(grid, true)}
            </div>
            <div style="font-size:22px;color:var(--text-soft);font-weight:700;">≠</div>
            <div>
              <div style="font-size:11px;font-weight:700;letter-spacing:.07em;color:var(--text-soft);text-align:center;margin-bottom:6px;">TARGET TABLE</div>
              ${tbl(TARGET, false)}
            </div>
          </div>
        </div>
        <div class="vz-status ${showProof ? "err" : "info"}">
          ${showProof
            ? `<strong>Impossible!</strong> In your table (after ${swaps} swaps), 5 is in Row ${r5 + 1} and 6 is in Row ${r6 + 1} (always the same row!). In the target table, <strong>5 is in Row 2</strong> while <strong>6 is in Row 3</strong>.`
            : `Swaps made: <strong>${swaps}</strong>. Try swapping any two rows or any two columns—notice 5 and 6 NEVER separate rows!`}
        </div>
      `);
      el.querySelector("#p5-proof").onclick = () => { showProof = !showProof; render(); };
      el.querySelector("#p5-reset").onclick = () => { grid = INIT.map(r => [...r]); selRow = selCol = null; swaps = 0; render(); };
      el.querySelectorAll("[data-row]").forEach(th => th.onclick = () => {
        const r = Number(th.dataset.row);
        if (selRow === null) { selRow = r; selCol = null; }
        else if (selRow === r) selRow = null;
        else { [grid[selRow], grid[r]] = [grid[r], grid[selRow]]; selRow = null; swaps++; }
        render();
      });
      el.querySelectorAll("[data-col]").forEach(th => th.onclick = () => {
        const c = Number(th.dataset.col);
        if (selCol === null) { selCol = c; selRow = null; }
        else if (selCol === c) selCol = null;
        else {
          for (let r = 0; r < 4; r++) [grid[r][selCol], grid[r][c]] = [grid[r][c], grid[r][selCol]];
          selCol = null; swaps++;
        }
        render();
      });
    }
    render();
  };

  /* =========================================================================
     #6 — Predicting a Finger Count
     ========================================================================= */
  V[6] = function (el) {
    let target = 1000;
    let animCount = 0;
    const timer = makeTimer();
    const CYCLE = [
      { idx: 1, name: "First (index)", dir: "← toward thumb" },
      { idx: 0, name: "Thumb", dir: "→ toward pinky" },
      { idx: 1, name: "First (index)", dir: "→ toward pinky" },
      { idx: 2, name: "Middle", dir: "→ toward pinky" },
      { idx: 3, name: "Ring", dir: "→ toward pinky" },
      { idx: 4, name: "Little (pinky)", dir: "← toward thumb" },
      { idx: 3, name: "Ring", dir: "← toward thumb" },
      { idx: 2, name: "Middle", dir: "← toward thumb" }
    ];
    const FINGER_NAMES = ["Thumb", "First", "Middle", "Ring", "Little"];

    function render() {
      const n = Math.max(1, Math.min(999999, target || 1));
      const rem = n % 8;
      const activeCount = animCount > 0 ? animCount : n;
      const activeInfo = CYCLE[activeCount % 8];
      const q = Math.floor(n / 8);

      const rects = [
        { x: 30, y: 112, w: 34, h: 90, rot: -22 },
        { x: 82, y: 36, w: 32, h: 120, rot: 0 },
        { x: 124, y: 18, w: 32, h: 138, rot: 0 },
        { x: 166, y: 32, w: 32, h: 124, rot: 0 },
        { x: 208, y: 60, w: 28, h: 96, rot: 0 }
      ];

      const fingersSvg = rects.map((f, i) => {
        const isOn = activeInfo.idx === i;
        return `
          <g ${f.rot ? `transform="rotate(${f.rot} ${f.x + f.w/2} ${f.y + f.h})"` : ""}>
            <rect x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" rx="${f.w/2}" fill="${isOn ? "var(--accent)" : "var(--bg-subtle)"}" stroke="${isOn ? "var(--accent)" : "var(--border-strong)"}" stroke-width="2"/>
            <text x="${f.x + f.w/2}" y="${f.y + 24}" text-anchor="middle" font-size="11" font-family="JetBrains Mono, monospace" font-weight="700" fill="${isOn ? "#fff" : "var(--text-muted)"}">${isOn ? activeCount : ""}</text>
          </g>
          <text x="${f.x + f.w/2}" y="232" text-anchor="middle" font-size="11" font-weight="${isOn ? "700" : "500"}" fill="${isOn ? "var(--accent)" : "var(--text-muted)"}">${FINGER_NAMES[i]}</text>`;
      }).join("");

      const rows = [1, 2, 3, 4].map(r => `<tr><th>Cycle ${r}</th>${[1,2,3,4,5,6,7,8].map(c => {
        const val = (r - 1) * 8 + c;
        const hl = (val % 8 === rem) ? "hl-a" : "";
        return `<td class="${hl}">${val}</td>`;
      }).join("")}</tr>`).join("");

      el.innerHTML = h(`
        <div class="vz-controls">
          <label class="vz-slider-group">
            <span>Count to</span>
            <input type="number" class="vz-input" id="p6-in" min="1" max="999999" value="${n}" />
          </label>
          <button class="vz-btn vz-primary" id="p6-anim">${timer.isRunning() ? "⏸ Stop" : "▶ Animate 1 → 16"}</button>
          <button class="vz-btn" id="p6-1000">Set 1000</button>
        </div>
        <div class="vz-metrics">
          <span class="vz-metric">Period<strong>8 counts</strong></span>
          <span class="vz-metric">${n} mod 8<strong>${rem}</strong></span>
          <span class="vz-metric">Full cycles<strong>${q}</strong></span>
          <span class="vz-metric">Landing finger<strong>${CYCLE[rem].name}</strong></span>
        </div>
        <div class="vz-stage">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:20px;">
            <svg class="vz-svg" viewBox="0 0 265 245" width="215">
              <rect x="74" y="132" width="166" height="82" rx="34" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-width="2"/>
              ${fingersSvg}
            </svg>
            <div style="overflow-x:auto;">
              <table class="num-table" style="font-size:11.5px;">
                <tr><th>Mod 8</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>0</th></tr>
                <tr><th>Finger</th><th>Thumb</th><th>1st</th><th>Mid</th><th>Ring</th><th>Little</th><th>Ring</th><th>Mid</th><th>1st</th></tr>
                ${rows}
              </table>
            </div>
          </div>
        </div>
        <div class="vz-status ok">
          <code>${n} = ${q} × 8 + ${rem}</code> → Stops on <strong>${CYCLE[rem].name} finger</strong> (${CYCLE[rem].dir}).
        </div>
      `);

      el.querySelector("#p6-in").onchange = (e) => { timer.stop(); animCount = 0; target = parseInt(e.target.value, 10) || 1; render(); };
      el.querySelector("#p6-1000").onclick = () => { timer.stop(); animCount = 0; target = 1000; render(); };
      el.querySelector("#p6-anim").onclick = () => {
        if (timer.isRunning()) { timer.stop(); animCount = 0; render(); return; }
        animCount = 1;
        render();
        timer.start(() => {
          animCount++;
          if (animCount > 16) { animCount = 0; timer.stop(); }
          render();
        }, 380);
      };
    }
    render();
    return () => timer.stop();
  };

  /* =========================================================================
     #7 — Bridge Crossing at Night (Greedy 19 vs Optimal 17)
     ========================================================================= */
  V[7] = function (el) {
    const OPT = [
      { left: [1,2,5,10], right: [], side: "left", t: 0, move: "Start: everyone on left bank with flashlight." },
      { left: [5,10], right: [1,2], side: "right", t: 2, move: "1 & 2 cross → (+2 min)" },
      { left: [1,5,10], right: [2], side: "left", t: 3, move: "1 returns ← (+1 min) · Person 2 waits on far side!" },
      { left: [1], right: [2,5,10], side: "right", t: 13, move: "5 & 10 cross together → (+10 min) · 5 is hidden inside 10!" },
      { left: [1,2], right: [5,10], side: "left", t: 15, move: "2 returns ← (+2 min)" },
      { left: [], right: [1,2,5,10], side: "right", t: 17, move: "1 & 2 cross → (+2 min). Total = 17 min (OPTIMAL!)" }
    ];
    const GREEDY = [
      { left: [1,2,5,10], right: [], side: "left", t: 0, move: "Start: everyone on left bank with flashlight." },
      { left: [5,10], right: [1,2], side: "right", t: 2, move: "1 & 2 cross → (+2 min)" },
      { left: [1,5,10], right: [2], side: "left", t: 3, move: "1 returns ← (+1 min)" },
      { left: [10], right: [1,2,5], side: "right", t: 8, move: "1 & 5 cross → (+5 min)" },
      { left: [1,10], right: [2,5], side: "left", t: 9, move: "1 returns ← (+1 min)" },
      { left: [], right: [1,2,5,10], side: "right", t: 19, move: "1 & 10 cross → (+10 min). Total = 19 min (SUBOPTIMAL!)" }
    ];
    let step = 0;
    const timer = makeTimer();

    function laneHtml(title, s, isGood) {
      const done = step === 5;
      return `
        <div style="padding:12px;border-radius:10px;border:1px solid ${done ? (isGood ? "var(--green)" : "var(--amber)") : "var(--border)"};background:var(--bg-elevated);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="font-size:13px;">${title}</strong>
            <span style="font-family:var(--font-mono);font-size:13px;font-weight:700;color:${isGood ? "var(--green)" : "var(--amber)"}">${s.t} min</span>
          </div>
          <div class="river-scene" style="min-height:76px;">
            <div class="bank" style="padding:8px;"><div class="bank-items">${s.left.map(x => `<span class="entity-chip" style="padding:2px 7px;font-size:11.5px;cursor:default">${x}m</span>`).join("") || `<span style="font-size:11px;color:var(--text-soft)">—</span>`}</div></div>
            <div class="river-water ${s.side === "right" ? "has-boat-right" : "has-boat-left"}" style="min-height:76px;padding:8px;background:linear-gradient(180deg,#2c3440,#1e252e);">
              <span class="boat" style="padding:4px 8px;background:#8c5e35;">🔦</span>
            </div>
            <div class="bank" style="padding:8px;"><div class="bank-items">${s.right.map(x => `<span class="entity-chip" style="padding:2px 7px;font-size:11.5px;cursor:default">${x}m</span>`).join("") || `<span style="font-size:11px;color:var(--text-soft)">—</span>`}</div></div>
          </div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:7px;">${s.move}</div>
        </div>`;
    }

    function render() {
      el.innerHTML = h(`
        <div class="vz-controls">
          <button class="vz-btn" id="p7-prev" ${step === 0 ? "disabled" : ""}>← Prev</button>
          <button class="vz-btn vz-primary" id="p7-play">${timer.isRunning() ? "⏸ Pause" : "▶ Compare Side-by-Side"}</button>
          <button class="vz-btn" id="p7-next" ${step === 5 ? "disabled" : ""}>Next →</button>
          <button class="vz-btn" id="p7-reset">Reset</button>
        </div>
        <div style="display:grid;gap:12px;">
          ${laneHtml("Optimal Schedule (Pair 5 & 10 Together)", OPT[step], true)}
          ${laneHtml("Greedy Schedule (Fastest Escorts Everyone)", GREEDY[step], false)}
        </div>
        <div class="vz-status ${step === 5 ? "ok" : "info"}">
          ${step === 5
            ? "Pairing <strong>5 & 10</strong> saves <strong>2 full minutes</strong> (17 vs 19) because person 5 crosses 'for free' at person 10's pace!"
            : `Step ${step} / 5 · Notice how the greedy schedule makes person 5 and person 10 cross on separate trips.`}
        </div>
      `);
      el.querySelector("#p7-prev").onclick = () => { timer.stop(); step = Math.max(0, step - 1); render(); };
      el.querySelector("#p7-next").onclick = () => { timer.stop(); step = Math.min(5, step + 1); render(); };
      el.querySelector("#p7-reset").onclick = () => { timer.stop(); step = 0; render(); };
      el.querySelector("#p7-play").onclick = () => {
        if (timer.isRunning()) { timer.stop(); render(); return; }
        if (step === 5) step = 0;
        timer.start(() => {
          step++;
          if (step >= 5) { step = 5; timer.stop(); }
          render();
        }, 1250);
        render();
      };
    }
    render();
    return () => timer.stop();
  };

  /* =========================================================================
     #8 — Jigsaw Puzzle Assembly
     ========================================================================= */
  V[8] = function (el) {
    let n = 12;
    let sections = Array.from({length: n}, (_, i) => [i + 1]);
    let moves = 0;
    const COLORS = ["#a81e2c","#25589e","#1e7a48","#9a7428","#156f6a","#6b4fa0","#b45d09","#434d5b"];

    function reset() {
      sections = Array.from({length: n}, (_, i) => [i + 1]);
      moves = 0;
    }

    function mergeRandom() {
      if (sections.length <= 1) return;
      const i = Math.floor(Math.random() * sections.length);
      let j = Math.floor(Math.random() * (sections.length - 1));
      if (j >= i) j++;
      sections[i] = sections[i].concat(sections[j]);
      sections.splice(j, 1);
      moves++;
    }

    function mergeBalanced() {
      if (sections.length <= 1) return;
      // Merge the two smallest sections
      const idxs = sections.map((s, i) => [s.length, i]).sort((a, b) => a[0] - b[0]);
      const a = idxs[0][1], b = idxs[1][1];
      const lo = Math.min(a, b), hi = Math.max(a, b);
      sections[lo] = sections[lo].concat(sections[hi]);
      sections.splice(hi, 1);
      moves++;
    }

    function mergeBiggest() {
      if (sections.length <= 1) return;
      const idxs = sections.map((s, i) => [s.length, i]).sort((a, b) => b[0] - a[0]);
      const a = idxs[0][1], b = idxs[1][1];
      const lo = Math.min(a, b), hi = Math.max(a, b);
      sections[lo] = sections[lo].concat(sections[hi]);
      sections.splice(hi, 1);
      moves++;
    }

    function render() {
      const done = sections.length === 1;
      el.innerHTML = h(`
        <div class="vz-controls">
          <label class="vz-slider-group">
            <span>Demo pieces <strong>n = ${n}</strong></span>
            <input type="range" id="p8-n" min="4" max="20" value="${n}" />
          </label>
          <button class="vz-btn vz-primary" id="p8-rand" ${done ? "disabled" : ""}>Merge Random 2</button>
          <button class="vz-btn" id="p8-small" ${done ? "disabled" : ""}>Merge 2 Smallest</button>
          <button class="vz-btn" id="p8-big" ${done ? "disabled" : ""}>Merge 2 Largest</button>
          <button class="vz-btn" id="p8-reset">Reset</button>
        </div>
        <div class="vz-metrics">
          <span class="vz-metric">Sections left<strong>${sections.length}</strong></span>
          <span class="vz-metric">Moves made<strong>${moves}</strong></span>
          <span class="vz-metric">Invariant (sections + moves)<strong>${sections.length + moves} = ${n}</strong></span>
        </div>
        <div class="vz-stage">
          <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;">
            ${sections.map((sec, idx) => `
              <div style="padding:7px 10px;border-radius:8px;border:2px solid ${COLORS[idx % COLORS.length]};background:color-mix(in srgb, ${COLORS[idx % COLORS.length]} 12%, var(--bg-elevated));font-family:var(--font-mono);font-size:11.5px;font-weight:600;">
                🧩 [${sec.length}] <span style="opacity:.75;font-weight:400">${sec.length <= 5 ? sec.join(",") : sec.slice(0,3).join(",") + "…"}</span>
              </div>`).join("")}
          </div>
        </div>
        <div class="vz-status ${done ? "ok" : "info"}">
          ${done
            ? `Completed in <strong>${moves} = n − 1</strong> moves! For the book's <strong>500-piece</strong> puzzle, ANY merge order takes exactly <strong>499 moves</strong>.`
            : `Every single move decreases section count by 1. No matter which two sections you join, <code>sections + moves</code> remains locked at <strong>${n}</strong>!`}
        </div>
      `);
      el.querySelector("#p8-n").oninput = (e) => { n = Number(e.target.value); reset(); render(); };
      el.querySelector("#p8-rand").onclick = () => { mergeRandom(); render(); };
      el.querySelector("#p8-small").onclick = () => { mergeBalanced(); render(); };
      el.querySelector("#p8-big").onclick = () => { mergeBiggest(); render(); };
      el.querySelector("#p8-reset").onclick = () => { reset(); render(); };
    }
    render();
  };

  /* =========================================================================
     #9 — Mental Arithmetic (10×10 Diagonal Table)
     ========================================================================= */
  V[9] = function (el) {
    let method = 1;
    let hover = null; // [r, c]
    let hlRow = 0;

    function render() {
      const cells = [];
      for (let r = 0; r < 10; r++) {
        let rowHtml = `<tr>`;
        for (let c = 0; c < 10; c++) {
          const val = r + c + 1;
          let cls = "";
          if (method === 1) {
            if (r + c === 9) cls = "hl-diag";
            if (hover && hover[0] === r && hover[1] === c) cls = "hl-a";
            else if (hover && hover[0] === 9 - c && hover[1] === 9 - r && hover[0] + hover[1] !== 9) cls = "hl-b";
          } else {
            if (r === hlRow) cls = "hl-a";
          }
          rowHtml += `<td class="${cls}" data-r="${r}" data-c="${c}" style="cursor:pointer;min-width:30px;padding:4px 6px;font-size:11.5px;">${val}</td>`;
        }
        if (method === 2) {
          const rSum = 55 + r * 10;
          rowHtml += `<th class="${r === hlRow ? "hl-a" : ""}" style="font-size:11px;">${rSum}</th>`;
        }
        rowHtml += `</tr>`;
        cells.push(rowHtml);
      }
      const pairInfo = (hover && method === 1)
        ? (hover[0] + hover[1] === 9
          ? `Diagonal cell (${hover[0]+1},${hover[1]+1}) = <strong>10</strong> (10 such cells → sum = 100).`
          : `Pair (${hover[0]+1},${hover[1]+1}) = <strong>${hover[0]+hover[1]+1}</strong> + mirror (${10-hover[1]},${10-hover[0]}) = <strong>${19-(hover[0]+hover[1])}</strong> = <strong>20</strong>!`)
        : (method === 1
          ? `Hover any cell to highlight its Gauss symmetric mirror pair summing to <strong>20</strong>.`
          : `Row ${hlRow + 1} sums to <strong>55 + ${hlRow}×10 = ${55 + hlRow * 10}</strong>. Total = 10×55 + 10×45 = <strong>1000</strong>.`);

      el.innerHTML = h(`
        <div class="vz-subtabs">
          <button class="vz-subtab ${method === 1 ? "active" : ""}" data-m="1">Method 1: Gauss Pairing (45×20 + 100)</button>
          <button class="vz-subtab ${method === 2 ? "active" : ""}" data-m="2">Method 2: Row Sums (55×10 + 10×45)</button>
        </div>
        ${method === 2 ? `<div class="vz-controls"><label class="vz-slider-group"><span>Inspect row <strong>${hlRow + 1}</strong></span><input type="range" id="p9-row" min="0" max="9" value="${hlRow}" /></label></div>` : ""}
        <div class="vz-stage">
          <table class="num-table">
            ${method === 2 ? `<tr><th colspan="10" style="font-size:11px;">10 × 10 Table</th><th>Row Sum</th></tr>` : ""}
            ${cells.join("")}
          </table>
        </div>
        <div class="vz-status ok">${pairInfo}</div>
      `);

      el.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { method = Number(b.dataset.m); render(); });
      if (method === 1) {
        el.querySelectorAll("td[data-r]").forEach(td => {
          td.onmouseenter = () => { hover = [Number(td.dataset.r), Number(td.dataset.c)]; render(); };
        });
      } else {
        el.querySelector("#p9-row").oninput = (e) => { hlRow = Number(e.target.value); render(); };
      }
    }
    render();
  };

  /* =========================================================================
     #10 — A Fake Among Eight Coins
     ========================================================================= */
  V[10] = function (el) {
    let fake = 5; // 1..8
    let mode = "adaptive"; // adaptive | nonadaptive
    let step = 0;

    function getAdaptiveSteps(f) {
      const w1L = [1,2,3], w1R = [4,5,6];
      const w1 = w1L.includes(f) ? "left" : (w1R.includes(f) ? "right" : "eq");
      let w2L, w2R, suspects;
      if (w1 === "eq") { suspects = [7,8]; w2L = [7]; w2R = [8]; }
      else if (w1 === "left") { suspects = [1,2,3]; w2L = [1]; w2R = [2]; }
      else { suspects = [4,5,6]; w2L = [4]; w2R = [5]; }
      const w2 = w2L.includes(f) ? "left" : (w2R.includes(f) ? "right" : "eq");
      const found = w2 === "left" ? w2L[0] : (w2 === "right" ? w2R[0] : suspects[2]);
      return [
        { panL: [], panR: [], tilt: "", elim: [], msg: "Choose which coin is secretly lighter, then run the 2-weighing 3-way split." },
        { panL: w1L, panR: w1R, tilt: w1 === "left" ? "tilt-left" : (w1 === "right" ? "tilt-right" : ""), elim: [1,2,3,4,5,6,7,8].filter(c => !suspects.includes(c)),
          msg: `Weighing 1: {1,2,3} vs {4,5,6} → ${w1 === "eq" ? "BALANCED! Fake must be in {7,8}." : (w1 === "left" ? "LEFT is lighter! Fake is in {1,2,3}." : "RIGHT is lighter! Fake is in {4,5,6}.")}` },
        { panL: w2L, panR: w2R, tilt: w2 === "left" ? "tilt-left" : (w2 === "right" ? "tilt-right" : ""), elim: [1,2,3,4,5,6,7,8].filter(c => c !== found),
          found,
          msg: `Weighing 2: {${w2L}} vs {${w2R}} → ${w2 === "eq" ? `BALANCED! The unweighed suspect #${found} is FAKE!` : `Coin #${found} is lighter → FAKE FOUND in just 2 weighings!`}` }
      ];
    }

    function getNonAdaptiveSteps(f) {
      const L = ["A","B","C","D","E","F","G","H"];
      const w1L = [1,2,3], w1R = [6,7,8];
      const w2L = [1,4,6], w2R = [3,5,8];
      const w1 = w1L.includes(f) ? "left" : (w1R.includes(f) ? "right" : "eq");
      const w2 = w2L.includes(f) ? "left" : (w2R.includes(f) ? "right" : "eq");
      return [
        { panL: [], panR: [], tilt: "", elim: [], msg: "Non-adaptive: BOTH weighings are predetermined (ABC vs FGH, then ADF vs CEH)!" },
        { panL: w1L, panR: w1R, tilt: w1 === "left" ? "tilt-left" : (w1 === "right" ? "tilt-right" : ""), elim: [],
          msg: `Weighing 1 (ABC vs FGH): ${w1 === "eq" ? "EQUAL (=)" : (w1 === "left" ? "LEFT lighter (<)" : "RIGHT lighter (>)")}` },
        { panL: w2L, panR: w2R, tilt: w2 === "left" ? "tilt-left" : (w2 === "right" ? "tilt-right" : ""), elim: [1,2,3,4,5,6,7,8].filter(c => c !== f), found: f,
          msg: `Weighing 2 (ADF vs CEH): ${w2 === "eq" ? "EQUAL (=)" : (w2 === "left" ? "LEFT lighter (<)" : "RIGHT lighter (>)")} → Uniquely identifies coin #${f} (${L[f-1]})!` }
      ];
    }

    function render() {
      const steps = mode === "adaptive" ? getAdaptiveSteps(fake) : getNonAdaptiveSteps(fake);
      const s = steps[step];
      const renderCoin = (c, isPan) => {
        const cls = s.found === c ? "fake-reveal" : (s.elim.includes(c) ? "eliminated" : "");
        return `<span class="coin ${cls}" ${!isPan ? `data-setfake="${c}" title="Make coin #${c} the lighter fake"` : ""}>${c}</span>`;
      };

      el.innerHTML = h(`
        <div class="vz-subtabs">
          <button class="vz-subtab ${mode === "adaptive" ? "active" : ""}" data-mode="adaptive">Adaptive (3 vs 3 → 1 vs 1)</button>
          <button class="vz-subtab ${mode === "nonadaptive" ? "active" : ""}" data-mode="nonadaptive">Non-Adaptive (ABC vs FGH, ADF vs CEH)</button>
        </div>
        <div class="vz-controls">
          <button class="vz-btn" id="p10-prev" ${step === 0 ? "disabled" : ""}>← Prev</button>
          <button class="vz-btn vz-primary" id="p10-next" ${step === 2 ? "disabled" : ""}>${step === 0 ? "Weighing 1 →" : (step === 1 ? "Weighing 2 →" : "Solved!")}</button>
          <button class="vz-btn" id="p10-reset">Reset</button>
          <button class="vz-btn" id="p10-rand">Randomize Fake</button>
        </div>
        <div class="vz-stage">
          <div style="text-align:center;font-size:11.5px;color:var(--text-soft);margin-bottom:8px;">Click any coin below to set it as the secret lighter fake (currently <strong>#${fake}</strong>):</div>
          <div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-bottom:16px;">
            ${[1,2,3,4,5,6,7,8].map(c => `<button style="background:none;border:0;padding:0;cursor:pointer;" data-setfake="${c}"><span class="coin ${c === fake && step === 0 ? "fake-reveal" : (s.elim.includes(c) ? "eliminated" : (s.found === c ? "fake-reveal" : ""))}">${c}</span></button>`).join("")}
          </div>
          <div class="scale-wrap">
            <div class="scale-beam ${s.tilt}">
              <div class="scale-pan">${s.panL.map(c => renderCoin(c, true)).join("") || `<span style="font-size:11px;color:var(--text-soft)">Left Pan</span>`}</div>
              <div class="scale-pan">${s.panR.map(c => renderCoin(c, true)).join("") || `<span style="font-size:11px;color:var(--text-soft)">Right Pan</span>`}</div>
            </div>
            <div class="scale-fulcrum"></div>
          </div>
        </div>
        <div class="vz-status ${step === 2 ? "ok" : "info"}">${s.msg}</div>
      `);

      el.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => { mode = b.dataset.mode; step = 0; render(); });
      el.querySelectorAll("[data-setfake]").forEach(b => b.onclick = () => { fake = Number(b.dataset.setfake); step = 0; render(); });
      el.querySelector("#p10-prev").onclick = () => { step = Math.max(0, step - 1); render(); };
      el.querySelector("#p10-next").onclick = () => { step = Math.min(2, step + 1); render(); };
      el.querySelector("#p10-reset").onclick = () => { step = 0; render(); };
      el.querySelector("#p10-rand").onclick = () => { fake = 1 + Math.floor(Math.random() * 8); step = 0; render(); };
    }
    render();
  };
})();
