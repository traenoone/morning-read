(() => {
  "use strict";

  // Built-in quick dictionary for common CET-4 words beyond curated issue.glossary
  const BASE_DICT = {
    when: { ipa: "/wen/", pos: "conj.", zh: "当……时；一旦" },
    young: { ipa: "/jʌŋ/", pos: "adj.", zh: "年轻的；初创期的" },
    company: { ipa: "/ˈkʌmpəni/", pos: "n.", zh: "公司；企业；团队" },
    grow: { ipa: "/ɡroʊ/", pos: "v.", zh: "成长；壮大；变得" },
    large: { ipa: "/lɑːrdʒ/", pos: "adj.", zh: "大的；大规模的" },
    almost: { ipa: "/ˈɔːlmoʊst/", pos: "adv.", zh: "几乎；差不多" },
    always: { ipa: "/ˈɔːlweɪz/", pos: "adv.", zh: "总是；往往" },
    fall: { ipa: "/fɔːl/", pos: "v.", zh: "落入；跌入" },
    quiet: { ipa: "/ˈkwaɪət/", pos: "adj.", zh: "隐蔽的；悄无声息的" },
    early: { ipa: "/ˈɜːrli/", pos: "adj.", zh: "早期的；初期的" },
    test: { ipa: "/test/", pos: "v./n.", zh: "测试；验证" },
    idea: { ipa: "/aɪˈdiːə/", pos: "n.", zh: "想法；点子" },
    single: { ipa: "/ˈsɪŋɡl/", pos: "adj.", zh: "单一的；仅仅一个" },
    afternoon: { ipa: "/ˌæftərˈnuːn/", pos: "n.", zh: "下午" },
    team: { ipa: "/tiːm/", pos: "n.", zh: "团队" },
    tiny: { ipa: "/ˈtaɪni/", pos: "adj.", zh: "微小的；极小的" },
    choice: { ipa: "/tʃɔɪs/", pos: "n.", zh: "选择；决定" },
    meeting: { ipa: "/ˈmiːtɪŋ/", pos: "n.", zh: "会议" },
    report: { ipa: "/rɪˈpɔːrt/", pos: "n./v.", zh: "报告；汇报" },
    button: { ipa: "/ˈbʌtn/", pos: "n.", zh: "按钮" },
    mistake: { ipa: "/mɪˈsteɪk/", pos: "n.", zh: "错误；差错" },
    surface: { ipa: "/ˈsɜːrfɪs/", pos: "n.", zh: "表面；表层" },
    professional: { ipa: "/prəˈfeʃənl/", pos: "adj.", zh: "专业的；职业化的" },
    safe: { ipa: "/seɪf/", pos: "adj.", zh: "稳妥的；安全的" },
    reality: { ipa: "/riˈæləti/", pos: "n.", zh: "现实；实际情况" },
    risk: { ipa: "/rɪsk/", pos: "n.", zh: "风险" },
    business: { ipa: "/ˈbɪznəs/", pos: "n.", zh: "商业；企业；公司" },
    wrong: { ipa: "/rɔːŋ/", pos: "adj.", zh: "错误的" },
    move: { ipa: "/muːv/", pos: "n./v.", zh: "一步棋；举措；行动" },
    slowly: { ipa: "/ˈsloʊli/", pos: "adv.", zh: "缓慢地；迟缓地" },
    market: { ipa: "/ˈmɑːrkɪt/", pos: "n.", zh: "市场" },
    habit: { ipa: "/ˈhæbɪt/", pos: "n.", zh: "习惯；思维惯性" },
    decision: { ipa: "/dɪˈsɪʒn/", pos: "n.", zh: "决策；决定" },
    clear: { ipa: "/klɪr/", pos: "adj.", zh: "清晰的；明确的" },
    type: { ipa: "/taɪp/", pos: "n.", zh: "类型；种类" },
    door: { ipa: "/dɔːr/", pos: "n.", zh: "门；通道" },
    return: { ipa: "/rɪˈtɜːrn/", pos: "v./n.", zh: "退回；返回" },
    sell: { ipa: "/sel/", pos: "v.", zh: "出售；卖掉" },
    factory: { ipa: "/ˈfæktəri/", pos: "n.", zh: "工厂" },
    heavy: { ipa: "/ˈhevi/", pos: "adj.", zh: "重大的；沉重的" },
    daily: { ipa: "/ˈdeɪli/", pos: "adj.", zh: "日常的；每天的" },
    actually: { ipa: "/ˈæktʃuəli/", pos: "adv.", zh: "其实；实际上" },
    dislike: { ipa: "/dɪsˈlaɪk/", pos: "v.", zh: "不满意；不喜欢" },
    simply: { ipa: "/ˈsɪmpli/", pos: "adv.", zh: "直接地；干脆" },
    path: { ipa: "/pæθ/", pos: "n.", zh: "路径；方向；路线" },
    rule: { ipa: "/ruːl/", pos: "n.", zh: "规矩；制度流程" },
    problem: { ipa: "/ˈprɑːbləm/", pos: "n.", zh: "问题" },
    whenever: { ipa: "/wenˈevər/", pos: "conj.", zh: "每当；无论何时" },
    face: { ipa: "/feɪs/", pos: "v./n.", zh: "面对；面临" },
    cost: { ipa: "/kɔːst/", pos: "n./v.", zh: "代价；成本" },
    perfect: { ipa: "/ˈpɜːrfɪkt/", pos: "adj.", zh: "完美的；十足的" },
    information: { ipa: "/ˌɪnfərˈmeɪʃn/", pos: "n.", zh: "信息；情报（不可数）" },
    usually: { ipa: "/ˈjuːʒuəli/", pos: "adv.", zh: "通常；往往" },
    quick: { ipa: "/kwɪk/", pos: "adj.", zh: "迅速的；敏捷的" },
    scared: { ipa: "/skerd/", pos: "adj.", zh: "害怕的；畏惧的" },
    science: { ipa: "/ˈsaɪəns/", pos: "n.", zh: "科学" },
    magazine: { ipa: "/ˈmæɡəziːn/", pos: "n.", zh: "杂志；期刊" },
    unusual: { ipa: "/ʌnˈjuːʒuəl/", pos: "adj.", zh: "奇特的；不同寻常的" },
    movement: { ipa: "/ˈmuːvmənt/", pos: "n.", zh: "移动；运动" },
    researcher: { ipa: "/ˈriːsɜːrtʃər/", pos: "n.", zh: "研究人员" },
    measure: { ipa: "/ˈmeʒər/", pos: "v.", zh: "测量；衡量" },
    energy: { ipa: "/ˈenərdʒi/", pos: "n.", zh: "能量；精力" },
    kilometer: { ipa: "/kɪˈlɑːmɪtər/", pos: "n.", zh: "公里；千米" },
    mountain: { ipa: "/ˈmaʊntn/", pos: "n.", zh: "高山；山脉" },
    eagle: { ipa: "/ˈiːɡl/", pos: "n.", zh: "雄鹰；雕" },
    spot: { ipa: "/spɑːt/", pos: "n.", zh: "名次；位置；地点" },
    scientist: { ipa: "/ˈsaɪəntɪst/", pos: "n.", zh: "科学家" },
    extra: { ipa: "/ˈekstrə/", pos: "adj.", zh: "额外的；附加的" },
    bicycle: { ipa: "/ˈbaɪsɪkl/", pos: "n.", zh: "自行车；脚踏车" },
    chart: { ipa: "/tʃɑːrt/", pos: "n.", zh: "图表；榜单" },
    planet: { ipa: "/ˈplænɪt/", pos: "n.", zh: "星球；地球" },
    lesson: { ipa: "/ˈlesn/", pos: "n.", zh: "启示；经验教训；课" },
    purpose: { ipa: "/ˈpɜːrpəs/", pos: "n.", zh: "使命；核心目的" },
    sweat: { ipa: "/swet/", pos: "n./v.", zh: "汗水；辛劳" },
    organize: { ipa: "/ˈɔːrɡənaɪz/", pos: "v.", zh: "整理；组织" },
    mind: { ipa: "/maɪnd/", pos: "n.", zh: "心智；头脑；思维" },
    natural: { ipa: "/ˈnætʃrəl/", pos: "adj.", zh: "天生的；自然的" },
    reach: { ipa: "/riːtʃ/", pos: "n./v.", zh: "触及范围；探索边界" },
    office: { ipa: "/ˈɔːfɪs/", pos: "n.", zh: "办公室；职场" },
    worry: { ipa: "/ˈwɜːri/", pos: "v./n.", zh: "担心；担忧" },
    lazy: { ipa: "/ˈleɪzi/", pos: "adj.", zh: "懒惰的；惰性的" },
    fear: { ipa: "/fɪr/", pos: "n./v.", zh: "担忧；恐惧" },
    understandable: { ipa: "/ˌʌndərˈstændəbl/", pos: "adj.", zh: "情有可原的；可以理解的" },
    skip: { ipa: "/skɪp/", pos: "v.", zh: "跳过；逃避；省去" },
    indeed: { ipa: "/ɪnˈdiːd/", pos: "adv.", zh: "确实；的确" },
    weak: { ipa: "/wiːk/", pos: "adj.", zh: "退化的；薄弱的" },
    draft: { ipa: "/dræft/", pos: "n./v.", zh: "初稿；草稿" },
    challenge: { ipa: "/ˈtʃælɪndʒ/", pos: "v./n.", zh: "推敲；质疑；挑战" },
    core: { ipa: "/kɔːr/", pos: "adj./n.", zh: "核心的；精髓" },
    logic: { ipa: "/ˈlɑːdʒɪk/", pos: "n.", zh: "逻辑" },
    sharper: { ipa: "/ˈʃɑːrpər/", pos: "adj.", zh: "更敏锐的；更犀利的" },
    cheap: { ipa: "/tʃiːp/", pos: "adj.", zh: "廉价的；轻易可得的" },
    skill: { ipa: "/skɪl/", pos: "n.", zh: "能力；本领" },
    worth: { ipa: "/wɜːrθ/", pos: "adj.", zh: "值得……的" }
  };

  // 12-Minute Deliberate Practice Stages (calibrated for ~350 EN words / ~650 ZH chars)
  const STAGES = [
    {
      seconds: 180,
      mode: "bilingual",
      idx: 0,
      hint: "阶段 01 · 扫读拆骨（3分钟）：顺着 / 意群快速扫读三段正文，点查陌生词汇，看懂下方思维脚手架。"
    },
    {
      seconds: 300,
      mode: "bilingual",
      idx: 0,
      hint: "阶段 02 · 1:1 朗读（5分钟）：出声朗读英文与地道中文（可点右侧测速计记录你的真实 WPM 配速）。"
    },
    {
      seconds: 240,
      mode: "retell",
      idx: 3,
      hint: "阶段 03 · 脱稿复述（4分钟）：正文已遮罩！仅凭 3 个逻辑节点，用中英文各完整复述一遍。"
    }
  ];

  const SPEEDS = [1.0, 0.85, 1.15, 1.3];
  const RETELL_SPEEDS = [1.0, 1.25, 0.9];
  const MODE_INDICES = { bilingual: 0, "en-only": 1, "zh-only": 2, retell: 3 };

  const state = {
    manifest: [],
    currentIssue: null,
    currentTrack: "bilingual",
    speedIdx: 0,
    readingMode: "bilingual",
    stageIdx: 0,
    timerSeconds: STAGES[0].seconds,
    timerInterval: null,
    lastAudioLoggedSec: 0,

    // WPM Speedometer State
    wpmLang: "en",
    wpmRecording: false,
    wpmStartTime: 0,
    wpmTickInterval: null,
    wpmMicEnabled: localStorage.getItem("reading_wpm_mic") === "1",
    wpmReplayUrl: "",
    wpmReplayAudio: new Audio(),
    wpmHistory: JSON.parse(localStorage.getItem("reading_wpm_history_v1") || "[]"),

    // Built-in Voice Capture & Retell Studio State
    voiceCapture: null,
    retellBlob: null,
    retellBlobUrl: "",
    retellMime: "",
    retellTakeDuration: 0,
    retellSpeedIdx: 0,
    memoryTakes: {},

    // Persistent Data
    vocab: JSON.parse(localStorage.getItem("reading_vocab_v1") || "[]"),
    checkins: JSON.parse(localStorage.getItem("reading_checkins_v1") || "{}"),
    telemetry: JSON.parse(localStorage.getItem("reading_telemetry_v2") || "{}"),

    // Vocab Drawer & Speaking Aids
    vocabFilter: "all",
    vocabRecallMode: false,
    activeWordObj: null,
    speakingRowEl: null,
    liveSyncedIdx: -1,
    lastManualScrollTs: 0,
    loopSentTimer: null,
    sliceRafId: 0,
    sliceAudioPlayer: new Audio(),
    archiveCategoryFilter: "全部",
    wordAudioPlayer: new Audio(),
    toastTimer: null,
    syncPushTimer: null,
    gistId: localStorage.getItem("reading_gist_id") || "",
    gistToken: localStorage.getItem("reading_gist_token") || ""
  };

  const SRS_INTERVAL_DAYS = [1, 3, 7, 15];
  const $ = (id) => document.getElementById(id);

  function toLocalDateISO(d = new Date()) {
    const yr = d.getFullYear();
    const mo = String(d.getMonth() + 1).padStart(2, "0");
    const da = String(d.getDate()).padStart(2, "0");
    return `${yr}-${mo}-${da}`;
  }

  function addDaysLocalISO(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return toLocalDateISO(d);
  }

  function haptic(kind = "light") {
    try {
      const hf = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.HapticFeedback;
      if (!hf) return;
      if (kind === "selection") {
        hf.selectionChanged();
      } else if (kind === "success" || kind === "warning" || kind === "error") {
        hf.notificationOccurred(kind);
      } else {
        hf.impactOccurred(kind);
      }
    } catch (_) {}
  }

  function showToast(msg) {
    const el = $("app-toast");
    el.textContent = msg;
    el.classList.add("visible");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => el.classList.remove("visible"), 2600);
  }

  function syncTelegramChrome(theme) {
    const bgHex = theme === "dark" ? "#000000" : "#f5f5f7";
    const metaTheme = $("meta-theme-color");
    if (metaTheme) metaTheme.setAttribute("content", bgHex);

    const tg = window.Telegram && window.Telegram.WebApp;
    if (!tg) return;
    try {
      if (typeof tg.setHeaderColor === "function") tg.setHeaderColor(bgHex);
      if (typeof tg.setBackgroundColor === "function") tg.setBackgroundColor(bgHex);
    } catch (_) {}
  }

  function initTelegramMiniApp() {
    const tg = window.Telegram && window.Telegram.WebApp;
    if (!tg) return;
    tg.ready();
    tg.expand();
    if (!localStorage.getItem("reading_theme") && tg.colorScheme === "dark") {
      setTheme("dark", false);
    } else {
      syncTelegramChrome(document.documentElement.getAttribute("data-theme") || "light");
    }
    try {
      if (typeof tg.onEvent === "function") {
        tg.onEvent("themeChanged", () => {
          if (!localStorage.getItem("reading_theme") && tg.colorScheme) {
            setTheme(tg.colorScheme === "dark" ? "dark" : "light", false);
          }
        });
      }
    } catch (_) {}
  }

  function setTheme(theme, persist = true) {
    document.documentElement.setAttribute("data-theme", theme);
    $("icon-sun").classList.toggle("hidden", theme !== "dark");
    $("icon-moon").classList.toggle("hidden", theme === "dark");
    syncTelegramChrome(theme);
    if (persist) localStorage.setItem("reading_theme", theme);
  }

  function saveAidPrefs() {
    const prefs = {
      chunks: $("chk-chunks").checked,
      highlights: $("chk-highlights").checked,
      autoplayWord: $("chk-autoplay-word").checked,
      spotlight: $("chk-spotlight").checked,
      loopSent: $("chk-loop-sent") ? $("chk-loop-sent").checked : false,
      lyricSync: $("chk-lyric-sync") ? $("chk-lyric-sync").checked : true
    };
    localStorage.setItem("reading_aids_v1", JSON.stringify(prefs));
  }

  function initThemeAndPrefs() {
    const savedTheme = localStorage.getItem("reading_theme") || (window.Telegram?.WebApp?.colorScheme === "dark" ? "dark" : "light");
    setTheme(savedTheme, false);

    $("btn-theme").addEventListener("click", () => {
      haptic("selection");
      const curr = document.documentElement.getAttribute("data-theme");
      setTheme(curr === "dark" ? "light" : "dark", true);
    });

    const savedFont = localStorage.getItem("reading_font") || "md";
    setFontScale(savedFont, false);
    document.querySelectorAll(".step-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        haptic("selection");
        setFontScale(btn.dataset.font, true);
      });
    });

    // Restore reading aid switches
    try {
      const savedAids = JSON.parse(localStorage.getItem("reading_aids_v1") || "null");
      if (savedAids) {
        if (typeof savedAids.chunks === "boolean") $("chk-chunks").checked = savedAids.chunks;
        if (typeof savedAids.highlights === "boolean") $("chk-highlights").checked = savedAids.highlights;
        if (typeof savedAids.autoplayWord === "boolean") $("chk-autoplay-word").checked = savedAids.autoplayWord;
        if (typeof savedAids.spotlight === "boolean") $("chk-spotlight").checked = savedAids.spotlight;
        if ($("chk-loop-sent") && typeof savedAids.loopSent === "boolean") {
          $("chk-loop-sent").checked = savedAids.loopSent;
        }
        if ($("chk-lyric-sync") && typeof savedAids.lyricSync === "boolean") {
          $("chk-lyric-sync").checked = savedAids.lyricSync;
        }
      }
    } catch (_) {}

    // Popover toggle
    $("btn-aa-menu").addEventListener("click", (e) => {
      e.stopPropagation();
      haptic("light");
      $("aa-popover").classList.toggle("hidden");
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest("#aa-popover") && !e.target.closest("#btn-aa-menu")) {
        $("aa-popover").classList.add("hidden");
      }
    });
  }

  function setFontScale(scale, persist = true) {
    document.documentElement.setAttribute("data-font", scale);
    document.querySelectorAll(".step-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.font === scale);
    });
    if (persist) localStorage.setItem("reading_font", scale);
  }

  // Telemetry & Three-Ring Data Model
  function getIssueTelemetry(dateStr) {
    if (!dateStr) return { scan: 0, read: 0, retell: 0, checks: {} };
    if (!state.telemetry[dateStr]) {
      state.telemetry[dateStr] = { scan: 0, read: 0, retell: 0, checks: {} };
    }
    return state.telemetry[dateStr];
  }

  function bumpTelemetry(field, delta, cap = 100) {
    if (!state.currentIssue) return;
    const t = getIssueTelemetry(state.currentIssue.date);
    t[field] = Math.min(cap, Math.max(t[field] || 0, (t[field] || 0) + delta));
    localStorage.setItem("reading_telemetry_v2", JSON.stringify(state.telemetry));
    updateDashboardUI();
    scheduleCloudPush();
  }

  function setRingOffset(elId, circumference, pct) {
    const clamped = Math.max(0, Math.min(100, pct));
    const offset = circumference * (1 - clamped / 100);
    $(elId).style.strokeDashoffset = offset.toFixed(2);
  }

  function updateDashboardUI() {
    const dateStr = state.currentIssue ? state.currentIssue.date : "";
    const t = getIssueTelemetry(dateStr);

    setRingOffset("ring-scan", 201.06, t.scan || 0);
    setRingOffset("ring-read", 144.51, t.read || 0);
    setRingOffset("ring-retell", 87.96, t.retell || 0);

    const avg = Math.round(((t.scan || 0) + (t.read || 0) + (t.retell || 0)) / 3);
    $("rings-pct").textContent = `${avg}%`;

    // Sync retell checkboxes
    document.querySelectorAll(".retell-check").forEach((chk) => {
      chk.checked = Boolean(t.checks && t.checks[chk.dataset.check]);
    });

    // Streak & Total Volume
    const checkedDates = Object.keys(state.checkins).sort();
    $("stat-vocab").innerHTML = `${state.vocab.length} <small>项</small>`;
    $("vocab-count").textContent = String(state.vocab.length);

    let totalWords = 0;
    checkedDates.forEach((d) => {
      const m = state.manifest.find((it) => it.date === d);
      totalWords += m ? (m.word_count_en || 350) : 350;
    });
    $("stat-volume").innerHTML = `${totalWords.toLocaleString()} <small>词</small>`;

    // Compute true consecutive streak in local timezone (preserving pre-checkin streak from yesterday)
    const todayLocal = toLocalDateISO(new Date());
    const latestManifestDate = (state.manifest[0] && state.manifest[0].date) || todayLocal;
    const refDateStr = latestManifestDate > todayLocal ? latestManifestDate : todayLocal;
    const refAnchor = new Date(`${refDateStr}T12:00:00`);

    let streak = 0;
    let startOffset = 0;
    if (!state.checkins[refDateStr]) {
      const yest = new Date(refAnchor);
      yest.setDate(refAnchor.getDate() - 1);
      if (state.checkins[toLocalDateISO(yest)]) {
        startOffset = 1;
      } else {
        startOffset = -1;
      }
    }
    if (startOffset >= 0) {
      for (let i = startOffset; i < 366; i++) {
        const d = new Date(refAnchor);
        d.setDate(refAnchor.getDate() - i);
        if (state.checkins[toLocalDateISO(d)]) {
          streak++;
        } else {
          break;
        }
      }
    }
    $("stat-streak").innerHTML = `${streak} <small>天</small>`;

    // Render 7-Day Consistency Strip in local timezone
    const dayNames = ["日", "一", "二", "三", "四", "五", "六"];
    const dotsHtml = [];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(refAnchor);
      d.setDate(refAnchor.getDate() - offset);
      const iso = toLocalDateISO(d);
      const isDone = Boolean(state.checkins[iso]);
      dotsHtml.push(`
        <div class="day-dot" title="${iso}">
          <div class="day-circle ${isDone ? "done" : ""}">${isDone ? "✓" : d.getDate()}</div>
          <span class="day-label">${dayNames[d.getDay()]}</span>
        </div>
      `);
    }
    $("week-dots").innerHTML = dotsHtml.join("");
  }

  // IndexedDB Local Voice Take Store + Unified Microphone Capture Engine
  function openVoiceDb() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) {
        reject(new Error("IndexedDB unavailable"));
        return;
      }
      const req = indexedDB.open("cadence_voice_v1", 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("takes")) {
          db.createObjectStore("takes", { keyPath: "key" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveVoiceTake(key, blob, durationSec, mimeType) {
    const record = { key, blob, durationSec, mimeType, updatedAt: new Date().toISOString() };
    state.memoryTakes[key] = record;
    try {
      const db = await openVoiceDb();
      await new Promise((res, rej) => {
        const tx = db.transaction("takes", "readwrite");
        tx.objectStore("takes").put(record);
        tx.oncomplete = () => res();
        tx.onerror = () => rej(tx.error);
      });
      db.close();
    } catch (_) {}
  }

  async function loadVoiceTake(key) {
    if (state.memoryTakes[key]) return state.memoryTakes[key];
    try {
      const db = await openVoiceDb();
      const res = await new Promise((resolve, reject) => {
        const tx = db.transaction("takes", "readonly");
        const req = tx.objectStore("takes").get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      db.close();
      if (res) state.memoryTakes[key] = res;
      return res;
    } catch (_) {
      return null;
    }
  }

  async function deleteVoiceTake(key) {
    delete state.memoryTakes[key];
    try {
      const db = await openVoiceDb();
      await new Promise((res, rej) => {
        const tx = db.transaction("takes", "readwrite");
        tx.objectStore("takes").delete(key);
        tx.oncomplete = () => res();
        tx.onerror = () => rej(tx.error);
      });
      db.close();
    } catch (_) {}
  }

  function getSupportedAudioMime() {
    if (typeof MediaRecorder === "undefined") return "";
    const candidates = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
    for (const m of candidates) {
      try {
        if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) return m;
      } catch (_) {}
    }
    return "";
  }

  function stopAllSecondaryAudio(pauseMain = false) {
    clearSpeakingRow();
    state.wordAudioPlayer.pause();
    state.sliceAudioPlayer.pause();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    state.wpmReplayAudio.pause();
    $("btn-wpm-replay")?.classList.remove("playing");
    if ($("wpm-replay-label")) $("wpm-replay-label").textContent = "▶ 回听";
    const retellAudio = $("retell-audio");
    if (retellAudio && !retellAudio.paused) retellAudio.pause();
    if (pauseMain) $("main-audio")?.pause();
  }

  async function startVoiceCapture({ kind, onMeter, onTick }) {
    if (state.voiceCapture) {
      await state.voiceCapture.cancel();
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      throw new Error("当前浏览器环境不支持网页录音");
    }
    stopAllSecondaryAudio(true);

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mime = getSupportedAudioMime();
    const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    const chunks = [];
    const startedAt = Date.now();
    let rafId = 0;
    let tickTimer = null;
    let audioCtx = null;
    let cleaned = false;

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    if (onMeter) {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) {
          audioCtx = new Ctx();
          const src = audioCtx.createMediaStreamSource(stream);
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 64;
          src.connect(analyser);
          const bins = new Uint8Array(analyser.frequencyBinCount);
          const renderFrame = () => {
            if (cleaned) return;
            analyser.getByteFrequencyData(bins);
            const levels = [];
            for (let i = 0; i < 20; i++) {
              const raw = bins[i % bins.length] || 0;
              levels.push(Math.max(0.16, Math.min(1, raw / 195)));
            }
            onMeter(levels);
            rafId = requestAnimationFrame(renderFrame);
          };
          rafId = requestAnimationFrame(renderFrame);
        }
      } catch (_) {}
    }

    if (onTick) {
      tickTimer = setInterval(() => {
        onTick((Date.now() - startedAt) / 1000);
      }, 250);
    }

    const cleanupResources = () => {
      if (cleaned) return;
      cleaned = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (tickTimer) clearInterval(tickTimer);
      stream.getTracks().forEach((t) => t.stop());
      if (audioCtx) {
        audioCtx.close().catch(() => {});
      }
      if (state.voiceCapture === session) {
        state.voiceCapture = null;
      }
    };

    const session = {
      kind,
      stop() {
        return new Promise((resolve) => {
          if (recorder.state === "inactive") {
            cleanupResources();
            resolve(null);
            return;
          }
          recorder.onstop = () => {
            const durationSec = Math.max(1, (Date.now() - startedAt) / 1000);
            const finalMime = recorder.mimeType || mime || "audio/webm";
            const blob = new Blob(chunks, { type: finalMime });
            cleanupResources();
            resolve({ blob, mimeType: finalMime, durationSec });
          };
          recorder.stop();
        });
      },
      cancel() {
        return new Promise((resolve) => {
          if (recorder.state === "inactive") {
            cleanupResources();
            resolve();
            return;
          }
          recorder.onstop = () => {
            cleanupResources();
            resolve();
          };
          recorder.stop();
        });
      }
    };

    state.voiceCapture = session;
    recorder.start(250);
    return session;
  }

  // WPM / CPM Speedometer Lab
  async function refreshWpmReplayUI() {
    const replayBtn = $("btn-wpm-replay");
    if (!replayBtn || !state.currentIssue) return;
    state.wpmReplayAudio.pause();
    replayBtn.classList.remove("playing");
    $("wpm-replay-label").textContent = "▶ 回听";
    if (state.wpmReplayUrl) {
      URL.revokeObjectURL(state.wpmReplayUrl);
      state.wpmReplayUrl = "";
    }
    const key = `wpm:${state.currentIssue.date}:${state.wpmLang}`;
    const take = await loadVoiceTake(key);
    if (take && take.blob && take.blob.size > 0) {
      state.wpmReplayUrl = URL.createObjectURL(take.blob);
      state.wpmReplayAudio.src = state.wpmReplayUrl;
      replayBtn.classList.remove("hidden");
    } else {
      replayBtn.classList.add("hidden");
    }
  }

  function renderWpmPanel() {
    const isEn = state.wpmLang === "en";
    const target = isEn
      ? (state.currentIssue?.target_wpm_en || 135)
      : (state.currentIssue?.target_cpm_zh || 230);
    const unitLabel = isEn ? "WPM" : "字/分";
    $("wpm-unit").textContent = unitLabel;

    const micBtn = $("btn-wpm-mic");
    if (micBtn) {
      micBtn.classList.toggle("active", state.wpmMicEnabled);
      micBtn.setAttribute("aria-pressed", state.wpmMicEnabled ? "true" : "false");
    }

    const history = state.wpmHistory.filter((h) => h.lang === state.wpmLang).slice(-7);
    const latest = history[history.length - 1];

    if (latest) {
      $("wpm-value").textContent = String(latest.rate);
      const diff = latest.rate - target;
      const diffText = diff >= 0 ? `超越目标 +${diff}` : `距目标流利线差 ${Math.abs(diff)}`;
      $("wpm-sub").textContent = `${diffText}（基准 ${target} ${unitLabel}）`;
      const pct = Math.min(100, Math.round((latest.rate / (target * 1.25)) * 100));
      $("wpm-gauge-fill").style.width = `${pct}%`;
    } else {
      $("wpm-value").textContent = "--";
      $("wpm-sub").textContent = isEn ? `目标流利线 ${target} 词/分` : `目标流利线 ${target} 字/分`;
      $("wpm-gauge-fill").style.width = "0%";
    }

    refreshWpmReplayUI();

    // Sparkline SVG
    const svg = $("wpm-sparkline");
    if (history.length < 2) {
      svg.innerHTML = latest
        ? `<circle cx="76" cy="17" r="3.5" fill="var(--coral)" />`
        : `<line x1="6" y1="24" x2="78" y2="24" stroke="var(--hairline-strong)" stroke-dasharray="3 3" />`;
      return;
    }
    const vals = history.map((h) => h.rate);
    const minV = Math.min(...vals) * 0.9;
    const maxV = Math.max(...vals) * 1.08 || 1;
    const pts = vals.map((v, idx) => {
      const x = 6 + (idx / (vals.length - 1)) * 72;
      const y = 28 - ((v - minV) / (maxV - minV)) * 22;
      return [x.toFixed(1), y.toFixed(1)];
    });
    const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
    const lastPt = pts[pts.length - 1];
    svg.innerHTML = `
      <path d="${pathD}" fill="none" stroke="var(--coral)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="${lastPt[0]}" cy="${lastPt[1]}" r="3.2" fill="var(--coral)" />
    `;
  }

  function initWpmEvents() {
    document.querySelectorAll(".wpm-lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.wpmRecording) return;
        haptic("selection");
        state.wpmLang = btn.dataset.wpmLang;
        document.querySelectorAll(".wpm-lang-btn").forEach((b) => {
          b.classList.toggle("active", b.dataset.wpmLang === state.wpmLang);
        });
        renderWpmPanel();
      });
    });

    const micBtn = $("btn-wpm-mic");
    if (micBtn) {
      micBtn.addEventListener("click", () => {
        if (state.wpmRecording) return;
        haptic("selection");
        state.wpmMicEnabled = !state.wpmMicEnabled;
        localStorage.setItem("reading_wpm_mic", state.wpmMicEnabled ? "1" : "0");
        micBtn.classList.toggle("active", state.wpmMicEnabled);
        micBtn.setAttribute("aria-pressed", state.wpmMicEnabled ? "true" : "false");
        showToast(state.wpmMicEnabled ? "已开启测速同步录音：读完可回听自检" : "已关闭测速同步录音（仅计时）");
      });
    }

    const replayBtn = $("btn-wpm-replay");
    if (replayBtn) {
      state.wpmReplayAudio.onended = () => {
        replayBtn.classList.remove("playing");
        $("wpm-replay-label").textContent = "▶ 回听";
      };
      replayBtn.addEventListener("click", () => {
        if (!state.wpmReplayUrl) return;
        haptic("light");
        if (state.wpmReplayAudio.paused) {
          stopAllSecondaryAudio(true);
          state.wpmReplayAudio.play().then(() => {
            replayBtn.classList.add("playing");
            $("wpm-replay-label").textContent = "⏸ 暂停";
          }).catch(() => {});
        } else {
          state.wpmReplayAudio.pause();
          replayBtn.classList.remove("playing");
          $("wpm-replay-label").textContent = "▶ 回听";
        }
      });
    }

    $("btn-wpm-test").addEventListener("click", async () => {
      if (!state.currentIssue) return;
      const btn = $("btn-wpm-test");
      const label = $("wpm-btn-label");

      if (!state.wpmRecording) {
        // Stop Retell recording first if active
        if (state.voiceCapture && state.voiceCapture.kind === "retell") {
          await finishRetellRecording(false);
        }
        haptic("medium");
        let recordingWithMic = false;
        if (state.wpmMicEnabled) {
          try {
            await startVoiceCapture({ kind: "wpm" });
            recordingWithMic = true;
          } catch (_) {
            showToast("麦克风未授权，本次自动切换为纯计时测速");
          }
        }
        state.wpmRecording = true;
        state.wpmStartTime = Date.now();
        btn.classList.add("recording");
        const countInfo = state.wpmLang === "en"
          ? `${state.currentIssue.word_count_en} 英文词`
          : `${state.currentIssue.char_count_zh} 中文字`;
        label.textContent = "00:00 · 读完点击结算";
        if (!state.wpmMicEnabled || recordingWithMic) {
          showToast(`配速${recordingWithMic ? "录音" : "计时"}已开启：请出声读完本篇（共 ${countInfo}）`);
        }

        state.wpmTickInterval = setInterval(() => {
          const sec = Math.floor((Date.now() - state.wpmStartTime) / 1000);
          label.textContent = `${formatSec(sec)} · 读完点击结算`;
        }, 500);
      } else {
        clearInterval(state.wpmTickInterval);
        state.wpmRecording = false;
        btn.classList.remove("recording");
        label.textContent = "开始全文朗读测速";

        const elapsedSec = (Date.now() - state.wpmStartTime) / 1000;
        let captured = null;
        if (state.voiceCapture && state.voiceCapture.kind === "wpm") {
          if (elapsedSec < 8) {
            await state.voiceCapture.cancel();
          } else {
            captured = await state.voiceCapture.stop();
          }
        }

        if (elapsedSec < 8) {
          haptic("warning");
          showToast("计时不足 8 秒，已取消本次测速记录");
          return;
        }
        const totalUnits = state.wpmLang === "en"
          ? (state.currentIssue.word_count_en || 350)
          : (state.currentIssue.char_count_zh || 640);
        const rate = Math.round(totalUnits / (elapsedSec / 60));

        if (captured && captured.blob && captured.blob.size > 0) {
          const key = `wpm:${state.currentIssue.date}:${state.wpmLang}`;
          await saveVoiceTake(key, captured.blob, captured.durationSec, captured.mimeType);
        }

        state.wpmHistory.push({
          date: state.currentIssue.date,
          lang: state.wpmLang,
          rate,
          seconds: Math.round(elapsedSec),
          ts: new Date().toISOString()
        });
        localStorage.setItem("reading_wpm_history_v1", JSON.stringify(state.wpmHistory));
        haptic("success");
        bumpTelemetry("scan", 100);
        bumpTelemetry("read", 50);
        renderWpmPanel();
        showToast(`测速完成：${rate} ${state.wpmLang === "en" ? "WPM" : "字/分"}（用时 ${formatSec(elapsedSec)}）`);
      }
    });
  }

  // Retell Studio Recorder & Persistent Playback Pod
  function getRetellEffectiveDuration() {
    const audioEl = $("retell-audio");
    if (audioEl && isFinite(audioEl.duration) && audioEl.duration > 0) {
      return audioEl.duration;
    }
    return state.retellTakeDuration || 0;
  }

  async function refreshRetellTakeUI() {
    const bar = $("retell-player-bar");
    const audioEl = $("retell-audio");
    if (!bar || !audioEl || !state.currentIssue) return;

    audioEl.pause();
    $("btn-retell-play").textContent = "▶";
    $("retell-seek").value = 0;

    if (state.retellBlobUrl) {
      URL.revokeObjectURL(state.retellBlobUrl);
      state.retellBlobUrl = "";
    }
    state.retellBlob = null;
    state.retellTakeDuration = 0;

    const take = await loadVoiceTake(`retell:${state.currentIssue.date}`);
    if (take && take.blob && take.blob.size > 0) {
      state.retellBlob = take.blob;
      state.retellMime = take.mimeType || take.blob.type || "audio/webm";
      state.retellTakeDuration = take.durationSec || 0;
      state.retellBlobUrl = URL.createObjectURL(take.blob);
      audioEl.src = state.retellBlobUrl;
      audioEl.playbackRate = RETELL_SPEEDS[state.retellSpeedIdx];
      $("retell-time").textContent = `00:00 / ${formatSec(state.retellTakeDuration)}`;
      $("retell-rec-label").textContent = "重新录制复述";
      bar.classList.remove("hidden");
    } else {
      audioEl.removeAttribute("src");
      $("retell-rec-label").textContent = "录制 60s 复述";
      bar.classList.add("hidden");
    }
  }

  async function finishRetellRecording(saveTake = true) {
    const recBtn = $("btn-retell-record");
    const meterWrap = $("retell-live-meter");
    recBtn?.classList.remove("recording");
    meterWrap?.classList.add("hidden");

    if (!state.voiceCapture || state.voiceCapture.kind !== "retell") return;

    if (!saveTake || !state.currentIssue) {
      await state.voiceCapture.cancel();
      await refreshRetellTakeUI();
      return;
    }

    const res = await state.voiceCapture.stop();
    if (!res || !res.blob || res.blob.size === 0 || res.durationSec < 2) {
      haptic("warning");
      showToast("录音时间过短，未保存");
      await refreshRetellTakeUI();
      return;
    }

    await saveVoiceTake(`retell:${state.currentIssue.date}`, res.blob, res.durationSec, res.mimeType);
    haptic("success");
    bumpTelemetry("retell", 50);
    await refreshRetellTakeUI();
    showToast("复述录音已生成！可切回「双语对照」边看原文边回听自检");
  }

  function initRetellStudioEvents() {
    const barsContainer = $("retell-meter-bars");
    if (barsContainer) {
      barsContainer.innerHTML = Array.from({ length: 20 }, () => '<span class="meter-bar"></span>').join("");
    }

    const recBtn = $("btn-retell-record");
    const audioEl = $("retell-audio");
    if (!recBtn || !audioEl) return;

    recBtn.addEventListener("click", async () => {
      if (!state.currentIssue) return;
      if (state.voiceCapture && state.voiceCapture.kind === "retell") {
        await finishRetellRecording(true);
        return;
      }
      // Cancel WPM recording if active
      if (state.wpmRecording) {
        $("btn-wpm-test").click();
      }
      haptic("medium");
      let notified60s = false;
      try {
        await startVoiceCapture({
          kind: "retell",
          onMeter(levels) {
            const els = barsContainer ? barsContainer.children : [];
            for (let i = 0; i < els.length; i++) {
              const px = Math.round(4 + (levels[i] || 0.2) * 18);
              els[i].style.height = `${px}px`;
            }
          },
          onTick(sec) {
            const secInt = Math.floor(sec);
            $("retell-rec-timer").textContent = secInt <= 60
              ? `${formatSec(secInt)} / 01:00`
              : `${formatSec(secInt)} · 可收尾结算`;
            if (secInt >= 60 && !notified60s) {
              notified60s = true;
              haptic("selection");
            }
            if (secInt >= 180) {
              finishRetellRecording(true);
            }
          }
        });
        recBtn.classList.add("recording");
        $("retell-rec-label").textContent = "完成录音";
        $("retell-rec-timer").textContent = "00:00 / 01:00";
        $("retell-live-meter").classList.remove("hidden");
      } catch (err) {
        haptic("error");
        showToast("无法开启麦克风，请检查浏览器录音权限或直接在 Telegram 发送语音");
      }
    });

    $("btn-retell-play").addEventListener("click", () => {
      if (!state.retellBlobUrl) return;
      haptic("light");
      if (audioEl.paused) {
        $("main-audio").pause();
        clearSpeakingRow();
        state.wordAudioPlayer.pause();
        state.wpmReplayAudio.pause();
        audioEl.play().catch(() => {});
      } else {
        audioEl.pause();
      }
    });

    audioEl.addEventListener("play", () => {
      $("btn-retell-play").textContent = "⏸";
    });
    audioEl.addEventListener("pause", () => {
      $("btn-retell-play").textContent = "▶";
    });
    audioEl.addEventListener("loadedmetadata", () => {
      const dur = getRetellEffectiveDuration();
      $("retell-time").textContent = `${formatSec(audioEl.currentTime)} / ${formatSec(dur)}`;
    });
    audioEl.addEventListener("timeupdate", () => {
      const dur = getRetellEffectiveDuration();
      $("retell-time").textContent = `${formatSec(audioEl.currentTime)} / ${formatSec(dur)}`;
      if (dur > 0) {
        $("retell-seek").value = Math.min(100, (audioEl.currentTime / dur) * 100).toFixed(1);
      }
    });
    audioEl.addEventListener("ended", () => {
      $("btn-retell-play").textContent = "▶";
      $("retell-seek").value = 0;
    });

    $("retell-seek").addEventListener("input", (e) => {
      const dur = getRetellEffectiveDuration();
      if (dur > 0) {
        audioEl.currentTime = (parseFloat(e.target.value) / 100) * dur;
      }
    });

    $("btn-retell-speed").addEventListener("click", () => {
      haptic("selection");
      state.retellSpeedIdx = (state.retellSpeedIdx + 1) % RETELL_SPEEDS.length;
      const spd = RETELL_SPEEDS[state.retellSpeedIdx];
      audioEl.playbackRate = spd;
      $("btn-retell-speed").textContent = `${spd}×`;
    });

    $("btn-retell-download").addEventListener("click", () => {
      if (!state.retellBlob || !state.currentIssue) return;
      haptic("light");
      const mime = (state.retellMime || "").toLowerCase();
      const ext = mime.includes("mp4") ? "m4a" : mime.includes("ogg") ? "ogg" : "webm";
      const a = document.createElement("a");
      a.href = state.retellBlobUrl;
      a.download = `cadence-retell-${state.currentIssue.date}.${ext}`;
      a.click();
    });

    $("btn-retell-delete").addEventListener("click", async () => {
      if (!state.currentIssue) return;
      haptic("light");
      await deleteVoiceTake(`retell:${state.currentIssue.date}`);
      await refreshRetellTakeUI();
      showToast("已清除本篇复述录音");
    });
  }

  // Word Stemming & Lookup
  function stemWord(w) {
    const lower = w.toLowerCase();
    const candidates = [lower];
    if (lower.endsWith("ies") && lower.length > 4) candidates.push(lower.slice(0, -3) + "y");
    if (lower.endsWith("es") && lower.length > 3) candidates.push(lower.slice(0, -2));
    if (lower.endsWith("s") && lower.length > 3) candidates.push(lower.slice(0, -1));
    if (lower.endsWith("ing") && lower.length > 5) {
      candidates.push(lower.slice(0, -3));
      candidates.push(lower.slice(0, -3) + "e");
    }
    if (lower.endsWith("ed") && lower.length > 4) {
      candidates.push(lower.slice(0, -2));
      candidates.push(lower.slice(0, -1));
    }
    return candidates;
  }

  function findGlossaryEntry(rawWord) {
    const clean = rawWord.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, "");
    if (!clean) return null;
    const glossary = (state.currentIssue && state.currentIssue.glossary) || {};
    const stems = stemWord(clean);

    for (const s of stems) {
      if (glossary[s]) return { ...glossary[s], isCurated: true };
      for (const key of Object.keys(glossary)) {
        if (glossary[key].word.toLowerCase() === s) {
          return { ...glossary[key], isCurated: true };
        }
      }
    }
    for (const s of stems) {
      if (BASE_DICT[s]) {
        return {
          word: s,
          ipa: BASE_DICT[s].ipa,
          pos: BASE_DICT[s].pos,
          level: "CET-4 常用",
          zh_context: BASE_DICT[s].zh,
          chunk: "",
          isCurated: false
        };
      }
    }
    return {
      word: clean.toLowerCase(),
      ipa: "",
      pos: "",
      level: "在线词典",
      zh_context: "",
      chunk: "",
      isCurated: false
    };
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/"/g, "&quot;");
  }

  function tokenizeEnglishHtml(text, chunkedText, sentenceContext) {
    const source = chunkedText || text;
    const parts = source.split(/(\s+)/);
    const glossary = (state.currentIssue && state.currentIssue.glossary) || {};

    return parts
      .map((token) => {
        if (/^\s+$/.test(token)) return token;
        if (token === "/") {
          return '<span class="chunk-slash" aria-hidden="true">/</span>';
        }
        const match = token.match(/^([^a-zA-Z]*)([a-zA-Z][a-zA-Z'-]*)([^a-zA-Z]*)$/);
        if (!match) return escapeHtml(token);
        const [, prefix, coreWord, suffix] = match;
        const stems = stemWord(coreWord);
        let isGlossary = false;
        for (const s of stems) {
          if (glossary[s]) {
            isGlossary = true;
            break;
          }
        }
        const cls = isGlossary ? "word-token glossary-word" : "word-token";
        return `${escapeHtml(prefix)}<span class="${cls}" data-word="${escapeAttr(coreWord)}" data-sentence="${escapeAttr(sentenceContext)}">${escapeHtml(coreWord)}</span>${escapeHtml(suffix)}`;
      })
      .join("");
  }

  function clearSpeakingRow() {
    clearTimeout(state.loopSentTimer);
    state.loopSentTimer = null;
    if (state.sliceRafId) {
      cancelAnimationFrame(state.sliceRafId);
      state.sliceRafId = 0;
    }
    if (state.speakingRowEl) {
      state.speakingRowEl.classList.remove("is-speaking");
      state.speakingRowEl = null;
    }
    $("issue-container").classList.remove("has-speaking-row");
  }

  function clearLiveSyncHighlight() {
    state.liveSyncedIdx = -1;
    document.querySelectorAll(".sentence-row.is-live-synced").forEach((el) => el.classList.remove("is-live-synced"));
    $("issue-container").classList.remove("has-live-sync");
  }

  function getFlatSentences() {
    if (!state.currentIssue) return [];
    const list = [];
    (state.currentIssue.capsules || []).forEach((cap) => {
      (cap.sentences || []).forEach((s) => list.push(s));
    });
    return list;
  }

  function syncLiveLyricHighlight(currentSec) {
    if (!$("chk-lyric-sync") || !$("chk-lyric-sync").checked) {
      if (state.liveSyncedIdx !== -1) clearLiveSyncHighlight();
      return;
    }
    const flat = getFlatSentences();
    if (flat.length === 0) return;

    const markKey = state.currentTrack === "en" ? "audio_en" : state.currentTrack === "zh" ? "audio_zh" : "audio_bi";
    let hitIdx = -1;
    for (let i = 0; i < flat.length; i++) {
      const range = flat[i][markKey];
      if (Array.isArray(range) && range.length === 2 && currentSec >= range[0] - 0.05 && currentSec < range[1]) {
        hitIdx = i;
        break;
      }
    }

    if (hitIdx === state.liveSyncedIdx) return;
    document.querySelectorAll(".sentence-row.is-live-synced").forEach((el) => el.classList.remove("is-live-synced"));
    state.liveSyncedIdx = hitIdx;

    if (hitIdx < 0) {
      $("issue-container").classList.remove("has-live-sync");
      return;
    }

    $("issue-container").classList.add("has-live-sync");
    const rowEl = document.querySelector(`.sentence-row[data-flat-idx="${hitIdx}"]`);
    if (rowEl) {
      rowEl.classList.add("is-live-synced");
      if (state.readingMode !== "retell" && Date.now() - state.lastManualScrollTs > 2800) {
        const rect = rowEl.getBoundingClientRect();
        const vh = window.innerHeight || document.documentElement.clientHeight;
        if (rect.top < 110 || rect.bottom > vh - 120) {
          rowEl.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    }
  }

  function playNeuralSlice(audioRelSrc, range, fallbackText, rowEl = null, allowLoop = false) {
    if (!Array.isArray(range) || range.length !== 2 || range[1] <= range[0]) {
      pronounceText(fallbackText, "us", rowEl, allowLoop);
      return;
    }

    clearSpeakingRow();
    state.wordAudioPlayer.pause();
    $("retell-audio")?.pause();
    state.wpmReplayAudio.pause();
    $("btn-wpm-replay")?.classList.remove("playing");
    if ($("wpm-replay-label")) $("wpm-replay-label").textContent = "▶ 回听";

    if (rowEl) {
      state.speakingRowEl = rowEl;
      rowEl.classList.add("is-speaking");
      $("issue-container").classList.add("has-speaking-row");
    }

    const player = state.sliceAudioPlayer;
    const [startSec, endSec] = range;
    const targetUrl = new URL(audioRelSrc, window.location.href).href;

    const beginPlay = () => {
      try {
        player.playbackRate = SPEEDS[state.speedIdx] || 1.0;
        player.currentTime = startSec;
      } catch (_) {}

      const watchBoundary = () => {
        if (player.paused) return;
        if (player.currentTime >= endSec - 0.025) {
          player.pause();
          if (rowEl && allowLoop && $("chk-loop-sent")?.checked && state.speakingRowEl === rowEl) {
            state.loopSentTimer = setTimeout(() => {
              if (state.speakingRowEl === rowEl && $("chk-loop-sent")?.checked) {
                playNeuralSlice(audioRelSrc, range, fallbackText, rowEl, true);
              } else {
                clearSpeakingRow();
              }
            }, 1500);
          } else {
            clearSpeakingRow();
          }
          return;
        }
        state.sliceRafId = requestAnimationFrame(watchBoundary);
      };

      player
        .play()
        .then(() => {
          state.sliceRafId = requestAnimationFrame(watchBoundary);
        })
        .catch(() => {
          pronounceText(fallbackText, "us", rowEl, allowLoop);
        });
    };

    if (player.src !== targetUrl) {
      player.pause();
      player.src = audioRelSrc;
      player.onloadedmetadata = () => {
        player.onloadedmetadata = null;
        beginPlay();
      };
      player.onerror = () => {
        player.onerror = null;
        pronounceText(fallbackText, "us", rowEl, allowLoop);
      };
    } else if (player.readyState >= 1) {
      beginPlay();
    } else {
      player.onloadedmetadata = () => {
        player.onloadedmetadata = null;
        beginPlay();
      };
    }
  }

  function pronounceText(text, accent = "us", rowEl = null, allowLoop = false) {
    clearSpeakingRow();
    state.sliceAudioPlayer.pause();
    $("retell-audio")?.pause();
    state.wpmReplayAudio.pause();
    $("btn-wpm-replay")?.classList.remove("playing");
    if ($("wpm-replay-label")) $("wpm-replay-label").textContent = "▶ 回听";

    if (rowEl) {
      state.speakingRowEl = rowEl;
      rowEl.classList.add("is-speaking");
      $("issue-container").classList.add("has-speaking-row");
    }

    const handleEnded = () => {
      if (rowEl && allowLoop && $("chk-loop-sent")?.checked && state.speakingRowEl === rowEl) {
        state.loopSentTimer = setTimeout(() => {
          if (state.speakingRowEl === rowEl && $("chk-loop-sent")?.checked) {
            pronounceText(text, accent, rowEl, true);
          } else {
            clearSpeakingRow();
          }
        }, 1500);
      } else {
        clearSpeakingRow();
      }
    };

    const type = accent === "uk" ? 1 : 2;
    const url = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(text)}&type=${type}`;
    state.wordAudioPlayer.pause();
    state.wordAudioPlayer.onended = handleEnded;
    state.wordAudioPlayer.onerror = clearSpeakingRow;
    state.wordAudioPlayer.src = url;
    state.wordAudioPlayer.play().catch(() => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = accent === "uk" ? "en-GB" : "en-US";
        utter.rate = 0.92;
        utter.onend = handleEnded;
        window.speechSynthesis.speak(utter);
      } else {
        clearSpeakingRow();
      }
    });
  }

  async function openWordSheet(rawWord, sentenceContext, tokenEl) {
    haptic("light");
    document.querySelectorAll(".word-token.active-word").forEach((el) => el.classList.remove("active-word"));
    if (tokenEl) tokenEl.classList.add("active-word");

    const info = findGlossaryEntry(rawWord);
    if (!info) return;

    bumpTelemetry("scan", 10);

    state.activeWordObj = {
      kind: "word",
      word: info.word,
      ipa: info.ipa || "",
      pos: info.pos || "",
      zh: info.zh_context || "",
      sentence: sentenceContext || "",
      date: state.currentIssue ? state.currentIssue.date : ""
    };

    $("ws-word").textContent = info.word;
    $("ws-pos").textContent = info.pos || "";
    $("ws-level").textContent = info.level || "词汇查询";
    $("ws-ipa").textContent = info.ipa || "正在获取音标...";
    $("ws-zh").textContent = info.zh_context || "正在查询释义...";

    if (info.chunk) {
      $("ws-chunk-wrap").classList.remove("hidden");
      $("ws-chunk").textContent = info.chunk;
    } else {
      $("ws-chunk-wrap").classList.add("hidden");
    }
    $("ws-en-def-wrap").classList.add("hidden");

    updateSaveStarButton();

    $("word-sheet-backdrop").classList.add("open");
    $("word-sheet").classList.add("open");
    $("word-sheet").setAttribute("aria-hidden", "false");

    if ($("chk-autoplay-word").checked) {
      pronounceText(info.word, "us");
    }

    try {
      const dictResp = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(info.word)}`);
      if (dictResp.ok) {
        const data = await dictResp.json();
        const entry = data[0];
        if (entry) {
          const liveIpa = entry.phonetic || (entry.phonetics && entry.phonetics.find((p) => p.text)?.text) || "";
          const firstMeaning = entry.meanings && entry.meanings[0];
          const livePos = firstMeaning ? firstMeaning.partOfSpeech : "";
          const liveEnDef = firstMeaning && firstMeaning.definitions && firstMeaning.definitions[0]?.definition;

          if (!info.ipa && liveIpa) {
            $("ws-ipa").textContent = liveIpa;
            state.activeWordObj.ipa = liveIpa;
          }
          if (!info.pos && livePos) {
            $("ws-pos").textContent = livePos;
            state.activeWordObj.pos = livePos;
          }
          if (liveEnDef) {
            $("ws-en-def-wrap").classList.remove("hidden");
            $("ws-en-def").textContent = liveEnDef;
          }
        }
      } else if (!info.ipa) {
        $("ws-ipa").textContent = "";
      }
    } catch (_) {
      if (!info.ipa) $("ws-ipa").textContent = "";
    }

    if (!info.zh_context) {
      try {
        const trResp = await fetch(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(info.word)}&langpair=en|zh-CN`
        );
        if (trResp.ok) {
          const trData = await trResp.json();
          const zhText = trData?.responseData?.translatedText || "暂无在线释义";
          $("ws-zh").textContent = zhText;
          state.activeWordObj.zh = zhText;
        }
      } catch (_) {
        $("ws-zh").textContent = "离线状态，请结合上下文理解";
      }
    }
  }

  function closeWordSheet() {
    $("word-sheet-backdrop").classList.remove("open");
    $("word-sheet").classList.remove("open");
    $("word-sheet").setAttribute("aria-hidden", "true");
    document.querySelectorAll(".word-token.active-word").forEach((el) => el.classList.remove("active-word"));
  }

  function updateSaveStarButton() {
    if (!state.activeWordObj) return;
    const exists = state.vocab.some((v) => v.word === state.activeWordObj.word);
    const btn = $("btn-ws-save");
    btn.classList.toggle("saved", exists);
    btn.textContent = exists ? "已入词库" : "收藏生词";
  }

  function updatePatternSaveButtons() {
    if (!state.currentIssue) return;
    const exps = state.currentIssue.expressions || [];
    document.querySelectorAll("[data-save-pattern]").forEach((btn) => {
      const exp = exps[Number(btn.dataset.savePattern)];
      if (!exp) return;
      const saved = state.vocab.some((v) => v.word === exp.en);
      btn.classList.toggle("saved", saved);
      btn.textContent = saved ? "✓ 已入库" : "+ 收藏语块";
    });
  }

  function toggleSaveActiveWord() {
    if (!state.activeWordObj) return;
    haptic("light");
    const idx = state.vocab.findIndex((v) => v.word === state.activeWordObj.word);
    if (idx >= 0) {
      state.vocab.splice(idx, 1);
      showToast(`已从词库移除 ${state.activeWordObj.word}`);
    } else {
      state.vocab.unshift({ ...state.activeWordObj, kind: "word", savedAt: new Date().toISOString() });
      showToast(`已收藏「${state.activeWordObj.word}」到个人词库`);
    }
    localStorage.setItem("reading_vocab_v1", JSON.stringify(state.vocab));
    updateSaveStarButton();
    renderVocabList();
    updateDashboardUI();
    scheduleCloudPush();
  }

  function toggleSavePattern(expIdx) {
    if (!state.currentIssue) return;
    const exp = (state.currentIssue.expressions || [])[expIdx];
    if (!exp) return;
    haptic("light");
    const existingIdx = state.vocab.findIndex((v) => v.word === exp.en);
    if (existingIdx >= 0) {
      state.vocab.splice(existingIdx, 1);
      showToast("已从词库移除该表达语块");
    } else {
      state.vocab.unshift({
        kind: "pattern",
        word: exp.en,
        ipa: "",
        pos: exp.intent || "高分语块",
        zh: exp.zh,
        usage: exp.usage || "",
        sentence: exp.example_en ? `${exp.example_en}（${exp.example_zh || ""}）` : "",
        date: state.currentIssue.date,
        savedAt: new Date().toISOString()
      });
      showToast("已收藏高分表达语块到个人词库");
    }
    localStorage.setItem("reading_vocab_v1", JSON.stringify(state.vocab));
    updatePatternSaveButtons();
    renderVocabList();
    updateDashboardUI();
    scheduleCloudPush();
  }

  function isVocabItemDue(item, todayIso = toLocalDateISO()) {
    return !item.nextReview || item.nextReview <= todayIso;
  }

  function gradeVocabSRS(word, isGood) {
    const item = state.vocab.find((v) => v.word === word);
    if (!item) return;
    if (isGood) {
      haptic("success");
      const nextStage = Math.min(SRS_INTERVAL_DAYS.length, (item.srsStage || 0) + 1);
      const days = SRS_INTERVAL_DAYS[nextStage - 1];
      item.srsStage = nextStage;
      item.nextReview = addDaysLocalISO(days);
      item.reviewedAt = new Date().toISOString();
      showToast(`已标记掌握 · ${days} 天后（${item.nextReview.slice(5)}）再次抽检`);
    } else {
      haptic("selection");
      item.srsStage = 0;
      item.nextReview = toLocalDateISO();
      item.reviewedAt = new Date().toISOString();
      showToast("已归入「待复习」重点巩固队列");
    }
    localStorage.setItem("reading_vocab_v1", JSON.stringify(state.vocab));
    renderVocabList();
    scheduleCloudPush();
  }

  function renderVocabList() {
    const listEl = $("vocab-list");
    if (!listEl) return;

    const todayIso = toLocalDateISO();
    const dueCount = state.vocab.filter((v) => isVocabItemDue(v, todayIso)).length;
    const wordCount = state.vocab.filter((v) => v.kind !== "pattern").length;
    const patternCount = state.vocab.filter((v) => v.kind === "pattern").length;
    document.querySelectorAll(".vfilter-btn").forEach((btn) => {
      const f = btn.dataset.vfilter;
      btn.classList.toggle("active", f === state.vocabFilter);
      if (f === "all") btn.textContent = `全部 ${state.vocab.length}`;
      else if (f === "due") btn.textContent = `待复习 ${dueCount}`;
      else if (f === "word") btn.textContent = `生词 ${wordCount}`;
      else if (f === "pattern") btn.textContent = `语块 ${patternCount}`;
    });

    const recallBtn = $("btn-vocab-recall");
    if (recallBtn) {
      recallBtn.classList.toggle("active", state.vocabRecallMode);
      recallBtn.setAttribute("aria-pressed", state.vocabRecallMode ? "true" : "false");
    }
    listEl.classList.toggle("recall-mode", state.vocabRecallMode);

    const filtered = state.vocab.filter((v) => {
      if (state.vocabFilter === "due") return isVocabItemDue(v, todayIso);
      if (state.vocabFilter === "word") return v.kind !== "pattern";
      if (state.vocabFilter === "pattern") return v.kind === "pattern";
      return true;
    });

    if (filtered.length === 0) {
      const emptyHint = state.vocab.length === 0
        ? "词库为空。阅读时轻点任意英文单词或句末「+ 收藏语块」，即可沉淀在此并开启艾宾浩斯遮罩自测。"
        : state.vocabFilter === "due"
          ? "太棒了！今日待复习词条已全部通关。"
          : "当前分类下暂无收藏项。";
      listEl.innerHTML = `<p style="color:var(--ink-tertiary);font-size:13px;padding:8px 2px;">${emptyHint}</p>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((item) => {
        const isPattern = item.kind === "pattern";
        const stage = item.srsStage || 0;
        const due = isVocabItemDue(item, todayIso);
        const srsBadge = stage >= 3 && !due
          ? `<span class="vocab-srs-badge mastered">✓ 已内化</span>`
          : due
            ? `<span class="vocab-srs-badge due">待复习</span>`
            : `<span class="vocab-srs-badge scheduled">${escapeHtml((item.nextReview || "").slice(5))} 复习</span>`;
        const metaBadge = isPattern
          ? `<span class="vocab-kind-pill">${escapeHtml(item.pos || "高分语块")}</span>`
          : `<span class="vocab-ipa">${escapeHtml(item.ipa || "")}</span>`;
        const nextInterval = SRS_INTERVAL_DAYS[Math.min(SRS_INTERVAL_DAYS.length - 1, stage)];

        return `
      <div class="vocab-item">
        <div class="vocab-item-head">
          <div>
            <span class="vocab-word">${escapeHtml(item.word)}</span>
            ${metaBadge}
            ${srsBadge}
          </div>
          <div style="display:flex;gap:6px;flex-shrink:0;">
            <button class="btn-apple-subtle" data-speak-vocab="${escapeAttr(item.word)}">发音</button>
            <button class="btn-apple-subtle" data-del-word="${escapeAttr(item.word)}">移除</button>
          </div>
        </div>
        <span class="vocab-recall-hint">先试着开口回忆 · 轻点卡片显义评分</span>
        <div class="vocab-maskable">
          <div class="vocab-zh">${escapeHtml(item.zh || "")}</div>
          ${item.sentence ? `<p class="vocab-ctx">“${escapeHtml(item.sentence)}”</p>` : ""}
        </div>
        <div class="vocab-srs-bar">
          <span class="vocab-srs-info">记忆阶段 Lv.${stage}/4</span>
          <div class="vocab-srs-btns">
            <button type="button" class="btn-srs-again" data-srs-word="${escapeAttr(item.word)}" data-srs-good="0">需巩固 ↻</button>
            <button type="button" class="btn-srs-good" data-srs-word="${escapeAttr(item.word)}" data-srs-good="1">秒懂 +${nextInterval}d ✓</button>
          </div>
        </div>
      </div>
    `;
      })
      .join("");
  }

  function exportVocabMarkdown() {
    if (state.vocab.length === 0) {
      showToast("词库目前为空");
      return;
    }
    const lines = ["# Cadence · 晨读个人生词与语块库", ""];
    state.vocab.forEach((v, idx) => {
      const tag = v.kind === "pattern" ? ` *[${v.pos || "语块"}]*` : (v.ipa ? " `" + v.ipa + "`" : "");
      lines.push(`${idx + 1}. **${v.word}**${tag} — ${v.zh || ""}`);
      if (v.sentence) lines.push(`   - 例句：*${v.sentence}* (${v.date || ""})`);
    });
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `cadence-vocab-${toLocalDateISO()}.md`;
    a.click();
  }

  function syncMediaSessionMetadata(issue) {
    if (!("mediaSession" in navigator) || typeof MediaMetadata === "undefined" || !issue) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: issue.title_zh,
        artist: `Cadence · Issue #${String(issue.issue_number || 1).padStart(2, "0")}`,
        album: issue.category || "Cadence 晨读 Studio",
        artwork: [
          {
            src: `assets/cards/${issue.date}-thumb.jpg`,
            sizes: "320x320",
            type: "image/jpeg"
          }
        ]
      });
    } catch (_) {}
  }

  // Render Issue
  function renderIssue(issue) {
    if (state.voiceCapture) {
      state.voiceCapture.cancel();
      $("btn-retell-record")?.classList.remove("recording");
      $("retell-live-meter")?.classList.add("hidden");
    }
    if (state.wpmRecording) {
      clearInterval(state.wpmTickInterval);
      state.wpmRecording = false;
      $("btn-wpm-test")?.classList.remove("recording");
      if ($("wpm-btn-label")) $("wpm-btn-label").textContent = "开始全文朗读测速";
    }

    state.currentIssue = issue;
    const [, mm, dd] = issue.date.split("-");
    $("current-date-label").textContent = `${mm}月${dd}日`;
    $("issue-category").textContent = `${issue.category || "精选"} · NO.${String(issue.issue_number || 1).padStart(2, "0")}`;
    $("issue-level").textContent = issue.cefr_level || "CET-4 进阶";
    $("issue-stats").textContent = `${issue.word_count_en || "-"} EN 词 · ${issue.char_count_zh || "-"} 中文字`;
    $("issue-title-zh").textContent = issue.title_zh;
    $("issue-title-en").textContent = issue.title_en;

    const hookEl = $("issue-hook");
    if (hookEl) {
      if (issue.hook_zh) {
        hookEl.textContent = issue.hook_zh;
        hookEl.classList.remove("hidden");
      } else {
        hookEl.textContent = "";
        hookEl.classList.add("hidden");
      }
    }

    $("issue-source").textContent = issue.source_inspiration || "";

    // Thinking Architecture Blueprint (with both ZH & EN cues)
    $("model-name").textContent = issue.mental_model.name;
    $("model-formula").textContent = issue.mental_model.formula;
    $("model-summary").textContent = issue.mental_model.summary_zh;
    $("model-nodes").innerHTML = issue.mental_model.nodes
      .map(
        (n) => `
      <div class="bp-node">
        <div class="bp-node-head">
          <span>${escapeHtml(n.step)}</span>
          <span>${escapeHtml(n.part_ref || "")}</span>
        </div>
        <div class="bp-node-cue">${escapeHtml(n.cue_zh)}</div>
        ${n.cue_en ? `<div class="bp-node-cue-en">${escapeHtml(n.cue_en)}</div>` : ""}
        <div class="bp-node-conn">
          <div>中：${escapeHtml(n.connector_zh)}</div>
          <div>EN：${escapeHtml(n.connector_en)}</div>
        </div>
      </div>
    `
      )
      .join("");

    // 3-Part Progressive Reading Canvas
    let globalSentNum = 0;
    const speakerSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;

    $("capsules-container").innerHTML = issue.capsules
      .map((cap, capIdx) => {
        const partCode = cap.part_code || `PART 0${capIdx + 1}`;
        const rowsHtml = cap.sentences
          .map((s) => {
            const flatIdx = globalSentNum;
            globalSentNum += 1;
            const numLabel = String(globalSentNum).padStart(2, "0");
            return `
            <div class="sentence-row" data-flat-idx="${flatIdx}">
              <div class="sentence-body">
                <div class="sentence-en-wrap">
                  <span class="sent-idx tabular" data-seek-sent="${flatIdx}" title="点击从此句开始伴听">${numLabel}</span>
                  <p class="sentence-en">${tokenizeEnglishHtml(s.en, s.en_chunked, s.en)}</p>
                  <button type="button" class="btn-speak-sent" title="单句真人跟读示范" data-flat-idx="${flatIdx}" data-sent-en="${escapeAttr(s.en)}">${speakerSvg}</button>
                </div>
                <p class="sentence-zh">${escapeHtml(s.zh)}</p>
              </div>
            </div>
          `;
          })
          .join("");

        return `
        <section class="part-card" data-part-idx="${capIdx}">
          <div class="part-header">
            <div>
              <span class="part-code">${escapeHtml(partCode)} · ${cap.sentences.length} SENTENCES</span>
              <h3 class="part-title">${escapeHtml(cap.label)}</h3>
              <p class="part-focus">${escapeHtml(cap.focus)}</p>
            </div>
            <button type="button" class="btn-peek-part">按住对照本段</button>
          </div>
          <div class="part-sentences">
            ${rowsHtml}
          </div>
        </section>
      `;
      })
      .join("");

    // 5 Transferable Speaking Patterns (with Intent Badge + Bookmark to Vocab Bank)
    $("expressions-list").innerHTML = (issue.expressions || [])
      .map((exp, idx) => {
        const isSaved = state.vocab.some((v) => v.word === exp.en);
        return `
      <div class="pattern-card">
        <div class="pattern-top-meta">
          <span class="pattern-intent-pill">${escapeHtml(exp.intent || "核心语块")}</span>
          <div class="pattern-actions">
            <button type="button" class="btn-save-pattern ${isSaved ? "saved" : ""}" data-save-pattern="${idx}">${isSaved ? "✓ 已入库" : "+ 收藏语块"}</button>
            <button type="button" class="btn-speak-sent" title="播放语块发音" data-exp-idx="${idx}" data-sent-en="${escapeAttr(exp.en)}">${speakerSvg}</button>
          </div>
        </div>
        <div class="pattern-head">
          <span class="pattern-en">${tokenizeEnglishHtml(exp.en, null, exp.example_en)}</span>
        </div>
        <div class="pattern-zh">${escapeHtml(exp.zh)}</div>
        <p class="pattern-usage">${escapeHtml(exp.usage)}</p>
        <p class="pattern-example">${tokenizeEnglishHtml(exp.example_en, null, exp.example_en)}<br/>${escapeHtml(exp.example_zh)}</p>
      </div>
    `;
      })
      .join("");

    setReadingMode(state.readingMode);
    applyAidClasses();
    loadAudioTrack(state.currentTrack, false);
    syncMediaSessionMetadata(issue);
    refreshRetellTakeUI();
    updateCheckinUI();
    updateDashboardUI();
    renderWpmPanel();
    renderArchiveList();
  }

  function setReadingMode(mode) {
    state.readingMode = mode;
    const idx = MODE_INDICES[mode] ?? 0;
    $("seg-glider").style.transform = `translateX(${idx * 100}%)`;
    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === mode);
    });
    $("retell-workbench").classList.toggle("hidden", mode !== "retell");
    applyAidClasses();
  }

  function applyAidClasses() {
    const container = $("issue-container");
    container.classList.toggle("show-chunks", $("chk-chunks").checked);
    container.classList.toggle("show-highlights", $("chk-highlights").checked);
    container.classList.toggle("show-spotlight", $("chk-spotlight").checked);
    container.classList.remove("mode-bilingual", "mode-en-only", "mode-zh-only", "mode-retell");
    container.classList.add(`mode-${state.readingMode}`);
  }

  // Audio Companion Dock
  function formatSec(sec) {
    if (!isFinite(sec) || sec < 0) return "00:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function syncPlayIcons(isPlaying) {
    $("icon-play").classList.toggle("hidden", isPlaying);
    $("icon-pause").classList.toggle("hidden", !isPlaying);
  }

  function loadAudioTrack(trackKey, autoPlay = false) {
    state.currentTrack = trackKey;
    state.lastAudioLoggedSec = 0;
    clearLiveSyncHighlight();
    document.querySelectorAll(".dock-track").forEach((t) => {
      t.classList.toggle("active", t.dataset.track === trackKey);
    });

    const audioEl = $("main-audio");
    const dateStr = state.currentIssue ? state.currentIssue.date : "";
    audioEl.pause();
    audioEl.src = `audio/${dateStr}-${trackKey}.mp3`;
    audioEl.playbackRate = SPEEDS[state.speedIdx];
    syncPlayIcons(false);
    $("audio-seek").value = 0;
    $("audio-current").textContent = "00:00";

    if (autoPlay) {
      stopAllSecondaryAudio(false);
      audioEl.play().catch(() => {});
    }
  }

  function initAudioEvents() {
    const audioEl = $("main-audio");

    const markManualScroll = () => {
      state.lastManualScrollTs = Date.now();
    };
    window.addEventListener("wheel", markManualScroll, { passive: true });
    window.addEventListener("touchmove", markManualScroll, { passive: true });

    $("btn-audio-play").addEventListener("click", () => {
      haptic("light");
      stopAllSecondaryAudio(false);
      if (audioEl.paused) {
        audioEl.play().catch(() => showToast("音频正在准备中，请稍候重试"));
      } else {
        audioEl.pause();
      }
    });

    $("btn-audio-rewind").addEventListener("click", () => {
      haptic("selection");
      audioEl.currentTime = Math.max(0, audioEl.currentTime - 10);
      if (!audioEl.paused) syncLiveLyricHighlight(audioEl.currentTime);
    });

    audioEl.addEventListener("play", () => {
      syncPlayIcons(true);
      syncLiveLyricHighlight(audioEl.currentTime);
    });
    audioEl.addEventListener("pause", () => {
      syncPlayIcons(false);
      clearLiveSyncHighlight();
    });
    audioEl.addEventListener("loadedmetadata", () => {
      $("audio-duration").textContent = formatSec(audioEl.duration);
    });
    audioEl.addEventListener("timeupdate", () => {
      $("audio-current").textContent = formatSec(audioEl.currentTime);
      if (audioEl.duration) {
        $("audio-seek").value = ((audioEl.currentTime / audioEl.duration) * 100).toFixed(1);
      }
      if (!audioEl.paused) {
        syncLiveLyricHighlight(audioEl.currentTime);
      }
      const wholeSec = Math.floor(audioEl.currentTime);
      if (wholeSec < state.lastAudioLoggedSec) {
        state.lastAudioLoggedSec = wholeSec;
      } else if (wholeSec - state.lastAudioLoggedSec >= 10) {
        state.lastAudioLoggedSec = wholeSec;
        bumpTelemetry("read", 12);
      }
    });
    audioEl.addEventListener("ended", () => {
      syncPlayIcons(false);
      clearLiveSyncHighlight();
      bumpTelemetry("read", 100);
    });

    $("audio-seek").addEventListener("input", (e) => {
      if (audioEl.duration) {
        audioEl.currentTime = (parseFloat(e.target.value) / 100) * audioEl.duration;
      }
    });

    $("btn-audio-speed").addEventListener("click", () => {
      haptic("selection");
      state.speedIdx = (state.speedIdx + 1) % SPEEDS.length;
      const spd = SPEEDS[state.speedIdx];
      audioEl.playbackRate = spd;
      $("btn-audio-speed").textContent = `${spd}×`;
      showToast(`跟读倍速已切换为 ${spd}×`);
    });

    document.querySelectorAll(".dock-track").forEach((tab) => {
      tab.addEventListener("click", () => {
        haptic("selection");
        loadAudioTrack(tab.dataset.track, true);
      });
    });

    if ("mediaSession" in navigator) {
      try {
        navigator.mediaSession.setActionHandler("play", () => {
          stopAllSecondaryAudio(false);
          audioEl.play().catch(() => {});
        });
        navigator.mediaSession.setActionHandler("pause", () => audioEl.pause());
        navigator.mediaSession.setActionHandler("seekbackward", () => {
          audioEl.currentTime = Math.max(0, audioEl.currentTime - 10);
        });
        navigator.mediaSession.setActionHandler("seekforward", () => {
          if (audioEl.duration) {
            audioEl.currentTime = Math.min(audioEl.duration, audioEl.currentTime + 10);
          }
        });
      } catch (_) {}
    }
  }

  // 12-Minute Deliberate Practice Session Timer
  function playGentleChime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch (_) {}
  }

  function selectStage(idx, keepRunning = false) {
    state.stageIdx = idx;
    const st = STAGES[idx];
    state.timerSeconds = st.seconds;
    $("timer-display").textContent = formatSec(state.timerSeconds);
    $("timer-hint").textContent = st.hint;

    document.querySelectorAll(".stage-chip").forEach((el, i) => {
      el.classList.toggle("active", i === idx);
    });

    setReadingMode(st.mode);

    if (!keepRunning && state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
      $("btn-timer-toggle").textContent = "开始训练";
      $("live-session-dot").classList.remove("live");
    }
  }

  function initTimerEvents() {
    document.querySelectorAll(".stage-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        haptic("selection");
        selectStage(Number(chip.dataset.stage), false);
      });
    });

    $("btn-timer-toggle").addEventListener("click", () => {
      haptic("light");
      if (state.timerInterval) {
        clearInterval(state.timerInterval);
        state.timerInterval = null;
        $("btn-timer-toggle").textContent = "继续";
        $("live-session-dot").classList.remove("live");
      } else {
        $("btn-timer-toggle").textContent = "暂停";
        $("live-session-dot").classList.add("live");
        state.timerInterval = setInterval(() => {
          state.timerSeconds -= 1;
          $("timer-display").textContent = formatSec(state.timerSeconds);

          // Passive ring progression every 15s of deliberate practice
          if (state.timerSeconds % 15 === 0) {
            const ringKey = state.stageIdx === 0 ? "scan" : state.stageIdx === 1 ? "read" : "retell";
            bumpTelemetry(ringKey, 15);
          }

          if (state.timerSeconds <= 0) {
            playGentleChime();
            haptic("success");
            const finishedKey = state.stageIdx === 0 ? "scan" : state.stageIdx === 1 ? "read" : "retell";
            bumpTelemetry(finishedKey, 100);

            if (state.stageIdx < STAGES.length - 1) {
              selectStage(state.stageIdx + 1, true);
              showToast(`进入阶段 0${state.stageIdx + 1}`);
            } else {
              clearInterval(state.timerInterval);
              state.timerInterval = null;
              $("live-session-dot").classList.remove("live");
              $("btn-timer-toggle").textContent = "训练完成";
              $("timer-hint").textContent = "今日三阶段闭环已达成，点击页面底部按钮记录打卡！";
              showToast("太棒了！今日三环训练全部完成");
            }
          }
        }, 1000);
      }
    });

    $("btn-timer-reset").addEventListener("click", () => {
      haptic("selection");
      selectStage(state.stageIdx, false);
    });
  }

  // Check-in & Side Sheets
  function updateCheckinUI() {
    if (!state.currentIssue) return;
    const done = Boolean(state.checkins[state.currentIssue.date]);
    const btn = $("btn-checkin");
    btn.classList.toggle("done", done);
    btn.textContent = done ? "✓ 今日训练已达成" : "完成今日打卡";
  }

  function renderArchiveCategories() {
    const cats = ["全部", ...new Set(state.manifest.map((m) => m.category).filter(Boolean))];
    $("archive-categories").innerHTML = cats
      .map(
        (c) =>
          `<button type="button" class="cat-pill ${state.archiveCategoryFilter === c ? "active" : ""}" data-cat="${escapeAttr(c)}">${escapeHtml(c)}</button>`
      )
      .join("");
  }

  function renderArchiveList() {
    const q = ($("archive-search").value || "").trim().toLowerCase();
    const filtered = state.manifest.filter((item) => {
      if (state.archiveCategoryFilter !== "全部" && item.category !== state.archiveCategoryFilter) {
        return false;
      }
      if (!q) return true;
      const hay = `${item.date} ${item.title_zh} ${item.title_en} ${item.mental_model_name} ${(item.tags || []).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });

    $("archive-list").innerHTML = filtered
      .map((item) => {
        const isCurr = state.currentIssue && state.currentIssue.date === item.date;
        const checked = state.checkins[item.date] ? "✓ " : "";
        return `
        <div class="archive-item ${isCurr ? "current" : ""}" data-date="${escapeAttr(item.date)}">
          <div class="archive-item-top">
            <span class="tabular">${checked}${escapeHtml(item.date)} · ${item.word_count_en || 350}词</span>
            <span>${escapeHtml(item.category || "")}</span>
          </div>
          <div class="archive-item-title">${escapeHtml(item.title_zh)}</div>
          <div class="archive-item-model">${escapeHtml(item.mental_model_name || "")}</div>
        </div>
      `;
      })
      .join("");
  }

  function openSideSheet(sheetId) {
    haptic("light");
    $("drawer-backdrop").classList.add("open");
    $(sheetId).classList.add("open");
  }

  function closeSideSheets() {
    $("drawer-backdrop").classList.remove("open");
    $("archive-drawer").classList.remove("open");
    $("vocab-drawer").classList.remove("open");
  }

  async function loadIssueByDate(dateStr) {
    const resp = await fetch(`content/${encodeURIComponent(dateStr)}.json`, { cache: "no-cache" });
    if (!resp.ok) throw new Error(`未找到 ${dateStr} 的内容`);
    const issue = await resp.json();
    const url = new URL(window.location.href);
    url.searchParams.set("date", dateStr);
    window.history.replaceState({}, "", url);
    renderIssue(issue);
  }

  function bindGlobalEvents() {
    document.body.addEventListener("click", (e) => {
      const srsBtn = e.target.closest("[data-srs-word]");
      if (srsBtn) {
        e.stopPropagation();
        gradeVocabSRS(srsBtn.dataset.srsWord, srsBtn.dataset.srsGood === "1");
        return;
      }

      const seekSentEl = e.target.closest("[data-seek-sent]");
      if (seekSentEl && state.currentIssue) {
        const flat = getFlatSentences();
        const sObj = flat[Number(seekSentEl.dataset.seekSent)];
        const markKey = state.currentTrack === "en" ? "audio_en" : state.currentTrack === "zh" ? "audio_zh" : "audio_bi";
        const range = sObj && sObj[markKey];
        if (Array.isArray(range) && range.length === 2) {
          haptic("selection");
          stopAllSecondaryAudio(false);
          const audioEl = $("main-audio");
          const jumpPlay = () => {
            audioEl.currentTime = range[0];
            audioEl.play().catch(() => {});
          };
          if (audioEl.readyState >= 1) {
            jumpPlay();
          } else {
            audioEl.addEventListener("loadedmetadata", jumpPlay, { once: true });
            audioEl.load();
          }
          return;
        }
      }

      const savePatBtn = e.target.closest("[data-save-pattern]");
      if (savePatBtn) {
        toggleSavePattern(Number(savePatBtn.dataset.savePattern));
        return;
      }

      const wordEl = e.target.closest(".word-token");
      if (wordEl) {
        openWordSheet(wordEl.dataset.word, wordEl.dataset.sentence, wordEl);
        return;
      }

      const sentBtn = e.target.closest(".btn-speak-sent");
      if (sentBtn) {
        haptic("light");
        $("main-audio").pause();
        const rowEl = sentBtn.closest(".sentence-row");
        if (rowEl && rowEl.classList.contains("is-speaking")) {
          state.wordAudioPlayer.pause();
          state.sliceAudioPlayer.pause();
          if ("speechSynthesis" in window) window.speechSynthesis.cancel();
          clearSpeakingRow();
          return;
        }
        bumpTelemetry("read", 15);
        if (state.currentIssue && sentBtn.dataset.flatIdx !== undefined) {
          const sObj = getFlatSentences()[Number(sentBtn.dataset.flatIdx)];
          if (sObj && Array.isArray(sObj.audio_en)) {
            playNeuralSlice(`audio/${state.currentIssue.date}-en.mp3`, sObj.audio_en, sentBtn.dataset.sentEn, rowEl, true);
            return;
          }
        }
        if (state.currentIssue && sentBtn.dataset.expIdx !== undefined) {
          const expObj = (state.currentIssue.expressions || [])[Number(sentBtn.dataset.expIdx)];
          if (expObj && Array.isArray(expObj.audio_bi_en)) {
            playNeuralSlice(`audio/${state.currentIssue.date}-bilingual.mp3`, expObj.audio_bi_en, sentBtn.dataset.sentEn, null, false);
            return;
          }
        }
        pronounceText(sentBtn.dataset.sentEn, "us", rowEl, true);
        return;
      }

      const archiveItem = e.target.closest(".archive-item");
      if (archiveItem) {
        haptic("selection");
        loadIssueByDate(archiveItem.dataset.date);
        closeSideSheets();
        return;
      }

      const catPill = e.target.closest(".cat-pill");
      if (catPill) {
        haptic("selection");
        state.archiveCategoryFilter = catPill.dataset.cat;
        renderArchiveCategories();
        renderArchiveList();
        return;
      }

      const speakVocabBtn = e.target.closest("[data-speak-vocab]");
      if (speakVocabBtn) {
        haptic("light");
        pronounceText(speakVocabBtn.dataset.speakVocab, "us");
        return;
      }

      const delWordBtn = e.target.closest("[data-del-word]");
      if (delWordBtn) {
        haptic("light");
        const targetWord = delWordBtn.dataset.delWord;
        const idx = state.vocab.findIndex((v) => v.word === targetWord);
        if (idx >= 0) {
          state.vocab.splice(idx, 1);
          localStorage.setItem("reading_vocab_v1", JSON.stringify(state.vocab));
          renderVocabList();
          updateSaveStarButton();
          updatePatternSaveButtons();
          updateDashboardUI();
          scheduleCloudPush();
        }
        return;
      }

      const vfilterBtn = e.target.closest(".vfilter-btn");
      if (vfilterBtn) {
        haptic("selection");
        state.vocabFilter = vfilterBtn.dataset.vfilter;
        renderVocabList();
        return;
      }

      const vocabCard = e.target.closest(".vocab-item");
      if (vocabCard && state.vocabRecallMode) {
        haptic("selection");
        vocabCard.classList.toggle("revealed");
      }
    });

    const recallBtn = $("btn-vocab-recall");
    if (recallBtn) {
      recallBtn.addEventListener("click", () => {
        haptic("selection");
        state.vocabRecallMode = !state.vocabRecallMode;
        renderVocabList();
        if (state.vocabRecallMode) {
          showToast("已开启遮罩自测：先试着开口说中文与造句，轻点卡片显义");
        }
      });
    }

    // Segmented Mode Buttons
    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        haptic("selection");
        setReadingMode(btn.dataset.mode);
      });
    });

    // Display switches (persisted)
    const onAidChange = () => {
      haptic("selection");
      applyAidClasses();
      saveAidPrefs();
      if ($("chk-loop-sent") && !$("chk-loop-sent").checked) {
        clearTimeout(state.loopSentTimer);
        state.loopSentTimer = null;
      }
    };
    $("chk-chunks").addEventListener("change", onAidChange);
    $("chk-highlights").addEventListener("change", onAidChange);
    $("chk-autoplay-word").addEventListener("change", saveAidPrefs);
    $("chk-spotlight").addEventListener("change", onAidChange);
    if ($("chk-loop-sent")) $("chk-loop-sent").addEventListener("change", onAidChange);
    if ($("chk-lyric-sync")) {
      $("chk-lyric-sync").addEventListener("change", () => {
        onAidChange();
        if (!$("chk-lyric-sync").checked) {
          clearLiveSyncHighlight();
        } else if (!$("main-audio").paused) {
          syncLiveLyricHighlight($("main-audio").currentTime);
        }
      });
    }

    // Per-part Hold-to-Peek in Retell Mode
    const startPartPeek = (e) => {
      const btn = e.target.closest(".btn-peek-part");
      if (!btn) return;
      if (e.type === "touchstart") e.preventDefault();
      haptic("light");
      btn.closest(".part-card")?.classList.add("peeking-part");
    };
    const endPartPeek = () => {
      document.querySelectorAll(".part-card.peeking-part").forEach((c) => c.classList.remove("peeking-part"));
    };
    document.body.addEventListener("mousedown", startPartPeek);
    document.body.addEventListener("touchstart", startPartPeek, { passive: false });
    window.addEventListener("mouseup", endPartPeek);
    window.addEventListener("touchend", endPartPeek);

    // Retell Fluency Self-Checkboxes -> Ring 3
    document.querySelectorAll(".retell-check").forEach((chk) => {
      chk.addEventListener("change", () => {
        if (!state.currentIssue) return;
        haptic("selection");
        const t = getIssueTelemetry(state.currentIssue.date);
        t.checks = t.checks || {};
        t.checks[chk.dataset.check] = chk.checked;
        const count = Object.values(t.checks).filter(Boolean).length;
        const checkPct = Math.round((count / 3) * 100);
        const minFromAudio = state.retellBlob ? 50 : 0;
        t.retell = state.checkins[state.currentIssue.date] ? 100 : Math.max(checkPct, minFromAudio);
        localStorage.setItem("reading_telemetry_v2", JSON.stringify(state.telemetry));
        updateDashboardUI();
        scheduleCloudPush();
      });
    });

    // Word Sheet Controls
    $("btn-ws-close").addEventListener("click", closeWordSheet);
    $("word-sheet-backdrop").addEventListener("click", closeWordSheet);
    $("btn-ws-us").addEventListener("click", () => {
      haptic("light");
      if (state.activeWordObj) pronounceText(state.activeWordObj.word, "us");
    });
    $("btn-ws-uk").addEventListener("click", () => {
      haptic("light");
      if (state.activeWordObj) pronounceText(state.activeWordObj.word, "uk");
    });
    $("btn-ws-save").addEventListener("click", toggleSaveActiveWord);

    // Side Sheets
    $("btn-open-archive").addEventListener("click", () => openSideSheet("archive-drawer"));
    $("btn-open-vocab").addEventListener("click", () => {
      renderVocabList();
      updateSyncStatusUI();
      openSideSheet("vocab-drawer");
    });
    $("btn-close-archive").addEventListener("click", closeSideSheets);
    $("btn-close-vocab").addEventListener("click", closeSideSheets);
    $("drawer-backdrop").addEventListener("click", closeSideSheets);
    $("archive-search").addEventListener("input", renderArchiveList);
    $("btn-export-vocab").addEventListener("click", exportVocabMarkdown);

    // Cloud Sync Form Events
    $("btn-toggle-sync-form").addEventListener("click", () => {
      $("input-gist-id").value = state.gistId;
      $("input-gist-token").value = state.gistToken;
      $("sync-form").classList.toggle("hidden");
    });
    $("btn-save-sync").addEventListener("click", async () => {
      const gid = $("input-gist-id").value.trim();
      const tok = $("input-gist-token").value.trim();
      if (!gid || !tok) {
        showToast("请填写私密 Gist ID 与 Token");
        return;
      }
      state.gistId = gid;
      state.gistToken = tok;
      localStorage.setItem("reading_gist_id", gid);
      localStorage.setItem("reading_gist_token", tok);
      $("sync-form").classList.add("hidden");
      await pullAndMergeCloudState(true);
      await pushCloudState();
    });
    $("btn-clear-sync").addEventListener("click", () => {
      state.gistId = "";
      state.gistToken = "";
      localStorage.removeItem("reading_gist_id");
      localStorage.removeItem("reading_gist_token");
      $("sync-form").classList.add("hidden");
      updateSyncStatusUI();
      showToast("已解绑本机云同步配置");
    });

    // Complete Session Check-in
    $("btn-checkin").addEventListener("click", () => {
      if (!state.currentIssue) return;
      const d = state.currentIssue.date;
      if (state.checkins[d]) {
        haptic("light");
        delete state.checkins[d];
        showToast("已取消今日打卡标记");
      } else {
        haptic("success");
        state.checkins[d] = new Date().toISOString();
        const t = getIssueTelemetry(d);
        t.scan = 100;
        t.read = 100;
        t.retell = 100;
        localStorage.setItem("reading_telemetry_v2", JSON.stringify(state.telemetry));
        showToast("今日双语训练三环已合拢！");
      }
      localStorage.setItem("reading_checkins_v1", JSON.stringify(state.checkins));
      updateCheckinUI();
      updateDashboardUI();
      renderArchiveList();
      scheduleCloudPush();
    });

    // Keyboard Ergonomics for Mac / iPad
    window.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || e.target?.isContentEditable) {
        if (e.key === "Escape") e.target.blur();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "Escape") {
        closeWordSheet();
        closeSideSheets();
        $("aa-popover")?.classList.add("hidden");
      } else if (e.key === "1") {
        setReadingMode("bilingual");
      } else if (e.key === "2") {
        setReadingMode("en-only");
      } else if (e.key === "3") {
        setReadingMode("zh-only");
      } else if (e.key === "4") {
        setReadingMode("retell");
      } else if (e.code === "Space" && e.target === document.body) {
        e.preventDefault();
        $("btn-audio-play")?.click();
      }
    });
  }

  // GitHub Gist Private Cloud Sync
  function updateSyncStatusUI(customNote = "") {
    const el = $("sync-status-text");
    if (!el) return;
    if (state.gistId && state.gistToken) {
      el.textContent = customNote || `已连接私密 Gist (${state.gistId.slice(0, 8)}…) · 自动多端同步`;
    } else {
      el.textContent = "未绑定 · 绑定后手机/Mac/Obsidian实时互通";
    }
  }

  function checkUrlSyncPairing() {
    const hash = window.location.hash || "";
    if (!hash.startsWith("#sync=")) return false;
    const raw = decodeURIComponent(hash.slice(6));
    const sep = raw.indexOf(":");
    if (sep > 0) {
      state.gistId = raw.slice(0, sep).trim();
      state.gistToken = raw.slice(sep + 1).trim();
      localStorage.setItem("reading_gist_id", state.gistId);
      localStorage.setItem("reading_gist_token", state.gistToken);
      const cleanUrl = window.location.pathname + window.location.search;
      window.history.replaceState({}, "", cleanUrl);
      showToast("已自动配对 GitHub Gist 云同步！");
      return true;
    }
    return false;
  }

  async function pullAndMergeCloudState(notify = false) {
    if (!state.gistId || !state.gistToken) return;
    try {
      const resp = await fetch(`https://api.github.com/gists/${encodeURIComponent(state.gistId)}`, {
        headers: {
          Authorization: `Bearer ${state.gistToken}`,
          Accept: "application/vnd.github+json"
        }
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const gist = await resp.json();
      const fileObj = gist.files && gist.files["morning-read-state.json"];
      if (!fileObj || !fileObj.content) return;
      const remote = JSON.parse(fileObj.content);

      // Merge vocab by word (keeping latest SRS review timestamp)
      const vocabMap = new Map();
      [...(remote.vocab || []), ...state.vocab].forEach((v) => {
        if (!v || !v.word) return;
        const prev = vocabMap.get(v.word);
        if (!prev) {
          vocabMap.set(v.word, v);
        } else {
          const prevTs = String(prev.reviewedAt || prev.savedAt || "");
          const currTs = String(v.reviewedAt || v.savedAt || "");
          if (currTs >= prevTs) vocabMap.set(v.word, { ...prev, ...v });
        }
      });
      state.vocab = Array.from(vocabMap.values());

      // Merge checkins
      state.checkins = { ...(remote.checkins || {}), ...state.checkins };

      // Merge WPM history by timestamp
      const wpmMap = new Map();
      [...(remote.wpm_history || []), ...state.wpmHistory].forEach((h) => {
        if (h && h.ts) wpmMap.set(h.ts, h);
      });
      state.wpmHistory = Array.from(wpmMap.values()).sort((a, b) => String(a.ts).localeCompare(String(b.ts)));

      // Merge telemetry taking max per ring
      const rTel = remote.telemetry || {};
      Object.keys(rTel).forEach((d) => {
        const loc = state.telemetry[d] || { scan: 0, read: 0, retell: 0, checks: {} };
        const rem = rTel[d] || {};
        state.telemetry[d] = {
          scan: Math.max(loc.scan || 0, rem.scan || 0),
          read: Math.max(loc.read || 0, rem.read || 0),
          retell: Math.max(loc.retell || 0, rem.retell || 0),
          checks: { ...(rem.checks || {}), ...(loc.checks || {}) }
        };
      });

      localStorage.setItem("reading_vocab_v1", JSON.stringify(state.vocab));
      localStorage.setItem("reading_checkins_v1", JSON.stringify(state.checkins));
      localStorage.setItem("reading_wpm_history_v1", JSON.stringify(state.wpmHistory));
      localStorage.setItem("reading_telemetry_v2", JSON.stringify(state.telemetry));

      renderVocabList();
      updatePatternSaveButtons();
      updateCheckinUI();
      updateDashboardUI();
      renderWpmPanel();
      renderArchiveList();
      updateSyncStatusUI(`已与云端同步 · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`);
      if (notify) {
        haptic("success");
        showToast("云端数据拉取合并成功！");
      }
    } catch (err) {
      console.warn("Cloud pull failed:", err);
      if (notify) showToast("云同步连接失败，请检查 Gist ID 或 Token 权限");
    }
  }

  async function pushCloudState() {
    if (!state.gistId || !state.gistToken) return;
    try {
      const payload = {
        files: {
          "morning-read-state.json": {
            content: JSON.stringify(
              {
                schema_version: 1,
                updated_at: new Date().toISOString(),
                vocab: state.vocab,
                checkins: state.checkins,
                wpm_history: state.wpmHistory,
                telemetry: state.telemetry
              },
              null,
              2
            )
          }
        }
      };
      const resp = await fetch(`https://api.github.com/gists/${encodeURIComponent(state.gistId)}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${state.gistToken}`,
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      if (resp.ok) {
        updateSyncStatusUI(`已自动保存至云端 · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`);
      }
    } catch (err) {
      console.warn("Cloud push failed:", err);
    }
  }

  function scheduleCloudPush() {
    if (!state.gistId || !state.gistToken) return;
    clearTimeout(state.syncPushTimer);
    state.syncPushTimer = setTimeout(pushCloudState, 900);
  }

  async function bootstrap() {
    initTelegramMiniApp();
    initThemeAndPrefs();
    initAudioEvents();
    initTimerEvents();
    initWpmEvents();
    initRetellStudioEvents();
    bindGlobalEvents();
    const pairedNow = checkUrlSyncPairing();
    updateSyncStatusUI();
    renderVocabList();

    if ("serviceWorker" in navigator && (window.location.protocol === "https:" || window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }

    try {
      const idxResp = await fetch("content/index.json", { cache: "no-cache" });
      const idxData = await idxResp.json();
      state.manifest = idxData.issues || [];
      renderArchiveCategories();

      const tgStartParam = window.Telegram?.WebApp?.initDataUnsafe?.start_param || "";
      const tgDateMatch = tgStartParam.match(/\d{4}-\d{2}-\d{2}/);
      const urlDate = new URLSearchParams(window.location.search).get("date") || (tgDateMatch && tgDateMatch[0]);
      const targetDate = urlDate || (state.manifest[0] && state.manifest[0].date);
      if (targetDate) {
        await loadIssueByDate(targetDate);
      }
      await pullAndMergeCloudState(pairedNow);
      if (pairedNow) await pushCloudState();
    } catch (err) {
      $("issue-title-zh").textContent = "无法读取早读数据";
      $("issue-title-en").textContent = "请通过 HTTP 地址访问（http://localhost:8765）。";
      console.error(err);
    }
  }

  bootstrap();
})();
