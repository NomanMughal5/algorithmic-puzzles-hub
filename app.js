/* Algorithmic Puzzles Hub — Main Application Controller */
(function () {
  const { PUZZLES, STRATEGIES, visualizers } = window.PuzzleHub;

  const STORAGE_STUDIED = "alg_puzzles_studied_v1";
  const STORAGE_THEME = "alg_puzzles_theme_v1";

  const stratMap = Object.fromEntries(STRATEGIES.map(s => [s.id, s]));

  // State
  let currentId = null; // null = hub grid view, 1..30 = puzzle detail view
  let activeStrategy = "all";
  let searchQuery = "";
  let answerVisible = true;
  let activeCleanup = null;
  let studied = loadStudied();

  // DOM refs
  const $ = (sel) => document.querySelector(sel);
  const htmlEl = document.documentElement;
  const hubView = $("#hub-view");
  const detailView = $("#detail-view");
  const sidebarList = $("#sidebar-list");
  const sidebarCount = $("#sidebar-count");
  const sidebar = $("#sidebar");
  const sidebarBackdrop = $("#sidebar-backdrop");
  const filterBar = $("#strategy-filters");
  const puzzleGrid = $("#puzzle-grid");
  const emptyState = $("#empty-state");
  const searchInput = $("#global-search");
  const clearSearchBtn = $("#clear-search");
  const contentEl = $("#content");
  const guideModal = $("#guide-modal");

  function loadStudied() {
    try {
      const raw = localStorage.getItem(STORAGE_STUDIED);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch { return new Set(); }
  }
  function saveStudied() {
    try { localStorage.setItem(STORAGE_STUDIED, JSON.stringify([...studied])); } catch {}
  }

  function applyTheme(t) {
    htmlEl.setAttribute("data-theme", t);
    try { localStorage.setItem(STORAGE_THEME, t); } catch {}
  }
  try {
    const savedTheme = localStorage.getItem(STORAGE_THEME);
    if (savedTheme === "dark" || savedTheme === "light") applyTheme(savedTheme);
  } catch {}

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function tagHtml(strategyId) {
    const st = stratMap[strategyId] || { label: strategyId, cls: "tag-other" };
    return `<span class="tag ${st.cls}">${escapeHtml(st.label)}</span>`;
  }

  function getFiltered() {
    const q = searchQuery.trim().toLowerCase();
    return PUZZLES.filter(p => {
      if (activeStrategy !== "all" && !p.strategies.includes(activeStrategy)) return false;
      if (!q) return true;
      const hay = `${p.id} #${p.id} ${p.title} ${p.teaser} ${p.strategies.join(" ")} ${p.answer}`.toLowerCase();
      return hay.includes(q);
    });
  }

  function updateProgressUI() {
    const count = studied.size;
    const pct = count / PUZZLES.length;
    const circ = 2 * Math.PI * 9; // ~56.55
    $("#progress-arc").setAttribute("stroke-dashoffset", String((circ * (1 - pct)).toFixed(2)));
    $("#progress-text").textContent = `${count}/${PUZZLES.length}`;
    $("#hero-studied-num").textContent = String(count);

    if (currentId !== null) {
      const isS = studied.has(currentId);
      const btn = $("#mark-studied-btn");
      btn.classList.toggle("studied", isS);
      $("#mark-studied-label").textContent = isS ? "Studied" : "Mark Studied";
    }
  }

  function renderFilters() {
    filterBar.innerHTML = STRATEGIES.map(s => {
      const count = s.id === "all"
        ? PUZZLES.length
        : PUZZLES.filter(p => p.strategies.includes(s.id)).length;
      return `<button class="filter-chip ${activeStrategy === s.id ? "active" : ""}" data-strat="${escapeHtml(s.id)}" role="tab" aria-selected="${activeStrategy === s.id}">${escapeHtml(s.label)}<span class="fc-count">${count}</span></button>`;
    }).join("");

    filterBar.querySelectorAll(".filter-chip").forEach(btn => {
      btn.onclick = () => {
        activeStrategy = btn.dataset.strat;
        renderFilters();
        renderLists();
      };
    });
  }

  function renderLists() {
    const items = getFiltered();
    sidebarCount.textContent = `${items.length} shown`;

    sidebarList.innerHTML = items.map(p => {
      const isAct = p.id === currentId;
      const isSt = studied.has(p.id);
      return `
        <button class="sidebar-item ${isAct ? "active" : ""} ${isSt ? "studied" : ""}" data-id="${p.id}" role="option" aria-selected="${isAct}">
          <span class="si-num">${p.id}</span>
          <span class="si-meta">
            <span class="si-title">${escapeHtml(p.title)}</span>
            <span class="si-sub">${escapeHtml(stratMap[p.primaryStrategy]?.label || p.primaryStrategy)}</span>
          </span>
          <span class="si-check" title="${isSt ? "Studied" : "Not yet studied"}"></span>
        </button>`;
    }).join("");

    sidebarList.querySelectorAll(".sidebar-item").forEach(btn => {
      btn.onclick = () => {
        openPuzzle(Number(btn.dataset.id));
        closeMobileSidebar();
      };
    });

    if (items.length === 0) {
      puzzleGrid.classList.add("hidden");
      emptyState.classList.remove("hidden");
    } else {
      emptyState.classList.add("hidden");
      puzzleGrid.classList.remove("hidden");
      puzzleGrid.innerHTML = items.map(p => {
        const isSt = studied.has(p.id);
        return `
          <button class="puzzle-card" data-id="${p.id}">
            <div class="pc-top">
              <span class="pc-num">#${String(p.id).padStart(2, "0")}</span>
              ${isSt ? `<span class="pc-status">✓ Studied</span>` : `<span class="pc-icon" aria-hidden="true">${p.icon}</span>`}
            </div>
            <h3 class="pc-title">${escapeHtml(p.title)}</h3>
            <p class="pc-teaser">${escapeHtml(p.teaser)}</p>
            <div class="pc-bottom">
              <div class="tag-row">${tagHtml(p.primaryStrategy)}</div>
              <span class="pc-page">${escapeHtml(p.pages.split("·")[0].trim())}</span>
            </div>
          </button>`;
      }).join("");

      puzzleGrid.querySelectorAll(".puzzle-card").forEach(card => {
        card.onclick = () => openPuzzle(Number(card.dataset.id));
      });
    }
  }

  function unmountVisualizer() {
    if (typeof activeCleanup === "function") {
      try { activeCleanup(); } catch {}
    }
    activeCleanup = null;
  }

  function showHub(pushHash = true) {
    unmountVisualizer();
    currentId = null;
    hubView.classList.remove("hidden");
    detailView.classList.add("hidden");
    $("#hub-view-btn").classList.add("active");
    renderLists();
    contentEl.scrollTop = 0;
    if (pushHash && location.hash !== "#hub") history.replaceState(null, "", "#hub");
  }

  function openPuzzle(id, pushHash = true) {
    const p = PUZZLES.find(x => x.id === id);
    if (!p) return showHub(pushHash);

    unmountVisualizer();
    currentId = id;
    answerVisible = true;

    hubView.classList.add("hidden");
    detailView.classList.remove("hidden");
    $("#hub-view-btn").classList.remove("active");

    // Header
    $("#detail-num").textContent = `PUZZLE #${p.id}`;
    $("#detail-pages").textContent = `Book ${p.pages}`;
    $("#detail-title").textContent = p.title;
    $("#detail-tags").innerHTML = p.strategies.map(tagHtml).join("");
    $("#pager-indicator").textContent = `${p.id} / ${PUZZLES.length}`;
    $("#prev-puzzle-btn").disabled = p.id <= 1;
    $("#next-puzzle-btn").disabled = p.id >= PUZZLES.length;

    // Statement & hint (collapsed by default so students can try first)
    $("#detail-statement").innerHTML = p.statement;
    $("#detail-hint").textContent = p.hint;
    $("#hint-box").classList.add("hidden");
    $("#hint-btn-label").textContent = "Show Hint";

    // Answer card
    const ansEl = $("#detail-answer");
    ansEl.textContent = p.answer;
    ansEl.classList.remove("blurred");
    $("#reveal-answer-btn").textContent = "Hide Answer";

    // Logic tab
    $("#tab-logic").innerHTML = `
      ${p.logic.map((s, i) => `
        <div class="logic-step">
          <span class="ls-badge">${i + 1}</span>
          <div class="ls-text"><strong>${escapeHtml(s.title)}:</strong> ${s.text}</div>
        </div>`).join("")}
      <div class="formula-box">
        <span class="formula-label">${escapeHtml(p.formulaLabel || "Key Formula")}</span>
        <div style="white-space:pre-wrap;">${escapeHtml(p.formula)}</div>
      </div>
    `;

    // Algorithm tab
    $("#tab-algo").innerHTML = `
      <pre class="code-block">${escapeHtml(p.pseudocode)}</pre>
      <div class="complexity-grid">
        <div class="cx-card"><div class="cx-label">Time / Steps</div><div class="cx-val">${escapeHtml(p.timeCx)}</div></div>
        <div class="cx-card"><div class="cx-label">Space / Memory</div><div class="cx-val">${escapeHtml(p.spaceCx)}</div></div>
      </div>
    `;

    // Notes tab
    $("#tab-notes").innerHTML = `
      <p class="notes-block">${escapeHtml(p.comments)}</p>
      <div class="notes-source"><strong>Source &amp; Reference:</strong> ${escapeHtml(p.source)}</div>
    `;

    // Reset tabs to Logic
    setActiveTab("logic");

    // Mount interactive visualizer
    $("#viz-subtitle").textContent = p.vizSubtitle || "Step through & explore";
    const mount = $("#visualizer-mount");
    mount.innerHTML = "";
    const fn = visualizers[p.id];
    if (typeof fn === "function") {
      try {
        activeCleanup = fn(mount) || null;
      } catch (err) {
        console.error(`Visualizer #${p.id} error:`, err);
        mount.innerHTML = `<div class="vz-status err">Could not render interactive visualizer for #${p.id}: ${escapeHtml(err.message)}</div>`;
      }
    }

    updateProgressUI();
    renderLists();

    // Scroll active sidebar item into view gently
    const activeItem = sidebarList.querySelector(`.sidebar-item[data-id="${p.id}"]`);
    if (activeItem) activeItem.scrollIntoView({ block: "nearest" });

    contentEl.scrollTop = 0;
    if (pushHash) history.replaceState(null, "", `#puzzle-${p.id}`);
  }

  function setActiveTab(name) {
    document.querySelectorAll(".tab-btn").forEach(b => {
      const on = b.dataset.tab === name;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
    });
    document.querySelectorAll(".tab-pane").forEach(p => {
      p.classList.toggle("active", p.id === `tab-${name}`);
    });
  }

  function openGuide() {
    const body = $("#guide-body");
    body.innerHTML = STRATEGIES.filter(s => s.id !== "all").map(s => {
      const matching = PUZZLES.filter(p => p.strategies.includes(s.id));
      return `
        <div class="guide-card">
          <h4>${tagHtml(s.id)} <span style="margin-left:6px;font-size:12px;color:var(--text-soft);font-weight:500;">${matching.length} ${matching.length === 1 ? "puzzle" : "puzzles"} in #1–#30</span></h4>
          <p>${escapeHtml(s.desc)}</p>
          <div class="guide-links">
            ${matching.map(p => `<button class="guide-chip" data-jump="${p.id}">#${p.id} ${escapeHtml(p.title)}</button>`).join("")}
          </div>
        </div>`;
    }).join("");
    body.querySelectorAll("[data-jump]").forEach(btn => {
      btn.onclick = () => {
        closeGuide();
        openPuzzle(Number(btn.dataset.jump));
      };
    });
    guideModal.classList.remove("hidden");
  }
  function closeGuide() { guideModal.classList.add("hidden"); }

  function openMobileSidebar() {
    sidebar.classList.add("open");
    sidebarBackdrop.classList.remove("hidden");
  }
  function closeMobileSidebar() {
    sidebar.classList.remove("open");
    sidebarBackdrop.classList.add("hidden");
  }

  // Event bindings
  $("#brand-home").onclick = () => showHub();
  $("#hub-view-btn").onclick = () => showHub();
  $("#back-to-hub").onclick = () => showHub();
  $("#start-first-btn").onclick = () => openPuzzle(1);
  $("#prev-puzzle-btn").onclick = () => { if (currentId > 1) openPuzzle(currentId - 1); };
  $("#next-puzzle-btn").onclick = () => { if (currentId < PUZZLES.length) openPuzzle(currentId + 1); };

  $("#mark-studied-btn").onclick = () => {
    if (currentId === null) return;
    if (studied.has(currentId)) studied.delete(currentId); else studied.add(currentId);
    saveStudied();
    updateProgressUI();
    renderLists();
  };

  $("#toggle-hint-btn").onclick = () => {
    const box = $("#hint-box");
    const willShow = box.classList.contains("hidden");
    box.classList.toggle("hidden", !willShow);
    $("#hint-btn-label").textContent = willShow ? "Hide Hint" : "Show Hint";
  };

  $("#reveal-answer-btn").onclick = () => {
    answerVisible = !answerVisible;
    $("#detail-answer").classList.toggle("blurred", !answerVisible);
    $("#reveal-answer-btn").textContent = answerVisible ? "Hide Answer" : "Reveal Answer";
  };

  document.querySelectorAll(".tab-btn").forEach(b => {
    b.onclick = () => setActiveTab(b.dataset.tab);
  });

  $("#theme-toggle").onclick = () => {
    const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
  };

  $("#guide-btn").onclick = openGuide;
  $("#hero-guide-btn").onclick = openGuide;
  $("#close-guide-btn").onclick = closeGuide;
  guideModal.onclick = (e) => { if (e.target === guideModal) closeGuide(); };

  $("#random-puzzle-btn").onclick = () => {
    const pool = PUZZLES.filter(p => p.id !== currentId);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    openPuzzle(pick.id);
    closeMobileSidebar();
  };

  $("#sidebar-toggle").onclick = () => {
    if (sidebar.classList.contains("open")) closeMobileSidebar(); else openMobileSidebar();
  };
  sidebarBackdrop.onclick = closeMobileSidebar;

  searchInput.oninput = (e) => {
    searchQuery = e.target.value;
    clearSearchBtn.classList.toggle("hidden", !searchQuery);
    renderLists();
  };
  clearSearchBtn.onclick = () => {
    searchQuery = "";
    searchInput.value = "";
    clearSearchBtn.classList.add("hidden");
    renderLists();
    searchInput.focus();
  };
  $("#reset-filters-btn").onclick = () => {
    searchQuery = "";
    activeStrategy = "all";
    searchInput.value = "";
    clearSearchBtn.classList.add("hidden");
    renderFilters();
    renderLists();
  };

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
      if (e.key === "Escape") e.target.blur();
      return;
    }
    if (e.key === "/") {
      e.preventDefault();
      searchInput.focus();
    } else if (e.key === "Escape") {
      if (!guideModal.classList.contains("hidden")) closeGuide();
      else closeMobileSidebar();
    } else if (currentId !== null && guideModal.classList.contains("hidden")) {
      if (e.key === "ArrowLeft" && currentId > 1) openPuzzle(currentId - 1);
      else if (e.key === "ArrowRight" && currentId < PUZZLES.length) openPuzzle(currentId + 1);
    }
  });

  // Hash routing
  function syncFromHash() {
    const m = location.hash.match(/^#puzzle-(\d+)$/);
    if (m) {
      const id = Number(m[1]);
      if (id >= 1 && id <= 30) { openPuzzle(id, false); return; }
    }
    showHub(false);
  }
  window.addEventListener("hashchange", syncFromHash);

  // Init
  renderFilters();
  updateProgressUI();
  syncFromHash();
})();
