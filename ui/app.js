(function () {
  const CREATOR_URL = "https://github.com/chaitanybuilds/UnityQuest";

  const sendIpc = (obj) => {
    if (window.ipc && typeof window.ipc.postMessage === "function") {
      window.ipc.postMessage(JSON.stringify(obj));
    }
  };

  let progress = {
    completed_lessons: [],
    completed_practices: [],
    quiz_correct: [],
    saved_code: {},
    xp: 0,
    settings: { font_size: 14, sound_enabled: true, last_lesson_id: null, mcp_enabled: true }
  };

  let mcpInfo = {
    mcpBinaryPath: "unity_quest_mcp.exe",
    mcpArgs: [],
    liveStatePath: "%APPDATA%\\UnityQuest\\live_state.json"
  };
  let mcpAgents = [];
  let lastRunSnapshot = null;
  let liveSyncTimer = null;
  let activeMcpClient = "claude_desktop";
  let mcpToastTimer = null;

  let currentLesson = null;
  let hintIndex = 0;
  let editor = null;
  let viewport = null;
  let pendingRequests = new Map();
  let audioCtx = null;

  const ALL_LESSONS = [];
  for (const mod of window.CURRICULUM.modules) {
    for (const les of mod.lessons) {
      ALL_LESSONS.push({ ...les, moduleId: mod.id, moduleTitle: mod.title });
    }
  }

  function escapeHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function playTone(type) {
    if (!progress.settings.sound_enabled) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      const now = audioCtx.currentTime;
      if (type === "success") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(783.99, now + 0.16);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now); osc.stop(now + 0.35);
      } else if (type === "quiz") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(660, now);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now); osc.stop(now + 0.16);
      } else if (type === "error") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(190, now);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.start(now); osc.stop(now + 0.18);
      }
    } catch (_) {}
  }

  function saveProgress() {
    sendIpc({ type: "save_progress", progress });
    updateTopStats();
  }

  function updateTopStats() {
    const total = ALL_LESSONS.length;
    const doneCount = new Set([
      ...progress.completed_lessons,
      ...progress.completed_practices
    ]).size;
    const passed = progress.completed_practices.length;
    const pct = total > 0 ? Math.round((passed / total) * 100) : 0;

    document.getElementById("global-progress-fill").style.width = `${pct}%`;
    document.getElementById("global-progress-text").textContent = `${passed} / ${total}`;
    document.getElementById("xp-value").textContent = progress.xp;
    document.getElementById("stat-lessons").textContent = `${progress.completed_lessons.length}/${total}`;
    document.getElementById("stat-practices").textContent = `${passed}/${total}`;
    document.getElementById("stat-quizzes").textContent = `${progress.quiz_correct.length}`;

    const btnCont = document.getElementById("btn-continue");
    if (progress.settings.last_lesson_id) {
      btnCont.textContent = "▶ Resume Learning";
    } else if (doneCount > 0) {
      btnCont.textContent = "▶ Continue Course";
    } else {
      btnCont.textContent = "▶ Start Learning";
    }
  }

  function applySettings() {
    const fs = progress.settings.font_size || 14;
    document.documentElement.style.setProperty("--editor-font-size", `${fs}px`);
    document.getElementById("range-font-size").value = fs;
    document.getElementById("lbl-font-size").textContent = fs;
    document.getElementById("chk-sound").checked = !!progress.settings.sound_enabled;
    const mcpChk = document.getElementById("chk-mcp-enabled");
    if (mcpChk) mcpChk.checked = progress.settings.mcp_enabled !== false;
    updateMcpStatusUi();
    editor && editor.refresh();
  }

  function stripHtml(html) {
    const tmp = document.createElement("div");
    tmp.innerHTML = html || "";
    return (tmp.textContent || tmp.innerText || "").trim();
  }

  function buildTheorySummary(les) {
    if (!les || !les.blocks) return "";
    return les.blocks
      .filter(b => b.type === "p" || b.type === "h3" || b.type === "callout")
      .map(b => b.type === "h3" ? `### ${b.text}` : stripHtml(b.html || ""))
      .join("\n\n")
      .slice(0, 2000);
  }

  function syncLiveState(runRes) {
    if (progress.settings.mcp_enabled === false) return;
    if (runRes !== undefined) lastRunSnapshot = runRes;
    const les = currentLesson;
    const state = {
      updated_at: new Date().toISOString(),
      view: document.getElementById("view-lesson").classList.contains("active") ? "lesson" : "home",
      module_id: les ? les.moduleId : "",
      module_title: les ? les.moduleTitle : "Course Overview",
      lesson_id: les ? les.id : "",
      lesson_number: les ? les.number : "",
      lesson_title: les ? les.title : "",
      theory_summary: les ? buildTheorySummary(les) : "",
      practice_title: les ? les.practice.title : "",
      practice_description: les ? stripHtml(les.practice.description) : "",
      code_mode: les ? (les.practice.codeMode || "snippet") : "",
      filename: les ? (les.practice.filename || "PlayerController.cs") : "",
      starter_code: les ? (les.practice.starterCode || "") : "",
      current_code: les && editor ? editor.getValue() : "",
      hints: les ? (les.practice.hints || []).map(h => stripHtml(h)) : [],
      last_run: lastRunSnapshot ? {
        compiled: !!lastRunSnapshot.compiled,
        allPassed: !!lastRunSnapshot.allPassed,
        runtimeError: lastRunSnapshot.runtimeError || null,
        diagnostics: lastRunSnapshot.diagnostics || [],
        checks: lastRunSnapshot.checks || [],
        logs: lastRunSnapshot.logs || []
      } : null
    };
    sendIpc({ type: "update_live_state", state });
  }

  function scheduleLiveStateSync() {
    clearTimeout(liveSyncTimer);
    liveSyncTimer = setTimeout(() => syncLiveState(), 300);
  }

  function updateMcpStatusUi() {
    const enabled = progress.settings.mcp_enabled !== false;
    const dot = document.getElementById("mcp-sync-dot");
    const lbl = document.getElementById("mcp-sync-label");
    const pathEl = document.getElementById("mcp-live-path");
    if (dot) {
      dot.classList.toggle("ready", enabled);
      dot.classList.toggle("error", !enabled);
    }
    if (lbl) lbl.textContent = enabled ? "Live Context Sharing Enabled" : "Live Context Sharing Disabled";
    if (pathEl) pathEl.textContent = `Live state: ${mcpInfo.liveStatePath}`;
  }

  function showMcpToast(msg, isError = false) {
    const toast = document.getElementById("mcp-toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.toggle("err", !!isError);
    toast.classList.remove("hidden");
    clearTimeout(mcpToastTimer);
    mcpToastTimer = setTimeout(() => toast.classList.add("hidden"), 4500);
  }

  function renderMcpAgents(agents) {
    mcpAgents = Array.isArray(agents) ? agents : [];

    const connectedCount = mcpAgents.filter(a => a.connected).length;
    const configuredCount = mcpAgents.filter(a => a.configured).length;
    const installedCount = mcpAgents.filter(a => a.installed).length;

    const badge = document.getElementById("mcp-connected-count");
    if (badge) {
      badge.textContent = connectedCount > 0 ? `${connectedCount} live` : `${configuredCount}`;
    }

    const summaryEl = document.getElementById("mcp-summary-pills");
    if (summaryEl) {
      summaryEl.innerHTML = `
        <span class="mcp-summary-pill">🟢 ${connectedCount} Live Connected</span>
        <span class="mcp-summary-pill">🔵 ${configuredCount} Configured</span>
        <span class="mcp-summary-pill">🟡 ${installedCount} Installed on PC</span>
        <span class="mcp-summary-pill">Total Scanned: ${mcpAgents.length}</span>
      `;
    }

    const grid = document.getElementById("mcp-agents-grid");
    if (!grid) return;

    const sorted = [...mcpAgents].sort((a, b) => {
      const score = (x) => (x.connected ? 4 : x.configured ? 3 : x.installed ? 2 : 1);
      return score(b) - score(a);
    });

    grid.innerHTML = sorted.map((a) => {
      let pillClass = "missing";
      let pillText = "Not Found";
      let cardClass = "";
      if (a.connected) {
        pillClass = "connected";
        pillText = "● Connected";
        cardClass = "is-connected";
      } else if (a.configured) {
        pillClass = "configured";
        pillText = "✓ Configured";
        cardClass = "is-configured";
      } else if (a.installed) {
        pillClass = "detected";
        pillText = "Detected";
      }

      const actionLabel = a.configured
        ? "Re-Configure"
        : `Auto-Configure (.${escapeHtml(a.format)})`;

      return `
        <div class="mcp-agent-card ${cardClass}">
          <div class="mcp-agent-top">
            <span class="mcp-agent-name">${escapeHtml(a.name)}</span>
            <span class="mcp-pill ${pillClass}">${pillText}</span>
          </div>
          <div class="mcp-agent-path">${escapeHtml(a.configPath)}</div>
          <div class="mcp-agent-actions">
            <button type="button" class="btn btn-ghost btn-xs mcp-copy-btn" data-agent-id="${escapeHtml(a.id)}">
              Copy ${escapeHtml(a.format).toUpperCase()}
            </button>
            <button type="button" class="btn btn-primary btn-xs mcp-autoconf-btn" data-agent-id="${escapeHtml(a.id)}">
              ${actionLabel}
            </button>
          </div>
        </div>
      `;
    }).join("");

    grid.querySelectorAll(".mcp-copy-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const agent = mcpAgents.find(x => x.id === btn.dataset.agentId);
        if (agent && navigator.clipboard) {
          navigator.clipboard.writeText(agent.snippet);
          showMcpToast(`Copied ${agent.name} (${agent.format.toUpperCase()}) snippet.`);
        }
      });
    });

    grid.querySelectorAll(".mcp-autoconf-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        sendIpc({ type: "auto_configure_mcp_agent", agentId: btn.dataset.agentId });
      });
    });
  }

  function renderMcpConfig(client) {
    activeMcpClient = client || activeMcpClient;
    const bin = mcpInfo.mcpBinaryPath || "unity_quest_mcp.exe";
    const args = Array.isArray(mcpInfo.mcpArgs) ? mcpInfo.mcpArgs : [];
    const binToml = bin.replace(/\\/g, "\\\\");
    const argsToml = args.map(a => `"${a.replace(/\\/g, "\\\\")}"`).join(", ");
    let hint = "";
    let text = "";

    if (activeMcpClient === "claude_desktop") {
      hint = "Add to %APPDATA%\\Claude\\claude_desktop_config.json";
      text = JSON.stringify({
        mcpServers: { unityquest: { command: bin, args } }
      }, null, 2);
    } else if (activeMcpClient === "claude_code") {
      hint = "Run in terminal (or add to %USERPROFILE%\\.claude.json)";
      text = args.length
        ? `claude mcp add unityquest -- "${bin}" ${args.join(" ")}`
        : `claude mcp add unityquest -- "${bin}"`;
    } else if (activeMcpClient === "antigravity") {
      hint = "Add to %USERPROFILE%\\.gemini\\antigravity\\mcp_config.json";
      text = JSON.stringify({
        mcpServers: { unityquest: { command: bin, args } }
      }, null, 2);
    } else if (activeMcpClient === "opencode") {
      hint = "Add to %USERPROFILE%\\.config\\opencode\\opencode.json";
      text = JSON.stringify({
        mcp: {
          unityquest: {
            type: "local",
            command: [bin, ...args],
            enabled: true
          }
        }
      }, null, 2);
    } else if (activeMcpClient === "codex") {
      hint = "Add to %USERPROFILE%\\.codex\\config.toml";
      text = `[mcp_servers.unityquest]\ncommand = "${binToml}"\nargs = [${argsToml}]`;
    }

    const hintEl = document.getElementById("mcp-config-hint");
    const preEl = document.getElementById("mcp-config-pre");
    if (hintEl) hintEl.textContent = hint;
    if (preEl) preEl.textContent = text;
  }

  function showHome() {
    document.getElementById("view-home").classList.add("active");
    document.getElementById("view-lesson").classList.remove("active");
    document.getElementById("crumb-module").textContent = "Course Overview";
    document.getElementById("crumb-sep-2").style.display = "none";
    document.getElementById("crumb-lesson").textContent = "";
    renderModulesGrid();
    updateTopStats();
    syncLiveState(null);
  }

  function renderModulesGrid() {
    const grid = document.getElementById("modules-grid");
    grid.innerHTML = "";
    for (const mod of window.CURRICULUM.modules) {
      const doneInMod = mod.lessons.filter(l => progress.completed_practices.includes(l.id)).length;
      const card = document.createElement("div");
      card.className = "module-card";

      const allDone = doneInMod === mod.lessons.length;
      card.innerHTML = `
        <div class="module-header">
          <div>
            <div class="module-num">${mod.badge}</div>
            <h3 class="module-title">${mod.title}</h3>
            <p class="module-desc">${mod.description}</p>
          </div>
          <span class="module-badge ${allDone ? "done" : ""}">${doneInMod}/${mod.lessons.length}</span>
        </div>
        <div class="lesson-list"></div>
      `;

      const listEl = card.querySelector(".lesson-list");
      for (const les of mod.lessons) {
        const pracDone = progress.completed_practices.includes(les.id);
        const readDone = progress.completed_lessons.includes(les.id);
        const row = document.createElement("button");
        row.className = "lesson-row";
        row.innerHTML = `
          <div class="lesson-row-left">
            <span class="lesson-status-dot ${pracDone ? "done" : (readDone ? "partial" : "")}">
              ${pracDone ? "✓" : (readDone ? "•" : "")}
            </span>
            <span class="lesson-row-title">${les.number} ${les.title}</span>
          </div>
          <span class="lesson-row-tag">${les.practice.sceneMode}</span>
        `;
        row.addEventListener("click", () => openLesson(les.id));
        listEl.appendChild(row);
      }

      grid.appendChild(card);
    }
  }

  function renderSidebar() {
    const list = document.getElementById("sidebar-list");
    list.innerHTML = "";
    for (const mod of window.CURRICULUM.modules) {
      const grp = document.createElement("div");
      const title = document.createElement("div");
      title.className = "sb-mod-title";
      title.textContent = mod.title;
      grp.appendChild(title);

      for (const les of mod.lessons) {
        const btn = document.createElement("button");
        const active = currentLesson && currentLesson.id === les.id;
        const done = progress.completed_practices.includes(les.id);
        btn.className = `sb-lesson-btn ${active ? "active" : ""}`;
        btn.innerHTML = `<span>${les.number} ${les.title}</span><span>${done ? "✓" : ""}</span>`;
        btn.addEventListener("click", () => openLesson(les.id));
        grp.appendChild(btn);
      }
      list.appendChild(grp);
    }
  }

  function openLesson(lessonId) {
    const les = ALL_LESSONS.find(l => l.id === lessonId) || ALL_LESSONS[0];
    currentLesson = les;
    hintIndex = 0;
    progress.settings.last_lesson_id = les.id;
    saveProgress();

    document.getElementById("view-home").classList.remove("active");
    document.getElementById("view-lesson").classList.add("active");
    document.getElementById("crumb-module").textContent = les.moduleTitle;
    document.getElementById("crumb-sep-2").style.display = "inline";
    document.getElementById("crumb-lesson").textContent = `${les.number} ${les.title}`;

    renderSidebar();
    renderLessonTheory(les);
    setupPractice(les);
    lastRunSnapshot = null;
    syncLiveState(null);

    const idx = ALL_LESSONS.findIndex(l => l.id === les.id);
    document.getElementById("btn-prev-lesson").disabled = idx <= 0;
    document.getElementById("btn-next-lesson").disabled = idx >= ALL_LESSONS.length - 1;
  }

  function renderLessonTheory(les) {
    const container = document.getElementById("lesson-content");
    container.innerHTML = "";
    container.scrollTop = 0;

    const header = document.createElement("div");
    header.innerHTML = `
      <div class="lesson-meta">${les.moduleTitle} • LESSON ${les.number}</div>
      <h1>${les.title}</h1>
    `;
    container.appendChild(header);

    les.blocks.forEach((blk, bIdx) => {
      if (blk.type === "p") {
        const p = document.createElement("p");
        p.innerHTML = blk.html;
        container.appendChild(p);
      } else if (blk.type === "h3") {
        const h = document.createElement("h3");
        h.textContent = blk.text;
        container.appendChild(h);
      } else if (blk.type === "ul") {
        const ul = document.createElement("ul");
        blk.items.forEach(item => {
          const li = document.createElement("li");
          li.innerHTML = item;
          ul.appendChild(li);
        });
        container.appendChild(ul);
      } else if (blk.type === "code") {
        const wrap = document.createElement("div");
        wrap.className = "code-block-wrap";
        wrap.innerHTML = `
          <div class="code-block-head">
            <span>${blk.title || "Example.cs"}</span>
            <button class="btn btn-ghost btn-xs copy-code-btn">Copy</button>
          </div>
          <pre class="code-block-pre">${window.UnityEditor.highlight(blk.code)}</pre>
        `;
        wrap.querySelector(".copy-code-btn").addEventListener("click", (e) => {
          navigator.clipboard && navigator.clipboard.writeText(blk.code);
          e.target.textContent = "Copied!";
          setTimeout(() => (e.target.textContent = "Copy"), 1200);
        });
        container.appendChild(wrap);
      } else if (blk.type === "callout") {
        const div = document.createElement("div");
        div.className = `callout ${blk.variant || ""}`;
        div.innerHTML = `<div class="callout-title">${blk.title}</div><div>${blk.html}</div>`;
        container.appendChild(div);
      } else if (blk.type === "quiz") {
        const quizId = `${les.id}_q${bIdx}`;
        const card = document.createElement("div");
        card.className = "quiz-card";
        card.innerHTML = `
          <div class="quiz-badge">QUICK CHECK</div>
          <div class="quiz-question">${blk.question}</div>
          <div class="quiz-options"></div>
          <div class="quiz-feedback hidden"></div>
        `;
        const optsEl = card.querySelector(".quiz-options");
        const fbEl = card.querySelector(".quiz-feedback");
        blk.options.forEach((optText, oIdx) => {
          const btn = document.createElement("button");
          btn.className = "quiz-opt";
          btn.innerHTML = optText;
          btn.addEventListener("click", () => {
            optsEl.querySelectorAll(".quiz-opt").forEach(b => b.classList.remove("correct", "wrong"));
            const ok = oIdx === blk.answer;
            btn.classList.add(ok ? "correct" : "wrong");
            fbEl.className = `quiz-feedback ${ok ? "ok" : "no"}`;
            fbEl.innerHTML = (ok ? "✓ Correct! " : "✕ Not quite. ") + blk.explanation;
            fbEl.classList.remove("hidden");
            if (ok) {
              playTone("quiz");
              if (!progress.quiz_correct.includes(quizId)) {
                progress.quiz_correct.push(quizId);
                progress.xp += 15;
                saveProgress();
              }
            } else {
              playTone("error");
            }
          });
          optsEl.appendChild(btn);
        });
        container.appendChild(card);
      }
    });

    const markBtn = document.getElementById("btn-mark-read");
    const isRead = progress.completed_lessons.includes(les.id);
    markBtn.textContent = isRead ? "✓ Lesson Read" : "✓ Mark Lesson Read";
  }

  function setupPractice(les) {
    const p = les.practice;
    document.getElementById("practice-title").textContent = p.title;
    document.getElementById("practice-desc").innerHTML = p.description;
    document.getElementById("practice-badge").textContent =
      p.codeMode === "snippet" ? "PRACTICE • SNIPPET" :
      p.codeMode === "members" ? "PRACTICE • MONOBEHAVIOUR" : "PRACTICE • FULL C#";
    document.getElementById("editor-filename").textContent = p.filename || "PlayerController.cs";

    const hints = p.hints || [];
    document.getElementById("hint-count").textContent = hints.length;
    const hintBox = document.getElementById("hint-box");
    hintBox.classList.add("hidden");
    hintBox.innerHTML = "";

    document.getElementById("diagnostics-panel").classList.add("hidden");
    document.getElementById("success-banner").classList.add("hidden");

    const saved = progress.saved_code[les.id];
    editor.setValue(saved !== undefined ? saved : p.starterCode);

    document.getElementById("out-checks").innerHTML =
      `<div class="muted">Click <strong>Run Code</strong> (or press <strong>Ctrl+Enter</strong>) to test your C# script in the live Unity simulation.</div>`;
    document.getElementById("checks-badge").textContent = "0/0";
    document.getElementById("out-console").innerHTML = `<div class="muted">No Debug.Log output yet.</div>`;
    document.getElementById("console-badge").textContent = "0";

    viewport.setIdleScene(p.sceneMode, p.idleLabel || "Ready");
  }

  function runCurrentPractice() {
    if (!currentLesson) return;
    const p = currentLesson.practice;
    const userCode = editor.getValue();
    progress.saved_code[currentLesson.id] = userCode;
    saveProgress();

    const btnRun = document.getElementById("btn-run");
    btnRun.disabled = true;
    btnRun.textContent = "⏳ Running...";

    const requestId = "req_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
    pendingRequests.set(requestId, currentLesson.id);

    sendIpc({
      type: "run_code",
      requestId,
      payload: {
        practiceId: currentLesson.id,
        codeMode: p.codeMode || "snippet",
        userCode,
        setupCode: p.setupCode || "return world.Spawn(\"Player\", \"robot\", 0, 0);",
        testCode: p.testCode || "checks.Add(new CheckResult { label = \"Executed\", passed = true });",
        maxFrames: p.maxFrames || 1,
        stepDt: p.stepDt || (1 / 60),
        sceneMode: p.sceneMode || "robot",
        recordTrail: !!p.recordTrail
      }
    });
  }

  window.__onRunResult = function (requestId, res) {
    const btnRun = document.getElementById("btn-run");
    btnRun.disabled = false;
    btnRun.textContent = "▶ Run Code";

    const lessonId = pendingRequests.get(requestId);
    pendingRequests.delete(requestId);
    if (!currentLesson || lessonId !== currentLesson.id) return;

    syncLiveState(res);

    const diagEl = document.getElementById("diagnostics-panel");
    const checksEl = document.getElementById("out-checks");
    const consoleEl = document.getElementById("out-console");
    const bannerEl = document.getElementById("success-banner");

    if (!res.compiled || res.runtimeError) {
      diagEl.innerHTML = "";
      diagEl.classList.remove("hidden");
      if (res.diagnostics && res.diagnostics.length > 0) {
        for (const d of res.diagnostics) {
          const item = document.createElement("div");
          item.className = "diag-item";
          item.innerHTML = `
            <div class="diag-head">Line ${d.line}:${d.column} [${d.code}] — ${escapeHtml(d.message)}</div>
            <div class="diag-hint">💡 ${escapeHtml(d.friendlyHint)}</div>
          `;
          diagEl.appendChild(item);
        }
      }
      if (res.runtimeError) {
        const item = document.createElement("div");
        item.className = "diag-item";
        item.innerHTML = `<div class="diag-head">Runtime Error: ${escapeHtml(res.runtimeError)}</div>`;
        diagEl.appendChild(item);
      }
      bannerEl.classList.add("hidden");
      playTone("error");
    } else {
      diagEl.classList.add("hidden");
    }

    const logs = res.logs || [];
    document.getElementById("console-badge").textContent = logs.length;
    consoleEl.innerHTML = "";
    if (logs.length === 0) {
      consoleEl.innerHTML = `<div class="muted">No Debug.Log messages emitted.</div>`;
    } else {
      for (const l of logs) {
        const row = document.createElement("div");
        row.className = `log-line ${l.level || "info"}`;
        row.textContent = `[f${l.frame}] ${l.message}`;
        consoleEl.appendChild(row);
      }
    }

    const checks = res.checks || [];
    const passCount = checks.filter(c => c.passed).length;
    document.getElementById("checks-badge").textContent = `${passCount}/${checks.length}`;
    checksEl.innerHTML = "";
    for (const c of checks) {
      const row = document.createElement("div");
      row.className = `check-row ${c.passed ? "pass" : "fail"}`;
      row.innerHTML = `
        <span class="check-icon">${c.passed ? "✓" : "✕"}</span>
        <div>
          <div>${escapeHtml(c.label)}</div>
          ${c.detail ? `<div class="check-detail">${escapeHtml(c.detail)}</div>` : ""}
        </div>
      `;
      checksEl.appendChild(row);
    }

    if (res.frames && res.frames.length > 0) {
      viewport.playSimulation(res.frames, currentLesson.practice.sceneMode);
    }

    if (res.allPassed) {
      playTone("success");
      const firstTime = !progress.completed_practices.includes(currentLesson.id);
      if (firstTime) {
        progress.completed_practices.push(currentLesson.id);
        if (!progress.completed_lessons.includes(currentLesson.id)) {
          progress.completed_lessons.push(currentLesson.id);
        }
        progress.xp += 50;
        saveProgress();
        renderSidebar();
      }
      document.getElementById("success-sub").textContent =
        firstTime ? `+50 XP earned! (${res.elapsedMs || 0}ms)` : `Verified in ${res.elapsedMs || 0}ms`;
      bannerEl.classList.remove("hidden");
    } else {
      bannerEl.classList.add("hidden");
    }
  };

  window.__onEngineStatus = function (status) {
    const dot = document.getElementById("engine-dot");
    const lbl = document.getElementById("engine-label");
    dot.classList.toggle("ready", !!status.ready);
    dot.classList.toggle("error", !status.ready);
    lbl.textContent = status.label || (status.ready ? "C# Engine Ready" : "C# Engine Offline");
    document.getElementById("engine-pill").title = status.detail || "";
  };

  window.__onMcpAgents = function (agents) {
    renderMcpAgents(agents);
  };

  window.__onMcpConfigured = function (res) {
    if (res && res.agents) renderMcpAgents(res.agents);
    if (res && res.message) showMcpToast(res.message, !res.ok);
  };

  window.__onInit = function (data) {
    if (data.progress) {
      progress = {
        ...progress,
        ...data.progress,
        settings: { ...progress.settings, ...(data.progress.settings || {}) }
      };
    }
    if (data.engineStatus) window.__onEngineStatus(data.engineStatus);
    if (data.mcpInfo) mcpInfo = { ...mcpInfo, ...data.mcpInfo };
    if (data.mcpAgents) renderMcpAgents(data.mcpAgents);
    applySettings();
    showHome();
  };

  window.__onProgressReset = function (fresh) {
    progress = fresh;
    applySettings();
    showHome();
  };

  function renderGlossary(query = "") {
    const list = document.getElementById("glossary-list");
    const q = query.trim().toLowerCase();
    const items = window.CURRICULUM.glossary.filter(
      g => !q || g.term.toLowerCase().includes(q) || g.def.toLowerCase().includes(q)
    );
    list.innerHTML = items.map(g => `
      <div class="glossary-item">
        <div class="glossary-term">${escapeHtml(g.term)}</div>
        <div class="glossary-def">${g.def}</div>
      </div>
    `).join("") || `<div class="muted">No matching terms found.</div>`;
  }

  function openMcpModal() {
    updateMcpStatusUi();
    renderMcpConfig(activeMcpClient);
    sendIpc({ type: "scan_mcp_agents" });
    document.getElementById("modal-mcp").classList.remove("hidden");
  }

  function setupEvents() {
    editor = window.UnityEditor.init({
      input: document.getElementById("code-input"),
      highlightEl: document.getElementById("code-highlight"),
      lineNumbersEl: document.getElementById("line-numbers"),
      onChange: (val) => {
        if (currentLesson) {
          progress.saved_code[currentLesson.id] = val;
          scheduleLiveStateSync();
        }
      },
      onRun: runCurrentPractice
    });

    viewport = new window.GameViewport(
      document.getElementById("game-canvas"),
      document.getElementById("canvas-hud"),
      document.getElementById("sim-time-badge")
    );

    const openCreatorRepo = () => sendIpc({ type: "open_external_url", url: CREATOR_URL });
    const btnCreatorTop = document.getElementById("btn-creator-top");
    const btnCreatorFooter = document.getElementById("btn-creator-footer");
    if (btnCreatorTop) btnCreatorTop.addEventListener("click", openCreatorRepo);
    if (btnCreatorFooter) btnCreatorFooter.addEventListener("click", openCreatorRepo);

    document.getElementById("btn-home").addEventListener("click", showHome);
    document.getElementById("btn-continue").addEventListener("click", () => {
      const target = progress.settings.last_lesson_id || ALL_LESSONS[0].id;
      openLesson(target);
    });
    document.getElementById("btn-jump-sandbox").addEventListener("click", () => {
      openLesson(ALL_LESSONS[ALL_LESSONS.length - 1].id);
    });

    document.getElementById("btn-toggle-sidebar").addEventListener("click", () => {
      document.getElementById("lesson-sidebar").classList.toggle("collapsed");
    });
    document.getElementById("btn-close-sidebar").addEventListener("click", () => {
      document.getElementById("lesson-sidebar").classList.add("collapsed");
    });

    document.getElementById("btn-prev-lesson").addEventListener("click", () => {
      const idx = ALL_LESSONS.findIndex(l => l.id === currentLesson.id);
      if (idx > 0) openLesson(ALL_LESSONS[idx - 1].id);
    });
    const goNextLesson = () => {
      const idx = ALL_LESSONS.findIndex(l => l.id === currentLesson.id);
      if (idx < ALL_LESSONS.length - 1) openLesson(ALL_LESSONS[idx + 1].id);
      else showHome();
    };
    document.getElementById("btn-next-lesson").addEventListener("click", goNextLesson);
    document.getElementById("btn-banner-next").addEventListener("click", goNextLesson);

    document.getElementById("btn-mark-read").addEventListener("click", () => {
      if (!currentLesson) return;
      if (!progress.completed_lessons.includes(currentLesson.id)) {
        progress.completed_lessons.push(currentLesson.id);
        progress.xp += 10;
        saveProgress();
        renderSidebar();
        document.getElementById("btn-mark-read").textContent = "✓ Lesson Read";
      }
    });

    document.getElementById("btn-go-practice").addEventListener("click", () => {
      document.getElementById("code-input").focus();
    });

    document.querySelectorAll(".mode-tab").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".mode-tab").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const lp = document.getElementById("lesson-pane");
        if (btn.dataset.pane === "practice") {
          lp.style.width = "30%";
          document.getElementById("code-input").focus();
        } else {
          lp.style.width = "44%";
        }
        viewport.fitCanvas();
      });
    });

    document.getElementById("btn-run").addEventListener("click", runCurrentPractice);
    document.getElementById("btn-replay").addEventListener("click", () => viewport.replay());

    document.getElementById("btn-reset-code").addEventListener("click", () => {
      if (!currentLesson) return;
      editor.setValue(currentLesson.practice.starterCode);
      delete progress.saved_code[currentLesson.id];
      saveProgress();
      syncLiveState(null);
      document.getElementById("diagnostics-panel").classList.add("hidden");
      document.getElementById("success-banner").classList.add("hidden");
    });

    document.getElementById("btn-hint").addEventListener("click", () => {
      if (!currentLesson) return;
      const hints = currentLesson.practice.hints || [];
      if (hints.length === 0) return;
      const box = document.getElementById("hint-box");
      const idx = Math.min(hintIndex, hints.length - 1);
      box.innerHTML = `<strong>Hint ${idx + 1}/${hints.length}:</strong> ${hints[idx]}`;
      box.classList.remove("hidden");
      hintIndex = (hintIndex + 1) % hints.length;
    });

    document.getElementById("btn-solution").addEventListener("click", () => {
      if (!currentLesson) return;
      editor.setValue(currentLesson.practice.solutionCode);
      progress.saved_code[currentLesson.id] = currentLesson.practice.solutionCode;
      saveProgress();
      syncLiveState();
    });

    document.querySelectorAll(".out-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".out-tab").forEach(t => t.classList.remove("active"));
        document.querySelectorAll(".out-pane").forEach(p => p.classList.remove("active"));
        tab.classList.add("active");
        document.getElementById("out-" + tab.dataset.out).classList.add("active");
      });
    });

    // MCP Modals & Actions
    document.getElementById("btn-mcp").addEventListener("click", openMcpModal);
    const btnHeroMcp = document.getElementById("btn-hero-mcp");
    if (btnHeroMcp) btnHeroMcp.addEventListener("click", openMcpModal);

    document.getElementById("btn-scan-mcp").addEventListener("click", () => {
      sendIpc({ type: "scan_mcp_agents" });
      showMcpToast("Refreshed AI agent scan.");
    });
    document.getElementById("btn-autoconf-all").addEventListener("click", () => {
      sendIpc({ type: "auto_configure_all_mcp_agents" });
    });

    document.querySelectorAll("#mcp-client-tabs .mcp-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        document.querySelectorAll("#mcp-client-tabs .mcp-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        renderMcpConfig(tab.dataset.client);
      });
    });
    document.getElementById("btn-copy-mcp").addEventListener("click", (e) => {
      const txt = document.getElementById("mcp-config-pre").textContent;
      navigator.clipboard && navigator.clipboard.writeText(txt);
      e.target.textContent = "Copied!";
      setTimeout(() => (e.target.textContent = "Copy Config"), 1200);
    });
    document.getElementById("chk-mcp-enabled").addEventListener("change", (e) => {
      progress.settings.mcp_enabled = e.target.checked;
      saveProgress();
      updateMcpStatusUi();
      if (e.target.checked) syncLiveState();
    });

    document.getElementById("btn-glossary").addEventListener("click", () => {
      renderGlossary();
      document.getElementById("modal-glossary").classList.remove("hidden");
      document.getElementById("glossary-search").focus();
    });
    document.getElementById("glossary-search").addEventListener("input", (e) => renderGlossary(e.target.value));
    document.getElementById("btn-settings").addEventListener("click", () => {
      document.getElementById("modal-settings").classList.remove("hidden");
    });
    document.querySelectorAll(".modal-close").forEach(btn => {
      btn.addEventListener("click", () => {
        document.getElementById(btn.dataset.close).classList.add("hidden");
      });
    });

    document.getElementById("range-font-size").addEventListener("input", (e) => {
      progress.settings.font_size = Number(e.target.value);
      applySettings();
      saveProgress();
    });
    document.getElementById("chk-sound").addEventListener("change", (e) => {
      progress.settings.sound_enabled = e.target.checked;
      saveProgress();
    });
    document.getElementById("btn-reset-all").addEventListener("click", () => {
      sendIpc({ type: "reset_progress" });
      document.getElementById("modal-settings").classList.add("hidden");
    });

    const resizer = document.getElementById("pane-resizer");
    const lessonPane = document.getElementById("lesson-pane");
    let resizing = false;
    resizer.addEventListener("mousedown", () => { resizing = true; });
    window.addEventListener("mousemove", (e) => {
      if (!resizing) return;
      const sidebar = document.getElementById("lesson-sidebar");
      const offset = sidebar.classList.contains("collapsed") ? 0 : sidebar.offsetWidth;
      const w = Math.max(320, Math.min(window.innerWidth - 500, e.clientX - offset));
      lessonPane.style.width = w + "px";
      viewport.fitCanvas();
    });
    window.addEventListener("mouseup", () => { resizing = false; });
  }

  document.addEventListener("DOMContentLoaded", () => {
    setupEvents();
    sendIpc({ type: "init" });
  });
})();