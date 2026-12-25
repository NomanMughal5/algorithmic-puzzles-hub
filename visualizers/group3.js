/* Interactive Visualizers — Puzzles #21 through #30 */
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
     #21 — Square Dissection
     ========================================================================= */
  V[21] = function (el) {
    let n = 9;
    const FILLS = ["#faeaec","#e9f0fa","#e7f5ed","#f8f1e1","#e6f4f3","#f1ecf9","#fef3e2"];

    function buildSquares(target) {
      if (target === 1) return [{ x: 0, y: 0, s: 1 }];
      if (target === 2 || target === 3 || target === 5) return null;
      const evenN = target % 2 === 0 ? target : target - 3;
      const k = evenN / 2;
      const u = 1 / k;
      const sq = [];
      for (let i = 0; i < k; i++) sq.push({ x: i * u, y: 0, s: u });
      for (let i = 1; i < k; i++) sq.push({ x: 0, y: i * u, s: u });
      sq.push({ x: u, y: u, s: 1 - u });
      if (target % 2 === 1) {
        const first = sq.shift();
        const hs = first.s / 2;
        sq.unshift(
          { x: first.x, y: first.y, s: hs, split: true },
          { x: first.x + hs, y: first.y, s: hs, split: true },
          { x: first.x, y: first.y + hs, s: hs, split: true },
          { x: first.x + hs, y: first.y + hs, s: hs, split: true }
        );
      }
      return sq;
    }

    function render() {
      const sqs = buildSquares(n);
      const S = 260;
      const body = sqs
        ? `<svg class="vz-svg" viewBox="-4 -4 ${S+8} ${S+8}" width="276">${sqs.map((q, i) => `
            <rect x="${q.x*S}" y="${q.y*S}" width="${q.s*S}" height="${q.s*S}" fill="${q.split ? "#fde68a" : FILLS[i % FILLS.length]}" stroke="#334155" stroke-width="1.6"/>
            <text x="${(q.x+q.s/2)*S}" y="${(q.y+q.s/2)*S}" text-anchor="middle" dominant-baseline="central" font-family="JetBrains Mono, monospace" font-size="${q.s < 0.14 ? 9 : 11}" font-weight="700" fill="#1e293b">${i+1}</text>`).join("")}</svg>`
        : `<div style="text-align:center;padding:38px 18px;font-family:var(--font-mono);color:var(--accent);">
            <div style="font-size:36px;margin-bottom:6px;">∅</div>
            <strong>n = ${n} is IMPOSSIBLE!</strong>
            <div style="font-size:12.5px;color:var(--text-muted);margin-top:6px;">The 4 corners of the big square must sit in 4 distinct smaller squares (impossible for 2, 3), and 5 leaves an L-shape requiring ≥ 2 more squares.</div>
           </div>`;

      el.innerHTML = h(`
        <div class="vz-controls">
          <label class="vz-slider-group">
            <span>Squares <strong>n = ${n}</strong></span>
            <input type="range" id="p21-n" min="1" max="16" value="${n}" />
          </label>
          <button class="vz-btn" id="p21-5">Try n = 5</button>
          <button class="vz-btn" id="p21-6">n = 6</button>
          <button class="vz-btn" id="p21-9">n = 9</button>
        </div>
        <div class="vz-stage">${body}</div>
        <div class="vz-status ${sqs ? "ok" : "err"}">
          ${!sqs ? `Dissecting a square into <strong>${n}</strong> squares is impossible (only n = 2, 3, 5 fail!).`
            : n === 1 ? "Trivial single square."
            : n % 2 === 0 ? `Even n = ${n} (k = ${n/2}): <strong>${n-1}</strong> border squares of side 1/${n/2} + <strong>1</strong> large square of side ${n/2-1}/${n/2}.`
            : `Odd n = ${n}: started with even <strong>${n-3}</strong> squares, then quartered the top-left corner square (yellow, <strong>+3</strong> net)!`}
        </div>
      `);
      el.querySelector("#p21-n").oninput = (e) => { n = Number(e.target.value); render(); };
      el.querySelector("#p21-5").onclick = () => { n = 5; render(); };
      el.querySelector("#p21-6").onclick = () => { n = 6; render(); };
      el.querySelector("#p21-9").onclick = () => { n = 9; render(); };
    }
    render();
  };

  /* =========================================================================
     #22 — Team Ordering (Round-Robin Insertion)
     ========================================================================= */
  V[22] = function (el) {
    const NAMES = ["A", "B", "C", "D", "E", "F"];
    let n = 5;
    let beats = [];
    let step = 1; // number of teams inserted (1..n)

    function makeTournament(cnt) {
      const m = Array.from({length: cnt}, () => Array(cnt).fill(false));
      for (let i = 0; i < cnt; i++) {
        for (let j = i + 1; j < cnt; j++) {
          if (Math.random() < 0.5) m[i][j] = true; else m[j][i] = true;
        }
      }
      return m;
    }
    beats = makeTournament(n);

    function buildTrace() {
      const list = [0];
      const trace = [{ list: [...list], note: `Start with team ${NAMES[0]}.` }];
      for (let x = 1; x < n; x++) {
        const pos = list.findIndex(t => beats[x][t]);
        let note;
        if (pos === -1) {
          list.push(x);
          note = `Team ${NAMES[x]} lost to everyone so far → append to the END.`;
        } else {
          const defeated = NAMES[list[pos]];
          const prev = pos > 0 ? NAMES[list[pos - 1]] : null;
          list.splice(pos, 0, x);
          note = prev
            ? `First team defeated by ${NAMES[x]} is ${defeated} (and ${prev} beat ${NAMES[x]}!) → insert ${NAMES[x]} between ${prev} and ${defeated}.`
            : `${NAMES[x]} beat the leader ${defeated} → insert ${NAMES[x]} at the FRONT!`;
        }
        trace.push({ list: [...list], inserted: x, note });
      }
      return trace;
    }

    function render() {
      const trace = buildTrace();
      if (step > n) step = n;
      const cur = trace[step - 1];
      const chain = cur.list.map((t, i) => {
        const isNew = t === cur.inserted;
        const chip = `<span style="padding:7px 13px;border-radius:8px;font-family:var(--font-mono);font-size:14px;font-weight:700;background:${isNew?"var(--accent)":"var(--bg-elevated)"};color:${isNew?"#fff":"var(--text)"};border:2px solid ${isNew?"var(--accent)":"var(--border-strong)"};">${NAMES[t]}</span>`;
        if (i === cur.list.length - 1) return chip;
        return `${chip}<span style="font-family:var(--font-mono);font-size:11px;color:var(--green);font-weight:700;">—beat→</span>`;
      }).join("");

      const matRows = beats.map((row, r) => `<tr><th>${NAMES[r]}</th>${row.map((w, c) => r===c?`<td style="color:var(--text-soft)">—</td>`:`<td class="${w?"hl-ok":""}" style="font-size:11px;">${w?"W":"L"}</td>`).join("")}</tr>`).join("");

      el.innerHTML = h(`
        <div class="vz-controls">
          <label class="vz-slider-group">
            <span>Teams <strong>n = ${n}</strong></span>
            <input type="range" id="p22-n" min="3" max="6" value="${n}" />
          </label>
          <button class="vz-btn" id="p22-prev" ${step <= 1 ? "disabled" : ""}>← Undo</button>
          <button class="vz-btn vz-primary" id="p22-next" ${step >= n ? "disabled" : ""}>Insert Next Team →</button>
          <button class="vz-btn" id="p22-rand">New Random Results</button>
        </div>
        <div class="vz-stage">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;padding:12px 0 18px;">${chain}</div>
          <div style="overflow-x:auto;">
            <table class="num-table" style="font-size:11.5px;">
              <tr><th>vs</th>${NAMES.slice(0, n).map(nm => `<th>${nm}</th>`).join("")}</tr>
              ${matRows}
            </table>
          </div>
        </div>
        <div class="vz-status ${step === n ? "ok" : "info"}">${cur.note}</div>
      `);
      el.querySelector("#p22-n").oninput = (e) => { n = Number(e.target.value); beats = makeTournament(n); step = 1; render(); };
      el.querySelector("#p22-prev").onclick = () => { step = Math.max(1, step - 1); render(); };
      el.querySelector("#p22-next").onclick = () => { step = Math.min(n, step + 1); render(); };
      el.querySelector("#p22-rand").onclick = () => { beats = makeTournament(n); step = 1; render(); };
    }
    render();
  };

  /* =========================================================================
     #23 — Polish National Flag Problem
     ========================================================================= */
  V[23] = function (el) {
    let arr = ["W","R","W","W","R","R","W","R","W","R"];
    let L = 0, R = arr.length - 1, swaps = 0, exams = 0, done = false;
    let msg = "Click any checker to toggle color, or step through the two-pointer algorithm!";
    const timer = makeTimer();

    function resetPtrs() {
      L = 0; R = arr.length - 1; swaps = 0; exams = 0; done = false;
      msg = "Pointers placed at L = 0 (left) and R = " + R + " (right).";
    }

    function stepOnce() {
      if (done) return;
      if (L >= R) { done = true; msg = `Partition complete in ${swaps} swap(s)! All Red precede all White.`; return; }
      if (arr[L] === "R") { exams++; L++; msg = `arr[${L-1}] is Red → advance L to ${L}.`; return; }
      if (arr[R] === "W") { exams++; R--; msg = `arr[${R+1}] is White → retreat R to ${R}.`; return; }
      [arr[L], arr[R]] = [arr[R], arr[L]];
      exams += 2; swaps++;
      msg = `Swapped arr[${L}] (W) ↔ arr[${R}] (R)! Both pointers move inward.`;
      L++; R--;
      if (L >= R) { done = true; msg += ` Done! Total swaps = ${swaps}.`; }
    }

    function render() {
      const slots = arr.map((c, i) => `
        <div class="checker-slot">
          <div class="checker ${c === "R" ? "red" : "white"} ${!done && i === L ? "ptr-l" : ""} ${!done && i === R ? "ptr-r" : ""}" data-i="${i}" title="Click to toggle R/W">${c}</div>
          <span class="checker-ptr" style="color:${!done && i === L ? "var(--blue)" : (!done && i === R ? "var(--gold)" : "var(--text-soft)")}">${!done && i === L && i === R ? "L,R" : (!done && i === L ? "L" : (!done && i === R ? "R" : i))}</span>
        </div>`).join("");

      el.innerHTML = h(`
        <div class="vz-controls">
          <button class="vz-btn vz-primary" id="p23-step" ${done ? "disabled" : ""}>Step →</button>
          <button class="vz-btn" id="p23-play">${timer.isRunning() ? "⏸ Pause" : "▶ Auto-Run"}</button>
          <button class="vz-btn" id="p23-rand">Shuffle Checkers</button>
          <button class="vz-btn" id="p23-reset">Reset Pointers</button>
        </div>
        <div class="vz-metrics">
          <span class="vz-metric">Swaps made<strong>${swaps} (optimal!)</strong></span>
          <span class="vz-metric">L pointer<strong>${L}</strong></span>
          <span class="vz-metric">R pointer<strong>${R}</strong></span>
        </div>
        <div class="vz-stage">
          <div class="checker-row">${slots}</div>
        </div>
        <div class="vz-status ${done ? "ok" : "info"}">${msg}</div>
      `);
      el.querySelectorAll("[data-i]").forEach(d => d.onclick = () => {
        timer.stop();
        const i = Number(d.dataset.i);
        arr[i] = arr[i] === "R" ? "W" : "R";
        resetPtrs(); render();
      });
      el.querySelector("#p23-step").onclick = () => { timer.stop(); stepOnce(); render(); };
      el.querySelector("#p23-reset").onclick = () => { timer.stop(); resetPtrs(); render(); };
      el.querySelector("#p23-rand").onclick = () => {
        timer.stop();
        arr = Array.from({length: 10}, () => Math.random() < 0.5 ? "R" : "W");
        resetPtrs(); render();
      };
      el.querySelector("#p23-play").onclick = () => {
        if (timer.isRunning()) { timer.stop(); render(); return; }
        if (done) resetPtrs();
        timer.start(() => {
          stepOnce(); render();
          if (done) { timer.stop(); render(); }
        }, 420);
        render();
      };
    }
    render();
    return () => timer.stop();
  };

  /* =========================================================================
     #24 — Chessboard Colorings (Knight, Bishop, King, Rook)
     ========================================================================= */
  V[24] = function (el) {
    let piece = "knight";
    let n = 6;
    let focus = [2, 2];
    const PALETTE = ["#a81e2c","#25589e","#1e7a48","#c78b20","#156f6a","#7c52a0","#c4512c","#475569"];

    function colorOf(r, c) {
      if (piece === "knight") return n === 2 ? 0 : (r + c) % 2;
      if (piece === "bishop") return c;
      if (piece === "king") return (r % 2) * 2 + (c % 2);
      return (r + c) % n; // rook Latin square
    }
    function threatens(r1, c1, r2, c2) {
      if (r1 === r2 && c1 === c2) return false;
      const dr = Math.abs(r1 - r2), dc = Math.abs(c1 - c2);
      if (piece === "knight") return (dr === 2 && dc === 1) || (dr === 1 && dc === 2);
      if (piece === "bishop") return dr === dc;
      if (piece === "king") return dr <= 1 && dc <= 1;
      return r1 === r2 || c1 === c2;
    }

    function render() {
      const fr = Math.min(n - 1, focus[0]), fc = Math.min(n - 1, focus[1]);
      const sym = { knight: "♞", bishop: "♝", king: "♚", rook: "♜" }[piece];
      const countColors = {
        knight: n === 2 ? 1 : 2,
        bishop: n,
        king: 4,
        rook: n
      }[piece];

      let cells = "";
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const cid = colorOf(r, c);
          const isF = r === fr && c === fc;
          const isAtk = threatens(fr, fc, r, c);
          cells += `<button class="cg-cell sm" data-r="${r}" data-c="${c}" style="background:${PALETTE[cid % PALETTE.length]};color:#fff;border:${isAtk?"2.5px solid #fff":"0.5px solid rgba(255,255,255,0.28)"};box-shadow:${isAtk?"inset 0 0 0 2px #111":"none"};cursor:pointer;padding:0;font-weight:700;opacity:${isF||isAtk?1:0.82};">${isF ? sym : (isAtk ? "•" : cid + 1)}</button>`;
        }
      }

      el.innerHTML = h(`
        <div class="vz-subtabs">
          <button class="vz-subtab ${piece==="knight"?"active":""}" data-p="knight">Knight</button>
          <button class="vz-subtab ${piece==="bishop"?"active":""}" data-p="bishop">Bishop</button>
          <button class="vz-subtab ${piece==="king"?"active":""}" data-p="king">King</button>
          <button class="vz-subtab ${piece==="rook"?"active":""}" data-p="rook">Rook (Latin Sq)</button>
        </div>
        <div class="vz-controls">
          <label class="vz-slider-group">
            <span>Board size <strong>${n} × ${n}</strong></span>
            <input type="range" id="p24-n" min="2" max="8" value="${n}" />
          </label>
        </div>
        <div class="vz-metrics">
          <span class="vz-metric">Minimum colors needed<strong>${countColors}</strong></span>
          <span class="vz-metric">Focus square<strong>(${fr+1}, ${fc+1}) · Color ${colorOf(fr,fc)+1}</strong></span>
        </div>
        <div class="vz-stage">
          <div class="chess-grid" style="grid-template-columns:repeat(${n},36px);">${cells}</div>
        </div>
        <div class="vz-status ok">
          Click any square to place ${sym} — notice every threatened square (<strong>•</strong>) has a <strong>different color</strong> than Color ${colorOf(fr,fc)+1}!
        </div>
      `);
      el.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { piece = b.dataset.p; render(); });
      el.querySelector("#p24-n").oninput = (e) => { n = Number(e.target.value); render(); };
      el.querySelectorAll("button[data-r]").forEach(b => b.onclick = () => { focus = [Number(b.dataset.r), Number(b.dataset.c)]; render(); });
    }
    render();
  };

  /* =========================================================================
     #25 — The Best Time to Be Alive (Sweep Line)
     ========================================================================= */
  V[25] = function (el) {
    const PEOPLE = [
      { name: "Copernicus", b: 1473, d: 1543 },
      { name: "Galileo", b: 1564, d: 1642 },
      { name: "Kepler", b: 1571, d: 1630 },
      { name: "Descartes", b: 1596, d: 1650 },
      { name: "Pascal", b: 1623, d: 1662 },
      { name: "Newton", b: 1642, d: 1727 }, // tie year with Galileo's death!
      { name: "Leibniz", b: 1646, d: 1716 }
    ];
    // Build sorted events: deaths (-1) BEFORE births (+1) on tie years
    const events = [];
    PEOPLE.forEach(p => {
      events.push({ year: p.b, delta: 1, name: p.name, sym: "(" });
      events.push({ year: p.d, delta: -1, name: p.name, sym: ")" });
    });
    events.sort((a, b) => a.year !== b.year ? a.year - b.year : a.delta - b.delta);

    let running = 0, maxC = 0, bestIdx = 0;
    const counts = events.map((ev, i) => {
      running += ev.delta;
      if (running > maxC) { maxC = running; bestIdx = i; }
      return running;
    });
    let cursor = bestIdx;

    function render() {
      const minY = 1460, maxY = 1740;
      const sx = y => 115 + ((y - minY) / (maxY - minY)) * 340;
      const ev = events[cursor];
      const nextEv = events[Math.min(events.length - 1, cursor + 1)];
      const curCount = counts[cursor];

      const bars = PEOPLE.map((p, i) => {
        const y = 26 + i * 24;
        const alive = p.b <= ev.year && p.d > ev.year;
        return `
          <text x="108" y="${y+9}" text-anchor="end" font-size="11" font-family="Inter, sans-serif" font-weight="${alive?"700":"400"}" fill="${alive?"var(--text)":"var(--text-soft)"}">${p.name}</text>
          <rect x="${sx(p.b)}" y="${y}" width="${Math.max(4, sx(p.d)-sx(p.b))}" height="14" rx="4" fill="${alive?"var(--accent)":"var(--border-strong)"}" opacity="${alive?0.9:0.55}"/>
          <text x="${sx(p.b)+4}" y="${y+10}" font-size="9" font-family="JetBrains Mono, monospace" fill="#fff">${p.b}–${p.d}</text>`;
      }).join("");

      const parens = events.map((e, i) => `
        <button data-ev="${i}" title="${e.year}: ${e.name} ${e.delta>0?"born":"died"}" style="padding:3px 6px;border-radius:5px;border:1px solid ${i===cursor?"var(--accent)":(i===bestIdx?"var(--green)":"var(--border)")};background:${i===cursor?"var(--accent)":(i===bestIdx?"var(--green-soft)":"var(--bg-elevated)")};color:${i===cursor?"#fff":"var(--text)"};font-family:var(--font-mono);font-size:11.5px;font-weight:700;cursor:pointer;">
          ${e.sym}<span style="font-size:9px;opacity:.8;display:block;">${counts[i]}</span>
        </button>`).join("");

      el.innerHTML = h(`
        <div class="vz-controls">
          <button class="vz-btn" id="p25-prev" ${cursor===0?"disabled":""}>← Prev Event</button>
          <button class="vz-btn" id="p25-next" ${cursor===events.length-1?"disabled":""}>Next Event →</button>
          <button class="vz-btn vz-primary" id="p25-peak">Jump to Peak (${maxC} alive)</button>
        </div>
        <div class="vz-metrics">
          <span class="vz-metric">Current event<strong>${ev.year} (${ev.name} ${ev.delta>0?"born +1":"died −1"})</strong></span>
          <span class="vz-metric">Alive count<strong>${curCount}</strong></span>
          <span class="vz-metric">Peak interval<strong>${events[bestIdx].year}–${events[bestIdx+1].year} (${maxC})</strong></span>
        </div>
        <div class="vz-stage">
          <svg class="vz-svg" viewBox="0 0 475 210" width="490">
            <rect x="${sx(events[bestIdx].year)}" y="16" width="${Math.max(4, sx(events[bestIdx+1].year)-sx(events[bestIdx].year))}" height="178" fill="var(--green)" opacity="0.14"/>
            ${bars}
            <line x1="${sx(ev.year)}" y1="12" x2="${sx(ev.year)}" y2="196" stroke="var(--blue)" stroke-width="2.2" stroke-dasharray="4 3"/>
            <text x="${sx(ev.year)}" y="206" text-anchor="middle" font-size="10.5" font-family="JetBrains Mono, monospace" font-weight="700" fill="var(--blue)">${ev.year}</text>
          </svg>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin-top:10px;">${parens}</div>
        </div>
        <div class="vz-status ${cursor===bestIdx?"ok":"info"}">
          Notice the <strong>1642 tie</strong>: Galileo died (<code>)</code>) the same year Newton was born (<code>(</code>)—deaths are processed <em>before</em> births, keeping the count exact!
          Next interval after ${ev.year}: <strong>${ev.year}–${nextEv.year}</strong> (${curCount} alive).
        </div>
      `);
      el.querySelector("#p25-prev").onclick = () => { cursor = Math.max(0, cursor - 1); render(); };
      el.querySelector("#p25-next").onclick = () => { cursor = Math.min(events.length - 1, cursor + 1); render(); };
      el.querySelector("#p25-peak").onclick = () => { cursor = bestIdx; render(); };
      el.querySelectorAll("[data-ev]").forEach(b => b.onclick = () => { cursor = Number(b.dataset.ev); render(); });
    }
    render();
  };

  /* =========================================================================
     #26 — Find the Rank (TURING = 598 / 720)
     ========================================================================= */
  V[26] = function (el) {
    const BASE = "GINRTU";
    let word = "TURING";
    const fact = k => k <= 1 ? 1 : k * fact(k - 1);

    function computeRank(w) {
      let pool = BASE.split("");
      let steps = [];
      let rank = 1;
      for (let i = 0; i < w.length; i++) {
        const ch = w[i];
        const idx = pool.indexOf(ch);
        const f = fact(pool.length - 1);
        const skipped = idx * f;
        rank += skipped;
        steps.push({ pos: i + 1, ch, smaller: pool.slice(0, idx), f, skipped, after: pool.slice(idx + 1).length });
        pool.splice(idx, 1);
      }
      return { rank, steps, afterCount: 720 - rank };
    }

    function render() {
      const valid = word.length === 6 && word.split("").sort().join("") === BASE;
      const res = valid ? computeRank(word) : null;

      el.innerHTML = h(`
        <div class="vz-controls">
          <label class="vz-slider-group">
            <span>Permutation</span>
            <input type="text" id="p26-w" class="vz-input" maxlength="6" value="${word}" style="width:105px;text-transform:uppercase;letter-spacing:.12em;font-weight:700;" />
          </label>
          <button class="vz-btn vz-primary" id="p26-turing">TURING</button>
          <button class="vz-btn" id="p26-first">GINRTU (#1)</button>
          <button class="vz-btn" id="p26-last">UTRNIG (#720)</button>
          <button class="vz-btn" id="p26-rand">Random</button>
        </div>
        ${valid ? `
          <div class="vz-metrics">
            <span class="vz-metric">1-indexed rank<strong>${res.rank} / 720</strong></span>
            <span class="vz-metric">Words after it<strong>${res.afterCount}</strong></span>
          </div>
          <div class="vz-stage">
            <table class="num-table" style="width:100%;font-size:12px;">
              <tr><th>Pos</th><th>Letter</th><th>Smaller Unused</th><th>× (6−i)!</th><th>Words Before</th></tr>
              ${res.steps.map(s => `
                <tr>
                  <td>#${s.pos}</td>
                  <td><strong>${s.ch}</strong></td>
                  <td>${s.smaller.length ? s.smaller.join(", ") : "—"} (${s.smaller.length})</td>
                  <td>${s.f}</td>
                  <td class="${s.skipped ? "hl-a" : ""}">+${s.skipped}</td>
                </tr>`).join("")}
              <tr><th colspan="4" style="text-align:right;">Rank = 1 + sum</th><th style="color:var(--accent);">${res.rank}</th></tr>
            </table>
          </div>
          <div class="vz-status ok">
            ${word === "TURING"
              ? `<strong>TURING = 598!</strong> Book shortcut: words <em>after</em> TURING are <code>U***** (5!=120)</code> + <code>TURN** (2!=2)</code> = 122 → <code>720 − 122 = 598</code>.`
              : `<strong>${word}</strong> sits at position <strong>#${res.rank}</strong> out of 720 (with ${res.afterCount} words after it).`}
          </div>
        ` : `<div class="vz-status err">Please enter a permutation of the exact 6 letters <strong>G, I, N, R, T, U</strong>.</div>`}
      `);
      el.querySelector("#p26-w").oninput = (e) => {
        const val = e.target.value.toUpperCase().replace(/[^A-Z]/g, "");
        word = val;
        if (val.length === 6) render();
      };
      el.querySelector("#p26-turing").onclick = () => { word = "TURING"; render(); };
      el.querySelector("#p26-first").onclick = () => { word = "GINRTU"; render(); };
      el.querySelector("#p26-last").onclick = () => { word = "UTRNIG"; render(); };
      el.querySelector("#p26-rand").onclick = () => {
        const a = BASE.split("");
        for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
        word = a.join(""); render();
      };
    }
    render();
  };

  /* =========================================================================
     #27 — The Icosian Game (Dodecahedron Hamilton Circuit)
     ========================================================================= */
  V[27] = function (el) {
    const cx = 190, cy = 175;
    const pt = (r, deg) => {
      const rad = (deg - 90) * Math.PI / 180;
      return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
    };
    const V_POS = [
      ...Array.from({length: 5}, (_, i) => pt(145, i * 72)),        // 0..4 outer
      ...Array.from({length: 10}, (_, i) => pt(95, i * 36)),        // 5..14 middle
      ...Array.from({length: 5}, (_, i) => pt(48, i * 72 + 36))     // 15..19 inner
    ];
    const EDGES = [
      [0,1],[1,2],[2,3],[3,4],[4,0],
      [0,5],[1,7],[2,9],[3,11],[4,13],
      [5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13],[13,14],[14,5],
      [6,15],[8,16],[10,17],[12,18],[14,19],
      [15,16],[16,17],[17,18],[18,19],[19,15]
    ];
    const adj = Array.from({length: 20}, () => []);
    EDGES.forEach(([u, v]) => { adj[u].push(v); adj[v].push(u); });

    // Verified 20-vertex closed Hamilton circuit
    const SOL = [0,1,2,3,4,13,12,11,10,9,8,7,6,15,16,17,18,19,14,5,0];
    let path = [0];
    const timer = makeTimer();

    function isClosed() {
      return path.length === 21 && path[0] === path[20];
    }

    function render() {
      const edgeSet = new Set();
      for (let i = 0; i < path.length - 1; i++) {
        const a = path[i], b = path[i + 1];
        edgeSet.add(`${Math.min(a,b)}-${Math.max(a,b)}`);
      }
      const last = path[path.length - 1];
      const visited = new Set(path);

      const edgesSvg = EDGES.map(([u, v]) => {
        const k = `${Math.min(u,v)}-${Math.max(u,v)}`;
        const on = edgeSet.has(k);
        return `<line x1="${V_POS[u][0].toFixed(1)}" y1="${V_POS[u][1].toFixed(1)}" x2="${V_POS[v][0].toFixed(1)}" y2="${V_POS[v][1].toFixed(1)}" stroke="${on ? "var(--accent)" : "var(--border-strong)"}" stroke-width="${on ? 4 : 2}"/>`;
      }).join("");

      const nodesSvg = V_POS.map(([x, y], i) => {
        const isLast = i === last && !isClosed();
        const isStart = i === path[0];
        const canMove = !isClosed() && adj[last].includes(i) && (!visited.has(i) || (path.length === 20 && i === path[0]));
        const fill = isLast ? "var(--accent)" : (isStart ? "var(--green)" : (visited.has(i) ? "var(--blue)" : "var(--bg-elevated)"));
        const tc = isLast || isStart || visited.has(i) ? "#fff" : "var(--text)";
        return `<g data-v="${i}" style="cursor:${canMove?"pointer":"default"};">
          ${canMove ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15" fill="none" stroke="var(--gold)" stroke-width="2" stroke-dasharray="3 2"/>` : ""}
          <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10.5" fill="${fill}" stroke="${canMove?"var(--gold)":"var(--text-muted)"}" stroke-width="1.8"/>
          <text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="9" font-family="JetBrains Mono, monospace" font-weight="700" fill="${tc}">${i+1}</text>
        </g>`;
      }).join("");

      el.innerHTML = h(`
        <div class="vz-controls">
          <button class="vz-btn vz-primary" id="p27-anim">${timer.isRunning() ? "⏸ Pause" : "▶ Animate Solution"}</button>
          <button class="vz-btn" id="p27-show">Show Full Circuit</button>
          <button class="vz-btn" id="p27-undo" ${path.length <= 1 ? "disabled" : ""}>Undo</button>
          <button class="vz-btn" id="p27-reset">Reset</button>
        </div>
        <div class="vz-metrics">
          <span class="vz-metric">Cities visited<strong>${isClosed() ? 20 : visited.size} / 20</strong></span>
          <span class="vz-metric">Edges used<strong>${path.length - 1} / 20</strong></span>
        </div>
        <div class="vz-stage">
          <svg class="vz-svg" viewBox="0 0 380 350" width="370">${edgesSvg}${nodesSvg}</svg>
        </div>
        <div class="vz-status ${isClosed() ? "ok" : "info"}">
          ${isClosed()
            ? "🎉 Complete <strong>Hamilton circuit</strong>! All 20 cities visited exactly once and returned to start."
            : "Click any glowing dashed neighbor to trace your own closed 20-city tour, or animate a valid solution!"}
        </div>
      `);
      el.querySelectorAll("[data-v]").forEach(g => g.onclick = () => {
        if (isClosed()) return;
        const v = Number(g.dataset.v);
        if (!adj[last].includes(v)) return;
        if (!visited.has(v) || (path.length === 20 && v === path[0])) {
          timer.stop(); path.push(v); render();
        }
      });
      el.querySelector("#p27-undo").onclick = () => { timer.stop(); if (path.length > 1) path.pop(); render(); };
      el.querySelector("#p27-reset").onclick = () => { timer.stop(); path = [0]; render(); };
      el.querySelector("#p27-show").onclick = () => { timer.stop(); path = [...SOL]; render(); };
      el.querySelector("#p27-anim").onclick = () => {
        if (timer.isRunning()) { timer.stop(); render(); return; }
        path = [SOL[0]]; render();
        let idx = 1;
        timer.start(() => {
          path.push(SOL[idx++]);
          if (idx >= SOL.length) timer.stop();
          render();
        }, 260);
      };
    }
    render();
    return () => timer.stop();
  };

  /* =========================================================================
     #28 — Figure Tracing (Euler Circuits & Paths)
     ========================================================================= */
  V[28] = function (el) {
    let fig = "a";
    let traceStep = 0;
    const timer = makeTimer();

    const FIGS = {
      a: {
        title: "Fig (a): Three Squares — Euler Circuit (0 odd vertices)",
        w: 360, h: 270,
        pts: {
          1:[180,30], 2:[300,30],
          3:[120,82], 4:[180,82], 5:[240,82],
          6:[60,134], 7:[120,134], 8:[180,134], 9:[240,134], 10:[300,134],
          11:[120,186], 12:[180,186], 13:[240,186],
          14:[60,238], 15:[180,238]
        },
        edges: [[1,2],[2,10],[10,9],[9,13],[13,12],[12,15],[15,14],[14,6],[6,7],[7,3],[3,4],[4,5],[5,9],[9,8],[8,12],[12,11],[11,7],[7,8],[8,4],[4,1]],
        path: [1,2,10,9,13,12,15,14,6,7,3,4,5,9,8,12,11,7,8,4,1],
        status: "ok",
        msg: "ALL 15 vertices have EVEN degree (2 or 4) → closed Euler circuit exists (20 edges)!"
      },
      b: {
        title: "Fig (b): Diamond + Square + Circle — Euler Path (2 odd vertices)",
        w: 360, h: 270,
        pts: {
          1:[180,24], 2:[114,76], 3:[180,76], 4:[246,76],
          5:[48,135], 6:[114,135], 7:[246,135], 8:[312,135],
          9:[114,194], 10:[180,194], 11:[246,194], 12:[180,246]
        },
        // Include curved flag for circle arcs
        edges: [
          [1,2],[2,5],[5,9],[9,12],[12,11],[11,8],[8,4],[4,1],
          [2,3],[3,4],[4,7],[7,11],[11,10],[10,9],[9,6],[6,2],
          [3,6,true],[6,10,true],[10,7,true],[7,3,true],
          [3,10]
        ],
        path: [3,4,7,11,10,9,6,2,1,4,8,11,12,9,5,2,3,7,10,6,3,10],
        status: "ok",
        msg: "Exactly 2 ODD vertices (#3 and #10, degree 5) → Euler path exists, starting at #3 and ending at #10!"
      },
      c: {
        title: "Fig (c): Sailboat — IMPOSSIBLE (4 odd vertices)",
        w: 360, h: 270,
        pts: {
          1:[180,26], 2:[180,132], 3:[292,132],
          4:[68,184], 5:[180,184], 6:[310,184],
          7:[108,236], 8:[272,236]
        },
        edges: [[1,4],[1,2],[1,3],[2,3],[2,5],[4,5],[5,6],[4,7],[7,8],[8,6]],
        path: null,
        status: "err",
        msg: "4 ODD-degree vertices (#1, #2, #4, #5 — all degree 3). Since 4 > 2, tracing without lifting or retracing is IMPOSSIBLE!"
      }
    };

    function render() {
      const f = FIGS[fig];
      const deg = {};
      Object.keys(f.pts).forEach(k => deg[k] = 0);
      f.edges.forEach(([u, v]) => { deg[u]++; deg[v]++; });

      const tracedPairs = new Set();
      if (f.path) {
        for (let i = 0; i < traceStep; i++) {
          const a = f.path[i], b = f.path[i + 1];
          // Mark arc vs straight carefully
          if ((a === 3 && b === 10) || (a === 10 && b === 3)) tracedPairs.add(`3-10-s`);
          else tracedPairs.add(`${Math.min(a,b)}-${Math.max(a,b)}`);
        }
      }

      const drawEdge = ([u, v, isArc]) => {
        const [x1, y1] = f.pts[u], [x2, y2] = f.pts[v];
        const key = (u === 3 && v === 10) ? "3-10-s" : `${Math.min(u,v)}-${Math.max(u,v)}`;
        const on = tracedPairs.has(key);
        const stroke = on ? "var(--accent)" : "var(--border-strong)";
        const sw = on ? 4 : 2;
        if (isArc) {
          // Circle centered at (180,135) with rx=66, ry=59
          return `<path d="M ${x1} ${y1} A 66 59 0 0 0 ${x2} ${y2}" fill="none" stroke="${stroke}" stroke-width="${sw}"/>`;
        }
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}"/>`;
      };

      const nodesSvg = Object.entries(f.pts).map(([id, [x, y]]) => {
        const d = deg[id];
        const isOdd = d % 2 === 1;
        return `<g>
          <circle cx="${x}" cy="${y}" r="11" fill="${isOdd ? "var(--accent)" : "var(--bg-elevated)"}" stroke="${isOdd ? "var(--accent)" : "var(--green)"}" stroke-width="2"/>
          <text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-family="JetBrains Mono, monospace" font-weight="700" fill="${isOdd ? "#fff" : "var(--text)"}">d=${d}</text>
        </g>`;
      }).join("");

      const maxSteps = f.path ? f.path.length - 1 : 0;
      const pen = f.path ? f.pts[f.path[traceStep]] : null;

      el.innerHTML = h(`
        <div class="vz-subtabs">
          <button class="vz-subtab ${fig==="a"?"active":""}" data-f="a">Fig (a) Circuit</button>
          <button class="vz-subtab ${fig==="b"?"active":""}" data-f="b">Fig (b) Path</button>
          <button class="vz-subtab ${fig==="c"?"active":""}" data-f="c">Fig (c) Impossible</button>
        </div>
        ${f.path ? `
          <div class="vz-controls">
            <button class="vz-btn" id="p28-prev" ${traceStep===0?"disabled":""}>← Step</button>
            <button class="vz-btn vz-primary" id="p28-play">${timer.isRunning()?"⏸ Pause":"▶ Trace Pen"}</button>
            <button class="vz-btn" id="p28-next" ${traceStep===maxSteps?"disabled":""}>Step →</button>
            <button class="vz-btn" id="p28-all">Show Complete</button>
            <button class="vz-btn" id="p28-reset">Reset</button>
          </div>
        ` : ""}
        <div class="vz-metrics">
          <span class="vz-metric">Odd-degree vertices<strong>${Object.values(deg).filter(x => x % 2 === 1).length}</strong></span>
          <span class="vz-metric">Total edges<strong>${f.edges.length}</strong></span>
          ${f.path ? `<span class="vz-metric">Traced<strong>${traceStep} / ${maxSteps}</strong></span>` : ""}
        </div>
        <div class="vz-stage">
          <svg class="vz-svg" viewBox="0 0 ${f.w} ${f.h}" width="370">
            ${f.edges.map(drawEdge).join("")}
            ${nodesSvg}
            ${pen ? `<circle cx="${pen[0]}" cy="${pen[1]}" r="16" fill="none" stroke="var(--gold)" stroke-width="3" stroke-dasharray="4 2"/>` : ""}
          </svg>
        </div>
        <div class="vz-status ${f.status}">${f.msg}</div>
      `);
      el.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { timer.stop(); fig = b.dataset.f; traceStep = 0; render(); });
      if (f.path) {
        el.querySelector("#p28-prev").onclick = () => { timer.stop(); traceStep = Math.max(0, traceStep - 1); render(); };
        el.querySelector("#p28-next").onclick = () => { timer.stop(); traceStep = Math.min(maxSteps, traceStep + 1); render(); };
        el.querySelector("#p28-all").onclick = () => { timer.stop(); traceStep = maxSteps; render(); };
        el.querySelector("#p28-reset").onclick = () => { timer.stop(); traceStep = 0; render(); };
        el.querySelector("#p28-play").onclick = () => {
          if (timer.isRunning()) { timer.stop(); render(); return; }
          if (traceStep >= maxSteps) traceStep = 0;
          timer.start(() => {
            traceStep++;
            if (traceStep >= maxSteps) { traceStep = maxSteps; timer.stop(); }
            render();
          }, 260);
          render();
        };
      }
    }
    render();
    return () => timer.stop();
  };

  /* =========================================================================
     #29 — Magic Square Revisited (All 8 Order-3 Magic Squares)
     ========================================================================= */
  V[29] = function (el) {
    const ALL8 = [
      { label: "Lo Shu (base)", g: [6,1,8, 7,5,3, 2,9,4] },
      { label: "Rotate 90°",    g: [2,7,6, 9,5,1, 4,3,8] },
      { label: "Rotate 180°",   g: [4,9,2, 3,5,7, 8,1,6] },
      { label: "Rotate 270°",   g: [8,3,4, 1,5,9, 6,7,2] },
      { label: "Reflect",       g: [8,1,6, 3,5,7, 4,9,2] },
      { label: "Refl + 90°",    g: [4,3,8, 9,5,1, 2,7,6] },
      { label: "Refl + 180°",   g: [2,9,4, 7,5,3, 6,1,8] },
      { label: "Refl + 270°",   g: [6,7,2, 1,5,9, 8,3,4] }
    ];
    let sel = 0;

    function render() {
      const cur = ALL8[sel];
      const g = cur.g;
      const mini = ALL8.map((sq, i) => `
        <button data-sq="${i}" style="padding:6px;border-radius:8px;border:2px solid ${i===sel?"var(--accent)":"var(--border)"};background:${i===sel?"var(--accent-soft)":"var(--bg-elevated)"};cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;">
          <div style="display:grid;grid-template-columns:repeat(3,18px);gap:1px;font-family:var(--font-mono);font-size:10px;font-weight:700;">
            ${sq.g.map(v => `<span style="width:18px;height:18px;display:grid;place-items:center;background:${v===5?"var(--gold-soft)":"var(--bg-subtle)"};color:${v===5?"var(--gold)":"var(--text)"};border-radius:2px;">${v}</span>`).join("")}
          </div>
          <span style="font-size:9.5px;color:var(--text-muted);">${sq.label}</span>
        </button>`).join("");

      el.innerHTML = h(`
        <div class="vz-stage">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:22px;margin-bottom:14px;">
            <table class="num-table" style="font-size:15px;">
              <tr>
                <td class="${g[0]===1||g[0]===9?"hl-b":""}">${g[0]}</td>
                <td class="${g[1]===1||g[1]===9?"hl-a":""}">${g[1]}</td>
                <td class="${g[2]===1||g[2]===9?"hl-b":""}">${g[2]}</td>
                <th style="font-size:11px;color:var(--green);">= ${g[0]+g[1]+g[2]}</th>
              </tr>
              <tr>
                <td class="${g[3]===1||g[3]===9?"hl-a":""}">${g[3]}</td>
                <td class="hl-diag">${g[4]}</td>
                <td class="${g[5]===1||g[5]===9?"hl-a":""}">${g[5]}</td>
                <th style="font-size:11px;color:var(--green);">= ${g[3]+g[4]+g[5]}</th>
              </tr>
              <tr>
                <td class="${g[6]===1||g[6]===9?"hl-b":""}">${g[6]}</td>
                <td class="${g[7]===1||g[7]===9?"hl-a":""}">${g[7]}</td>
                <td class="${g[8]===1||g[8]===9?"hl-b":""}">${g[8]}</td>
                <th style="font-size:11px;color:var(--green);">= ${g[6]+g[7]+g[8]}</th>
              </tr>
              <tr>
                <th style="font-size:11px;color:var(--green);">${g[0]+g[3]+g[6]}</th>
                <th style="font-size:11px;color:var(--green);">${g[1]+g[4]+g[7]}</th>
                <th style="font-size:11px;color:var(--green);">${g[2]+g[5]+g[8]}</th>
                <th style="font-size:10px;color:var(--gold);">↘${g[0]+g[4]+g[8]} ↙${g[2]+g[4]+g[6]}</th>
              </tr>
            </table>
          </div>
          <div style="font-size:11px;font-weight:700;letter-spacing:.07em;color:var(--text-soft);text-align:center;margin-bottom:8px;">ALL 8 SOLUTIONS (CLICK ANY TO INSPECT)</div>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;">${mini}</div>
        </div>
        <div class="vz-status ok">
          <strong>${cur.label}:</strong> Magic sum = <strong>15</strong>, Center = <strong>5</strong> (gold), <strong>1 &amp; 9</strong> locked on opposite edges (red).
        </div>
      `);
      el.querySelectorAll("[data-sq]").forEach(b => b.onclick = () => { sel = Number(b.dataset.sq); render(); });
    }
    render();
  };

  /* =========================================================================
     #30 — Cutting a Stick (Parallel Halving ⌈log₂ n⌉)
     ========================================================================= */
  V[30] = function (el) {
    let n = 100;
    let round = 0;

    function computeRounds(len) {
      const rounds = [{ pieces: [len], maxLen: len }];
      let cur = [len];
      while (Math.max(...cur) > 1) {
        const next = [];
        cur.forEach(p => {
          if (p === 1) next.push(1);
          else { next.push(Math.ceil(p / 2), Math.floor(p / 2)); }
        });
        cur = next;
        rounds.push({ pieces: cur, maxLen: Math.max(...cur) });
      }
      return rounds;
    }

    function render() {
      const rounds = computeRounds(n);
      const totalCuts = rounds.length - 1;
      if (round > totalCuts) round = totalCuts;
      const cur = rounds[round];
      const counts = {};
      cur.pieces.forEach(p => counts[p] = (counts[p] || 0) + 1);
      const bars = Object.entries(counts).sort((a, b) => Number(b[0]) - Number(a[0])).map(([len, cnt]) => {
        const w = Math.max(8, (Number(len) / n) * 100);
        return `<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;font-family:var(--font-mono);font-size:12px;">
          <span style="min-width:66px;text-align:right;font-weight:700;">len ${len}</span>
          <div style="flex:1;background:var(--bg-subtle);border-radius:5px;overflow:hidden;height:20px;border:1px solid var(--border);">
            <div style="width:${w}%;height:100%;background:${Number(len)===1?"var(--green)":"var(--accent)"};transition:width .25s;"></div>
          </div>
          <span style="min-width:56px;color:var(--text-muted);">× ${cnt}</span>
        </div>`;
      }).join("");

      const pathStr = rounds.map((r, i) => `<span style="padding:2px 6px;border-radius:4px;font-family:var(--font-mono);font-size:12px;${i===round?"background:var(--accent);color:#fff;font-weight:700;":"background:var(--bg-subtle);color:var(--text-muted);"}">${r.maxLen}</span>`).join(" → ");

      el.innerHTML = h(`
        <div class="vz-controls">
          <label class="vz-slider-group">
            <span>Stick length <strong>n = ${n}</strong></span>
            <input type="range" id="p30-n" min="2" max="128" value="${n}" />
          </label>
          <button class="vz-btn" id="p30-prev" ${round===0?"disabled":""}>← Undo Cut</button>
          <button class="vz-btn vz-primary" id="p30-next" ${round===totalCuts?"disabled":""}>Make Parallel Cut →</button>
          <button class="vz-btn" id="p30-reset">Reset</button>
        </div>
        <div class="vz-metrics">
          <span class="vz-metric">Cuts made<strong>${round} / ${totalCuts} (⌈log₂ ${n}⌉)</strong></span>
          <span class="vz-metric">Longest piece<strong>${cur.maxLen}</strong></span>
          <span class="vz-metric">Total pieces<strong>${cur.pieces.length}</strong></span>
        </div>
        <div class="vz-stage">
          <div style="text-align:center;margin-bottom:12px;">${pathStr}</div>
          ${bars}
        </div>
        <div class="vz-status ${round===totalCuts?"ok":"info"}">
          ${round === totalCuts
            ? `Done! All <strong>${n} unit pieces</strong> obtained in just <strong>${totalCuts} cuts</strong> (since <code>2^${totalCuts-1} = ${Math.pow(2,totalCuts-1)} &lt; ${n} ≤ ${Math.pow(2,totalCuts)} = 2^${totalCuts}</code>).`
            : `Every parallel cut splits every piece of length <em>l &gt; 1</em> into <code>⌈l/2⌉</code> and <code>⌊l/2⌋</code>, halving the longest piece!`}
        </div>
      `);
      el.querySelector("#p30-n").oninput = (e) => { n = Number(e.target.value); round = 0; render(); };
      el.querySelector("#p30-prev").onclick = () => { round = Math.max(0, round - 1); render(); };
      el.querySelector("#p30-next").onclick = () => { round = Math.min(totalCuts, round + 1); render(); };
      el.querySelector("#p30-reset").onclick = () => { round = 0; render(); };
    }
    render();
  };
})();
