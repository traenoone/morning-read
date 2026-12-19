(() => {
  "use strict";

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
    information: { ipa: "/ˌɪnfərˈmeɪʃn/", pos: "n.", zh: "信息；情报" },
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
    lesson: { ipa: "/ˈlesn/", pos: "n.", zh: "启示；经验；课" },
    purpose: { ipa: "/ˈpɜːrpəs/", pos: "n.", zh: "使命；目的" },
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
    skip: { ipa: "/skɪp/", pos: "v.", zh: "跳过；省去" },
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

  const SPEED_MIN = 0.8;
  const SPEED_MAX = 2.0;
  const SPEED_STEP = 0.05;
  const RETELL_SPEEDS = [1.0, 1.25, 0.9];
  const MODE_INDICES = { bilingual: 0, "en-only": 1, "zh-only": 2, retell: 3 };
  const SRS_INTERVAL_DAYS = [1, 3, 7, 15];
  const CN_NUMS = ["一", "二", "三", "四", "五"];
  const WORD_MILESTONES = [
    { cap: 1000, label: "1,000 词破冰" },
    { cap: 3000, label: "3,000 词成习" },
    { cap: 10000, label: "10,000 词积累" },
    { cap: 30000, label: "30,000 词进阶" },
    { cap: 100000, label: "100,000 词长跑" }
  ];

  function clampPlaybackSpeed(raw) {
    const num = Number(raw);
    if (!isFinite(num)) return 1.0;
    const clamped = Math.min(SPEED_MAX, Math.max(SPEED_MIN, num));
    return Math.round(clamped / SPEED_STEP) * SPEED_STEP;
  }

  function formatSpeedLabel(spd) {
    const rounded = Math.round(spd * 100);
    return rounded % 10 === 0 ? `${(rounded / 100).toFixed(1)}×` : `${(rounded / 100).toFixed(2)}×`;
  }

  const state = {
    manifest: [],
    currentIssue: null,
    currentTrack: "bilingual",
    playbackSpeed: clampPlaybackSpeed(localStorage.getItem("reading_playback_speed") || "1.0"),
    speedPopoverOpen: false,
    lockedScrollY: 0,
    readingMode: "bilingual",
    lastAudioLoggedSec: 0,

    // On-Demand Speedometer
    wpmDrawerOpen: false,
    wpmLang: "en",
    wpmRecording: false,
    wpmStartTime: 0,
    wpmTickInterval: null,
    wpmMicEnabled: localStorage.getItem("reading_wpm_mic") === "1",
    wpmReplayUrl: "",
    wpmReplayAudio: new Audio(),
    wpmHistory: JSON.parse(localStorage.getItem("reading_wpm_history_v1") || "[]"),

    // Voice Capture & Retell
    voiceCapture: null,
    retellBlob: null,
    retellBlobUrl: "",
    retellMime: "",
    retellTakeDuration: 0,
    retellSpeedIdx: 0,
    memoryTakes: {},

    // Persistent Learning State
    vocab: JSON.parse(localStorage.getItem("reading_vocab_v1") || "[]"),
    checkins: JSON.parse(localStorage.getItem("reading_checkins_v1") || "{}"),
    unchecked: JSON.parse(localStorage.getItem("reading_unchecked_v1") || "{}"),
    telemetry: JSON.parse(localStorage.getItem("reading_telemetry_v2") || "{}"),

    // UI & Audio State
    vocabFilter: "all",
    vocabRecallMode: false,
    activeWordObj: null,
    speakingRowEl: null,
    liveSyncedIdx: -1,
    lastManualScrollTs: 0,
    loopSentTimer: null,
    sliceRafId: 0,
    confettiRafId: 0,
    sliceAudioPlayer: new Audio(),
    archiveCategoryFilter: "全部",
    archiveTagFilter: "",
    archiveOpenMonths: {},
    tracks: [],
    archiveView: localStorage.getItem("cadence_archive_view_v1") || "",
    activeTrackId: localStorage.getItem("cadence_active_track_v1") || "",
    starterDismissed: localStorage.getItem("cadence_starter_dismissed_v1") === "1",
    expandedTrackIds: {},
    deckOpen: false,
    deckMood: "all",
    deckItems: [],
    deckCursor: 0,
    deckAnimating: false,
    deckPreviewDate: "",
    deckTiltRaf: 0,
    issueDwellTimer: null,
    scrollTelemetryTimer: null,
    tgCloudAvailable: false,
    speakingBtnEl: null,
    wordAudioPlayer: new Audio(),
    dockTucked: false,
    dockManualPinUntil: 0,
    lastScrollY: 0,
    shadowIdx: -1,
    shadowReplayAudio: new Audio(),
    shadowReplayUrl: "",
    shadowAbActive: false,
    shadowAbTimer: null,
    shadowTakeMeta: {},
    toastTimer: null,
    syncPushTimer: null,
    gistId: localStorage.getItem("reading_gist_id") || "",
    gistToken: localStorage.getItem("reading_gist_token") || "",
    cloudRemoteUpdatedAt: localStorage.getItem("reading_gist_remote_ts") || "",
    syncInFlight: false,
    syncPendingPush: false,
    lastVisibilityPullAt: 0,
    syncScopeWarning: ""
  };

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
    if (!el) return;
    el.textContent = msg;
    el.classList.add("visible");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => el.classList.remove("visible"), 2400);
  }

  function syncTelegramChrome(theme) {
    const bgHex = theme === "dark" ? "#111113" : theme === "pure" ? "#ffffff" : "#f5f3ee";
    const metaTheme = $("meta-theme-color");
    if (metaTheme) metaTheme.setAttribute("content", bgHex);

    const tg = window.Telegram && window.Telegram.WebApp;
    if (!tg) return;
    try {
      if (typeof tg.setHeaderColor === "function") tg.setHeaderColor(bgHex);
      if (typeof tg.setBackgroundColor === "function") tg.setBackgroundColor(bgHex);
    } catch (_) {}
  }

  function syncOverlayLock() {
    const ws = $("word-sheet");
    const wordSheetBlocking = Boolean(ws?.classList.contains("open") && !ws.classList.contains("anchored"));
    const anyOpen =
      $("archive-drawer")?.classList.contains("open") ||
      $("vocab-drawer")?.classList.contains("open") ||
      $("finisher-modal")?.classList.contains("open") ||
      $("deck-modal")?.classList.contains("open") ||
      wordSheetBlocking;
    const isLocked = document.body.classList.contains("overlay-locked");
    if (anyOpen && !isLocked) {
      state.lockedScrollY = window.scrollY || document.documentElement.scrollTop || 0;
      document.documentElement.style.setProperty("--lock-scroll-y", `${state.lockedScrollY}px`);
      document.documentElement.classList.add("overlay-locked");
      document.body.classList.add("overlay-locked");
    } else if (!anyOpen && isLocked) {
      const restoreY = state.lockedScrollY || 0;
      document.documentElement.classList.remove("overlay-locked");
      document.body.classList.remove("overlay-locked");
      document.documentElement.style.removeProperty("--lock-scroll-y");
      window.scrollTo(0, restoreY);
    }
  }

  function initOverlayScrollGuard() {
    document.addEventListener(
      "touchmove",
      (e) => {
        if (!document.body.classList.contains("overlay-locked")) return;
        const scroller = e.target.closest(".sheet-scroll-list, .word-sheet, .finisher-paper-card, .deck-stage");
        if (!scroller) {
          e.preventDefault();
          return;
        }
        if (scroller.classList.contains("sheet-scroll-list") && scroller.scrollHeight <= scroller.clientHeight + 1) {
          e.preventDefault();
        }
      },
      { passive: false }
    );
  }

  function initViewportKeyboardGuard() {
    const docEl = document.documentElement;
    const updateVisualViewport = () => {
      const vv = window.visualViewport;
      if (vv) {
        docEl.style.setProperty("--vvh", `${Math.round(vv.height)}px`);
        docEl.style.setProperty("--vv-top", `${Math.max(0, Math.round(vv.offsetTop))}px`);
        // Prevent iOS/Android IME from shifting horizontal scroll or leaving viewport zoomed
        if (window.scrollX !== 0) {
          window.scrollTo(0, window.scrollY);
        }
      } else {
        docEl.style.setProperty("--vvh", `${window.innerHeight}px`);
        docEl.style.setProperty("--vv-top", "0px");
      }
    };
    updateVisualViewport();
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", updateVisualViewport);
      window.visualViewport.addEventListener("scroll", updateVisualViewport);
    }
    window.addEventListener("resize", updateVisualViewport);
  }

  function initTelegramMiniApp() {
    const tg = window.Telegram && window.Telegram.WebApp;
    if (!tg) return;
    tg.ready();
    tg.expand();
    try {
      state.tgCloudAvailable = Boolean(
        tg.initData &&
          tg.CloudStorage &&
          typeof tg.isVersionAtLeast === "function" &&
          tg.isVersionAtLeast("6.9")
      );
    } catch (_) {
      state.tgCloudAvailable = false;
    }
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
    const normalized = theme === "dark" || theme === "pure" ? theme : "light";
    document.documentElement.setAttribute("data-theme", normalized);
    $("icon-sun")?.classList.toggle("hidden", normalized !== "dark");
    $("icon-moon")?.classList.toggle("hidden", normalized === "dark");
    document.querySelectorAll(".paper-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.paper === normalized);
    });
    syncTelegramChrome(normalized);
    if (persist) {
      localStorage.setItem("reading_theme", normalized);
      if (normalized !== "dark") {
        localStorage.setItem("reading_light_paper", normalized);
      }
    }
  }

  function saveAidPrefs() {
    const prefs = {
      chunks: $("chk-chunks").checked,
      highlights: $("chk-highlights").checked,
      maskZh: $("chk-mask-zh") ? $("chk-mask-zh").checked : false,
      syncTrack: $("chk-sync-track") ? $("chk-sync-track").checked : true,
      autoplayWord: $("chk-autoplay-word").checked,
      spotlight: $("chk-spotlight").checked,
      loopSent: $("chk-loop-sent") ? $("chk-loop-sent").checked : false,
      lyricSync: $("chk-lyric-sync") ? $("chk-lyric-sync").checked : true,
      autoDock: $("chk-auto-dock") ? $("chk-auto-dock").checked : true
    };
    localStorage.setItem("reading_aids_v1", JSON.stringify(prefs));
  }

  function updateMiniDockReadout() {
    const labelEl = $("mini-dock-label");
    if (!labelEl) return;
    const audioEl = $("main-audio");
    const trackNames = { bilingual: "双语", en: "纯英", zh: "纯中" };
    const tName = trackNames[state.currentTrack] || "伴听";
    const curSec = audioEl ? audioEl.currentTime : 0;
    if (audioEl && (!audioEl.paused || curSec > 1)) {
      labelEl.textContent = `${tName} · ${formatSec(curSec)}`;
    } else {
      labelEl.textContent = `${tName} · ${formatSpeedLabel(state.playbackSpeed)}`;
    }
  }

  function setDockTucked(tucked, { manual = false } = {}) {
    const wrap = $("audio-dock-wrap");
    if (!wrap) return;
    if (tucked && state.speedPopoverOpen) {
      setSpeedPopoverOpen(false);
    }
    const next = Boolean(tucked);
    if (manual) {
      state.dockManualPinUntil = Date.now() + 2600;
    }
    if (state.dockTucked === next) return;
    state.dockTucked = next;
    wrap.classList.toggle("is-tucked", next);
    document.body.classList.toggle("dock-tucked", next);
    updateMiniDockReadout();
  }

  function initThemeAndPrefs() {
    const savedTheme =
      localStorage.getItem("reading_theme") ||
      (window.Telegram?.WebApp?.colorScheme === "dark" ? "dark" : "light");
    setTheme(savedTheme, false);

    $("btn-theme").addEventListener("click", () => {
      haptic("selection");
      const curr = document.documentElement.getAttribute("data-theme");
      const preferredLight = localStorage.getItem("reading_light_paper") || "light";
      setTheme(curr === "dark" ? preferredLight : "dark", true);
    });

    document.querySelectorAll(".paper-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        haptic("selection");
        setTheme(btn.dataset.paper, true);
      });
    });

    const savedFont = localStorage.getItem("reading_font") || "md";
    setFontScale(savedFont, false);
    document.querySelectorAll(".step-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        haptic("selection");
        setFontScale(btn.dataset.font, true);
      });
    });

    try {
      const savedAids = JSON.parse(localStorage.getItem("reading_aids_v1") || "null");
      if (savedAids) {
        if (typeof savedAids.chunks === "boolean") $("chk-chunks").checked = savedAids.chunks;
        if (typeof savedAids.highlights === "boolean") $("chk-highlights").checked = savedAids.highlights;
        if ($("chk-mask-zh") && typeof savedAids.maskZh === "boolean") {
          $("chk-mask-zh").checked = savedAids.maskZh;
        }
        if ($("chk-sync-track") && typeof savedAids.syncTrack === "boolean") {
          $("chk-sync-track").checked = savedAids.syncTrack;
        }
        if (typeof savedAids.autoplayWord === "boolean") $("chk-autoplay-word").checked = savedAids.autoplayWord;
        if (typeof savedAids.spotlight === "boolean") $("chk-spotlight").checked = savedAids.spotlight;
        if ($("chk-loop-sent") && typeof savedAids.loopSent === "boolean") {
          $("chk-loop-sent").checked = savedAids.loopSent;
        }
        if ($("chk-lyric-sync") && typeof savedAids.lyricSync === "boolean") {
          $("chk-lyric-sync").checked = savedAids.lyricSync;
        }
        if ($("chk-auto-dock") && typeof savedAids.autoDock === "boolean") {
          $("chk-auto-dock").checked = savedAids.autoDock;
        }
      }
    } catch (_) {}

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

    let scrollProgressRaf = 0;
    const runScrollProgress = () => {
      scrollProgressRaf = 0;
      const docEl = document.documentElement;
      const curY = window.scrollY || 0;
      const dy = curY - state.lastScrollY;
      state.lastScrollY = curY;

      const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(100, (curY / maxScroll) * 100));
      const bar = $("reading-progress-bar");
      if (bar) {
        bar.style.width = `${pct.toFixed(1)}%`;
      }
      if (window.innerWidth >= 1180) {
        updateDesktopTocSpy();
      }
      if (!state.deckOpen && state.currentIssue && curY > 48) {
        recordArticleScrollProgress(pct);
      }

      // Smart Headroom (hide topbar & sticky filter bar on scroll-down; reveal on gentle scroll-up)
      // + Subtle Back-to-Top pill (only visible when scrolling up deep in article)
      const backTopBtn = $("btn-back-to-top");
      const stickyWrap = document.querySelector(".sticky-toolbar-wrap");
      const aaOpen = $("aa-popover") && !$("aa-popover").classList.contains("hidden");
      const audioEl = $("main-audio");
      if (!state.deckOpen && !document.body.classList.contains("overlay-locked")) {
        if (curY < 76) {
          document.body.classList.remove("chrome-hidden", "toolbar-hidden");
          backTopBtn?.classList.remove("is-visible");
        } else if (!aaOpen && !state.speedPopoverOpen) {
          if (dy > 14 && curY > 110) {
            document.body.classList.add("chrome-hidden");
            // Only hide the sticky filter bar once it has actually reached sticky top
            if (stickyWrap && stickyWrap.getBoundingClientRect().top <= 84) {
              document.body.classList.add("toolbar-hidden");
            }
            backTopBtn?.classList.remove("is-visible");
          } else if (dy < -12) {
            document.body.classList.remove("chrome-hidden", "toolbar-hidden");
            if (curY > 460) {
              backTopBtn?.classList.add("is-visible");
            }
          }
        }
      }

      // Smart Auto-Tuck Audio Dock while scrolling down to read
      const autoDockOn = !$("chk-auto-dock") || $("chk-auto-dock").checked;
      if (!state.deckOpen && !document.body.classList.contains("overlay-locked")) {
        if (curY < 48) {
          if (state.dockTucked && Date.now() > state.dockManualPinUntil && (!audioEl || audioEl.paused)) {
            setDockTucked(false);
          }
        } else if (autoDockOn && !state.speedPopoverOpen && Date.now() > state.dockManualPinUntil) {
          if (dy > 10 && curY > 68) {
            setDockTucked(true);
          } else if (dy < -24 && state.shadowIdx < 0 && (!audioEl || audioEl.paused)) {
            setDockTucked(false);
          }
        }
      }
    };
    const updateScrollProgress = () => {
      if (scrollProgressRaf) return;
      scrollProgressRaf = requestAnimationFrame(runScrollProgress);
    };
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    $("btn-back-to-top")?.addEventListener("click", () => {
      haptic("selection");
      document.body.classList.remove("chrome-hidden", "toolbar-hidden");
      $("btn-back-to-top")?.classList.remove("is-visible");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    runScrollProgress();
  }

  function updateDesktopTocSpy() {
    const tocList = $("desktop-toc-list");
    if (!tocList || !tocList.children.length) return;
    const btns = Array.from(tocList.querySelectorAll(".toc-jump-btn"));
    let activeId = btns[0]?.dataset.tocTarget || "";
    const threshold = 155;
    for (const btn of btns) {
      const targetEl = $(btn.dataset.tocTarget);
      if (targetEl && targetEl.getBoundingClientRect().top <= threshold) {
        activeId = btn.dataset.tocTarget;
      }
    }
    btns.forEach((b) => b.classList.toggle("active", b.dataset.tocTarget === activeId));
  }

  function setFontScale(scale, persist = true) {
    document.documentElement.setAttribute("data-font", scale);
    document.querySelectorAll(".step-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.font === scale);
    });
    if (persist) localStorage.setItem("reading_font", scale);
  }

  // ── Streak, Volume, Reading Progress & Telemetry ────────────
  function getIssueTelemetry(dateStr) {
    if (!dateStr) return { scan: 0, read: 0, retell: 0, scroll: 0, opened: false, lastReadAt: "", checks: {} };
    if (!state.telemetry[dateStr]) {
      state.telemetry[dateStr] = { scan: 0, read: 0, retell: 0, scroll: 0, opened: false, lastReadAt: "", checks: {} };
    }
    return state.telemetry[dateStr];
  }

  function getIssueStatusInfo(dateStr) {
    if (!dateStr) {
      return { status: "unread", isStamped: false, isReading: false, progressPct: 0, hasWpm: false, hasRetell: false };
    }
    const isStamped = Boolean(state.checkins[dateStr]);
    const tel = state.telemetry[dateStr] || {};
    const hasWpm = state.wpmHistory.some((h) => h && h.date === dateStr);
    const hasRetell = (tel.retell || 0) >= 100;
    const rawPct = Math.max(
      Number(tel.scroll) || 0,
      Number(tel.read) || 0,
      Number(tel.scan) || 0,
      tel.opened ? 16 : 0,
      hasWpm ? 75 : 0,
      hasRetell ? 90 : 0
    );
    const progressPct = isStamped ? 100 : Math.min(96, Math.round(rawPct));
    const isReading = !isStamped && progressPct >= 15;
    return {
      status: isStamped ? "stamped" : isReading ? "reading" : "unread",
      isStamped,
      isReading,
      progressPct,
      hasWpm,
      hasRetell
    };
  }

  function persistTelemetryDebounced() {
    clearTimeout(state.scrollTelemetryTimer);
    state.scrollTelemetryTimer = setTimeout(() => {
      localStorage.setItem("reading_telemetry_v2", JSON.stringify(state.telemetry));
      scheduleCloudPush();
    }, 650);
  }

  function armIssueDwellTracker() {
    clearTimeout(state.issueDwellTimer);
    if (!state.currentIssue || state.deckOpen) return;
    const targetDate = state.currentIssue.date;
    state.issueDwellTimer = setTimeout(() => {
      if (!state.currentIssue || state.currentIssue.date !== targetDate || state.deckOpen) return;
      const t = getIssueTelemetry(targetDate);
      if (!t.opened) {
        t.opened = true;
        t.lastReadAt = new Date().toISOString();
        t.scroll = Math.max(t.scroll || 0, 16);
        localStorage.setItem("reading_telemetry_v2", JSON.stringify(state.telemetry));
        updateIssueMastheadStatus();
        renderArchiveList();
        scheduleCloudPush();
      }
    }, 2400);
  }

  function recordArticleScrollProgress(viewportPct) {
    if (!state.currentIssue) return;
    const clamped = Math.min(96, Math.round(viewportPct));
    if (clamped < 18) return;
    const t = getIssueTelemetry(state.currentIssue.date);
    if (clamped > (t.scroll || 0) + 3 || !t.opened) {
      t.opened = true;
      t.scroll = Math.max(t.scroll || 0, clamped);
      t.lastReadAt = new Date().toISOString();
      updateIssueMastheadStatus();
      persistTelemetryDebounced();
    }
  }

  function bumpTelemetry(field, delta, cap = 100) {
    if (!state.currentIssue) return;
    const t = getIssueTelemetry(state.currentIssue.date);
    t.opened = true;
    t.lastReadAt = new Date().toISOString();
    t[field] = Math.min(cap, Math.max(t[field] || 0, (t[field] || 0) + delta));
    localStorage.setItem("reading_telemetry_v2", JSON.stringify(state.telemetry));
    updateIssueMastheadStatus();
    scheduleCloudPush();
  }

  function updateIssueMastheadStatus() {
    const badgeEl = $("issue-status-badge");
    if (!badgeEl || !state.currentIssue) return;
    const info = getIssueStatusInfo(state.currentIssue.date);
    badgeEl.classList.remove("hidden", "is-stamped", "is-reading");
    if (info.isStamped) {
      const extras = [];
      if (info.hasWpm) extras.push("已测速");
      if (info.hasRetell) extras.push("已复述");
      badgeEl.classList.add("is-stamped");
      badgeEl.textContent = extras.length ? `印 · 已完卷 · ${extras.join("/")}` : "印 · 已完卷";
    } else if (info.isReading) {
      badgeEl.classList.add("is-reading");
      badgeEl.textContent = info.progressPct >= 88 ? "在读 · 待文末盖印" : `在读 ${info.progressPct}%`;
    } else {
      badgeEl.classList.add("hidden");
      badgeEl.textContent = "";
    }
  }

  function computeLearningStats() {
    const checkedDates = Object.keys(state.checkins).sort();
    let totalWords = 0;
    checkedDates.forEach((d) => {
      const m = state.manifest.find((it) => it.date === d);
      if (m && m.word_count_en) {
        totalWords += m.word_count_en;
      } else if (state.currentIssue && state.currentIssue.date === d && state.currentIssue.word_count_en) {
        totalWords += state.currentIssue.word_count_en;
      } else {
        totalWords += 320;
      }
    });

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

    const dayNames = ["日", "一", "二", "三", "四", "五", "六"];
    const weekDays = [];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(refAnchor);
      d.setDate(refAnchor.getDate() - offset);
      const iso = toLocalDateISO(d);
      weekDays.push({
        iso,
        dayNum: d.getDate(),
        dayLabel: dayNames[d.getDay()],
        done: Boolean(state.checkins[iso])
      });
    }

    return {
      streak,
      totalDays: checkedDates.length,
      totalWords,
      weekDays
    };
  }

  function updateDashboardUI() {
    $("vocab-count").textContent = String(state.vocab.length);
    const { streak, totalWords } = computeLearningStats();
    const issueDate = state.currentIssue ? state.currentIssue.date : "";
    const isTodayStamped = Boolean(issueDate && state.checkins[issueDate]);

    const pill = $("btn-streak-pill");
    const lbl = $("nav-streak-label");
    if (pill && lbl) {
      pill.classList.toggle("is-stamped", isTodayStamped);
      pill.classList.toggle("has-streak", streak > 0 && !isTodayStamped);
      if (isTodayStamped) {
        lbl.innerHTML = `<span class="stamped-prefix">完卷 · </span>${Math.max(1, streak)}天`;
      } else if (streak > 0) {
        lbl.textContent = `${streak}天`;
      } else {
        lbl.textContent = "足迹";
      }
    }

    // Update completion section at article foot
    const uncheckedEl = $("completion-unchecked");
    const checkedEl = $("completion-checked");
    if (uncheckedEl && checkedEl && state.currentIssue) {
      uncheckedEl.classList.toggle("hidden", isTodayStamped);
      checkedEl.classList.toggle("hidden", !isTodayStamped);

      const wc = state.currentIssue.word_count_en || 320;
      const expLen = (state.currentIssue.expressions || []).length;
      $("completion-footnote").textContent = `本篇 ${wc} 个英文词、${expLen} 组实用表达。读完顺过一遍，就算稳稳拿下今天。`;

      if (isTodayStamped) {
        $("stamped-headline").textContent =
          streak >= 2 ? `连续晨读第 ${streak} 天` : "今日晨读已完卷";
        $("stamped-meta").textContent = `本篇 +${wc} 词 · 累计读完 ${totalWords.toLocaleString()} 词`;
      }
    }
    updateIssueMastheadStatus();
  }

  function playCardShuffleRustle() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      [0, 0.045, 0.092].forEach((offset, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t0 = ctx.currentTime + offset;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(220 + idx * 95, t0);
        osc.frequency.exponentialRampToValueAtTime(90, t0 + 0.038);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.028, t0 + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.042);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.048);
      });
      setTimeout(() => ctx.close().catch(() => {}), 320);
    } catch (_) {}
  }

  // ── Celebration Acoustics & Paper-Leaf Confetti ─────────────
  function playCompletionChord() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t0 = ctx.currentTime + idx * 0.065;
        osc.type = idx === notes.length - 1 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.065, t0 + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.85);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.9);
      });
      setTimeout(() => ctx.close().catch(() => {}), 1400);
    } catch (_) {}
  }

  function launchPaperConfetti() {
    const canvas = $("confetti-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    cancelAnimationFrame(state.confettiRafId);
    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    const palette = ["#c6412b", "#1d5b47", "#c99a45", "#d97757", "#7c9a82"];
    const pieces = Array.from({ length: 42 }, () => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.35;
      const speed = 5 + Math.random() * 6.5;
      return {
        x: w * 0.5 + (Math.random() - 0.5) * 80,
        y: h * 0.42 + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        w: 5 + Math.random() * 5,
        h: 3 + Math.random() * 3.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        color: palette[Math.floor(Math.random() * palette.length)],
        life: 0,
        maxLife: 75 + Math.random() * 35
      };
    });

    const step = () => {
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      for (const p of pieces) {
        p.life += 1;
        if (p.life >= p.maxLife) continue;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.19;
        p.vx *= 0.985;
        p.rot += p.vRot;
        const alpha = p.life > p.maxLife * 0.65
          ? Math.max(0, 1 - (p.life - p.maxLife * 0.65) / (p.maxLife * 0.35))
          : 1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (alive) {
        state.confettiRafId = requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    };
    state.confettiRafId = requestAnimationFrame(step);
  }

  // ── Collectible Daily Finisher Card & Poster Generator ──────
  function pickTakeawaySentence(issue) {
    if (!issue || !issue.capsules || !issue.capsules.length) {
      return { en: "", zh: "" };
    }
    const lastCap = issue.capsules[issue.capsules.length - 1];
    const sents = lastCap.sentences || [];
    if (sents.length) return sents[sents.length - 1];
    const firstSents = issue.capsules[0].sentences || [];
    return firstSents[firstSents.length - 1] || { en: "", zh: "" };
  }

  function getEncouragementCopy(streak, totalDays, isStamped) {
    if (!isStamped) {
      return totalDays > 0
        ? `累计已完成 ${totalDays} 期晨读。读完本篇盖下印章，点亮今日足迹。`
        : "每天几分钟，读懂一篇好文。读完文末盖章即可生成你的专属完卷签。";
    }
    if (streak <= 1) {
      return totalDays <= 1
        ? "对抗惰性的第一天最难，今天你已经稳稳跨过去了。"
        : "重新出发同样需要勇气，今天的晨读已稳稳落袋。";
    }
    if (streak < 4) {
      return `连续 ${streak} 个清晨没有爽约，最难的启动阻力正在变小。`;
    }
    if (streak < 7) {
      return `连续 ${streak} 天保持输入与开口，语感正在不知不觉长进直觉里。`;
    }
    return `连续 ${streak} 天雷打不动，你已经把反人性的坚持变成了日常呼吸。`;
  }

  function openFinisherModal(justStamped = false) {
    const issue = state.currentIssue;
    if (!issue) return;

    const { streak, totalDays, totalWords, weekDays } = computeLearningStats();
    const isStamped = Boolean(state.checkins[issue.date]);
    const displayStreak = isStamped ? Math.max(1, streak) : streak;

    const [yr, mo, da] = issue.date.split("-");
    const dObj = new Date(`${issue.date}T12:00:00`);
    const weekNames = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
    $("finisher-date-str").textContent = `${yr}.${mo}.${da} · ${weekNames[dObj.getDay()]}`;
    $("finisher-issue-str").textContent = `NO.${String(issue.issue_number || 1).padStart(2, "0")} · ${issue.category || "晨读"}`;

    $("finisher-kicker").textContent = isStamped ? "连续晨读" : "当前连续记录";
    $("finisher-streak-num").textContent = String(displayStreak);
    $("finisher-encourage").textContent = getEncouragementCopy(displayStreak, totalDays, isStamped);

    const sealEl = $("finisher-seal");
    if (sealEl) {
      sealEl.classList.toggle("is-unsealed", !isStamped);
      sealEl.innerHTML = isStamped ? "<span>晨读</span><span>完卷</span>" : "<span>待盖</span><span>完卷</span>";
    }

    $("finisher-week-dots").innerHTML = weekDays
      .map(
        (wd) => `
      <div class="f-day">
        <div class="f-day-dot ${wd.done ? "done" : ""}">${wd.done ? "✓" : wd.dayNum}</div>
        <span class="f-day-lbl">${wd.dayLabel}</span>
      </div>
    `
      )
      .join("");

    const todayWc = issue.word_count_en || 320;
    $("finisher-today-words").textContent = isStamped ? `+${todayWc} 词` : `${todayWc} 词`;
    $("finisher-total-words").textContent = `${totalWords.toLocaleString()} 词`;

    // Adaptive 3rd cell: show today's WPM if tested, or voice take if recorded, else vocab count
    const todayWpm = [...state.wpmHistory]
      .reverse()
      .find((h) => h.date === issue.date && h.lang === "en");
    if (todayWpm) {
      $("finisher-extra-label").textContent = "今日配速";
      $("finisher-extra-val").textContent = `${todayWpm.rate} 词/分`;
    } else if (state.retellBlob && state.retellTakeDuration > 0) {
      $("finisher-extra-label").textContent = "开口复述";
      $("finisher-extra-val").textContent = `已录 ${Math.round(state.retellTakeDuration)}s`;
    } else {
      $("finisher-extra-label").textContent = "收入词本";
      $("finisher-extra-val").textContent = `${state.vocab.length} 项`;
    }

    const milestone = WORD_MILESTONES.find((m) => totalWords < m.cap) || WORD_MILESTONES[WORD_MILESTONES.length - 1];
    const pct = Math.min(100, Math.round((totalWords / milestone.cap) * 100));
    $("finisher-milestone-title").textContent = `阅读里程碑 · ${milestone.label}`;
    $("finisher-milestone-pct").textContent = `${pct}%`;
    $("finisher-milestone-fill").style.width = `${pct}%`;

    const quote = pickTakeawaySentence(issue);
    $("finisher-quote-en").textContent = `“${quote.en}”`;
    $("finisher-quote-zh").textContent = quote.zh;
    $("finisher-book-title").textContent = `——《${issue.title_zh}》`;

    const modal = $("finisher-modal");
    modal.classList.remove("just-stamped");
    if (justStamped) {
      void modal.offsetWidth;
      modal.classList.add("just-stamped");
    }
    $("finisher-backdrop").classList.add("open");
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    syncOverlayLock();
  }

  function closeFinisherModal() {
    $("finisher-backdrop").classList.remove("open");
    $("finisher-modal").classList.remove("open");
    $("finisher-modal").setAttribute("aria-hidden", "true");
    syncOverlayLock();
  }

  function wrapCanvasLines(ctx, text, maxWidth, maxLines = 4) {
    const isAscii = sumAsciiRatio(text) > 0.6 && text.includes(" ");
    const lines = [];
    if (isAscii) {
      const words = text.split(/\s+/);
      let cur = "";
      for (const w of words) {
        const cand = cur ? `${cur} ${w}` : w;
        if (ctx.measureText(cand).width <= maxWidth || !cur) {
          cur = cand;
        } else {
          lines.push(cur);
          cur = w;
        }
      }
      if (cur) lines.push(cur);
    } else {
      let cur = "";
      for (const ch of text) {
        const cand = cur + ch;
        if (ctx.measureText(cand).width <= maxWidth || !cur) {
          cur = cand;
        } else {
          lines.push(cur);
          cur = ch;
        }
      }
      if (cur) lines.push(cur);
    }
    if (lines.length > maxLines) {
      const sliced = lines.slice(0, maxLines);
      sliced[maxLines - 1] = sliced[maxLines - 1].slice(0, -1) + "…";
      return sliced;
    }
    return lines;
  }

  function sumAsciiRatio(str) {
    if (!str) return 0;
    let c = 0;
    for (let i = 0; i < str.length; i++) {
      if (str.charCodeAt(i) < 128) c++;
    }
    return c / str.length;
  }

  async function renderAndDownloadFinisherPoster() {
    const issue = state.currentIssue;
    if (!issue) return;
    haptic("light");

    const { streak, totalDays, totalWords } = computeLearningStats();
    const isStamped = Boolean(state.checkins[issue.date]);
    const displayStreak = isStamped ? Math.max(1, streak) : streak;

    const W = 1080;
    const H = 1440;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Warm paper backdrop
    ctx.fillStyle = "#f4f0e6";
    ctx.fillRect(0, 0, W, H);

    // Inner cream sheet
    const pad = 64;
    const cw = W - pad * 2;
    const ch = H - pad * 2;
    ctx.fillStyle = "#fffdf9";
    ctx.fillRect(pad, pad, cw, ch);
    ctx.strokeStyle = "rgba(28, 27, 24, 0.14)";
    ctx.lineWidth = 2;
    ctx.strokeRect(pad, pad, cw, ch);

    // Top forest-ink ribbon
    ctx.fillStyle = "#1d5b47";
    ctx.fillRect(pad, pad, cw, 10);

    const mx = pad + 68;
    const innerW = cw - 136;

    // Top date & edition
    const [yr, mo, da] = issue.date.split("-");
    ctx.fillStyle = "#8c8579";
    ctx.font = '500 26px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(`${yr}.${mo}.${da}`, mx, pad + 82);
    const rightMeta = `NO.${String(issue.issue_number || 1).padStart(2, "0")} · ${issue.category || "晨读"}`;
    ctx.fillText(rightMeta, mx + innerW - ctx.measureText(rightMeta).width, pad + 82);

    ctx.strokeStyle = "rgba(28, 27, 24, 0.1)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(mx, pad + 114);
    ctx.lineTo(mx + innerW, pad + 114);
    ctx.stroke();

    // Streak Hero
    ctx.fillStyle = "#5e5a52";
    ctx.font = '600 28px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(isStamped ? "连续晨读" : "晨读记录", mx, pad + 188);

    ctx.fillStyle = "#1c1b18";
    ctx.font = '700 132px Georgia, "New York", serif';
    const numTxt = String(displayStreak);
    ctx.fillText(numTxt, mx, pad + 316);
    const numW = ctx.measureText(numTxt).width;
    ctx.fillStyle = "#5e5a52";
    ctx.font = '600 36px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText("天", mx + numW + 16, pad + 310);

    // Vermilion Square Stamp
    ctx.save();
    ctx.translate(mx + innerW - 92, pad + 244);
    ctx.rotate(-0.12);
    ctx.fillStyle = "rgba(198, 65, 43, 0.08)";
    ctx.fillRect(-74, -74, 148, 148);
    ctx.strokeStyle = "#c6412b";
    ctx.lineWidth = 5;
    ctx.strokeRect(-74, -74, 148, 148);
    ctx.strokeRect(-64, -64, 128, 128);
    ctx.fillStyle = "#c6412b";
    ctx.font = '700 40px "Songti SC", "STSong", serif';
    ctx.textAlign = "center";
    ctx.fillText("晨 读", 0, -12);
    ctx.fillText("完 卷", 0, 42);
    ctx.restore();
    ctx.textAlign = "left";

    // Encouragement line
    ctx.fillStyle = "#5e5a52";
    ctx.font = '400 30px -apple-system, "PingFang SC", sans-serif';
    const encLines = wrapCanvasLines(ctx, getEncouragementCopy(displayStreak, totalDays, isStamped), innerW, 2);
    let yCur = pad + 382;
    for (const ln of encLines) {
      ctx.fillText(ln, mx, yCur);
      yCur += 44;
    }

    // Stats strip
    yCur += 24;
    ctx.fillStyle = "#f4f0e6";
    ctx.fillRect(mx, yCur, innerW, 136);
    const colW = innerW / 3;
    const stats = [
      ["本篇精读", `+${issue.word_count_en || 320} 词`],
      ["累计读完", `${totalWords.toLocaleString()} 词`],
      ["收入词本", `${state.vocab.length} 项`]
    ];
    stats.forEach(([lbl, val], idx) => {
      const cx = mx + colW * idx + colW / 2;
      ctx.textAlign = "center";
      ctx.fillStyle = "#8c8579";
      ctx.font = '500 24px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText(lbl, cx, yCur + 52);
      ctx.fillStyle = "#1c1b18";
      ctx.font = '700 34px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText(val, cx, yCur + 100);
    });
    ctx.textAlign = "left";

    // Quote block
    yCur += 210;
    ctx.fillStyle = "#1d5b47";
    ctx.font = '700 64px Georgia, serif';
    ctx.fillText("“", mx - 8, yCur + 10);

    const quote = pickTakeawaySentence(issue);
    ctx.fillStyle = "#1c1b18";
    ctx.font = 'italic 34px Georgia, "New York", serif';
    const enLines = wrapCanvasLines(ctx, quote.en, innerW, 4);
    yCur += 34;
    for (const eln of enLines) {
      ctx.fillText(eln, mx, yCur);
      yCur += 50;
    }

    yCur += 14;
    ctx.fillStyle = "#5e5a52";
    ctx.font = '400 29px -apple-system, "PingFang SC", sans-serif';
    const zhLines = wrapCanvasLines(ctx, quote.zh, innerW, 3);
    for (const zln of zhLines) {
      ctx.fillText(zln, mx, yCur);
      yCur += 44;
    }

    // Footer book title & brand
    const footY = pad + ch - 68;
    ctx.strokeStyle = "rgba(28, 27, 24, 0.1)";
    ctx.beginPath();
    ctx.moveTo(mx, footY - 46);
    ctx.lineTo(mx + innerW, footY - 46);
    ctx.stroke();

    ctx.fillStyle = "#5e5a52";
    ctx.font = '600 26px -apple-system, "PingFang SC", sans-serif';
    const shortTitle = issue.title_zh.length > 20 ? issue.title_zh.slice(0, 20) + "…" : issue.title_zh;
    ctx.fillText(`《${shortTitle}》`, mx, footY);

    const brandRight = "Cadence · 晨读";
    ctx.fillStyle = "#8c8579";
    ctx.font = '500 24px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(brandRight, mx + innerW - ctx.measureText(brandRight).width, footY);

    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const filename = `cadence-完卷签-${issue.date}.png`;
      const file = new File([blob], filename, { type: "image/png" });
      if (
        /iPhone|iPad|Android/i.test(navigator.userAgent) &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        try {
          await navigator.share({ files: [file], title: `晨读完卷签 · ${issue.date}` });
          return;
        } catch (_) {}
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      showToast("完卷日签图已保存");
    }, "image/png");
  }

  // ── IndexedDB Voice Store & Microphone Capture ──────────────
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

  function stopShadowPlaybackUI() {
    state.shadowAbActive = false;
    clearTimeout(state.shadowAbTimer);
    state.shadowReplayAudio.pause();
    document.querySelectorAll(".shadow-studio-bar .playing-active").forEach((el) => {
      el.classList.remove("playing-active");
      if (el.dataset.shadowCmd === "play-mine") el.textContent = "▶ 我的跟读";
      if (el.dataset.shadowCmd === "compare-ab") el.textContent = "⇄ 原声→我";
    });
  }

  function stopAllSecondaryAudio(pauseMain = false) {
    clearSpeakingRow();
    stopShadowPlaybackUI();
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

  // ── On-Demand Reading Speedometer ───────────────────────────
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
      ? state.currentIssue?.target_wpm_en || 135
      : state.currentIssue?.target_cpm_zh || 230;
    const unitLabel = isEn ? "词/分" : "字/分";
    $("wpm-unit").textContent = unitLabel;

    const micBtn = $("btn-wpm-mic");
    if (micBtn) {
      micBtn.classList.toggle("active", state.wpmMicEnabled);
      micBtn.setAttribute("aria-pressed", state.wpmMicEnabled ? "true" : "false");
    }

    const history = state.wpmHistory.filter((h) => h.lang === state.wpmLang);
    const latest = history[history.length - 1];

    if (latest) {
      $("wpm-value").textContent = String(latest.rate);
      const diff = latest.rate - target;
      $("wpm-sub").textContent = diff >= 0 ? `达标 +${diff}` : `目标 ${target}`;
    } else {
      $("wpm-value").textContent = "--";
      $("wpm-sub").textContent = `目标 ${target}`;
    }

    // Update top trigger button label cleanly
    const todayEn = [...state.wpmHistory]
      .reverse()
      .find((h) => state.currentIssue && h.date === state.currentIssue.date && h.lang === "en");
    if (!state.wpmRecording && $("wpm-trigger-label")) {
      $("wpm-trigger-label").textContent = todayEn ? `${todayEn.rate} WPM` : "测语速";
    }

    refreshWpmReplayUI();
  }

  function initWpmEvents() {
    $("btn-toggle-wpm").addEventListener("click", () => {
      haptic("selection");
      state.wpmDrawerOpen = !state.wpmDrawerOpen;
      $("wpm-drawer").classList.toggle("hidden", !state.wpmDrawerOpen);
      $("btn-toggle-wpm").classList.toggle("open", state.wpmDrawerOpen);
      $("btn-toggle-wpm").setAttribute("aria-expanded", state.wpmDrawerOpen ? "true" : "false");
    });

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

    $("btn-wpm-mic").addEventListener("click", () => {
      if (state.wpmRecording) return;
      haptic("selection");
      state.wpmMicEnabled = !state.wpmMicEnabled;
      localStorage.setItem("reading_wpm_mic", state.wpmMicEnabled ? "1" : "0");
      renderWpmPanel();
      showToast(state.wpmMicEnabled ? "已开启同步录音：测完可回听" : "已切换为仅计时");
    });

    const replayBtn = $("btn-wpm-replay");
    state.wpmReplayAudio.onended = () => {
      replayBtn.classList.remove("playing");
      $("wpm-replay-label").textContent = "▶ 回听";
    };
    replayBtn.addEventListener("click", () => {
      if (!state.wpmReplayUrl) return;
      haptic("light");
      if (state.wpmReplayAudio.paused) {
        stopAllSecondaryAudio(true);
        state.wpmReplayAudio
          .play()
          .then(() => {
            replayBtn.classList.add("playing");
            $("wpm-replay-label").textContent = "⏸ 暂停";
          })
          .catch(() => {});
      } else {
        state.wpmReplayAudio.pause();
        replayBtn.classList.remove("playing");
        $("wpm-replay-label").textContent = "▶ 回听";
      }
    });

    $("btn-wpm-test").addEventListener("click", async () => {
      if (!state.currentIssue) return;
      const btn = $("btn-wpm-test");
      const label = $("wpm-btn-label");
      const trigBtn = $("btn-toggle-wpm");

      if (!state.wpmRecording) {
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
            showToast("未开启麦克风权限，本次按纯计时测速");
          }
        }
        state.wpmRecording = true;
        state.wpmStartTime = Date.now();
        btn.classList.add("recording");
        trigBtn.classList.add("recording-live");
        label.textContent = "00:00 · 读完点此";
        $("wpm-trigger-label").textContent = "00:00";

        if (!state.wpmMicEnabled || recordingWithMic) {
          showToast("开始计时，出声读完全文后点击结算");
        }

        state.wpmTickInterval = setInterval(() => {
          const sec = Math.floor((Date.now() - state.wpmStartTime) / 1000);
          const fmt = formatSec(sec);
          label.textContent = `${fmt} · 读完点此`;
          $("wpm-trigger-label").textContent = fmt;
        }, 500);
      } else {
        clearInterval(state.wpmTickInterval);
        state.wpmRecording = false;
        btn.classList.remove("recording");
        trigBtn.classList.remove("recording-live");
        label.textContent = "开始计时";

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
          renderWpmPanel();
          showToast("不足 8 秒，未计入成绩");
          return;
        }

        const totalUnits =
          state.wpmLang === "en"
            ? state.currentIssue.word_count_en || 320
            : state.currentIssue.char_count_zh || 600;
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
        bumpTelemetry("read", 70);
        renderWpmPanel();
        showToast(`本次配速：${rate} ${state.wpmLang === "en" ? "WPM" : "字/分"}`);
      }
    });
  }

  // ── Retell Voice Studio ─────────────────────────────────────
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
      $("retell-rec-label").textContent = "重录复述";
      bar.classList.remove("hidden");
    } else {
      audioEl.removeAttribute("src");
      $("retell-rec-label").textContent = "录 60 秒复述";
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
      showToast("录音太短，未保存");
      await refreshRetellTakeUI();
      return;
    }

    await saveVoiceTake(`retell:${state.currentIssue.date}`, res.blob, res.durationSec, res.mimeType);
    haptic("success");
    bumpTelemetry("retell", 100);
    await refreshRetellTakeUI();
    showToast("复述已录好，可切回双语对照回听");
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
              const px = Math.round(4 + (levels[i] || 0.2) * 16);
              els[i].style.height = `${px}px`;
            }
          },
          onTick(sec) {
            const secInt = Math.floor(sec);
            $("retell-rec-timer").textContent =
              secInt <= 60 ? `${formatSec(secInt)} / 01:00` : `${formatSec(secInt)} · 可收尾`;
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
      } catch (_) {
        haptic("error");
        showToast("无法开启麦克风，请检查录音权限");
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
      showToast("已删除本条录音");
    });
  }

  // ── Word Lookup & Vocabulary Bank ───────────────────────────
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
          level: "常用",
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
      level: "词典",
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
    if (state.speakingBtnEl) {
      state.speakingBtnEl.classList.remove("active-clip");
      state.speakingBtnEl = null;
    }
    if (state.speakingRowEl) {
      state.speakingRowEl.classList.remove("is-speaking");
      state.speakingRowEl = null;
    }
    $("issue-container").classList.remove("has-speaking-row");
  }

  let _liveSyncedRowEl = null;

  function clearLiveSyncHighlight() {
    state.liveSyncedIdx = -1;
    if (_liveSyncedRowEl) {
      _liveSyncedRowEl.classList.remove("is-live-synced");
      _liveSyncedRowEl = null;
    } else {
      document.querySelectorAll(".sentence-row.is-live-synced").forEach((el) => el.classList.remove("is-live-synced"));
    }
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
    if (_liveSyncedRowEl) {
      _liveSyncedRowEl.classList.remove("is-live-synced");
      _liveSyncedRowEl = null;
    }
    state.liveSyncedIdx = hitIdx;

    if (hitIdx < 0) {
      $("issue-container").classList.remove("has-live-sync");
      return;
    }

    $("issue-container").classList.add("has-live-sync");
    const rowEl = document.querySelector(`.sentence-row[data-flat-idx="${hitIdx}"]`);
    if (rowEl) {
      rowEl.classList.add("is-live-synced");
      _liveSyncedRowEl = rowEl;
      if (state.readingMode !== "retell" && Date.now() - state.lastManualScrollTs > 2800) {
        const rect = rowEl.getBoundingClientRect();
        const vh = window.innerHeight || document.documentElement.clientHeight;
        if (rect.top < 110 || rect.bottom > vh - 110) {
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
      if (rowEl.classList.contains("sentence-row")) {
        $("issue-container").classList.add("has-speaking-row");
      }
    }

    const player = state.sliceAudioPlayer;
    const [startSec, endSec] = range;
    const targetUrl = new URL(audioRelSrc, window.location.href).href;

    const beginPlay = () => {
      try {
        if ("preservesPitch" in player) player.preservesPitch = true;
        if ("webkitPreservesPitch" in player) player.webkitPreservesPitch = true;
        player.playbackRate = state.playbackSpeed || 1.0;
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
      if (rowEl.classList.contains("sentence-row")) {
        $("issue-container").classList.add("has-speaking-row");
      }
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

  function positionWordSheetForViewport(tokenEl) {
    const ws = $("word-sheet");
    if (!ws) return;
    ws.style.transform = "";
    if (window.innerWidth >= 768 && tokenEl && typeof tokenEl.getBoundingClientRect === "function") {
      const rect = tokenEl.getBoundingClientRect();
      const cardW = Math.min(384, window.innerWidth - 32);
      const estH = Math.max(255, ws.offsetHeight || 276);
      const left = Math.max(16, Math.min(window.innerWidth - cardW - 16, Math.round(rect.left + rect.width / 2 - cardW / 2)));
      const fitsBelow = rect.bottom + 12 + estH <= window.innerHeight - 92;
      const top = fitsBelow
        ? Math.round(rect.bottom + 10)
        : Math.max(72, Math.round(rect.top - estH - 10));
      ws.classList.add("anchored");
      ws.style.left = `${left}px`;
      ws.style.top = `${top}px`;
      ws.style.setProperty("--ws-origin", fitsBelow ? "top center" : "bottom center");
    } else {
      ws.classList.remove("anchored");
      ws.style.left = "";
      ws.style.top = "";
      ws.style.removeProperty("--ws-origin");
    }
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
    $("ws-level").textContent = info.level || "词汇";
    $("ws-ipa").textContent = info.ipa || "查询音标中…";
    $("ws-zh").textContent = info.zh_context || "查询释义中…";

    if (info.chunk) {
      $("ws-chunk-wrap").classList.remove("hidden");
      $("ws-chunk").textContent = info.chunk;
    } else {
      $("ws-chunk-wrap").classList.add("hidden");
    }
    $("ws-en-def-wrap").classList.add("hidden");

    updateSaveStarButton();
    positionWordSheetForViewport(tokenEl);

    $("word-sheet-backdrop").classList.add("open");
    $("word-sheet").classList.add("open");
    $("word-sheet").setAttribute("aria-hidden", "false");
    syncOverlayLock();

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
    const ws = $("word-sheet");
    $("word-sheet-backdrop").classList.remove("open");
    if (ws) {
      ws.classList.remove("open", "anchored");
      ws.style.transform = "";
      ws.setAttribute("aria-hidden", "true");
    }
    document.querySelectorAll(".word-token.active-word").forEach((el) => el.classList.remove("active-word"));
    syncOverlayLock();
  }

  function initWordSheetSwipe() {
    const ws = $("word-sheet");
    if (!ws) return;
    let startY = 0;
    let deltaY = 0;
    let swiping = false;

    ws.addEventListener(
      "touchstart",
      (ev) => {
        if (window.innerWidth >= 768 || !ws.classList.contains("open")) return;
        if (ev.target.closest("button")) return;
        startY = ev.touches[0].clientY;
        deltaY = 0;
        swiping = true;
        ws.style.transition = "none";
      },
      { passive: true }
    );

    ws.addEventListener(
      "touchmove",
      (ev) => {
        if (!swiping) return;
        const dy = ev.touches[0].clientY - startY;
        if (dy > 0) {
          deltaY = dy;
          ws.style.transform = `translate3d(-50%, ${Math.round(dy)}px, 0)`;
        }
      },
      { passive: true }
    );

    const endSwipe = () => {
      if (!swiping) return;
      swiping = false;
      ws.style.transition = "";
      if (deltaY > 62) {
        haptic("selection");
        closeWordSheet();
      } else {
        ws.style.transform = "";
      }
    };
    ws.addEventListener("touchend", endSwipe, { passive: true });
    ws.addEventListener("touchcancel", endSwipe, { passive: true });

    window.addEventListener("resize", () => {
      if (ws.classList.contains("open")) {
        const activeToken = document.querySelector(".word-token.active-word");
        positionWordSheetForViewport(activeToken);
      }
    });
  }

  function updateSaveStarButton() {
    if (!state.activeWordObj) return;
    const exists = state.vocab.some((v) => v.word === state.activeWordObj.word);
    const btn = $("btn-ws-save");
    btn.classList.toggle("saved", exists);
    btn.textContent = exists ? "✓ 已在词本" : "+ 收入词本";
  }

  function updatePatternSaveButtons() {
    if (!state.currentIssue) return;
    const exps = state.currentIssue.expressions || [];
    document.querySelectorAll("[data-save-pattern]").forEach((btn) => {
      const exp = exps[Number(btn.dataset.savePattern)];
      if (!exp) return;
      const saved = state.vocab.some((v) => v.word === exp.en);
      btn.classList.toggle("saved", saved);
      btn.textContent = saved ? "已收" : "+ 收藏";
    });
  }

  function toggleSaveActiveWord() {
    if (!state.activeWordObj) return;
    haptic("light");
    const idx = state.vocab.findIndex((v) => v.word === state.activeWordObj.word);
    if (idx >= 0) {
      state.vocab.splice(idx, 1);
      showToast(`已移除 ${state.activeWordObj.word}`);
    } else {
      state.vocab.unshift({ ...state.activeWordObj, kind: "word", savedAt: new Date().toISOString() });
      showToast(`已收入「${state.activeWordObj.word}」`);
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
      showToast("已从词本移除");
    } else {
      state.vocab.unshift({
        kind: "pattern",
        word: exp.en,
        ipa: "",
        pos: exp.intent || "句式",
        zh: exp.zh,
        usage: exp.usage || "",
        sentence: exp.example_en ? `${exp.example_en}（${exp.example_zh || ""}）` : "",
        date: state.currentIssue.date,
        savedAt: new Date().toISOString()
      });
      showToast("已收入句式本");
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
      showToast(`${days} 天后再巩固`);
    } else {
      haptic("selection");
      item.srsStage = 0;
      item.nextReview = toLocalDateISO();
      item.reviewedAt = new Date().toISOString();
      showToast("已留在待复习列表");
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
      else if (f === "word") btn.textContent = `单词 ${wordCount}`;
      else if (f === "pattern") btn.textContent = `句式 ${patternCount}`;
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
      const emptyHint =
        state.vocab.length === 0
          ? "阅读时点任意英文单词或句式旁的「+ 收藏」，会自动收录在这里。"
          : state.vocabFilter === "due"
            ? "今日待复习词条已全部过完。"
            : "当前分类下暂无内容。";
      listEl.innerHTML = `<p style="color:var(--ink-tertiary);font-size:13px;padding:8px 2px;">${emptyHint}</p>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((item) => {
        const isPattern = item.kind === "pattern";
        const stage = item.srsStage || 0;
        const due = isVocabItemDue(item, todayIso);
        const srsBadge =
          stage >= 3 && !due
            ? `<span class="vocab-srs-badge mastered">已熟</span>`
            : due
              ? `<span class="vocab-srs-badge due">待复习</span>`
              : `<span class="vocab-srs-badge scheduled">${escapeHtml((item.nextReview || "").slice(5))}</span>`;
        const metaBadge = isPattern
          ? `<span class="vocab-kind-pill">${escapeHtml(item.pos || "句式")}</span>`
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
          <div style="display:flex;gap:4px;flex-shrink:0;">
            <button class="text-action-btn" data-speak-vocab="${escapeAttr(item.word)}">读音</button>
            <button class="text-action-btn" data-del-word="${escapeAttr(item.word)}">删</button>
          </div>
        </div>
        <span class="vocab-recall-hint">先回想中文意思 · 轻点显义</span>
        <div class="vocab-maskable">
          <div class="vocab-zh">${escapeHtml(item.zh || "")}</div>
          ${item.sentence ? `<p class="vocab-ctx">“${escapeHtml(item.sentence)}”</p>` : ""}
        </div>
        <div class="vocab-srs-bar">
          <span class="vocab-srs-info">熟悉度 ${stage}/4</span>
          <div class="vocab-srs-btns">
            <button type="button" class="btn-srs-again" data-srs-word="${escapeAttr(item.word)}" data-srs-good="0">再记</button>
            <button type="button" class="btn-srs-good" data-srs-word="${escapeAttr(item.word)}" data-srs-good="1">记住了 +${nextInterval}d</button>
          </div>
        </div>
      </div>
    `;
      })
      .join("");
  }

  function exportVocabMarkdown() {
    if (state.vocab.length === 0) {
      showToast("词本目前为空");
      return;
    }
    const lines = ["# 晨读生词与句式本", ""];
    state.vocab.forEach((v, idx) => {
      const tag = v.kind === "pattern" ? ` *[${v.pos || "句式"}]*` : v.ipa ? " `" + v.ipa + "`" : "";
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
      const trackLabels = { bilingual: "双语伴听", en: "纯英伴听", zh: "纯中伴听" };
      const tLabel = trackLabels[state.currentTrack] || "伴听";
      const mainTitle = (issue.title_zh || "").split("：")[0].split(":")[0].trim() || issue.title_zh;
      navigator.mediaSession.metadata = new MediaMetadata({
        title: mainTitle,
        artist: `Cadence · 第 ${String(issue.issue_number || 1).padStart(2, "0")} 期 · ${tLabel}`,
        album: issue.category || "晨读 Studio",
        artwork: [
          {
            src: new URL(`assets/cards/${issue.date}-thumb.jpg`, window.location.href).href,
            sizes: "320x320",
            type: "image/jpeg"
          }
        ]
      });
    } catch (_) {}
  }

  function syncMediaSessionPosition(audioEl) {
    if (!("mediaSession" in navigator) || !audioEl) return;
    try {
      if (typeof navigator.mediaSession.setPositionState === "function" && isFinite(audioEl.duration) && audioEl.duration > 0) {
        navigator.mediaSession.setPositionState({
          duration: audioEl.duration,
          playbackRate: audioEl.playbackRate || state.playbackSpeed || 1.0,
          position: Math.max(0, Math.min(audioEl.currentTime || 0, audioEl.duration))
        });
      }
    } catch (_) {}
  }

  function updateDockEpisodeBar(issue) {
    const titleEl = $("dock-episode-title");
    if (!titleEl || !issue) return;
    const num = String(issue.issue_number || 1).padStart(2, "0");
    const mainTitle = (issue.title_zh || "").split("：")[0].split(":")[0].trim();
    titleEl.textContent = `第 ${num} 期 · ${mainTitle}`;
  }

  let _pendingAutoPlayAfterRender = false;
  let _steppingIssue = false;
  let _preloadedAudioKey = "";

  async function stepIssueTrack(delta, { autoPlay = true } = {}) {
    if (_steppingIssue || !state.manifest || state.manifest.length <= 1) return;
    const curDate = state.currentIssue?.date;
    const activeCtx = getActiveTrackContext(curDate);
    const playlist = activeCtx && activeCtx.items.length > 1 ? activeCtx.items : state.manifest;
    const len = playlist.length;
    let idx = playlist.findIndex((it) => it.date === curDate);
    if (idx < 0) idx = 0;
    const nextIdx = (idx + delta + len) % len;
    const targetItem = playlist[nextIdx];
    if (!targetItem) return;

    _steppingIssue = true;
    const trackKey = state.currentTrack || "bilingual";
    const audioEl = $("main-audio");

    // Synchronously switch & play audio inside the user/MediaSession/ended gesture
    // so iOS Safari never drops the background Audio Session while awaiting JSON.
    if (audioEl) {
      if (_pendingTrackSeekHandler) {
        audioEl.removeEventListener("loadedmetadata", _pendingTrackSeekHandler);
        _pendingTrackSeekHandler = null;
      }
      clearMainAudioStallTimer();
      _mainAudioRecoverCount = 0;
      state.lastAudioLoggedSec = 0;
      clearLiveSyncHighlight();
      audioEl.src = `audio/${targetItem.date}-${trackKey}.mp3`;
      audioEl.load();
      applyPitchPreservation(audioEl);
      audioEl.playbackRate = state.playbackSpeed;
      updateSeekVisualPct(0);
      if ($("audio-current")) $("audio-current").textContent = "00:00";
      _preloadedAudioKey = `${targetItem.date}:${trackKey}`;
      syncMediaSessionMetadata(targetItem);
      updateDockEpisodeBar(targetItem);
      if (autoPlay) {
        stopAllSecondaryAudio(false);
        audioEl.play().catch(() => {});
      }
    }

    try {
      const issue = await fetchIssueJson(targetItem.date);
      _pendingAutoPlayAfterRender = Boolean(autoPlay);
      const url = new URL(window.location.href);
      url.searchParams.set("date", targetItem.date);
      window.history.replaceState({}, "", url);
      renderIssue(issue);
      // Prefetch adjacent neighbor so rapid double/triple headphone taps stay instant
      const neighbor = playlist[(nextIdx + delta + len) % len];
      if (neighbor) prefetchIssueJson(neighbor.date);

      const num = String(issue.issue_number || nextIdx + 1).padStart(2, "0");
      const mainTitle = (issue.title_zh || "").split("：")[0].split(":")[0].trim();
      if (activeCtx && activeCtx.items.length > 1) {
        showToast(`${delta > 0 ? "⏭ 专题下一课" : "⏮ 专题上一课"}：第 ${nextIdx + 1}/${len} 课 · ${mainTitle}`);
      } else {
        showToast(`${delta > 0 ? "⏭ 下一期" : "⏮ 上一期"}：第 ${num} 期 · ${mainTitle}`);
      }
    } catch (err) {
      _preloadedAudioKey = "";
      console.warn("stepIssueTrack failed:", err);
      showToast("切期失败，请检查网络连接");
    } finally {
      _steppingIssue = false;
    }
  }

  // ── Clean Human Text Helpers (De-AI Formatting) ─────────────
  function cleanModelTitle(rawName) {
    if (!rawName) return "";
    return rawName.replace(/\s*[\(（][^\)）]*[\)）]\s*$/, "").trim();
  }

  function cleanSectionHeading(rawLabel, idx) {
    const cn = CN_NUMS[idx] || String(idx + 1);
    if (!rawLabel) return `${cn}`;
    // Strip meta-template prefixes like "现象与钩子 · " if a real subtitle follows
    if (rawLabel.includes("·")) {
      const parts = rawLabel.split("·").map((s) => s.trim()).filter(Boolean);
      if (parts.length >= 2) {
        return `${cn} · ${parts[parts.length - 1]}`;
      }
    }
    return `${cn} · ${rawLabel.trim()}`;
  }

  // ── Render Issue ────────────────────────────────────────────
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
      $("btn-toggle-wpm")?.classList.remove("recording-live");
      if ($("wpm-btn-label")) $("wpm-btn-label").textContent = "开始计时";
    }

    state.currentIssue = issue;
    const [yr, mm, dd] = issue.date.split("-");
    $("current-date-label").innerHTML = `<span class="date-yr">${escapeHtml(yr)}.</span>${escapeHtml(mm)}.${escapeHtml(dd)}`;

    const wc = issue.word_count_en || 320;
    const readMin = Math.max(2, Math.round(wc / 110));
    const issueNo = String(issue.issue_number || 1).padStart(2, "0");
    $("issue-kicker").textContent = `${yr}年${Number(mm)}月${Number(dd)}日  ·  第 ${issueNo} 期  ·  ${issue.category || "晨读"}  ·  ${wc} 词  ·  约 ${readMin} 分钟`;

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

    $("issue-source").textContent = issue.source_inspiration ? `延伸自 ${issue.source_inspiration}` : "";

    const tagsEl = $("issue-tags");
    if (tagsEl) {
      const tags = issue.tags || [];
      tagsEl.innerHTML = tags
        .map((tg) => `<button type="button" class="issue-tag-btn" data-jump-tag="${escapeAttr(tg)}">#${escapeHtml(tg)}</button>`)
        .join("");
      tagsEl.classList.toggle("hidden", tags.length === 0);
    }

    // 3-Step Outline
    $("model-name").textContent = cleanModelTitle(issue.mental_model?.name || "");
    $("model-formula").textContent = issue.mental_model?.formula || "";
    $("model-summary").textContent = issue.mental_model?.summary_zh || "";
    $("model-nodes").innerHTML = (issue.mental_model?.nodes || [])
      .map((n, idx) => {
        const cn = CN_NUMS[idx] || String(idx + 1);
        const stepTitle = (n.step || "").includes("·")
          ? n.step.split("·")[1].trim()
          : n.step || "";
        return `
      <div class="outline-node">
        <span class="node-step">${cn} · ${escapeHtml(stepTitle)}</span>
        <div class="node-cue-zh">${escapeHtml(n.cue_zh || "")}</div>
        ${n.cue_en ? `<div class="node-cue-en">${escapeHtml(n.cue_en)}</div>` : ""}
        ${n.connector_en ? `<div class="node-conn">衔接词：${escapeHtml(n.connector_en)}</div>` : ""}
      </div>
    `;
      })
      .join("");

    // Flowing Essay Sections (No line-number clutter, no nested box borders)
    closeShadowStudio();
    state.shadowTakeMeta = {};
    let globalSentNum = 0;
    const speakerSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;
    const micSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="19" x2="12" y2="22"/></svg>`;
    const tocItems = [];

    $("capsules-container").innerHTML = (issue.capsules || [])
      .map((cap, capIdx) => {
        const cleanHeading = cleanSectionHeading(cap.label, capIdx);
        const partFirstIdx = globalSentNum;
        const secId = `part-sec-${capIdx}`;
        tocItems.push({ id: secId, title: cleanHeading });

        const rowsHtml = (cap.sentences || [])
          .map((s) => {
            const flatIdx = globalSentNum;
            globalSentNum += 1;
            return `
            <div class="sentence-row" data-flat-idx="${flatIdx}">
              <div class="sentence-body">
                <div class="sentence-en-wrap">
                  <p class="sentence-en">${tokenizeEnglishHtml(s.en, s.en_chunked, s.en)}</p>
                </div>
                <p class="sentence-zh">${escapeHtml(s.zh)}</p>
              </div>
              <div class="sent-action-btns">
                <button type="button" class="btn-speak-sent" title="听本句原声（双击整句可从此处伴听）" aria-label="听本句原声" data-flat-idx="${flatIdx}" data-sent-en="${escapeAttr(s.en)}">${speakerSvg}</button>
                <button type="button" class="btn-shadow-sent" title="单句跟读录音对比" data-shadow-idx="${flatIdx}" aria-label="单句跟读录音对比">${micSvg}</button>
              </div>
            </div>
          `;
          })
          .join("");

        const focusHtml = cap.focus
          ? `<p class="part-focus-cue">${escapeHtml(cap.focus)}</p>`
          : "";

        return `
        <section id="${secId}" class="part-section" data-part-idx="${capIdx}">
          <div class="part-header">
            <h3 class="part-title">${escapeHtml(cleanHeading)}</h3>
            <div class="part-header-actions">
              <button type="button" class="btn-play-part" data-play-part-start="${partFirstIdx}" title="从本节第一句开始连续伴听">▶ 伴听本节</button>
              <button type="button" class="btn-peek-part">按住对照</button>
            </div>
          </div>
          ${focusHtml}
          <div class="part-sentences">
            ${rowsHtml}
          </div>
        </section>
      `;
      })
      .join("");

    // Populate Desktop Companion Quick-Jump TOC
    const tocEl = $("desktop-toc-list");
    if (tocEl) {
      const expCount = (issue.expressions || []).length;
      if (expCount > 0) {
        tocItems.push({ id: "patterns-section", title: `四 · 值得带走的表达 (${expCount})` });
      }
      tocItems.push({ id: "completion-section", title: "五 · 晨读完卷盖印" });
      tocEl.innerHTML = tocItems
        .map(
          (it, i) =>
            `<button type="button" class="toc-jump-btn ${i === 0 ? "active" : ""}" data-toc-target="${escapeAttr(it.id)}"><span>${escapeHtml(it.title)}</span><span>↵</span></button>`
        )
        .join("");
    }

    // Clean Expressions List (both phrase & full example sentence playable)
    $("expressions-list").innerHTML = (issue.expressions || [])
      .map((exp, idx) => {
        const isSaved = state.vocab.some((v) => v.word === exp.en);
        return `
      <div class="pattern-row">
        <div class="pattern-main">
          <div class="pattern-title-line">
            <span class="pattern-en">${tokenizeEnglishHtml(exp.en, null, exp.example_en)}</span>
            <span class="pattern-zh">${escapeHtml(exp.zh)}</span>
          </div>
          <div class="pattern-actions">
            <button type="button" class="btn-speak-sent" title="播放短语读音" data-exp-idx="${idx}" data-sent-en="${escapeAttr(exp.en)}">${speakerSvg}</button>
            <button type="button" class="btn-save-pattern ${isSaved ? "saved" : ""}" data-save-pattern="${idx}">${isSaved ? "已收" : "+ 收藏"}</button>
          </div>
        </div>
        ${exp.usage ? `<p class="pattern-usage">${escapeHtml(exp.usage)}</p>` : ""}
        ${
          exp.example_en
            ? `<div class="pattern-example-block">
                <p class="pattern-example">${tokenizeEnglishHtml(exp.example_en, null, exp.example_en)}<br/><span class="pattern-example-zh">${escapeHtml(exp.example_zh || "")}</span></p>
                <button type="button" class="btn-speak-sent btn-speak-example" title="播放整句例句原声" data-exp-ex-idx="${idx}" data-sent-en="${escapeAttr(exp.example_en)}">${speakerSvg}</button>
              </div>`
            : ""
        }
      </div>
    `;
      })
      .join("");

    setReadingMode(state.readingMode);
    applyAidClasses();
    updateDockEpisodeBar(issue);
    armIssueDwellTracker();

    const shouldAutoPlay = _pendingAutoPlayAfterRender;
    _pendingAutoPlayAfterRender = false;

    // Defer secondary non-critical hydration to the next frame so article switches stay 120fps
    const renderedDate = issue.date;
    setTimeout(() => {
      if (!state.currentIssue || state.currentIssue.date !== renderedDate) return;
      const expectedKey = `${renderedDate}:${state.currentTrack}`;
      if (_preloadedAudioKey === expectedKey) {
        _preloadedAudioKey = "";
        updateMiniDockReadout();
      } else {
        loadAudioTrack(state.currentTrack, shouldAutoPlay);
      }
      syncMediaSessionMetadata(issue);
      refreshRetellTakeUI();
      hydrateShadowTakeBadges(renderedDate, globalSentNum);
      updateDashboardUI();
      renderWpmPanel();
      renderArchiveList();
    }, shouldAutoPlay ? 16 : 45);
  }

  // ── Inline Sentence Shadowing Studio (单句跟读录音对比) ───────
  async function hydrateShadowTakeBadges(dateStr, totalSents) {
    for (let i = 0; i < totalSents; i++) {
      if (!state.currentIssue || state.currentIssue.date !== dateStr) return;
      const take = await loadVoiceTake(`shadow:${dateStr}:${i}`);
      if (take && take.blob && take.blob.size > 0) {
        state.shadowTakeMeta[i] = { durationSec: take.durationSec || 0 };
        const btn = document.querySelector(`.btn-shadow-sent[data-shadow-idx="${i}"]`);
        btn?.classList.add("has-take");
      }
    }
  }

  function closeShadowStudio() {
    if (state.voiceCapture && state.voiceCapture.kind === "shadow") {
      state.voiceCapture.cancel();
    }
    stopShadowPlaybackUI();
    if (state.shadowReplayUrl) {
      URL.revokeObjectURL(state.shadowReplayUrl);
      state.shadowReplayUrl = "";
    }
    state.shadowIdx = -1;
    document.querySelectorAll(".sentence-row.is-shadowing").forEach((r) => r.classList.remove("is-shadowing"));
    document.querySelectorAll(".shadow-studio-bar").forEach((b) => b.remove());
  }

  function computeShadowPaceText(sObj, durationSec) {
    if (!sObj || !durationSec || durationSec < 0.6) return "";
    const words = (String(sObj.en || "").match(/[A-Za-z0-9'-]+/g) || []).length;
    if (!words) return "";
    const userWpm = Math.round(words / (durationSec / 60));
    if (Array.isArray(sObj.audio_en) && sObj.audio_en[1] > sObj.audio_en[0] + 0.4) {
      const nativeDur = sObj.audio_en[1] - sObj.audio_en[0];
      const nativeWpm = Math.round(words / (nativeDur / 60));
      const diff = userWpm - nativeWpm;
      const hint = Math.abs(diff) <= 18 ? "节奏稳" : diff > 18 ? "偏快" : "可提速";
      return `${userWpm} 词/分 · ${hint} (原声 ${nativeWpm})`;
    }
    return `跟读 ${userWpm} 词/分`;
  }

  async function renderShadowStudioBar(flatIdx) {
    const rowEl = document.querySelector(`.sentence-row[data-flat-idx="${flatIdx}"]`);
    if (!rowEl || !state.currentIssue) return;
    rowEl.querySelectorAll(".shadow-studio-bar").forEach((b) => b.remove());

    const sObj = getFlatSentences()[flatIdx];
    if (!sObj) return;

    if (state.shadowReplayUrl) {
      URL.revokeObjectURL(state.shadowReplayUrl);
      state.shadowReplayUrl = "";
    }
    const take = await loadVoiceTake(`shadow:${state.currentIssue.date}:${flatIdx}`);
    const hasTake = Boolean(take && take.blob && take.blob.size > 0);
    let paceHtml = "";
    if (hasTake) {
      state.shadowReplayUrl = URL.createObjectURL(take.blob);
      state.shadowReplayAudio.src = state.shadowReplayUrl;
      state.shadowTakeMeta[flatIdx] = { durationSec: take.durationSec || 0 };
      const paceTxt = computeShadowPaceText(sObj, take.durationSec);
      if (paceTxt) {
        paceHtml = `<span class="shadow-pace-badge tabular">${escapeHtml(paceTxt)}</span>`;
      }
    }

    const bar = document.createElement("div");
    bar.className = "shadow-studio-bar";
    bar.dataset.shadowBarIdx = String(flatIdx);
    bar.innerHTML = `
      <div class="shadow-studio-left">
        <button type="button" class="btn-shadow-act" data-shadow-cmd="native">🔊 听原声</button>
        <button type="button" class="btn-shadow-act primary-rec" data-shadow-cmd="record">
          <span class="shadow-rec-dot"></span>
          <span class="shadow-rec-label">${hasTake ? "重录跟读" : "录跟读"}</span>
        </button>
        <div class="shadow-mini-meter hidden" aria-hidden="true">${"<span></span>".repeat(10)}</div>
        ${
          hasTake
            ? `<button type="button" class="btn-shadow-act" data-shadow-cmd="play-mine">▶ 我的跟读</button>
               <button type="button" class="btn-shadow-act" data-shadow-cmd="compare-ab" title="先播母语原声，紧接着播你的录音">⇄ 原声→我</button>`
            : ""
        }
      </div>
      <div class="shadow-studio-right">
        ${paceHtml}
        <button type="button" class="shadow-close-btn" data-shadow-cmd="close" aria-label="收起跟读条">✕</button>
      </div>
    `;
    rowEl.appendChild(bar);
  }

  async function toggleSentenceShadowStudio(flatIdx) {
    haptic("selection");
    if (state.shadowIdx === flatIdx) {
      closeShadowStudio();
      return;
    }
    closeShadowStudio();
    state.shadowIdx = flatIdx;
    const rowEl = document.querySelector(`.sentence-row[data-flat-idx="${flatIdx}"]`);
    if (!rowEl) return;
    rowEl.classList.add("is-shadowing");
    if (window.innerWidth < 768) {
      setDockTucked(true);
    }
    await renderShadowStudioBar(flatIdx);
  }

  async function handleShadowCommand(cmd, btnEl) {
    const flatIdx = state.shadowIdx;
    if (flatIdx < 0 || !state.currentIssue) return;
    const sObj = getFlatSentences()[flatIdx];
    const rowEl = document.querySelector(`.sentence-row[data-flat-idx="${flatIdx}"]`);
    const barEl = rowEl?.querySelector(".shadow-studio-bar");
    if (!sObj || !rowEl || !barEl) return;

    if (cmd === "close") {
      haptic("selection");
      closeShadowStudio();
      return;
    }

    if (cmd === "native") {
      haptic("light");
      stopAllSecondaryAudio(true);
      if (Array.isArray(sObj.audio_en)) {
        playNeuralSlice(`audio/${state.currentIssue.date}-en.mp3`, sObj.audio_en, sObj.en, rowEl, false);
      } else {
        pronounceText(sObj.en, "us", rowEl, false);
      }
      return;
    }

    if (cmd === "record") {
      if (state.voiceCapture && state.voiceCapture.kind === "shadow") {
        haptic("success");
        const captured = await state.voiceCapture.stop();
        btnEl.classList.remove("recording");
        barEl.querySelector(".shadow-mini-meter")?.classList.add("hidden");
        if (!captured || !captured.blob || captured.durationSec < 0.7) {
          showToast("录音时间太短，请完整读出本句");
          await renderShadowStudioBar(flatIdx);
          return;
        }
        await saveVoiceTake(
          `shadow:${state.currentIssue.date}:${flatIdx}`,
          captured.blob,
          captured.durationSec,
          captured.mimeType
        );
        rowEl.querySelector(".btn-shadow-sent")?.classList.add("has-take");
        bumpTelemetry("read", 25);
        bumpTelemetry("retell", 35);
        await renderShadowStudioBar(flatIdx);
        showToast("跟读已录好，点「⇄ 原声→我」听对比");
        return;
      }

      haptic("medium");
      const meterEl = barEl.querySelector(".shadow-mini-meter");
      const labelEl = btnEl.querySelector(".shadow-rec-label");
      const meterBars = meterEl ? Array.from(meterEl.querySelectorAll("span")) : [];
      try {
        await startVoiceCapture({
          kind: "shadow",
          onMeter(levels) {
            for (let i = 0; i < meterBars.length; i++) {
              const lv = levels[i * 2] || 0.2;
              meterBars[i].style.height = `${Math.round(3 + lv * 13)}px`;
            }
          },
          onTick(sec) {
            if (labelEl) labelEl.textContent = `停止 · ${formatSec(sec)}`;
            if (sec >= 25 && state.voiceCapture && state.voiceCapture.kind === "shadow") {
              handleShadowCommand("record", btnEl);
            }
          }
        });
        btnEl.classList.add("recording");
        if (labelEl) labelEl.textContent = "停止 · 00:00";
        meterEl?.classList.remove("hidden");
      } catch (_) {
        showToast("无法启用麦克风，请检查浏览器录音权限");
      }
      return;
    }

    if (cmd === "play-mine") {
      if (!state.shadowReplayUrl) return;
      haptic("light");
      const wasPlaying = !state.shadowReplayAudio.paused && !state.shadowAbActive;
      stopAllSecondaryAudio(true);
      if (wasPlaying) return;
      btnEl.classList.add("playing-active");
      btnEl.textContent = "⏸ 播放中";
      state.shadowReplayAudio.currentTime = 0;
      state.shadowReplayAudio.onended = () => stopShadowPlaybackUI();
      state.shadowReplayAudio.play().catch(() => stopShadowPlaybackUI());
      return;
    }

    if (cmd === "compare-ab") {
      if (!state.shadowReplayUrl) return;
      haptic("light");
      if (state.shadowAbActive) {
        stopAllSecondaryAudio(false);
        return;
      }
      stopAllSecondaryAudio(true);
      state.shadowAbActive = true;
      btnEl.classList.add("playing-active");
      btnEl.textContent = "⇄ 1/2 原声…";

      const playUserAfterNative = () => {
        if (!state.shadowAbActive || state.shadowIdx !== flatIdx) return;
        state.shadowAbTimer = setTimeout(() => {
          if (!state.shadowAbActive || state.shadowIdx !== flatIdx) return;
          btnEl.textContent = "⇄ 2/2 我的跟读…";
          state.shadowReplayAudio.currentTime = 0;
          state.shadowReplayAudio.onended = () => stopShadowPlaybackUI();
          state.shadowReplayAudio.play().catch(() => stopShadowPlaybackUI());
        }, 260);
      };

      if (Array.isArray(sObj.audio_en) && sObj.audio_en[1] > sObj.audio_en[0]) {
        const player = state.sliceAudioPlayer;
        const [s0, s1] = sObj.audio_en;
        const srcRel = `audio/${state.currentIssue.date}-en.mp3`;
        const targetHref = new URL(srcRel, window.location.href).href;
        const runNative = () => {
          try {
            applyPitchPreservation(player);
            player.playbackRate = 1.0;
            player.currentTime = s0;
          } catch (_) {}
          const watch = () => {
            if (!state.shadowAbActive || player.paused) return;
            if (player.currentTime >= s1 - 0.025) {
              player.pause();
              playUserAfterNative();
              return;
            }
            requestAnimationFrame(watch);
          };
          player
            .play()
            .then(() => requestAnimationFrame(watch))
            .catch(() => playUserAfterNative());
        };
        if (player.src !== targetHref) {
          player.pause();
          player.src = srcRel;
          player.onloadedmetadata = () => {
            player.onloadedmetadata = null;
            runNative();
          };
        } else if (player.readyState >= 1) {
          runNative();
        } else {
          player.onloadedmetadata = () => {
            player.onloadedmetadata = null;
            runNative();
          };
        }
      } else {
        playUserAfterNative();
      }
    }
  }

  function setReadingMode(mode, { syncTrack = false } = {}) {
    state.readingMode = mode;
    const idx = MODE_INDICES[mode] ?? 0;
    $("seg-glider").style.transform = `translateX(${idx * 100}%)`;
    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === mode);
    });
    $("retell-workbench").classList.toggle("hidden", mode !== "retell");
    applyAidClasses();

    if (syncTrack && (!$("chk-sync-track") || $("chk-sync-track").checked) && state.currentIssue) {
      const modeToTrack = { bilingual: "bilingual", "en-only": "en", "zh-only": "zh" };
      const targetTrack = modeToTrack[mode];
      if (targetTrack && targetTrack !== state.currentTrack) {
        const audioEl = $("main-audio");
        const wasPlaying = Boolean(audioEl && !audioEl.paused);
        loadAudioTrack(targetTrack, wasPlaying, true);
        syncMediaSessionMetadata(state.currentIssue);
      }
    }
  }

  function applyAidClasses() {
    const container = $("issue-container");
    container.classList.toggle("show-chunks", $("chk-chunks").checked);
    container.classList.toggle("show-highlights", $("chk-highlights").checked);
    container.classList.toggle("show-spotlight", $("chk-spotlight").checked);
    container.classList.toggle("mask-zh", Boolean($("chk-mask-zh") && $("chk-mask-zh").checked));
    container.classList.remove("mode-bilingual", "mode-en-only", "mode-zh-only", "mode-retell");
    container.classList.add(`mode-${state.readingMode}`);
  }

  // ── iOS 27 Liquid Glass Audio Dock & Podcast Speed Dial ─────
  function formatSec(sec) {
    if (!isFinite(sec) || sec < 0) return "00:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function syncPlayIcons(isPlaying) {
    $("icon-play").classList.toggle("hidden", isPlaying);
    $("icon-pause").classList.toggle("hidden", !isPlaying);
    $("mini-icon-play")?.classList.toggle("hidden", isPlaying);
    $("mini-icon-pause")?.classList.toggle("hidden", !isPlaying);
    $("audio-dock-wrap")?.classList.toggle("is-playing", isPlaying);
    $("dock-mini-pill")?.classList.toggle("is-playing", isPlaying);
    updateMiniDockReadout();
  }

  function updateSeekVisualPct(pct) {
    const seekEl = $("audio-seek");
    if (!seekEl) return;
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    seekEl.value = clamped.toFixed(1);
    seekEl.style.setProperty("--seek-pct", `${clamped.toFixed(1)}%`);
    const miniFill = $("dock-mini-fill");
    if (miniFill) {
      miniFill.style.width = `${clamped.toFixed(1)}%`;
    }
  }

  function applyPitchPreservation(mediaEl) {
    if (!mediaEl) return;
    try {
      if ("preservesPitch" in mediaEl) mediaEl.preservesPitch = true;
      if ("webkitPreservesPitch" in mediaEl) mediaEl.webkitPreservesPitch = true;
      if ("mozPreservesPitch" in mediaEl) mediaEl.mozPreservesPitch = true;
    } catch (_) {}
  }

  function setPlaybackSpeed(rawSpd, { persist = true, feedback = false } = {}) {
    const spd = clampPlaybackSpeed(rawSpd);
    const changed = Math.abs(spd - state.playbackSpeed) >= 0.001;
    state.playbackSpeed = spd;

    const label = formatSpeedLabel(spd);
    const audioEl = $("main-audio");
    if (audioEl) {
      applyPitchPreservation(audioEl);
      audioEl.playbackRate = spd;
    }
    if (state.sliceAudioPlayer) {
      applyPitchPreservation(state.sliceAudioPlayer);
      state.sliceAudioPlayer.playbackRate = spd;
    }

    if ($("btn-audio-speed")) $("btn-audio-speed").textContent = label;
    if ($("speed-live-value")) $("speed-live-value").textContent = label;
    updateMiniDockReadout();

    const ratio = (spd - SPEED_MIN) / (SPEED_MAX - SPEED_MIN);
    const dialEl = $("speed-dial");
    if (dialEl) {
      dialEl.setAttribute("aria-valuenow", spd.toFixed(2));
    }
    if ($("speed-dial-fill")) {
      $("speed-dial-fill").style.width = `${(ratio * 100).toFixed(2)}%`;
    }
    if ($("speed-dial-thumb")) {
      // Align with .speed-dial-ticks inset: 0 14px
      $("speed-dial-thumb").style.left = `calc(14px + (100% - 28px) * ${ratio.toFixed(4)})`;
    }

    document.querySelectorAll(".speed-preset-chip").forEach((chip) => {
      const chipSpd = Number(chip.dataset.speed);
      chip.classList.toggle("active", Math.abs(chipSpd - spd) < 0.01);
    });

    if (persist) {
      localStorage.setItem("reading_playback_speed", spd.toFixed(2));
    }
    if (feedback && changed) {
      haptic("selection");
    }
    return changed;
  }

  function setSpeedPopoverOpen(open) {
    state.speedPopoverOpen = Boolean(open);
    $("speed-popover")?.classList.toggle("hidden", !state.speedPopoverOpen);
    $("btn-audio-speed")?.classList.toggle("open", state.speedPopoverOpen);
    $("btn-audio-speed")?.setAttribute("aria-expanded", state.speedPopoverOpen ? "true" : "false");
  }

  function initPodcastSpeedDial() {
    const ticksBox = $("speed-dial-ticks");
    if (ticksBox) {
      const totalSteps = Math.round((SPEED_MAX - SPEED_MIN) / SPEED_STEP); // 24 intervals -> 25 ticks
      const html = [];
      for (let i = 0; i <= totalSteps; i++) {
        const val = Math.round((SPEED_MIN + i * SPEED_STEP) * 100);
        const isMajor = val % 30 === 20; // 80, 110, 140, 170, 200
        const isMed = !isMajor && val % 10 === 0;
        const cls = isMajor ? "dial-tick major" : isMed ? "dial-tick medium" : "dial-tick";
        html.push(`<span class="${cls}"></span>`);
      }
      ticksBox.innerHTML = html.join("");
    }

    setPlaybackSpeed(state.playbackSpeed, { persist: false, feedback: false });

    // 1. Preset chips: one-tap jump
    document.querySelectorAll(".speed-preset-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        haptic("selection");
        setPlaybackSpeed(Number(chip.dataset.speed), { persist: true, feedback: false });
      });
    });

    // 2. Vernier Dial: click anywhere + smooth horizontal drag/swipe
    const dialEl = $("speed-dial");
    if (dialEl) {
      let draggingDial = false;

      const updateFromClientX = (clientX, withFeedback) => {
        const rect = dialEl.getBoundingClientRect();
        const pad = 14;
        const usable = Math.max(1, rect.width - pad * 2);
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left - pad) / usable));
        const raw = SPEED_MIN + ratio * (SPEED_MAX - SPEED_MIN);
        setPlaybackSpeed(raw, { persist: true, feedback: withFeedback });
      };

      dialEl.addEventListener("pointerdown", (ev) => {
        ev.preventDefault();
        draggingDial = true;
        dialEl.classList.add("dragging");
        try {
          dialEl.setPointerCapture(ev.pointerId);
        } catch (_) {}
        haptic("light");
        updateFromClientX(ev.clientX, true);
      });

      dialEl.addEventListener("pointermove", (ev) => {
        if (!draggingDial) return;
        updateFromClientX(ev.clientX, true);
      });

      const endDialDrag = (ev) => {
        if (!draggingDial) return;
        draggingDial = false;
        dialEl.classList.remove("dragging");
        try {
          dialEl.releasePointerCapture(ev.pointerId);
        } catch (_) {}
      };
      dialEl.addEventListener("pointerup", endDialDrag);
      dialEl.addEventListener("pointercancel", endDialDrag);

      dialEl.addEventListener("keydown", (ev) => {
        if (ev.key === "ArrowRight" || ev.key === "ArrowUp") {
          ev.preventDefault();
          setPlaybackSpeed(state.playbackSpeed + SPEED_STEP, { persist: true, feedback: true });
        } else if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") {
          ev.preventDefault();
          setPlaybackSpeed(state.playbackSpeed - SPEED_STEP, { persist: true, feedback: true });
        }
      });
    }

    // 3. Speed Pill Button: Tap to toggle popover OR horizontal swipe right on the pill!
    const speedBtn = $("btn-audio-speed");
    if (speedBtn) {
      let btnPtrActive = false;
      let btnDragged = false;
      let startX = 0;
      let startSpeed = state.playbackSpeed;

      speedBtn.addEventListener("pointerdown", (ev) => {
        btnPtrActive = true;
        btnDragged = false;
        startX = ev.clientX;
        startSpeed = state.playbackSpeed;
        try {
          speedBtn.setPointerCapture(ev.pointerId);
        } catch (_) {}
      });

      speedBtn.addEventListener("pointermove", (ev) => {
        if (!btnPtrActive) return;
        const dx = ev.clientX - startX;
        if (!btnDragged && Math.abs(dx) > 7) {
          btnDragged = true;
          setSpeedPopoverOpen(true);
          $("speed-dial")?.classList.add("dragging");
        }
        if (btnDragged) {
          // 11px per 0.05x detent feels natural under thumb
          const delta = (dx / 11) * SPEED_STEP;
          setPlaybackSpeed(startSpeed + delta, { persist: true, feedback: true });
        }
      });

      const finishBtnGesture = (ev) => {
        if (!btnPtrActive) return;
        btnPtrActive = false;
        $("speed-dial")?.classList.remove("dragging");
        try {
          speedBtn.releasePointerCapture(ev.pointerId);
        } catch (_) {}
        if (!btnDragged) {
          haptic("selection");
          setSpeedPopoverOpen(!state.speedPopoverOpen);
        }
      };

      speedBtn.addEventListener("pointerup", finishBtnGesture);
      speedBtn.addEventListener("pointercancel", () => {
        btnPtrActive = false;
        $("speed-dial")?.classList.remove("dragging");
      });

      // Mouse wheel / trackpad scroll on speed pill or dial steps speed on PC/Tablet
      const onSpeedWheel = (ev) => {
        ev.preventDefault();
        const dir = ev.deltaY < 0 || ev.deltaX > 0 ? 1 : -1;
        setPlaybackSpeed(state.playbackSpeed + dir * SPEED_STEP, { persist: true, feedback: true });
      };
      speedBtn.addEventListener("wheel", onSpeedWheel, { passive: false });
      dialEl?.addEventListener("wheel", onSpeedWheel, { passive: false });
    }

    // Close popover when tapping outside
    document.addEventListener("click", (ev) => {
      if (!state.speedPopoverOpen) return;
      if (!ev.target.closest("#speed-popover") && !ev.target.closest("#btn-audio-speed")) {
        setSpeedPopoverOpen(false);
      }
    });
  }

  function getMarkKeyForTrack(trackKey) {
    return trackKey === "en" ? "audio_en" : trackKey === "zh" ? "audio_zh" : "audio_bi";
  }

  function findSentenceIdxForTime(trackKey, sec) {
    if (!isFinite(sec) || sec < 2.5) return -1;
    const flat = getFlatSentences();
    const markKey = getMarkKeyForTrack(trackKey);
    let bestIdx = -1;
    for (let i = 0; i < flat.length; i++) {
      const range = flat[i][markKey];
      if (!Array.isArray(range) || range.length !== 2) continue;
      if (sec >= range[0] - 0.12 && sec < range[1]) return i;
      if (sec >= range[0] - 0.12) bestIdx = i;
    }
    return bestIdx;
  }

  function seekMainAudioToSentence(flatIdx) {
    const flat = getFlatSentences();
    const sObj = flat[flatIdx];
    if (!sObj) return;
    const markKey = getMarkKeyForTrack(state.currentTrack);
    const range = sObj[markKey];
    if (!Array.isArray(range) || range.length !== 2) return;

    const audioEl = $("main-audio");
    stopAllSecondaryAudio(false);
    applyPitchPreservation(audioEl);
    audioEl.playbackRate = state.playbackSpeed;

    const applySeekAndPlay = () => {
      try {
        audioEl.currentTime = Math.max(0, range[0]);
      } catch (_) {}
      audioEl
        .play()
        .then(() => {
          syncLiveLyricHighlight(audioEl.currentTime);
        })
        .catch(() => showToast("音频加载中，请稍候"));
    };

    if (audioEl.readyState >= 1) {
      applySeekAndPlay();
    } else {
      audioEl.addEventListener("loadedmetadata", applySeekAndPlay, { once: true });
      audioEl.load();
    }
  }

  let _pendingTrackSeekHandler = null;
  let _mainAudioStallTimer = null;
  let _mainAudioRecoverCount = 0;

  function clearMainAudioStallTimer() {
    if (_mainAudioStallTimer) {
      clearTimeout(_mainAudioStallTimer);
      _mainAudioStallTimer = null;
    }
  }

  function loadAudioTrack(trackKey, autoPlay = false, preserveSentence = false) {
    _preloadedAudioKey = "";
    const audioEl = $("main-audio");
    const prevTrack = state.currentTrack;
    const prevSec = audioEl ? audioEl.currentTime : 0;
    const prevDur = audioEl && isFinite(audioEl.duration) ? audioEl.duration : 0;
    let resumeSentIdx = -1;
    if (preserveSentence && prevTrack !== trackKey && prevSec > 2.5 && (!prevDur || prevSec < prevDur - 1.5)) {
      resumeSentIdx = findSentenceIdxForTime(prevTrack, prevSec);
    }

    if (_pendingTrackSeekHandler && audioEl) {
      audioEl.removeEventListener("loadedmetadata", _pendingTrackSeekHandler);
      _pendingTrackSeekHandler = null;
    }
    clearMainAudioStallTimer();
    _mainAudioRecoverCount = 0;

    state.currentTrack = trackKey;
    state.lastAudioLoggedSec = 0;
    clearLiveSyncHighlight();
    document.querySelectorAll(".dock-track").forEach((t) => {
      t.classList.toggle("active", t.dataset.track === trackKey);
    });

    const dateStr = state.currentIssue ? state.currentIssue.date : "";
    audioEl.pause();
    audioEl.src = `audio/${dateStr}-${trackKey}.mp3`;
    audioEl.load();
    applyPitchPreservation(audioEl);
    audioEl.playbackRate = state.playbackSpeed;
    syncPlayIcons(false);
    updateSeekVisualPct(0);
    $("audio-current").textContent = "00:00";
    updateMiniDockReadout();

    if (resumeSentIdx >= 0) {
      const flat = getFlatSentences();
      const targetRange = flat[resumeSentIdx]?.[getMarkKeyForTrack(trackKey)];
      if (Array.isArray(targetRange) && targetRange.length === 2) {
        const trackNames = { bilingual: "双语", en: "纯英", zh: "纯中" };
        const seekOnReady = () => {
          _pendingTrackSeekHandler = null;
          try {
            audioEl.currentTime = Math.max(0, targetRange[0]);
            if (audioEl.duration) {
              updateSeekVisualPct((audioEl.currentTime / audioEl.duration) * 100);
            }
            $("audio-current").textContent = formatSec(audioEl.currentTime);
          } catch (_) {}
          if (autoPlay) {
            stopAllSecondaryAudio(false);
            audioEl.play().catch(() => {});
          }
          showToast(`已切至${trackNames[trackKey] || trackKey} · 续播第 ${resumeSentIdx + 1} 句`);
        };
        _pendingTrackSeekHandler = seekOnReady;
        audioEl.addEventListener("loadedmetadata", seekOnReady, { once: true });
        return;
      }
    }

    if (autoPlay) {
      stopAllSecondaryAudio(false);
      audioEl.play().catch(() => {});
    }
  }

  function initAudioEvents() {
    const audioEl = $("main-audio");
    initPodcastSpeedDial();

    const markManualScroll = () => {
      state.lastManualScrollTs = Date.now();
    };
    window.addEventListener("wheel", markManualScroll, { passive: true });
    window.addEventListener("touchmove", markManualScroll, { passive: true });

    const toggleMainPlay = () => {
      haptic("light");
      stopAllSecondaryAudio(false);
      if (audioEl.paused) {
        applyPitchPreservation(audioEl);
        audioEl.playbackRate = state.playbackSpeed;
        audioEl.play().catch(() => showToast("音频加载中，请稍候"));
      } else {
        audioEl.pause();
      }
    };

    $("btn-audio-play").addEventListener("click", toggleMainPlay);
    $("btn-mini-play")?.addEventListener("click", toggleMainPlay);

    const tuckDockAction = () => {
      haptic("selection");
      setDockTucked(true, { manual: true });
    };
    $("btn-dock-tuck")?.addEventListener("click", tuckDockAction);
    $("btn-dock-grabber")?.addEventListener("click", tuckDockAction);

    $("btn-mini-expand")?.addEventListener("click", () => {
      haptic("selection");
      setDockTucked(false, { manual: true });
    });

    // Swipe down on the floating audio dock to tuck cleanly
    const dockCard = document.querySelector(".audio-dock");
    if (dockCard) {
      let dStartX = 0;
      let dStartY = 0;
      let dTracking = false;
      dockCard.addEventListener(
        "touchstart",
        (ev) => {
          if (ev.target.closest('input[type="range"]')) return;
          dStartX = ev.touches[0].clientX;
          dStartY = ev.touches[0].clientY;
          dTracking = true;
        },
        { passive: true }
      );
      dockCard.addEventListener(
        "touchmove",
        (ev) => {
          if (!dTracking) return;
          const dx = ev.touches[0].clientX - dStartX;
          const dy = ev.touches[0].clientY - dStartY;
          if (dy > 30 && Math.abs(dy) > Math.abs(dx) * 1.6) {
            dTracking = false;
            haptic("selection");
            setDockTucked(true, { manual: true });
          }
        },
        { passive: true }
      );
      dockCard.addEventListener("touchend", () => {
        dTracking = false;
      });
    }

    $("btn-audio-rewind").addEventListener("click", () => {
      haptic("selection");
      audioEl.currentTime = Math.max(0, audioEl.currentTime - 10);
      if (audioEl.duration) {
        updateSeekVisualPct((audioEl.currentTime / audioEl.duration) * 100);
      }
      if (!audioEl.paused) syncLiveLyricHighlight(audioEl.currentTime);
    });

    $("btn-audio-forward")?.addEventListener("click", () => {
      haptic("selection");
      const maxDur = isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : audioEl.currentTime + 10;
      audioEl.currentTime = Math.min(maxDur, audioEl.currentTime + 10);
      if (audioEl.duration) {
        updateSeekVisualPct((audioEl.currentTime / audioEl.duration) * 100);
      }
      if (!audioEl.paused) syncLiveLyricHighlight(audioEl.currentTime);
    });

    let _playAutoTuckTimer = null;
    const clearPlayAutoTuck = () => {
      if (_playAutoTuckTimer) {
        clearTimeout(_playAutoTuckTimer);
        _playAutoTuckTimer = null;
      }
    };
    const schedulePlayAutoTuck = (delayMs = 1800) => {
      clearPlayAutoTuck();
      const autoDockOn = !$("chk-auto-dock") || $("chk-auto-dock").checked;
      if (!autoDockOn || state.dockTucked || state.speedPopoverOpen) return;
      _playAutoTuckTimer = setTimeout(() => {
        _playAutoTuckTimer = null;
        const stillAuto = !$("chk-auto-dock") || $("chk-auto-dock").checked;
        if (!stillAuto || audioEl.paused || state.speedPopoverOpen || state.deckOpen) return;
        if (Date.now() < state.dockManualPinUntil) return;
        setDockTucked(true);
      }, delayMs);
    };

    // Any direct interaction with the expanded dock defers auto-tuck smoothly
    if (dockCard) {
      dockCard.addEventListener("pointerdown", () => {
        if (!audioEl.paused && !state.dockTucked) {
          schedulePlayAutoTuck(2800);
        }
      }, { passive: true });
    }

    audioEl.addEventListener("play", () => {
      applyPitchPreservation(audioEl);
      audioEl.playbackRate = state.playbackSpeed;
      syncPlayIcons(true);
      syncLiveLyricHighlight(audioEl.currentTime);
      schedulePlayAutoTuck(1800);
      if ("mediaSession" in navigator) {
        try {
          navigator.mediaSession.playbackState = "playing";
        } catch (_) {}
      }
      if (state.currentIssue) syncMediaSessionMetadata(state.currentIssue);
      syncMediaSessionPosition(audioEl);
    });
    const scheduleStallRecovery = () => {
      clearMainAudioStallTimer();
      if (audioEl.paused || audioEl.ended || _mainAudioRecoverCount >= 2) return;
      const stuckAt = audioEl.currentTime;
      _mainAudioStallTimer = setTimeout(() => {
        _mainAudioStallTimer = null;
        if (audioEl.paused || audioEl.ended) return;
        if (Math.abs(audioEl.currentTime - stuckAt) >= 0.25) return;
        _mainAudioRecoverCount += 1;
        const baseUrl = audioEl.src.split("?")[0];
        const resumeAt = Math.max(0, audioEl.currentTime);
        audioEl.src = `${baseUrl}?r=${Date.now()}`;
        audioEl.load();
        const resume = () => {
          try {
            audioEl.currentTime = resumeAt;
          } catch (_) {}
          applyPitchPreservation(audioEl);
          audioEl.playbackRate = state.playbackSpeed;
          audioEl.play().catch(() => {});
        };
        audioEl.addEventListener("loadedmetadata", resume, { once: true });
      }, 3600);
    };

    audioEl.addEventListener("waiting", scheduleStallRecovery);
    audioEl.addEventListener("stalled", scheduleStallRecovery);
    audioEl.addEventListener("playing", () => {
      clearMainAudioStallTimer();
      _mainAudioRecoverCount = 0;
    });
    audioEl.addEventListener("pause", () => {
      clearMainAudioStallTimer();
      clearPlayAutoTuck();
      syncPlayIcons(false);
      clearLiveSyncHighlight();
      if ("mediaSession" in navigator) {
        try {
          navigator.mediaSession.playbackState = "paused";
        } catch (_) {}
      }
      syncMediaSessionPosition(audioEl);
    });
    audioEl.addEventListener("loadedmetadata", () => {
      $("audio-duration").textContent = formatSec(audioEl.duration);
      syncMediaSessionPosition(audioEl);
    });
    audioEl.addEventListener("timeupdate", () => {
      $("audio-current").textContent = formatSec(audioEl.currentTime);
      if (audioEl.duration) {
        updateSeekVisualPct((audioEl.currentTime / audioEl.duration) * 100);
      }
      if (!audioEl.paused) {
        syncLiveLyricHighlight(audioEl.currentTime);
      }
      const wholeSec = Math.floor(audioEl.currentTime);
      if (wholeSec !== state.lastAudioLoggedSec) {
        updateMiniDockReadout();
      }
      if (wholeSec < state.lastAudioLoggedSec) {
        state.lastAudioLoggedSec = wholeSec;
      } else if (wholeSec - state.lastAudioLoggedSec >= 10) {
        state.lastAudioLoggedSec = wholeSec;
        bumpTelemetry("read", 15);
      }
    });
    audioEl.addEventListener("ended", () => {
      syncPlayIcons(false);
      clearLiveSyncHighlight();
      updateSeekVisualPct(100);
      bumpTelemetry("read", 100);
      // Seamless background playlist continuation: auto-advance to next issue
      if (state.manifest && state.manifest.length > 1) {
        stepIssueTrack(1, { autoPlay: true });
      }
    });

    $("btn-audio-prev-issue")?.addEventListener("click", () => {
      haptic("selection");
      const wasPlaying = !audioEl.paused;
      stepIssueTrack(-1, { autoPlay: wasPlaying || true });
    });

    $("btn-audio-next-issue")?.addEventListener("click", () => {
      haptic("selection");
      const wasPlaying = !audioEl.paused;
      stepIssueTrack(1, { autoPlay: wasPlaying || true });
    });

    $("audio-seek").addEventListener("input", (e) => {
      const pct = parseFloat(e.target.value) || 0;
      updateSeekVisualPct(pct);
      if (audioEl.duration) {
        audioEl.currentTime = (pct / 100) * audioEl.duration;
        syncMediaSessionPosition(audioEl);
      }
    });

    document.querySelectorAll(".dock-track").forEach((tab) => {
      tab.addEventListener("click", () => {
        haptic("selection");
        loadAudioTrack(tab.dataset.track, true, true);
        if (state.currentIssue) syncMediaSessionMetadata(state.currentIssue);
      });
    });

    if ("mediaSession" in navigator) {
      const safeSetHandler = (action, fn) => {
        try {
          navigator.mediaSession.setActionHandler(action, fn);
        } catch (_) {}
      };
      safeSetHandler("play", () => {
        stopAllSecondaryAudio(false);
        audioEl.play().catch(() => {});
      });
      safeSetHandler("pause", () => audioEl.pause());
      safeSetHandler("stop", () => {
        audioEl.pause();
        try {
          audioEl.currentTime = 0;
        } catch (_) {}
      });
      // AirPods / Bluetooth headphone triple-tap & lock-screen Previous
      safeSetHandler("previoustrack", () => {
        stepIssueTrack(-1, { autoPlay: true });
      });
      // AirPods / Bluetooth headphone double-tap & lock-screen Next
      safeSetHandler("nexttrack", () => {
        stepIssueTrack(1, { autoPlay: true });
      });
      safeSetHandler("seekto", (details) => {
        if (details && typeof details.seekTime === "number" && isFinite(details.seekTime)) {
          audioEl.currentTime = Math.max(0, Math.min(audioEl.duration || details.seekTime, details.seekTime));
          syncMediaSessionPosition(audioEl);
        }
      });
      // Keep seekbackward/seekforward unregistered so iOS lock screen & AirPods
      // prioritize previoustrack / nexttrack (Prev / Next Issue) instead of ±10s skip.
      safeSetHandler("seekbackward", null);
      safeSetHandler("seekforward", null);
    }

    // Desktop keyboard shortcuts: Shift + Left/Right to switch previous/next issue
    document.addEventListener("keydown", (ev) => {
      if (!ev.shiftKey || ev.metaKey || ev.ctrlKey || ev.altKey) return;
      if (ev.target && /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
      if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        stepIssueTrack(-1, { autoPlay: !audioEl.paused });
      } else if (ev.key === "ArrowRight") {
        ev.preventDefault();
        stepIssueTrack(1, { autoPlay: !audioEl.paused });
      }
    });
  }

  // ── Interactive Magazine Poker Swipe Deck ("随心翻牌") ──────
  function getDeckPaletteClass(item) {
    const cat = item.category || "";
    if (cat.includes("商业")) return "deck-pal-forest";
    if (cat.includes("科技")) return "deck-pal-midnight";
    if (cat.includes("哲思")) return "deck-pal-ivory";
    if (cat.includes("心理")) return "deck-pal-terracotta";
    if (cat.includes("沟通")) return "deck-pal-sage";
    const cycle = ["deck-pal-forest", "deck-pal-ivory", "deck-pal-terracotta", "deck-pal-midnight", "deck-pal-sage"];
    return cycle[((item.issue_number || 1) - 1) % cycle.length];
  }

  function getDeckArtworkSvg(item) {
    const hay = `${item.title_zh || ""} ${item.title_en || ""} ${item.mental_model_slug || ""} ${item.category || ""}`;
    if (/门|Door|诺曼|Affordance/.test(hay)) {
      return `
        <svg class="dc-art-svg" viewBox="0 0 280 180" fill="none" aria-hidden="true">
          <circle cx="140" cy="88" r="68" stroke="var(--dc-ink)" stroke-opacity="0.14" stroke-width="1.2"/>
          <polygon points="116,144 176,144 218,172 78,172" fill="var(--dc-sec)" fill-opacity="0.24"/>
          <path d="M104 68 A36 36 0 0 1 176 68 L176 144 L104 144 Z" fill="var(--dc-ink)" fill-opacity="0.94"/>
          <polygon points="104,58 144,67 144,137 104,144" fill="var(--dc-accent)"/>
          <circle cx="135" cy="98" r="2.6" fill="var(--dc-ink)"/>
        </svg>`;
    }
    if (/单车|脚踏车|Bicycle/.test(hay)) {
      return `
        <svg class="dc-art-svg" viewBox="0 0 280 180" fill="none" aria-hidden="true">
          <line x1="42" y1="142" x2="238" y2="142" stroke="var(--dc-ink)" stroke-opacity="0.2" stroke-width="1.5"/>
          <circle cx="96" cy="110" r="32" stroke="var(--dc-ink)" stroke-width="3"/>
          <circle cx="184" cy="110" r="32" stroke="var(--dc-ink)" stroke-width="3"/>
          <polyline points="96,110 118,76 158,74 134,110 96,110" stroke="var(--dc-sec)" stroke-width="2.4" stroke-linejoin="round"/>
          <line x1="158" y1="74" x2="184" y2="110" stroke="var(--dc-sec)" stroke-width="2.4"/>
          <path d="M56 76 Q142 6 222 68" stroke="var(--dc-accent)" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="223" cy="69" r="6.5" fill="var(--dc-accent)"/>
        </svg>`;
    }
    if (/望远镜|Lens|费曼|Feynman|弹孔|盲点|地图|Map/.test(hay)) {
      return `
        <svg class="dc-art-svg" viewBox="0 0 280 180" fill="none" aria-hidden="true">
          <circle cx="128" cy="88" r="48" stroke="var(--dc-ink)" stroke-width="2.6"/>
          <circle cx="128" cy="88" r="30" fill="var(--dc-sec)" fill-opacity="0.22"/>
          <circle cx="142" cy="76" r="11" fill="var(--dc-accent)"/>
          <line x1="163" y1="123" x2="206" y2="158" stroke="var(--dc-ink)" stroke-width="6" stroke-linecap="round"/>
          <circle cx="76" cy="48" r="3" fill="var(--dc-accent)"/>
        </svg>`;
    }
    if (/飞轮|Flywheel|复利|习惯|两分钟|可控|Control/.test(hay)) {
      return `
        <svg class="dc-art-svg" viewBox="0 0 280 180" fill="none" aria-hidden="true">
          <circle cx="140" cy="90" r="58" stroke="var(--dc-ink)" stroke-opacity="0.22" stroke-width="2" stroke-dasharray="6 5"/>
          <circle cx="140" cy="90" r="38" stroke="var(--dc-ink)" stroke-width="3.2"/>
          <path d="M140 32 A58 58 0 0 1 198 90" stroke="var(--dc-accent)" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="140" cy="90" r="11" fill="var(--dc-accent)"/>
          <circle cx="198" cy="90" r="5.5" fill="var(--dc-sec)"/>
        </svg>`;
    }
    if (/林迪|Lindy|帕金森|Parkinson|时间|终点|二十英里|March/.test(hay)) {
      return `
        <svg class="dc-art-svg" viewBox="0 0 280 180" fill="none" aria-hidden="true">
          <line x1="88" y1="34" x2="192" y2="34" stroke="var(--dc-ink)" stroke-width="3" stroke-linecap="round"/>
          <line x1="88" y1="146" x2="192" y2="146" stroke="var(--dc-ink)" stroke-width="3" stroke-linecap="round"/>
          <path d="M98 34 L140 90 L182 34" fill="var(--dc-sec)" fill-opacity="0.26" stroke="var(--dc-ink)" stroke-width="2.2"/>
          <path d="M98 146 L140 90 L182 146" fill="var(--dc-accent)" fill-opacity="0.82" stroke="var(--dc-ink)" stroke-width="2.2"/>
          <circle cx="140" cy="90" r="4.5" fill="var(--dc-ink)"/>
        </svg>`;
    }
    if (/清单|Checklist|双清单|果酱|Choice|三法则|Three/.test(hay)) {
      return `
        <svg class="dc-art-svg" viewBox="0 0 280 180" fill="none" aria-hidden="true">
          <rect x="78" y="32" width="124" height="116" rx="12" stroke="var(--dc-ink)" stroke-width="2.4" fill="var(--dc-sec)" fill-opacity="0.14"/>
          <circle cx="104" cy="64" r="7" fill="var(--dc-accent)"/>
          <line x1="122" y1="64" x2="178" y2="64" stroke="var(--dc-ink)" stroke-width="3" stroke-linecap="round"/>
          <circle cx="104" cy="92" r="7" fill="var(--dc-accent)"/>
          <line x1="122" y1="92" x2="178" y2="92" stroke="var(--dc-ink)" stroke-width="3" stroke-linecap="round"/>
          <circle cx="104" cy="120" r="7" stroke="var(--dc-ink)" stroke-opacity="0.4" stroke-width="2"/>
          <line x1="122" y1="120" x2="164" y2="120" stroke="var(--dc-ink)" stroke-opacity="0.4" stroke-width="2.6" stroke-linecap="round"/>
        </svg>`;
    }
    if (/定价|诱饵|Anchor|沉没|Sunk|奶昔|Jobs|二阶|眼镜蛇/.test(hay)) {
      return `
        <svg class="dc-art-svg" viewBox="0 0 280 180" fill="none" aria-hidden="true">
          <polygon points="140,122 122,150 158,150" fill="var(--dc-ink)"/>
          <line x1="72" y1="96" x2="208" y2="74" stroke="var(--dc-ink)" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="90" cy="76" r="14" fill="var(--dc-sec)" fill-opacity="0.78"/>
          <rect x="176" y="42" width="26" height="26" rx="5" fill="var(--dc-accent)"/>
        </svg>`;
    }
    if (/金缮|Kintsugi|裂|钢铁侠|Steelman|事前验尸|Pre-Mortem/.test(hay)) {
      return `
        <svg class="dc-art-svg" viewBox="0 0 280 180" fill="none" aria-hidden="true">
          <circle cx="140" cy="90" r="54" fill="var(--dc-ink)" fill-opacity="0.88"/>
          <path d="M114 42 L134 78 L122 98 L152 138" stroke="var(--dc-accent)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M134 78 L168 68" stroke="var(--dc-sec)" stroke-width="2.6" stroke-linecap="round"/>
        </svg>`;
    }
    if (/留白|日程|Slack|拒绝|Hell Yeah|哲思/.test(hay)) {
      return `
        <svg class="dc-art-svg" viewBox="0 0 280 180" fill="none" aria-hidden="true">
          <ellipse cx="140" cy="90" rx="78" ry="66" stroke="var(--dc-sec)" stroke-opacity="0.32" stroke-width="1.3"/>
          <rect x="64" y="42" width="54" height="96" rx="7" fill="var(--dc-ink)" fill-opacity="0.86"/>
          <rect x="162" y="42" width="54" height="96" rx="7" fill="var(--dc-ink)" fill-opacity="0.86"/>
          <line x1="73" y1="64" x2="109" y2="64" stroke="var(--dc-pill-bg)" stroke-width="2"/>
          <line x1="73" y1="90" x2="109" y2="90" stroke="var(--dc-pill-bg)" stroke-width="2"/>
          <line x1="73" y1="116" x2="109" y2="116" stroke="var(--dc-pill-bg)" stroke-width="2"/>
          <line x1="171" y1="64" x2="207" y2="64" stroke="var(--dc-pill-bg)" stroke-width="2"/>
          <line x1="171" y1="90" x2="207" y2="90" stroke="var(--dc-pill-bg)" stroke-width="2"/>
          <line x1="171" y1="116" x2="207" y2="116" stroke="var(--dc-pill-bg)" stroke-width="2"/>
          <circle cx="140" cy="90" r="11" fill="var(--dc-accent)"/>
        </svg>`;
    }
    if (/聚光灯|Spotlight|蔡格尼克|绝望之谷|心理/.test(hay)) {
      return `
        <svg class="dc-art-svg" viewBox="0 0 280 180" fill="none" aria-hidden="true">
          <polygon points="133,22 147,22 206,142 74,142" fill="var(--dc-accent)" fill-opacity="0.24"/>
          <ellipse cx="140" cy="142" rx="66" ry="14" fill="var(--dc-accent)" fill-opacity="0.36"/>
          <circle cx="66" cy="58" r="2.5" fill="var(--dc-ink)" fill-opacity="0.35"/>
          <circle cx="212" cy="52" r="2.5" fill="var(--dc-ink)" fill-opacity="0.35"/>
          <circle cx="222" cy="106" r="2.5" fill="var(--dc-ink)" fill-opacity="0.35"/>
          <circle cx="62" cy="112" r="2.5" fill="var(--dc-ink)" fill-opacity="0.35"/>
          <circle cx="140" cy="142" r="6.5" fill="var(--dc-ink)"/>
        </svg>`;
    }
    return `
      <svg class="dc-art-svg" viewBox="0 0 280 180" fill="none" aria-hidden="true">
        <polygon points="140,30 212,68 68,68" fill="var(--dc-accent)"/>
        <rect x="86" y="80" width="18" height="62" rx="4" fill="var(--dc-ink)" fill-opacity="0.86"/>
        <rect x="131" y="80" width="18" height="62" rx="4" fill="var(--dc-ink)" fill-opacity="0.86"/>
        <rect x="176" y="80" width="18" height="62" rx="4" fill="var(--dc-ink)" fill-opacity="0.86"/>
        <line x1="66" y1="150" x2="214" y2="150" stroke="var(--dc-ink)" stroke-opacity="0.28" stroke-width="2"/>
      </svg>`;
  }

  function splitDeckHeadline(titleZh) {
    const raw = String(titleZh || "").trim();
    for (const sep of ["：", ":"]) {
      const idx = raw.indexOf(sep);
      if (idx > 0) {
        return { main: raw.slice(0, idx).trim(), sub: raw.slice(idx + 1).trim() };
      }
    }
    return { main: raw, sub: "" };
  }

  function extractDeckHook(item) {
    const raw = String(item.hook_zh || "").trim();
    if (!raw) return item.mental_model_formula || "";
    const { sub } = splitDeckHeadline(item.title_zh);
    if (raw.includes("？")) {
      const [qPart, restPart] = raw.split("？", 2);
      if ((sub.includes("？") || sub.includes("?")) && (restPart || "").trim().length >= 10) {
        return restPart.trim();
      }
      return `${qPart.trim()}？`;
    }
    return raw;
  }

  function stopDeckAudioPreview() {
    state.deckPreviewDate = "";
    state.sliceAudioPlayer.pause();
    state.wordAudioPlayer.pause();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    document.querySelectorAll(".dc-audio-preview-btn.playing").forEach((el) => {
      el.classList.remove("playing");
      el.innerHTML = `<span aria-hidden="true">🎧</span><span>试听金句</span>`;
    });
    document.querySelectorAll(".dc-quote-en.is-previewing").forEach((qEl) => {
      qEl.classList.remove("is-previewing");
      qEl.style.removeProperty("--pv-pct");
      qEl.querySelector(".dc-quote-zh-sub")?.classList.add("hidden");
    });
  }

  function toggleDeckAudioPreview(item, triggerEl) {
    if (!item) return;
    haptic("light");
    if (state.deckPreviewDate === item.date) {
      stopDeckAudioPreview();
      return;
    }

    stopAllSecondaryAudio(true);
    stopDeckAudioPreview();
    state.deckPreviewDate = item.date;

    const cardEl =
      triggerEl?.closest(".deck-card") ||
      $("deck-stack")?.querySelector(`.deck-card[data-deck-date="${CSS.escape(item.date)}"]`);
    const btnEl = cardEl?.querySelector(".dc-audio-preview-btn") || triggerEl;
    const quoteEl = cardEl?.querySelector(".dc-quote-en");
    const zhSubEl = quoteEl?.querySelector(".dc-quote-zh-sub");

    if (btnEl && btnEl.classList.contains("dc-audio-preview-btn")) {
      btnEl.classList.add("playing");
      btnEl.innerHTML = `<span class="dc-eq-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span>试听中</span>`;
    }
    if (quoteEl) {
      quoteEl.classList.add("is-previewing");
      quoteEl.style.setProperty("--pv-pct", "4%");
      zhSubEl?.classList.remove("hidden");
    }

    const resetBtn = () => {
      if (state.deckPreviewDate === item.date) {
        stopDeckAudioPreview();
      }
    };

    const pv = item.preview_sent;
    if (pv && Array.isArray(pv.audio_en) && pv.audio_en.length === 2 && pv.audio_en[1] > pv.audio_en[0]) {
      const player = state.sliceAudioPlayer;
      const [s0, s1] = pv.audio_en;
      const spanDur = Math.max(0.2, s1 - s0);
      const srcRel = `audio/${item.date}-en.mp3`;
      const targetHref = new URL(srcRel, window.location.href).href;

      const startSlice = () => {
        try {
          applyPitchPreservation(player);
          player.playbackRate = 1.0;
          player.currentTime = s0;
        } catch (_) {}
        const watch = () => {
          if (player.paused || state.deckPreviewDate !== item.date) return;
          const pct = Math.max(4, Math.min(100, ((player.currentTime - s0) / spanDur) * 100));
          quoteEl?.style.setProperty("--pv-pct", `${pct.toFixed(1)}%`);
          if (player.currentTime >= s1 - 0.02) {
            player.pause();
            resetBtn();
            return;
          }
          requestAnimationFrame(watch);
        };
        player
          .play()
          .then(() => requestAnimationFrame(watch))
          .catch(() => {
            pronounceText(pv.en || item.title_en || "", "us");
            setTimeout(resetBtn, 4500);
          });
      };

      if (player.src !== targetHref) {
        player.pause();
        player.src = srcRel;
        player.onloadedmetadata = () => {
          player.onloadedmetadata = null;
          startSlice();
        };
        player.onerror = () => {
          player.onerror = null;
          pronounceText(pv.en || item.title_en || "", "us");
          setTimeout(resetBtn, 4500);
        };
      } else if (player.readyState >= 1) {
        startSlice();
      } else {
        player.onloadedmetadata = () => {
          player.onloadedmetadata = null;
          startSlice();
        };
      }
      return;
    }

    pronounceText((pv && pv.en) || item.title_en || "", "us");
    setTimeout(resetBtn, 4500);
  }

  function updateDeckMoodCounts() {
    const all = state.manifest || [];
    const unreadCnt = all.filter((it) => !state.checkins[it.date]).length;
    const doneCnt = all.filter((it) => Boolean(state.checkins[it.date])).length;

    document.querySelectorAll(".deck-mood-chip").forEach((chip) => {
      const mood = chip.dataset.mood || "all";
      chip.classList.toggle("active", mood === state.deckMood);
      if (mood === "all") {
        chip.innerHTML = `<span>全部</span><span class="chip-count tabular">${all.length}</span>`;
      } else if (mood === "unread") {
        chip.innerHTML = `<span>待读</span><span class="chip-count tabular">${unreadCnt}</span>`;
      } else if (mood === "done") {
        chip.innerHTML = `<span>已完卷</span><span class="chip-count tabular">${doneCnt}</span>`;
      }
    });
  }

  function rebuildDeckItems(preferFresh = false) {
    const all = state.manifest || [];
    updateDeckMoodCounts();

    const list = all.filter((it) => {
      const cat = it.category || "";
      if (state.deckMood === "unread") return !state.checkins[it.date];
      if (state.deckMood === "done") return Boolean(state.checkins[it.date]);
      if (state.deckMood === "商业") return cat.includes("商业");
      if (state.deckMood === "科技") return cat.includes("科技");
      if (state.deckMood === "人文心理") {
        return cat.includes("哲思") || cat.includes("心理") || cat.includes("沟通") || cat.includes("人文");
      }
      return true;
    });

    if (list.length === 0) {
      state.deckItems = [];
      state.deckCursor = 0;
      return;
    }

    // Prioritize unread & in-progress issues first so fresh discoveries surface naturally
    const unread = list.filter((it) => !state.checkins[it.date]);
    const stamped = list.filter((it) => Boolean(state.checkins[it.date]));
    let ordered = [...unread, ...stamped];

    // If user clicked "翻牌" from inside an article to change mood, surface a different card on top!
    if (preferFresh && state.currentIssue && ordered.length > 1 && ordered[0].date === state.currentIssue.date) {
      ordered = [...ordered.slice(1), ordered[0]];
    }

    state.deckItems = ordered;
    state.deckCursor = 0;
  }

  function buildDeckCardHtml(item, depth) {
    const latestDate = state.manifest[0]?.date || "";
    const palCls = getDeckPaletteClass(item);
    const { main, sub } = splitDeckHeadline(item.title_zh);
    const hookTxt = extractDeckHook(item);
    const stInfo = getIssueStatusInfo(item.date);
    const [, mm, dd] = (item.date || "").split("-");

    let statusBadge = "";
    let statusCls = "";
    if (stInfo.isStamped) {
      statusBadge = "印 · 已完卷";
      statusCls = "status-stamped";
    } else if (stInfo.isReading) {
      statusBadge = stInfo.progressPct >= 88 ? "在读 · 待盖印" : `在读 ${stInfo.progressPct}%`;
      statusCls = "status-reading";
    } else if (item.date === latestDate) {
      statusBadge = "今日新刊";
    } else {
      statusBadge = item.mood_tag || "未读精选";
    }

    const openVerb = stInfo.isStamped ? "重温精读 →" : stInfo.isReading ? "继续精读 →" : "翻开精读 →";
    const readMin = Math.max(3, Math.round((item.word_count_en || 280) / 95));

    const subtasks = [];
    if (stInfo.hasWpm) subtasks.push(`<span class="dc-subtask-pill">测速✓</span>`);
    if (stInfo.hasRetell) subtasks.push(`<span class="dc-subtask-pill">复述✓</span>`);

    const stepsHtml = Array.isArray(item.steps) && item.steps.length
      ? `<div class="dc-steps-list">${item.steps
          .slice(0, 3)
          .map(
            (st, idx) => `
            <div class="dc-step-item">
              <span class="dc-step-num">0${idx + 1}</span>
              <span class="dc-step-txt">${escapeHtml(st.cue_zh || st.step || "")}</span>
            </div>`
          )
          .join("")}</div>`
      : `<p class="dc-step-txt" style="margin-top:10px;">${escapeHtml(hookTxt)}</p>`;

    const progressBarHtml =
      stInfo.progressPct > 0 && !stInfo.isStamped
        ? `<div class="dc-progress-rail" aria-hidden="true"><span style="width:${stInfo.progressPct}%"></span></div>`
        : "";

    const watermarkHtml = stInfo.isStamped
      ? `<div class="dc-seal-watermark" aria-hidden="true"><span>晨读<br/>完卷</span></div>`
      : "";

    return `
      <article class="deck-card ${palCls}" data-depth="${depth}" data-deck-date="${escapeAttr(item.date)}">
        <div class="dc-glare" aria-hidden="true"></div>
        <span class="deck-swipe-badge deck-badge-open">${escapeHtml(openVerb)}</span>
        <span class="deck-swipe-badge deck-badge-pass">↺ 换下一张</span>
        ${watermarkHtml}

        <div class="dc-top">
          <span class="dc-cat-pill">${escapeHtml(item.category || "晨读")}</span>
          <div class="dc-top-right">
            <span class="dc-status-tag ${statusCls}">${escapeHtml(statusBadge)}</span>
            <span class="tabular">${escapeHtml(mm && dd ? `${mm}.${dd}` : item.date)}</span>
          </div>
        </div>

        <div class="dc-hero-row">
          <div class="dc-hero-titles">
            <h3 class="dc-title-main">${escapeHtml(main)}</h3>
            ${sub ? `<p class="dc-title-sub"><span>${escapeHtml(sub)}</span></p>` : ""}
          </div>
          <div class="dc-emblem-mini">
            ${getDeckArtworkSvg(item)}
          </div>
        </div>

        <div class="dc-body">
          ${stepsHtml}
          ${
            item.preview_sent?.en
              ? `<blockquote class="dc-quote-en" data-preview-date="${escapeAttr(item.date)}" title="轻点试听本句英文原声">
                  <p>“${escapeHtml(item.preview_sent.en)}”</p>
                  ${item.preview_sent.zh ? `<p class="dc-quote-zh-sub hidden">${escapeHtml(item.preview_sent.zh)}</p>` : ""}
                  <span class="dc-quote-progress" aria-hidden="true"></span>
                </blockquote>`
              : ""
          }
        </div>

        <div class="dc-foot">
          <button type="button" class="dc-audio-preview-btn" data-preview-date="${escapeAttr(item.date)}">
            <span aria-hidden="true">🎧</span><span>试听金句</span>
          </button>
          <div class="dc-meta-right">
            ${subtasks.length ? `<span class="dc-subtask-dots">${subtasks.join("")}</span>` : ""}
            <span class="dc-meta-min tabular">${readMin} 分钟 · ${item.word_count_en || 280} 词</span>
          </div>
        </div>
        ${progressBarHtml}
      </article>
    `;
  }

  function syncDeckChromeForActiveCard() {
    const total = state.deckItems.length;
    const controlsEl = $("deck-controls");
    const openLabelEl = $("deck-open-label");

    if (total === 0) {
      if ($("deck-counter")) $("deck-counter").textContent = "0 / 0";
      controlsEl?.classList.add("is-empty");
      if (openLabelEl) openLabelEl.textContent = "翻开这篇";
      return;
    }

    controlsEl?.classList.remove("is-empty");
    state.deckCursor = ((state.deckCursor % total) + total) % total;
    if ($("deck-counter")) {
      $("deck-counter").textContent = `${state.deckCursor + 1} / ${total}`;
    }

    const activeItem = state.deckItems[state.deckCursor];
    if (activeItem && openLabelEl) {
      const stInfo = getIssueStatusInfo(activeItem.date);
      openLabelEl.textContent = stInfo.isStamped ? "重温这篇" : stInfo.isReading ? "继续精读" : "翻开这篇";
    }
    // Prefetch active & next card JSON in background so tapping "翻开这篇" opens with 0ms network wait
    if (activeItem) {
      prefetchIssueJson(activeItem.date);
    }
    if (total > 1) {
      const nextItem = state.deckItems[(state.deckCursor + 1) % total];
      if (nextItem) prefetchIssueJson(nextItem.date);
    }
  }

  function renderDeckStack(animateDeal = false) {
    const stackEl = $("deck-stack");
    if (!stackEl) return;
    stopDeckAudioPreview();
    updateDeckMoodCounts();

    const total = state.deckItems.length;
    syncDeckChromeForActiveCard();

    if (total === 0) {
      const isUnreadEmpty = state.deckMood === "unread";
      const isDoneEmpty = state.deckMood === "done";
      stackEl.classList.remove("dealing", "shuffling");
      stackEl.innerHTML = `
        <div class="deck-empty-card">
          <div class="deck-empty-seal">${isUnreadEmpty ? "完卷" : "待启"}</div>
          <h3 class="deck-empty-title">${
            isUnreadEmpty ? "当前期刊已全部完卷！" : isDoneEmpty ? "还没有已完卷记录" : "该分类暂无期刊"
          }</h3>
          <p class="deck-empty-desc">${
            isUnreadEmpty
              ? "所有精选晨读都已盖上完卷印。可以随机抽一篇重温语感，或回顾金句表达。"
              : isDoneEmpty
                ? "读完任意一篇正文并点击文末「完成今日晨读」盖印，就会收录在这里。"
                : "切换上方其他心情标签看看吧。"
          }</p>
          <button type="button" class="deck-empty-btn" data-empty-action="${isUnreadEmpty ? "shuffle-all" : "go-unread"}">
            ${isUnreadEmpty ? "🎲 随机重温一篇" : "去挑一篇待读 →"}
          </button>
        </div>
      `;
      return;
    }

    const visibleDepth = Math.min(3, total);
    const cardsHtml = [];
    for (let d = visibleDepth - 1; d >= 0; d--) {
      const item = state.deckItems[(state.deckCursor + d) % total];
      cardsHtml.push(buildDeckCardHtml(item, d));
    }

    stackEl.classList.remove("dealing");
    stackEl.innerHTML = cardsHtml.join("");

    if (animateDeal) {
      void stackEl.offsetWidth;
      stackEl.classList.add("dealing");
      setTimeout(() => stackEl.classList.remove("dealing"), 540);
    }

    const frontCard = stackEl.querySelector('.deck-card[data-depth="0"]');
    if (frontCard) {
      bindFrontCardInteractive(frontCard);
    }
  }

  function bindFrontCardInteractive(cardEl) {
    if (!cardEl || cardEl.dataset.boundInteractive === "1") return;
    cardEl.dataset.boundInteractive = "1";

    let activePtr = false;
    let isDragging = false;
    let pointerId = -1;
    let startX = 0;
    let startY = 0;
    let startTs = 0;
    let lastMoveX = 0;
    let lastMoveTs = 0;
    let velocityX = 0;
    let dx = 0;
    let dy = 0;
    let grabLeverage = 1;
    let dragRaf = 0;

    const DRAG_DEADZONE = 10;
    const TAP_MAX_DIST = 14;
    const TAP_MAX_MS = 380;

    const glareEl = cardEl.querySelector(".dc-glare");
    const emblemEl = cardEl.querySelector(".dc-emblem-mini");
    const passBadge = cardEl.querySelector(".deck-badge-pass");
    const openBadge = cardEl.querySelector(".deck-badge-open");

    const resetGlareAndParallax = () => {
      if (glareEl) {
        glareEl.style.opacity = "0";
        glareEl.style.transform = "translate3d(0, 0, 0)";
      }
      if (emblemEl) {
        emblemEl.style.transform = "translate3d(0, 0, 0)";
      }
    };

    // Desktop Fine-Pointer 3D Holographic Tilt & Foil Sheen
    cardEl.addEventListener("pointermove", (ev) => {
      if (activePtr || state.deckAnimating || ev.pointerType !== "mouse") return;
      if (cardEl.dataset.depth !== "0") return;
      cancelAnimationFrame(state.deckTiltRaf);
      state.deckTiltRaf = requestAnimationFrame(() => {
        if (activePtr || state.deckAnimating || cardEl.dataset.depth !== "0") return;
        const rect = cardEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = ((ev.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((ev.clientY - rect.top) / rect.height - 0.5) * 2;
        const rotY = nx * 6.2;
        const rotX = -ny * 5.2;
        cardEl.classList.add("tilting");
        cardEl.style.transform = `translate3d(0, -2px, 8px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
        if (glareEl) {
          glareEl.style.opacity = "1";
          glareEl.style.transform = `translate3d(${(-nx * 22).toFixed(1)}%, ${(-ny * 22).toFixed(1)}%, 0)`;
        }
        if (emblemEl) {
          emblemEl.style.transform = `translate3d(${(nx * 5.5).toFixed(1)}px, ${(ny * 4.5).toFixed(1)}px, 0)`;
        }
      });
    });

    cardEl.addEventListener("pointerleave", (ev) => {
      if (activePtr || ev.pointerType !== "mouse") return;
      cancelAnimationFrame(state.deckTiltRaf);
      cardEl.classList.remove("tilting");
      if (!state.deckAnimating && cardEl.dataset.depth === "0") {
        cardEl.style.transform = "";
      }
      resetGlareAndParallax();
    });

    // Prevent native HTML5 drag-and-drop from hijacking card swipes on text/SVG
    cardEl.addEventListener("dragstart", (ev) => ev.preventDefault());

    // Touch & Pointer Swipe + Crisp Tap Disambiguation
    let startedOnControl = false;

    cardEl.addEventListener("pointerdown", (ev) => {
      if (state.deckAnimating || cardEl.dataset.depth !== "0") return;
      if (ev.button && ev.button !== 0) return;
      const targetEl = ev.target instanceof Element ? ev.target : ev.target?.parentElement;
      startedOnControl = Boolean(targetEl?.closest("button, a, [data-preview-date]"));

      activePtr = true;
      isDragging = false;
      pointerId = ev.pointerId;
      startX = ev.clientX;
      startY = ev.clientY;
      startTs = performance.now();
      lastMoveX = ev.clientX;
      lastMoveTs = startTs;
      velocityX = 0;
      dx = 0;
      dy = 0;

      const rect = cardEl.getBoundingClientRect();
      const relY = rect.height ? (ev.clientY - rect.top) / rect.height : 0.35;
      // Grabbing upper half vs lower half gives natural physical card torque
      grabLeverage = relY > 0.58 ? -0.68 : 1;

      cardEl.classList.remove("tilting");
      if (!startedOnControl) {
        cardEl.classList.add("tap-armed");
      }
    });

    cardEl.addEventListener("pointermove", (ev) => {
      if (!activePtr || ev.pointerId !== pointerId) return;
      const now = performance.now();
      const rawDx = ev.clientX - startX;
      const rawDy = ev.clientY - startY;
      const dt = Math.max(1, now - lastMoveTs);
      const instVx = (ev.clientX - lastMoveX) / dt;
      velocityX = velocityX * 0.55 + instVx * 0.45;
      lastMoveX = ev.clientX;
      lastMoveTs = now;
      dx = rawDx;
      dy = rawDy;

      if (!isDragging) {
        if (Math.hypot(dx, dy) < DRAG_DEADZONE) return;
        isDragging = true;
        cardEl.classList.remove("tap-armed");
        cardEl.classList.add("dragging");
        $("deck-stack")?.querySelector('.deck-card[data-depth="1"]')?.classList.add("dragging");
        try {
          cardEl.setPointerCapture(pointerId);
        } catch (_) {}
      }

      cancelAnimationFrame(dragRaf);
      dragRaf = requestAnimationFrame(() => {
        if (!activePtr || !isDragging) return;
        const nextCard = $("deck-stack")?.querySelector('.deck-card[data-depth="1"]');
        const rotZ = dx * 0.052 * grabLeverage;
        const rotY = Math.max(-14, Math.min(14, dx * 0.045));
        cardEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${(dy * 0.24).toFixed(1)}px, 12px) rotateZ(${rotZ.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;

        if (glareEl) {
          glareEl.style.opacity = Math.min(1, Math.abs(dx) / 95).toFixed(2);
          glareEl.style.transform = `translate3d(${Math.max(-28, Math.min(28, -dx * 0.14)).toFixed(1)}%, 0, 0)`;
        }
        if (emblemEl) {
          emblemEl.style.transform = `translate3d(${Math.max(-8, Math.min(8, dx * 0.045)).toFixed(1)}px, 0, 0)`;
        }
        if (passBadge) {
          const pPass = dx < -18 ? Math.min(1, (-dx - 18) / 62) : 0;
          passBadge.style.opacity = pPass.toFixed(2);
          passBadge.style.transform = `rotate(7deg) scale(${(0.88 + 0.12 * pPass).toFixed(3)})`;
        }
        if (openBadge) {
          const pOpen = dx > 18 ? Math.min(1, (dx - 18) / 62) : 0;
          openBadge.style.opacity = pOpen.toFixed(2);
          openBadge.style.transform = `rotate(-7deg) scale(${(0.88 + 0.12 * pOpen).toFixed(3)})`;
        }
        if (nextCard) {
          const p = Math.min(1, Math.abs(dx) / 118);
          const sc = 0.946 + 0.054 * p;
          const ty = 14 * (1 - p);
          const tz = -24 * (1 - p);
          const r2 = 2.1 * (1 - p);
          nextCard.style.transform = `translate3d(0, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) scale(${sc.toFixed(3)}) rotate(${r2.toFixed(2)}deg)`;
          nextCard.style.opacity = (0.94 + 0.06 * p).toFixed(2);
        }
      });
    });

    const finishPointer = (ev, cancelled = false) => {
      if (!activePtr || (ev && ev.pointerId !== undefined && ev.pointerId !== pointerId)) return;
      activePtr = false;
      cancelAnimationFrame(dragRaf);

      const nextCard = $("deck-stack")?.querySelector('.deck-card[data-depth="1"]');
      cardEl.classList.remove("tap-armed", "dragging");
      nextCard?.classList.remove("dragging");
      if (isDragging) {
        state.deckSuppressClickUntil = performance.now() + 450;
        try {
          cardEl.releasePointerCapture(pointerId);
        } catch (_) {}
      }

      const elapsed = performance.now() - startTs;
      const dist = Math.hypot(dx, dy);

      if (cancelled) {
        cardEl.style.transform = "";
        if (passBadge) passBadge.style.opacity = "0";
        if (openBadge) openBadge.style.opacity = "0";
        if (nextCard) {
          nextCard.style.transform = "";
          nextCard.style.opacity = "";
        }
        resetGlareAndParallax();
        return;
      }

      // 1. Clean Tap anywhere on card body (outside preview/control) -> Unfold & enter reading!
      const upTarget = ev?.target instanceof Element ? ev.target : ev?.target?.parentElement;
      const endedOnControl = startedOnControl || Boolean(upTarget?.closest("button, a, [data-preview-date]"));
      if (!isDragging && dist <= TAP_MAX_DIST && elapsed <= TAP_MAX_MS) {
        cardEl.style.transform = "";
        resetGlareAndParallax();
        if (!endedOnControl) {
          unfoldAndOpenActiveDeckIssue();
        }
        return;
      }

      // 2. Swipe or Fast Flick Left -> Pass to next card
      if (dx < -74 || (dx < -34 && velocityX < -0.42)) {
        resetGlareAndParallax();
        flyOutDeckCard("left", velocityX);
        return;
      }

      // 3. Swipe or Fast Flick Right -> Open issue
      if (dx > 74 || (dx > 34 && velocityX > 0.42)) {
        resetGlareAndParallax();
        flyOutDeckCard("right", velocityX);
        return;
      }

      // 4. Elastic Spring Snap-Back
      cardEl.style.transform = "";
      if (passBadge) passBadge.style.opacity = "0";
      if (openBadge) openBadge.style.opacity = "0";
      if (nextCard) {
        nextCard.style.transform = "";
        nextCard.style.opacity = "";
      }
      resetGlareAndParallax();
    };

    cardEl.addEventListener("pointerup", (ev) => finishPointer(ev, false));
    cardEl.addEventListener("pointercancel", (ev) => finishPointer(ev, true));
  }

  function flyOutDeckCard(direction, flickVelocity = 0) {
    if (state.deckAnimating || state.deckItems.length === 0) return;
    const stackEl = $("deck-stack");
    const frontCard = stackEl?.querySelector('.deck-card[data-depth="0"]');
    if (!frontCard) return;

    stopDeckAudioPreview();
    frontCard.classList.remove("dragging", "tilting", "tap-armed");

    if (direction === "right") {
      haptic("success");
      state.deckAnimating = true;
      const openBadge = frontCard.querySelector(".deck-badge-open");
      if (openBadge) openBadge.style.opacity = "1";
      const throwX = Math.min(155, 122 + Math.abs(flickVelocity) * 18);
      frontCard.style.transform = `translate3d(${throwX.toFixed(0)}%, -16px, 24px) rotate(14deg)`;
      frontCard.style.opacity = "0";
      setTimeout(async () => {
        await openActiveDeckIssue();
        state.deckAnimating = false;
      }, 200);
      return;
    }

    haptic("selection");
    const total = state.deckItems.length;
    if (total <= 1) {
      frontCard.style.transform = "";
      showToast("当前筛选下只有这一张牌");
      return;
    }

    state.deckAnimating = true;
    const passBadge = frontCard.querySelector(".deck-badge-pass");
    if (passBadge) passBadge.style.opacity = "1";

    // Zero-Jank In-Place DOM Promotion (No innerHTML rebuild!)
    state.deckCursor = (state.deckCursor + 1) % total;
    syncDeckChromeForActiveCard();

    const card1 = stackEl.querySelector('.deck-card[data-depth="1"]');
    const card2 = stackEl.querySelector('.deck-card[data-depth="2"]');

    frontCard.removeAttribute("data-depth");
    frontCard.style.zIndex = "9";
    frontCard.style.pointerEvents = "none";
    const throwLeft = Math.min(155, 124 + Math.abs(flickVelocity) * 18);
    frontCard.style.transform = `translate3d(-${throwLeft.toFixed(0)}%, 20px, 16px) rotate(-15deg)`;
    frontCard.style.opacity = "0";

    if (card1) {
      card1.classList.remove("dragging");
      card1.style.transform = "";
      card1.style.opacity = "";
      card1.dataset.depth = "0";
    }
    if (card2) {
      card2.style.transform = "";
      card2.style.opacity = "";
      card2.dataset.depth = "1";
    }

    // Append incoming bottom card at depth 3 -> transition smoothly to depth 2
    if (total >= 3) {
      const incomingItem = state.deckItems[(state.deckCursor + 2) % total];
      const tempWrap = document.createElement("div");
      tempWrap.innerHTML = buildDeckCardHtml(incomingItem, 3).trim();
      const incomingCard = tempWrap.firstElementChild;
      if (incomingCard) {
        stackEl.insertBefore(incomingCard, stackEl.firstChild);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            incomingCard.dataset.depth = "2";
          });
        });
      }
    }

    setTimeout(() => {
      frontCard.remove();
      const newFront = stackEl.querySelector('.deck-card[data-depth="0"]');
      if (newFront) bindFrontCardInteractive(newFront);
      state.deckAnimating = false;
    }, 250);
  }

  function stepPrevDeckCard() {
    if (state.deckAnimating || state.deckItems.length === 0) return;
    const total = state.deckItems.length;
    if (total <= 1) {
      showToast("当前筛选下只有这一张牌");
      return;
    }

    haptic("selection");
    stopDeckAudioPreview();
    state.deckAnimating = true;

    const stackEl = $("deck-stack");
    state.deckCursor = ((state.deckCursor - 1) % total + total) % total;
    syncDeckChromeForActiveCard();

    const prevItem = state.deckItems[state.deckCursor];
    const tempWrap = document.createElement("div");
    tempWrap.innerHTML = buildDeckCardHtml(prevItem, 0).trim();
    const returningCard = tempWrap.firstElementChild;
    if (!returningCard || !stackEl) {
      state.deckAnimating = false;
      renderDeckStack(false);
      return;
    }

    const old0 = stackEl.querySelector('.deck-card[data-depth="0"]');
    const old1 = stackEl.querySelector('.deck-card[data-depth="1"]');
    const old2 = stackEl.querySelector('.deck-card[data-depth="2"]');

    if (old2) {
      old2.dataset.depth = "3";
      setTimeout(() => old2.remove(), 240);
    }
    if (old1) old1.dataset.depth = "2";
    if (old0) {
      old0.classList.remove("tilting", "dragging", "tap-armed");
      old0.style.transform = "";
      old0.dataset.depth = "1";
    }

    returningCard.style.transition = "none";
    returningCard.style.transform = "translate3d(-115%, -14px, 24px) rotate(-12deg)";
    returningCard.style.opacity = "0";
    stackEl.appendChild(returningCard);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        returningCard.style.transition = "";
        returningCard.style.transform = "";
        returningCard.style.opacity = "1";
      });
    });

    setTimeout(() => {
      bindFrontCardInteractive(returningCard);
      state.deckAnimating = false;
    }, 260);
  }

  function shuffleDeckRandom() {
    if (state.deckAnimating) return;
    if (state.deckItems.length <= 1) {
      if ((state.manifest || []).length > 1 && state.deckMood !== "all") {
        state.deckMood = "all";
        rebuildDeckItems(true);
      } else {
        showToast("当前分类只有这一张牌");
        return;
      }
    }

    const stackEl = $("deck-stack");
    haptic("medium");
    playCardShuffleRustle();
    stopDeckAudioPreview();
    state.deckAnimating = true;
    stackEl?.classList.add("shuffling");

    // Prefer unread cards when available so random draw feels rewarding, while still rotating
    const candidates = [];
    state.deckItems.forEach((it, idx) => {
      if (idx !== state.deckCursor) candidates.push({ it, idx });
    });
    const unreadPool = candidates.filter((c) => !state.checkins[c.it.date]);
    const pool = unreadPool.length > 0 && Math.random() < 0.78 ? unreadPool : candidates;
    const chosen = pool[Math.floor(Math.random() * pool.length)];

    setTimeout(() => {
      stackEl?.classList.remove("shuffling");
      if (chosen) state.deckCursor = chosen.idx;
      requestAnimationFrame(() => {
        renderDeckStack(true);
        const topCard = stackEl?.querySelector('.deck-card[data-depth="0"]');
        topCard?.classList.add("just-drawn");
        state.deckAnimating = false;
        const titleShort = chosen ? splitDeckHeadline(chosen.it.title_zh).main : "";
        showToast(titleShort ? `🎲 抽中《${titleShort}》` : "已为你随机抽出一张");
      });
    }, 185);
  }

  async function unfoldAndOpenActiveDeckIssue() {
    if (state.deckAnimating || state.deckItems.length === 0) return;
    const item = state.deckItems[state.deckCursor];
    if (item) prefetchIssueJson(item.date);
    const frontCard = $("deck-stack")?.querySelector('.deck-card[data-depth="0"]');
    haptic("success");
    state.deckAnimating = true;
    if (frontCard) {
      frontCard.classList.add("unfolding");
    }
    setTimeout(async () => {
      await openActiveDeckIssue();
      state.deckAnimating = false;
    }, 145);
  }

  async function openActiveDeckIssue() {
    const item = state.deckItems[state.deckCursor];
    if (!item) return;
    stopDeckAudioPreview();

    const shortTitle = splitDeckHeadline(item.title_zh).main;
    const stInfo = getIssueStatusInfo(item.date);
    const isSameIssue = Boolean(state.currentIssue && state.currentIssue.date === item.date);

    let prefetchedIssue = null;
    if (!isSameIssue) {
      try {
        prefetchedIssue = await fetchIssueJson(item.date);
      } catch (err) {
        console.warn("Failed to load issue from deck:", err);
        const frontCard = $("deck-stack")?.querySelector('.deck-card[data-depth="0"]');
        if (frontCard) {
          frontCard.classList.remove("unfolding");
          frontCard.style.transform = "";
          frontCard.style.opacity = "1";
        }
        showToast("网络暂时不可用，请检查连接后重试");
        return;
      }
    }

    // Close the deck overlay first so GPU finishes fade-out cleanly before heavy article DOM swap
    closeDeckModal();
    window.scrollTo(0, 0);

    requestAnimationFrame(() => {
      if (!isSameIssue && prefetchedIssue) {
        const url = new URL(window.location.href);
        url.searchParams.set("date", item.date);
        window.history.replaceState({}, "", url);
        renderIssue(prefetchedIssue);
      }

      const container = $("issue-container");
      if (container) {
        container.classList.remove("issue-entering");
        requestAnimationFrame(() => {
          container.classList.add("issue-entering");
          setTimeout(() => container.classList.remove("issue-entering"), 380);
        });
      }

      if (isSameIssue) {
        showToast(`正在精读《${shortTitle}》`);
      } else if (stInfo.isStamped) {
        showToast(`重温《${shortTitle}》`);
      } else if (stInfo.isReading) {
        showToast(`继续精读《${shortTitle}》`);
      } else {
        showToast(`已翻开《${shortTitle}》`);
      }
    });
  }

  function openDeckModal(preferFresh = true) {
    if (!state.manifest || state.manifest.length === 0) return;
    haptic("light");
    clearTimeout(state.issueDwellTimer);
    closeSideSheets();
    closeWordSheet();
    closeFinisherModal();
    setSpeedPopoverOpen(false);
    $("aa-popover")?.classList.add("hidden");

    state.deckOpen = true;
    state.deckAnimating = false;
    rebuildDeckItems(preferFresh);
    renderDeckStack(true);

    $("deck-backdrop")?.classList.add("open");
    $("deck-modal")?.classList.add("open");
    $("deck-modal")?.setAttribute("aria-hidden", "false");
    syncOverlayLock();
  }

  function closeDeckModal() {
    if (!state.deckOpen) return;
    state.deckOpen = false;
    state.deckAnimating = false;
    stopDeckAudioPreview();
    $("deck-backdrop")?.classList.remove("open");
    $("deck-modal")?.classList.remove("open");
    $("deck-modal")?.setAttribute("aria-hidden", "true");
    syncOverlayLock();
    armIssueDwellTracker();
  }

  function initDeckEvents() {
    $("btn-open-deck")?.addEventListener("click", () => openDeckModal(true));
    $("btn-close-deck")?.addEventListener("click", closeDeckModal);
    $("deck-backdrop")?.addEventListener("click", closeDeckModal);

    // Fix: clicking outside cards/controls on the full-screen modal wrapper also closes cleanly
    $("deck-modal")?.addEventListener("click", (ev) => {
      if (ev.target === $("deck-modal") || ev.target === $("deck-stage")) {
        closeDeckModal();
      }
    });

    $("btn-deck-prev")?.addEventListener("click", () => stepPrevDeckCard());
    $("btn-deck-next")?.addEventListener("click", () => flyOutDeckCard("left"));
    $("btn-deck-pass")?.addEventListener("click", () => flyOutDeckCard("left"));
    $("btn-deck-open")?.addEventListener("click", () => unfoldAndOpenActiveDeckIssue());
    $("btn-deck-random")?.addEventListener("click", () => shuffleDeckRandom());

    document.querySelectorAll(".deck-mood-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        haptic("selection");
        state.deckMood = chip.dataset.mood || "all";
        rebuildDeckItems(false);
        renderDeckStack(true);
      });
    });

    $("deck-stack")?.addEventListener("click", (ev) => {
      if (performance.now() < (state.deckSuppressClickUntil || 0)) {
        ev.preventDefault();
        ev.stopPropagation();
        return;
      }
      const emptyBtn = ev.target.closest("[data-empty-action]");
      if (emptyBtn) {
        const act = emptyBtn.dataset.emptyAction;
        if (act === "shuffle-all") {
          state.deckMood = "all";
          rebuildDeckItems(true);
          renderDeckStack(false);
          shuffleDeckRandom();
        } else {
          state.deckMood = (state.manifest || []).some((it) => !state.checkins[it.date]) ? "unread" : "all";
          rebuildDeckItems(false);
          renderDeckStack(true);
        }
        return;
      }

      const pvBtn = ev.target.closest("[data-preview-date]");
      if (pvBtn) {
        ev.stopPropagation();
        const item = state.deckItems.find((it) => it.date === pvBtn.dataset.previewDate);
        if (item) toggleDeckAudioPreview(item, pvBtn);
      }
    });
  }

  // ── Learning Tracks & Historical Curriculum ─────────────────
  function hydrateTracks(rawTracks) {
    const manifestMap = new Map((state.manifest || []).map((m) => [m.date, m]));
    const hydrated = (Array.isArray(rawTracks) ? rawTracks : []).map((trk) => {
      const seen = new Set();
      const items = [];
      (trk.dates || []).forEach((dt) => {
        const m = manifestMap.get(dt);
        if (m && !seen.has(dt)) {
          seen.add(dt);
          items.push(m);
        }
      });
      // Future-proof: automatically append newly published issues of the same category
      if (trk.category) {
        const extras = (state.manifest || [])
          .filter((m) => m.category === trk.category && !seen.has(m.date))
          .sort((a, b) => (a.date || "").localeCompare(b.date || ""));
        extras.forEach((m) => {
          seen.add(m.date);
          items.push(m);
        });
      }
      return {
        ...trk,
        items
      };
    });
    state.tracks = hydrated.filter((t) => t.items.length > 0);
  }

  function getTrackById(trackId) {
    if (!trackId) return null;
    return (state.tracks || []).find((t) => t.id === trackId) || null;
  }

  function getTrackStats(track) {
    const items = track?.items || [];
    const doneCount = items.filter((it) => Boolean(state.checkins[it.date])).length;
    const firstUnreadIdx = items.findIndex((it) => !state.checkins[it.date]);
    const nextIdx = firstUnreadIdx >= 0 ? firstUnreadIdx : 0;
    return {
      total: items.length,
      doneCount,
      pct: items.length ? Math.round((doneCount / items.length) * 100) : 0,
      isCompleted: items.length > 0 && doneCount >= items.length,
      nextIdx,
      nextItem: items[nextIdx] || null
    };
  }

  function getActiveTrackContext(dateStr) {
    const track = getTrackById(state.activeTrackId);
    if (!track || !dateStr) return null;
    const index = track.items.findIndex((it) => it.date === dateStr);
    if (index < 0) return null;
    const stats = getTrackStats(track);
    return {
      track,
      items: track.items,
      index,
      prevItem: index > 0 ? track.items[index - 1] : null,
      nextItem: index < track.items.length - 1 ? track.items[index + 1] : null,
      ...stats
    };
  }

  function setActiveTrack(trackId, { silent = false } = {}) {
    state.activeTrackId = trackId || "";
    try {
      if (state.activeTrackId) {
        localStorage.setItem("cadence_active_track_v1", state.activeTrackId);
      } else {
        localStorage.removeItem("cadence_active_track_v1");
      }
    } catch (_) {}
    renderLearningJourneyUI();
    renderArchiveTracks();
    if (!silent && !state.activeTrackId) {
      showToast("已切回全库按日期连播");
    }
  }

  function setArchiveView(view) {
    const nextView = view === "tracks" ? "tracks" : "date";
    state.archiveView = nextView;
    try {
      localStorage.setItem("cadence_archive_view_v1", nextView);
    } catch (_) {}
    document.querySelectorAll("[data-archive-view]").forEach((btn) => {
      const isAct = btn.dataset.archiveView === nextView;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-selected", isAct ? "true" : "false");
    });
    const isTracks = nextView === "tracks";
    $("archive-date-controls")?.classList.toggle("hidden", isTracks);
    $("archive-list")?.classList.toggle("hidden", isTracks);
    $("archive-tracks-list")?.classList.toggle("hidden", !isTracks);
    if (isTracks) {
      renderArchiveTracks();
    } else {
      renderArchiveList();
    }
  }

  function renderArchiveTracks() {
    const container = $("archive-tracks-list");
    if (!container) return;
    if (!state.tracks || state.tracks.length === 0) {
      container.innerHTML = `<p style="color:var(--ink-tertiary);font-size:13px;padding:12px 4px;">暂无专题路径配置。</p>`;
      return;
    }

    const curDate = state.currentIssue?.date || "";
    const totalIssues = (state.manifest || []).length;
    const enriched = state.tracks.map((trk, origIdx) => ({
      trk,
      origIdx,
      st: getTrackStats(trk)
    }));
    const completedCount = enriched.filter((e) => e.st.isCompleted).length;
    // Keep incomplete tracks first (preserving curated order), sink completed tracks softly below
    const ordered = [...enriched].sort((a, b) => {
      if (a.st.isCompleted !== b.st.isCompleted) return a.st.isCompleted ? 1 : -1;
      return a.origIdx - b.origIdx;
    });
    const firstIncompleteId = ordered.find((e) => !e.st.isCompleted)?.trk.id || "";

    const overviewHtml = `
      <div class="tracks-overview-strip">
        <span class="tracks-overview-kicker tabular">${state.tracks.length} 条专题路径${completedCount > 0 ? ` · 已通关 ${completedCount} 条` : ""} · 共 ${totalIssues} 期</span>
        <span class="tracks-overview-note">选一条专题按课表连读，播完自动续播下一课</span>
      </div>
    `;

    const cardsHtml = ordered
      .map(({ trk, st }) => {
        const isActiveTrack = state.activeTrackId === trk.id;
        const hasCurrent = trk.items.some((it) => it.date === curDate);
        const isOpen =
          typeof state.expandedTrackIds[trk.id] === "boolean"
            ? state.expandedTrackIds[trk.id]
            : !st.isCompleted && (isActiveTrack || (!state.activeTrackId && trk.id === firstIncompleteId));

        const ctaLabel = st.isCompleted
          ? "重温第 1 课"
          : st.doneCount > 0
            ? `继续第 ${st.nextIdx + 1} 课`
            : "开启此专题";

        const lessonsHtml = trk.items
          .map((item, idx) => {
            const isCurr = curDate === item.date;
            const info = getIssueStatusInfo(item.date);
            const mainTitle = (item.title_zh || "").split("：")[0].split(":")[0].trim();
            const modelName = cleanModelTitle(item.mental_model_name || "");
            const badge = info.isStamped
              ? `<span class="track-lesson-state is-done" aria-label="已完卷">✓</span>`
              : isCurr
                ? `<span class="track-lesson-state is-curr" aria-label="当前阅读">●</span>`
                : `<span class="track-lesson-state tabular">${String(idx + 1).padStart(2, "0")}</span>`;
            return `
              <button type="button" class="track-lesson-row ${isCurr ? "current" : ""} ${info.isStamped ? "is-done" : ""}" data-track-id="${escapeAttr(trk.id)}" data-track-lesson="${escapeAttr(item.date)}">
                ${badge}
                <span class="track-lesson-body">
                  <span class="track-lesson-title">${escapeHtml(mainTitle)}</span>
                  ${modelName ? `<span class="track-lesson-model">${escapeHtml(modelName)}</span>` : ""}
                </span>
                <span class="track-lesson-arrow" aria-hidden="true">›</span>
              </button>
            `;
          })
          .join("");

        return `
          <details class="track-card ${trk.featured ? "is-featured" : ""} ${isActiveTrack ? "is-active" : ""} ${st.isCompleted ? "is-completed" : ""}" data-track-card="${escapeAttr(trk.id)}" ${isOpen ? "open" : ""} style="--track-accent:${escapeAttr(trk.accent || "#c04c36")}">
            <summary class="track-card-summary">
              <div class="track-card-top">
                <span class="track-badge"><span class="track-badge-dot" aria-hidden="true"></span>${escapeHtml(trk.badge || "专题")}</span>
                <span class="track-progress-text tabular">
                  ${st.isCompleted ? `<span class="track-complete-pill">已通关</span>` : `${st.doneCount} / ${st.total} 课`}
                </span>
              </div>
              <div class="track-card-title">${escapeHtml(trk.title)}</div>
              <p class="track-card-sub">${escapeHtml(trk.subtitle || "")}</p>
              <div class="track-card-foot">
                <div class="track-bar" aria-hidden="true"><span style="width:${st.pct}%"></span></div>
                <span class="track-expand-hint">
                  <span>${hasCurrent ? "本篇在此" : "课表"}</span>
                  <svg class="track-expand-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
                </span>
              </div>
            </summary>
            <div class="track-card-drawer">
              <div class="track-card-cta-row">
                <button type="button" class="track-start-btn" data-start-track="${escapeAttr(trk.id)}">
                  ${escapeHtml(ctaLabel)}
                </button>
                ${isActiveTrack ? `<span class="track-active-tag">● 连播中</span>` : `<span class="track-count-note tabular">共 ${st.total} 篇</span>`}
              </div>
              <div class="track-lessons-list">${lessonsHtml}</div>
            </div>
          </details>
        `;
      })
      .join("");

    container.innerHTML = overviewHtml + cardsHtml;

    container.querySelectorAll(".track-card").forEach((det) => {
      det.addEventListener("toggle", () => {
        if (det.dataset.trackCard) {
          state.expandedTrackIds[det.dataset.trackCard] = det.open;
        }
      });
    });
  }

  function renderLearningJourneyUI() {
    const totalIssues = (state.manifest || []).length;
    const stampedCount = Object.keys(state.checkins || {}).length;
    const curDate = state.currentIssue?.date || "";

    // 1. New-User 7-Day Starter Banner
    const starterEl = $("starter-welcome-banner");
    if (starterEl) {
      const starterTrack = getTrackById("starter-7");
      const shouldShowStarter =
        Boolean(starterTrack) &&
        stampedCount === 0 &&
        !state.starterDismissed &&
        !state.activeTrackId &&
        totalIssues >= 5;
      starterEl.classList.toggle("hidden", !shouldShowStarter);
      if (starterTrack && shouldShowStarter) {
        const metaEl = $("starter-banner-meta");
        if (metaEl) {
          metaEl.textContent = `${starterTrack.items.length} 天 · ${starterTrack.items.length} 个思维模型`;
        }
        const txtEl = $("starter-banner-text");
        if (txtEl && totalIssues > 0) {
          txtEl.textContent = `已从 ${totalIssues} 期中精选 ${starterTrack.items.length} 篇高密度入门课，覆盖行动、表达与决策，每篇只需 5 分钟。`;
        }
        const chipsEl = $("starter-banner-chips");
        if (chipsEl) {
          const previewItems = starterTrack.items.slice(0, 3);
          const restCount = Math.max(0, starterTrack.items.length - previewItems.length);
          chipsEl.innerHTML =
            previewItems
              .map((it, i) => {
                const shortTitle = (it.title_zh || "").split("：")[0].split(":")[0].trim();
                return `<span class="starter-preview-chip"><em class="tabular">D${i + 1}</em>${escapeHtml(shortTitle)}</span>`;
              })
              .join("") +
            (restCount > 0 ? `<span class="starter-preview-chip is-more tabular">+${restCount} 课</span>` : "");
        }
      }
    }

    // 2. Active Track Context Strip
    const activeBanner = $("active-track-banner");
    const activeCtx = getActiveTrackContext(curDate);
    const activeStats = activeCtx ? getTrackStats(activeCtx.track) : null;
    if (activeBanner) {
      if (activeCtx && activeStats) {
        activeBanner.classList.remove("hidden");
        activeBanner.classList.toggle("is-completed", activeStats.isCompleted);
        activeBanner.style.setProperty("--track-accent", activeCtx.track.accent || "#c04c36");
        $("active-track-title").textContent = activeCtx.track.title;
        $("active-track-step").textContent = activeStats.isCompleted
          ? "已通关"
          : `第 ${activeCtx.index + 1} / ${activeCtx.total} 课`;
        const nextBtn = $("btn-active-track-next");
        if (nextBtn) {
          if (activeStats.isCompleted) {
            nextBtn.textContent = "换一条专题 ›";
            nextBtn.dataset.jumpDate = "";
            nextBtn.dataset.action = "pick-next-track";
            nextBtn.classList.remove("hidden");
          } else if (activeCtx.nextItem) {
            nextBtn.textContent = "下一课 ›";
            nextBtn.dataset.jumpDate = activeCtx.nextItem.date;
            nextBtn.dataset.action = "jump";
            nextBtn.classList.remove("hidden");
          } else if (activeStats.nextItem && activeStats.nextItem.date !== curDate) {
            nextBtn.textContent = `补第 ${activeStats.nextIdx + 1} 课 ›`;
            nextBtn.dataset.jumpDate = activeStats.nextItem.date;
            nextBtn.dataset.action = "jump";
            nextBtn.classList.remove("hidden");
          } else {
            nextBtn.dataset.jumpDate = "";
            nextBtn.dataset.action = "";
            nextBtn.classList.add("hidden");
          }
        }
      } else {
        activeBanner.classList.add("hidden");
        activeBanner.classList.remove("is-completed");
      }
    }

    // 3. End-of-Article "顺藤摸瓜 · 推荐连读" Card
    const nextCard = $("next-read-card");
    if (!nextCard || !state.currentIssue || !state.manifest || state.manifest.length <= 1) {
      nextCard?.classList.add("hidden");
      return;
    }

    let recItem = null;
    let recTrack = null;
    let recKicker = "顺藤摸瓜 · 同主题连读";
    let recCta = "翻开下一篇";

    if (activeCtx && activeStats && activeStats.isCompleted) {
      const nextTrack = (state.tracks || []).find(
        (t) => t.id !== activeCtx.track.id && !getTrackStats(t).isCompleted
      );
      if (nextTrack) {
        const nextTrackSt = getTrackStats(nextTrack);
        recItem = nextTrackSt.nextItem || nextTrack.items[0] || null;
        recTrack = nextTrack;
        recKicker = `「${activeCtx.track.title}」已通关 · 开启进阶专题`;
        recCta = `开启「${nextTrack.badge || nextTrack.title}」`;
      }
    } else if (activeCtx && activeCtx.nextItem) {
      recItem = activeCtx.nextItem;
      recTrack = activeCtx.track;
      recKicker = `${activeCtx.track.badge || "专题"} · 下一课（第 ${activeCtx.index + 2} / ${activeCtx.total} 课）`;
      recCta = "继续专题下一课";
    }

    if (!recItem) {
      // Find matching category track and pick the next unread issue after current
      const catTrack = (state.tracks || []).find(
        (t) => t.category && t.category === state.currentIssue.category
      );
      if (catTrack) {
        const curIdx = catTrack.items.findIndex((it) => it.date === curDate);
        const afterCur = curIdx >= 0
          ? [...catTrack.items.slice(curIdx + 1), ...catTrack.items.slice(0, curIdx)]
          : catTrack.items;
        recItem = afterCur.find((it) => it.date !== curDate && !state.checkins[it.date]) || afterCur.find((it) => it.date !== curDate) || null;
        recTrack = catTrack;
        recKicker = `顺藤摸瓜 · ${catTrack.title}`;
      }
      if (!recItem) {
        recItem = state.manifest.find((it) => it.date !== curDate && !state.checkins[it.date]) || state.manifest.find((it) => it.date !== curDate);
      }
    }

    if (!recItem) {
      nextCard.classList.add("hidden");
      return;
    }

    nextCard.classList.remove("hidden");
    nextCard.dataset.recDate = recItem.date;
    nextCard.dataset.recTrackId = recTrack ? recTrack.id : "";
    $("next-read-kicker").textContent = recKicker;
    $("next-read-title").textContent = recItem.title_zh || "";
    $("next-read-model").textContent = cleanModelTitle(recItem.mental_model_name || "");
    $("next-read-hook").textContent = recItem.hook_zh || "";
    $("btn-jump-next-read").textContent = recCta;
  }

  // ── Archive & Side Sheets ───────────────────────────────────
  function renderArchiveCategories() {
    const cats = ["全部", ...new Set(state.manifest.map((m) => m.category).filter(Boolean))];
    $("archive-categories").innerHTML = cats
      .map(
        (c) =>
          `<button type="button" class="cat-pill ${state.archiveCategoryFilter === c ? "active" : ""}" data-cat="${escapeAttr(c)}">${escapeHtml(c)}</button>`
      )
      .join("");
    renderArchiveTags();
  }

  function renderArchiveTags() {
    const tagBox = $("archive-tags");
    if (!tagBox) return;
    const counts = new Map();
    state.manifest.forEach((item) => {
      if (state.archiveCategoryFilter !== "全部" && item.category !== state.archiveCategoryFilter) return;
      (item.tags || []).forEach((tg) => {
        counts.set(tg, (counts.get(tg) || 0) + 1);
      });
    });
    const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    if (sorted.length === 0) {
      tagBox.innerHTML = "";
      tagBox.classList.add("hidden");
      return;
    }
    tagBox.classList.remove("hidden");
    tagBox.innerHTML = sorted
      .map(([tg, cnt]) => {
        const isActive = state.archiveTagFilter === tg;
        return `<button type="button" class="tag-filter-chip ${isActive ? "active" : ""}" data-filter-tag="${escapeAttr(tg)}">#${escapeHtml(tg)}${cnt > 1 ? ` ${cnt}` : ""}</button>`;
      })
      .join("");
  }

  function renderArchiveList() {
    const totalIssues = (state.manifest || []).length;
    const stampedIssues = (state.manifest || []).filter((it) => Boolean(state.checkins[it.date])).length;
    const progPill = $("archive-progress-pill");
    if (progPill) {
      progPill.textContent = `${stampedIssues} / ${totalIssues} 完卷`;
    }
    renderLearningJourneyUI();
    if (state.archiveView === "tracks") {
      renderArchiveTracks();
    }

    const q = ($("archive-search").value || "").trim().toLowerCase();
    const filtered = state.manifest.filter((item) => {
      if (state.archiveCategoryFilter !== "全部" && item.category !== state.archiveCategoryFilter) {
        return false;
      }
      if (state.archiveTagFilter && !(item.tags || []).includes(state.archiveTagFilter)) {
        return false;
      }
      if (!q) return true;
      const hay = `${item.date} ${item.title_zh} ${item.title_en} ${item.mental_model_name} ${(item.tags || []).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });

    if (filtered.length === 0) {
      $("archive-list").innerHTML = `<p style="color:var(--ink-tertiary);font-size:13px;padding:8px 4px;">没有匹配的往期文章。</p>`;
      return;
    }

    // Group by YYYY-MM in chronological descending order
    const monthGroups = [];
    const groupMap = new Map();
    filtered.forEach((item) => {
      const ym = (item.date || "").slice(0, 7) || "其他";
      if (!groupMap.has(ym)) {
        const grp = { ym, items: [] };
        groupMap.set(ym, grp);
        monthGroups.push(grp);
      }
      groupMap.get(ym).items.push(item);
    });

    const isSearchingOrTagging = Boolean(q || state.archiveTagFilter);
    const currYm = state.currentIssue ? state.currentIssue.date.slice(0, 7) : "";

    $("archive-list").innerHTML = monthGroups
      .map((grp, gIdx) => {
        const [yr, mo] = grp.ym.split("-");
        const monthTitle = yr && mo ? `${yr} 年 ${Number(mo)} 月` : grp.ym;
        let shouldOpen = true;
        if (!isSearchingOrTagging) {
          if (typeof state.archiveOpenMonths[grp.ym] === "boolean") {
            shouldOpen = state.archiveOpenMonths[grp.ym];
          } else {
            // Auto-expand latest month & active issue's month; auto-collapse older months/years
            shouldOpen = gIdx === 0 || grp.ym === currYm;
          }
        }

        const cardsHtml = grp.items
          .map((item) => {
            const isCurr = state.currentIssue && state.currentIssue.date === item.date;
            const stInfo = getIssueStatusInfo(item.date);
            const statusPillHtml = stInfo.isStamped
              ? `<span class="archive-status-pill is-stamped">印 · 完卷</span>`
              : stInfo.isReading
                ? `<span class="archive-status-pill is-reading">在读 ${stInfo.progressPct}%</span>`
                : "";
            const progBarHtml =
              stInfo.progressPct > 0
                ? `<div class="archive-item-progress" aria-hidden="true"><span style="width:${stInfo.progressPct}%"></span></div>`
                : "";
            const tagsHtml = (item.tags || []).length
              ? `<div class="archive-item-tags">${(item.tags || [])
                  .map(
                    (tg) =>
                      `<span class="archive-mini-tag ${state.archiveTagFilter === tg ? "matched" : ""}">#${escapeHtml(tg)}</span>`
                  )
                  .join("")}</div>`
              : "";
            return `
            <div class="archive-item ${isCurr ? "current" : ""} ${stInfo.isStamped ? "is-stamped" : ""}" data-date="${escapeAttr(item.date)}">
              <div class="archive-item-top">
                <span class="archive-item-top-left tabular">${statusPillHtml}<span>${escapeHtml(item.date)} · ${item.word_count_en || 320}词</span></span>
                <span>${escapeHtml(item.category || "")}</span>
              </div>
              <div class="archive-item-title">${escapeHtml(item.title_zh)}</div>
              <div class="archive-item-model">${escapeHtml(cleanModelTitle(item.mental_model_name || ""))}</div>
              ${tagsHtml}
              ${progBarHtml}
            </div>
          `;
          })
          .join("");

        return `
        <details class="archive-month-group" data-ym="${escapeAttr(grp.ym)}" ${shouldOpen ? "open" : ""}>
          <summary class="archive-month-summary">
            <span class="archive-month-title"><span class="archive-month-chevron">▸</span>${escapeHtml(monthTitle)}</span>
            <span class="archive-month-count tabular">${grp.items.length} 期</span>
          </summary>
          <div class="archive-month-items">
            ${cardsHtml}
          </div>
        </details>
      `;
      })
      .join("");

    document.querySelectorAll(".archive-month-group").forEach((det) => {
      det.addEventListener("toggle", () => {
        if (!q && !state.archiveTagFilter && det.dataset.ym) {
          state.archiveOpenMonths[det.dataset.ym] = det.open;
        }
      });
    });
  }

  function openSideSheet(sheetId) {
    haptic("light");
    setSpeedPopoverOpen(false);
    $("drawer-backdrop").classList.add("open");
    $(sheetId).classList.add("open");
    syncOverlayLock();
  }

  function closeSideSheets() {
    if (document.activeElement && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }
    $("drawer-backdrop").classList.remove("open");
    $("archive-drawer").classList.remove("open");
    $("vocab-drawer").classList.remove("open");
    syncOverlayLock();
  }

  const issueJsonCache = new Map();
  const issueJsonPending = new Map();

  async function fetchIssueJson(dateStr, { forceFresh = false } = {}) {
    if (!forceFresh && issueJsonCache.has(dateStr)) {
      return issueJsonCache.get(dateStr);
    }
    if (!forceFresh && issueJsonPending.has(dateStr)) {
      return issueJsonPending.get(dateStr);
    }
    const p = fetch(`content/${encodeURIComponent(dateStr)}.json`, forceFresh ? { cache: "no-cache" } : undefined)
      .then((resp) => {
        if (!resp.ok) throw new Error(`未找到 ${dateStr} 的内容`);
        return resp.json();
      })
      .then((issue) => {
        issueJsonCache.set(dateStr, issue);
        return issue;
      })
      .finally(() => {
        issueJsonPending.delete(dateStr);
      });
    issueJsonPending.set(dateStr, p);
    return p;
  }

  function prefetchIssueJson(dateStr) {
    if (!dateStr || issueJsonCache.has(dateStr) || issueJsonPending.has(dateStr)) return;
    fetchIssueJson(dateStr).catch(() => {});
  }

  async function loadIssueByDate(dateStr, opts = {}) {
    const issue = await fetchIssueJson(dateStr, { forceFresh: Boolean(opts.forceFresh) });
    const url = new URL(window.location.href);
    url.searchParams.set("date", dateStr);
    window.history.replaceState({}, "", url);
    renderIssue(issue);
    if (!opts.deferScrollReset) {
      window.scrollTo(0, 0);
    }
    if (opts.animateEnter) {
      const container = $("issue-container");
      if (container) {
        container.classList.remove("issue-entering");
        requestAnimationFrame(() => {
          container.classList.add("issue-entering");
          setTimeout(() => container.classList.remove("issue-entering"), 380);
        });
      }
    }
  }

  // ── Global Event Delegation ─────────────────────────────────
  function bindGlobalEvents() {
    document.body.addEventListener("dblclick", (e) => {
      if (e.target.closest(".word-token, button, a, input")) return;
      const sentRow = e.target.closest(".sentence-row[data-flat-idx]");
      if (sentRow && state.readingMode !== "retell") {
        haptic("selection");
        seekMainAudioToSentence(Number(sentRow.dataset.flatIdx));
      }
    });

    document.body.addEventListener("click", (e) => {
      const tocBtn = e.target.closest("[data-toc-target]");
      if (tocBtn) {
        haptic("selection");
        const targetEl = $(tocBtn.dataset.tocTarget);
        if (targetEl) {
          const y = targetEl.getBoundingClientRect().top + window.scrollY - 82;
          window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        }
        return;
      }

      const playPartBtn = e.target.closest("[data-play-part-start]");
      if (playPartBtn) {
        haptic("selection");
        seekMainAudioToSentence(Number(playPartBtn.dataset.playPartStart));
        return;
      }

      const srsBtn = e.target.closest("[data-srs-word]");
      if (srsBtn) {
        e.stopPropagation();
        gradeVocabSRS(srsBtn.dataset.srsWord, srsBtn.dataset.srsGood === "1");
        return;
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

      const shadowCmdBtn = e.target.closest("[data-shadow-cmd]");
      if (shadowCmdBtn) {
        e.stopPropagation();
        handleShadowCommand(shadowCmdBtn.dataset.shadowCmd, shadowCmdBtn);
        return;
      }

      const shadowToggleBtn = e.target.closest(".btn-shadow-sent");
      if (shadowToggleBtn && shadowToggleBtn.dataset.shadowIdx !== undefined) {
        e.stopPropagation();
        toggleSentenceShadowStudio(Number(shadowToggleBtn.dataset.shadowIdx));
        return;
      }

      const sentBtn = e.target.closest(".btn-speak-sent");
      if (sentBtn) {
        haptic("light");
        $("main-audio").pause();
        const rowEl = sentBtn.closest(".sentence-row, .pattern-row");
        if (state.speakingBtnEl === sentBtn && rowEl && rowEl.classList.contains("is-speaking")) {
          state.wordAudioPlayer.pause();
          state.sliceAudioPlayer.pause();
          if ("speechSynthesis" in window) window.speechSynthesis.cancel();
          clearSpeakingRow();
          return;
        }
        bumpTelemetry("read", 15);
        if (state.currentIssue && sentBtn.dataset.flatIdx !== undefined) {
          const sObj = getFlatSentences()[Number(sentBtn.dataset.flatIdx)];
          const preferZh = state.readingMode === "zh-only" && sObj && Array.isArray(sObj.audio_zh);
          if (preferZh) {
            playNeuralSlice(
              `audio/${state.currentIssue.date}-zh.mp3`,
              sObj.audio_zh,
              sObj.zh || sentBtn.dataset.sentEn,
              rowEl,
              true
            );
            state.speakingBtnEl = sentBtn;
            sentBtn.classList.add("active-clip");
            return;
          }
          if (sObj && Array.isArray(sObj.audio_en)) {
            playNeuralSlice(
              `audio/${state.currentIssue.date}-en.mp3`,
              sObj.audio_en,
              sentBtn.dataset.sentEn,
              rowEl,
              true
            );
            state.speakingBtnEl = sentBtn;
            sentBtn.classList.add("active-clip");
            return;
          }
        }
        if (state.currentIssue && sentBtn.dataset.expIdx !== undefined) {
          const expObj = (state.currentIssue.expressions || [])[Number(sentBtn.dataset.expIdx)];
          if (expObj && Array.isArray(expObj.audio_bi_en)) {
            playNeuralSlice(
              `audio/${state.currentIssue.date}-bilingual.mp3`,
              expObj.audio_bi_en,
              sentBtn.dataset.sentEn,
              rowEl,
              false
            );
            state.speakingBtnEl = sentBtn;
            sentBtn.classList.add("active-clip");
            return;
          }
        }
        if (state.currentIssue && sentBtn.dataset.expExIdx !== undefined) {
          const expObj = (state.currentIssue.expressions || [])[Number(sentBtn.dataset.expExIdx)];
          if (expObj && Array.isArray(expObj.audio_bi_example_en)) {
            playNeuralSlice(
              `audio/${state.currentIssue.date}-bilingual.mp3`,
              expObj.audio_bi_example_en,
              sentBtn.dataset.sentEn,
              rowEl,
              false
            );
            state.speakingBtnEl = sentBtn;
            sentBtn.classList.add("active-clip");
            return;
          }
        }
        pronounceText(sentBtn.dataset.sentEn, "us", rowEl, Boolean(sentBtn.dataset.flatIdx !== undefined));
        state.speakingBtnEl = sentBtn;
        sentBtn.classList.add("active-clip");
        return;
      }

      const jumpTagBtn = e.target.closest("[data-jump-tag]");
      if (jumpTagBtn) {
        haptic("selection");
        state.archiveCategoryFilter = "全部";
        state.archiveTagFilter = jumpTagBtn.dataset.jumpTag;
        setArchiveView("date");
        renderArchiveCategories();
        renderArchiveList();
        openSideSheet("archive-drawer");
        return;
      }

      const filterTagBtn = e.target.closest("[data-filter-tag]");
      if (filterTagBtn) {
        haptic("selection");
        const clickedTag = filterTagBtn.dataset.filterTag;
        state.archiveTagFilter = state.archiveTagFilter === clickedTag ? "" : clickedTag;
        renderArchiveTags();
        renderArchiveList();
        return;
      }

      const archiveViewBtn = e.target.closest("[data-archive-view]");
      if (archiveViewBtn) {
        haptic("selection");
        setArchiveView(archiveViewBtn.dataset.archiveView);
        return;
      }

      const startTrackBtn = e.target.closest("[data-start-track]");
      if (startTrackBtn) {
        haptic("selection");
        const trk = getTrackById(startTrackBtn.dataset.startTrack);
        if (trk) {
          const st = getTrackStats(trk);
          setActiveTrack(trk.id, { silent: true });
          closeSideSheets();
          if (st.nextItem) {
            loadIssueByDate(st.nextItem.date, { animateEnter: true }).catch(() => {
              showToast("加载文章失败，请检查网络连接");
            });
            showToast(`已进入专题「${trk.title}」· 第 ${st.nextIdx + 1}/${st.total} 课`);
          }
        }
        return;
      }

      const trackLessonBtn = e.target.closest("[data-track-lesson]");
      if (trackLessonBtn) {
        haptic("selection");
        const trkId = trackLessonBtn.dataset.trackId;
        const targetDate = trackLessonBtn.dataset.trackLesson;
        if (trkId) setActiveTrack(trkId, { silent: true });
        closeSideSheets();
        loadIssueByDate(targetDate, { animateEnter: true }).catch(() => {
          showToast("加载文章失败，请检查网络连接");
        });
        return;
      }

      const archiveItem = e.target.closest(".archive-item");
      if (archiveItem) {
        haptic("selection");
        closeSideSheets();
        loadIssueByDate(archiveItem.dataset.date, { animateEnter: true }).catch(() => {
          showToast("加载文章失败，请检查网络连接");
        });
        return;
      }

      const catPill = e.target.closest(".cat-pill");
      if (catPill) {
        haptic("selection");
        state.archiveCategoryFilter = catPill.dataset.cat;
        state.archiveTagFilter = "";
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
        return;
      }

      // Bilingual Chinese soft-mask toggle & gentle row focus tracking
      const zhEl = e.target.closest(".sentence-zh");
      const sentRowEl = e.target.closest(".sentence-row[data-flat-idx]");
      if (sentRowEl && state.readingMode !== "retell") {
        if (zhEl && $("issue-container")?.classList.contains("mask-zh") && state.readingMode === "bilingual") {
          haptic("light");
          sentRowEl.classList.toggle("zh-revealed");
        }
        document.querySelectorAll(".sentence-row.is-focused-row").forEach((r) => {
          if (r !== sentRowEl) r.classList.remove("is-focused-row");
        });
        sentRowEl.classList.add("is-focused-row");
      }
    });

    $("btn-vocab-recall")?.addEventListener("click", () => {
      haptic("selection");
      state.vocabRecallMode = !state.vocabRecallMode;
      renderVocabList();
      if (state.vocabRecallMode) {
        showToast("已遮住释义，轻点词卡查看");
      }
    });

    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        haptic("selection");
        setReadingMode(btn.dataset.mode, { syncTrack: true });
      });
    });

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
    if ($("chk-mask-zh")) {
      $("chk-mask-zh").addEventListener("change", () => {
        onAidChange();
        if ($("chk-mask-zh").checked) {
          document.querySelectorAll(".sentence-row.zh-revealed").forEach((r) => r.classList.remove("zh-revealed"));
          showToast("已开启译文轻遮罩，轻点任意句中文即可显现");
        }
      });
    }
    if ($("chk-sync-track")) $("chk-sync-track").addEventListener("change", saveAidPrefs);
    $("chk-autoplay-word").addEventListener("change", saveAidPrefs);
    $("chk-spotlight").addEventListener("change", onAidChange);
    if ($("chk-auto-dock")) {
      $("chk-auto-dock").addEventListener("change", () => {
        saveAidPrefs();
        if (!$("chk-auto-dock").checked) {
          setDockTucked(false);
        }
      });
    }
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

    // Hold-to-Peek in Retell Mode
    const startPartPeek = (e) => {
      const btn = e.target.closest(".btn-peek-part");
      if (!btn) return;
      if (e.type === "touchstart") e.preventDefault();
      haptic("light");
      btn.closest(".part-section")?.classList.add("peeking-part");
    };
    const endPartPeek = () => {
      document.querySelectorAll(".part-section.peeking-part").forEach((c) => c.classList.remove("peeking-part"));
    };
    document.body.addEventListener("mousedown", startPartPeek);
    document.body.addEventListener("touchstart", startPartPeek, { passive: false });
    window.addEventListener("mouseup", endPartPeek);
    window.addEventListener("touchend", endPartPeek);

    // Word Sheet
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
    $("archive-search").addEventListener("input", () => {
      const val = $("archive-search").value || "";
      $("btn-clear-search")?.classList.toggle("hidden", val.length === 0);
      renderArchiveList();
    });
    $("archive-search").addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") {
        ev.preventDefault();
        $("archive-search").blur();
      }
    });
    $("btn-clear-search")?.addEventListener("click", () => {
      haptic("selection");
      $("archive-search").value = "";
      $("btn-clear-search").classList.add("hidden");
      renderArchiveList();
    });
    $("btn-export-vocab").addEventListener("click", exportVocabMarkdown);

    // Cloud Sync Form
    $("btn-toggle-sync-form").addEventListener("click", () => {
      $("input-gist-id").value = state.gistId;
      $("input-gist-token").value = state.gistToken;
      $("sync-form").classList.toggle("hidden");
    });
    $("btn-save-sync").addEventListener("click", async () => {
      const gid = $("input-gist-id").value.trim();
      const tok = $("input-gist-token").value.trim();
      if (!gid || !tok) {
        showToast("请填写 Gist ID 与 Token");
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
      state.cloudRemoteUpdatedAt = "";
      state.syncScopeWarning = "";
      localStorage.removeItem("reading_gist_id");
      localStorage.removeItem("reading_gist_token");
      localStorage.removeItem("reading_gist_remote_ts");
      $("sync-form").classList.add("hidden");
      updateSyncStatusUI();
      showToast("已解绑云同步");
    });

    // Completion Ritual & Collectible Finisher Modal
    $("btn-checkin").addEventListener("click", () => {
      if (!state.currentIssue) return;
      const d = state.currentIssue.date;
      const nowIso = new Date().toISOString();
      state.checkins[d] = nowIso;
      delete state.unchecked[d];
      const t = getIssueTelemetry(d);
      t.opened = true;
      t.scroll = 100;
      t.scan = 100;
      t.read = 100;
      localStorage.setItem("reading_telemetry_v2", JSON.stringify(state.telemetry));
      localStorage.setItem("reading_checkins_v1", JSON.stringify(state.checkins));
      localStorage.setItem("reading_unchecked_v1", JSON.stringify(state.unchecked));

      haptic("success");
      playCompletionChord();
      updateDashboardUI();
      renderArchiveList();
      updateDeckMoodCounts();
      scheduleCloudPush();
      openFinisherModal(true);
      launchPaperConfetti();
    });

    $("btn-open-finisher").addEventListener("click", () => {
      haptic("light");
      openFinisherModal(false);
    });

    $("btn-streak-pill").addEventListener("click", () => {
      haptic("light");
      openFinisherModal(false);
    });

    $("btn-undo-checkin").addEventListener("click", () => {
      if (!state.currentIssue) return;
      const d = state.currentIssue.date;
      const nowIso = new Date().toISOString();
      delete state.checkins[d];
      state.unchecked[d] = nowIso;
      localStorage.setItem("reading_checkins_v1", JSON.stringify(state.checkins));
      localStorage.setItem("reading_unchecked_v1", JSON.stringify(state.unchecked));
      haptic("selection");
      updateDashboardUI();
      renderArchiveList();
      updateDeckMoodCounts();
      scheduleCloudPush();
      showToast("已撤销本篇完卷记录");
    });

    $("btn-close-finisher").addEventListener("click", closeFinisherModal);
    $("finisher-backdrop").addEventListener("click", closeFinisherModal);
    $("btn-save-poster").addEventListener("click", renderAndDownloadFinisherPoster);

    // Keyboard Shortcuts (Desktop PC & External Keyboard Support)
    window.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || e.target?.isContentEditable) {
        if (e.key === "Escape") e.target.blur();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (state.deckOpen) {
        if (e.key === "Escape" || e.key === "f" || e.key === "F") {
          e.preventDefault();
          closeDeckModal();
        } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
          e.preventDefault();
          flyOutDeckCard("left");
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          stepPrevDeckCard();
        } else if (e.key === "r" || e.key === "R") {
          e.preventDefault();
          shuffleDeckRandom();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          flyOutDeckCard("right");
        } else if (e.key === "Enter") {
          e.preventDefault();
          unfoldAndOpenActiveDeckIssue();
        } else if (e.code === "Space") {
          e.preventDefault();
          const pvBtn = $("deck-stack")?.querySelector('.deck-card[data-depth="0"] .dc-audio-preview-btn');
          const item = state.deckItems[state.deckCursor];
          if (pvBtn && item) toggleDeckAudioPreview(item, pvBtn);
        }
        return;
      }

      if (e.key === "Escape") {
        closeWordSheet();
        closeSideSheets();
        closeFinisherModal();
        setSpeedPopoverOpen(false);
        $("aa-popover")?.classList.add("hidden");
      } else if (e.key === "f" || e.key === "F") {
        openDeckModal(true);
      } else if (e.key === "1") {
        setReadingMode("bilingual", { syncTrack: true });
      } else if (e.key === "2") {
        setReadingMode("en-only", { syncTrack: true });
      } else if (e.key === "3") {
        setReadingMode("zh-only", { syncTrack: true });
      } else if (e.key === "4") {
        setReadingMode("retell");
      } else if (e.key === "d" || e.key === "D") {
        if ($("archive-drawer")?.classList.contains("open")) {
          closeSideSheets();
        } else {
          closeSideSheets();
          openSideSheet("archive-drawer");
        }
      } else if (e.key === "v" || e.key === "V") {
        if ($("vocab-drawer")?.classList.contains("open")) {
          closeSideSheets();
        } else {
          closeSideSheets();
          renderVocabList();
          updateSyncStatusUI();
          openSideSheet("vocab-drawer");
        }
      } else if (e.key === "[") {
        setPlaybackSpeed(state.playbackSpeed - SPEED_STEP, { persist: true, feedback: true });
        showToast(`播放语速 ${formatSpeedLabel(state.playbackSpeed)}`);
      } else if (e.key === "]") {
        setPlaybackSpeed(state.playbackSpeed + SPEED_STEP, { persist: true, feedback: true });
        showToast(`播放语速 ${formatSpeedLabel(state.playbackSpeed)}`);
      } else if (e.key === "ArrowLeft" && !e.target.closest('[role="slider"]')) {
        e.preventDefault();
        $("btn-audio-rewind")?.click();
      } else if (e.key === "ArrowRight" && !e.target.closest('[role="slider"]')) {
        e.preventDefault();
        $("btn-audio-forward")?.click();
      } else if (e.code === "Space" && !e.target.closest('button, a, summary, [role="slider"]')) {
        e.preventDefault();
        $("btn-audio-play")?.click();
      }
    });
  }

  // ── 3-Tier Persistence: LocalStorage + Telegram Account CloudStorage + Private Gist ──
  function mergeCheckinsAndTombstones(remoteCheckins = {}, remoteUnchecked = {}) {
    const mergedUnchecked = { ...state.unchecked };
    Object.keys(remoteUnchecked || {}).forEach((d) => {
      const rTs = String(remoteUnchecked[d] || "");
      const lTs = String(mergedUnchecked[d] || "");
      if (rTs > lTs) mergedUnchecked[d] = rTs;
    });

    const candidateCheckins = {};
    const allDates = new Set([
      ...Object.keys(remoteCheckins || {}),
      ...Object.keys(state.checkins || {})
    ]);
    allDates.forEach((d) => {
      const rVal = remoteCheckins ? remoteCheckins[d] : undefined;
      const lVal = state.checkins ? state.checkins[d] : undefined;
      const bestCheckTs = String(rVal || "") > String(lVal || "") ? rVal : (lVal || rVal);
      if (!bestCheckTs) return;
      const undoTs = mergedUnchecked[d];
      if (undoTs && String(undoTs) > String(bestCheckTs)) {
        return;
      }
      delete mergedUnchecked[d];
      candidateCheckins[d] = bestCheckTs;
    });

    state.checkins = candidateCheckins;
    state.unchecked = mergedUnchecked;
  }

  function mergeTelemetryRecords(remoteTel = {}) {
    Object.keys(remoteTel || {}).forEach((d) => {
      const loc = getIssueTelemetry(d);
      const rem = remoteTel[d] || {};
      state.telemetry[d] = {
        scan: Math.max(loc.scan || 0, rem.scan || 0),
        read: Math.max(loc.read || 0, rem.read || 0),
        retell: Math.max(loc.retell || 0, rem.retell || 0),
        scroll: Math.max(loc.scroll || 0, rem.scroll || 0),
        opened: Boolean(loc.opened || rem.opened),
        lastReadAt:
          String(rem.lastReadAt || "") > String(loc.lastReadAt || "")
            ? rem.lastReadAt
            : loc.lastReadAt || "",
        checks: { ...(rem.checks || {}), ...(loc.checks || {}) }
      };
    });
  }

  function refreshOpenDeckIfActive() {
    if (!state.deckOpen || state.deckAnimating) {
      updateDeckMoodCounts();
      return;
    }
    const currentCardDate = state.deckItems[state.deckCursor]?.date || "";
    rebuildDeckItems(false);
    if (currentCardDate && state.deckItems.length > 0) {
      const keepIdx = state.deckItems.findIndex((it) => it.date === currentCardDate);
      if (keepIdx >= 0) state.deckCursor = keepIdx;
    }
    renderDeckStack(false);
  }

  function pullTelegramCloudState() {
    return new Promise((resolve) => {
      if (!state.tgCloudAvailable) {
        resolve(false);
        return;
      }
      try {
        const cs = window.Telegram.WebApp.CloudStorage;
        cs.getItems(["cadence_progress_v1", "cadence_pair_v1"], (err, values) => {
          if (err || !values) {
            resolve(false);
            return;
          }
          let changed = false;
          if (values.cadence_pair_v1 && (!state.gistId || !state.gistToken)) {
            try {
              const pair = JSON.parse(values.cadence_pair_v1);
              if (pair.gistId && pair.gistToken) {
                state.gistId = pair.gistId;
                state.gistToken = pair.gistToken;
                localStorage.setItem("reading_gist_id", state.gistId);
                localStorage.setItem("reading_gist_token", state.gistToken);
                changed = true;
              }
            } catch (_) {}
          }
          if (values.cadence_progress_v1) {
            try {
              const parsed = JSON.parse(values.cadence_progress_v1);
              mergeCheckinsAndTombstones(parsed.c || {}, parsed.u || {});
              const expandedTel = {};
              Object.keys(parsed.t || {}).forEach((d) => {
                const arr = parsed.t[d];
                if (Array.isArray(arr)) {
                  expandedTel[d] = {
                    scroll: Number(arr[0]) || 0,
                    read: Number(arr[1]) || 0,
                    retell: Number(arr[2]) || 0,
                    opened: Boolean(arr[3])
                  };
                }
              });
              mergeTelemetryRecords(expandedTel);
              localStorage.setItem("reading_checkins_v1", JSON.stringify(state.checkins));
              localStorage.setItem("reading_unchecked_v1", JSON.stringify(state.unchecked));
              localStorage.setItem("reading_telemetry_v2", JSON.stringify(state.telemetry));
              changed = true;
            } catch (_) {}
          }
          if (changed) {
            updateDashboardUI();
            renderArchiveList();
            refreshOpenDeckIfActive();
            updateSyncStatusUI();
          }
          resolve(changed);
        });
      } catch (_) {
        resolve(false);
      }
    });
  }

  function pushTelegramCloudState() {
    if (!state.tgCloudAvailable) return;
    try {
      const cs = window.Telegram.WebApp.CloudStorage;
      const compactTel = {};
      Object.keys(state.telemetry || {})
        .sort()
        .slice(-60)
        .forEach((d) => {
          const t = state.telemetry[d] || {};
          const sc = Math.max(t.scroll || 0, t.scan || 0);
          if (sc || t.read || t.retell || t.opened) {
            compactTel[d] = [
              Math.round(sc || 0),
              Math.round(t.read || 0),
              Math.round(t.retell || 0),
              t.opened ? 1 : 0
            ];
          }
        });
      const payloadStr = JSON.stringify({
        c: state.checkins,
        u: state.unchecked,
        t: compactTel
      });
      if (payloadStr.length < 3950) {
        cs.setItem("cadence_progress_v1", payloadStr, () => {});
      }
      if (state.gistId && state.gistToken) {
        const pairStr = JSON.stringify({ gistId: state.gistId, gistToken: state.gistToken });
        if (pairStr.length < 3950) {
          cs.setItem("cadence_pair_v1", pairStr, () => {});
        }
      }
    } catch (_) {}
  }

  function inspectResponseTokenScopes(resp) {
    try {
      const rawScopes = (resp && resp.headers && resp.headers.get("x-oauth-scopes")) || "";
      const scopes = rawScopes
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      const dangerous = ["repo", "public_repo", "workflow", "admin:org", "delete_repo"];
      const hasExcess = scopes.some((s) => dangerous.includes(s));
      state.syncScopeWarning = hasExcess
        ? "⚠️ 当前 Token 含仓库高权限，建议更换为仅 gist 权限 Token"
        : "";
    } catch (_) {}
  }

  function updateSyncStatusUI(customNote = "") {
    const el = $("sync-status-text");
    if (!el) return;
    if (state.gistId && state.gistToken) {
      const tgTag = state.tgCloudAvailable ? "Telegram账号 + " : "";
      const base = customNote || `已连接 (${tgTag}Gist ${state.gistId.slice(0, 8)}…) · 多端自动同步`;
      el.textContent = state.syncScopeWarning ? `${base} · ${state.syncScopeWarning}` : base;
    } else if (state.tgCloudAvailable) {
      el.textContent = "已开启 Telegram 账号云同步 · 绑定 Gist 可互通电脑 Obsidian";
    } else {
      el.textContent = "本机浏览器存储中 · 绑定 Gist 可与手机及 Obsidian 实时互通";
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
      showToast("已绑定多端云同步");
      return true;
    }
    return false;
  }

  function isRemoteNewer(remoteTs, localTs) {
    if (!remoteTs) return false;
    if (!localTs) return true;
    const rMs = Date.parse(remoteTs);
    const lMs = Date.parse(localTs);
    if (Number.isFinite(rMs) && Number.isFinite(lMs)) {
      return rMs > lMs;
    }
    return String(remoteTs) > String(localTs);
  }

  function mergeRemoteSnapshotIntoState(remote) {
    if (!remote || typeof remote !== "object") return;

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

    mergeCheckinsAndTombstones(remote.checkins || {}, remote.unchecked || {});

    const wpmMap = new Map();
    [...(remote.wpm_history || []), ...state.wpmHistory].forEach((h) => {
      if (h && h.ts) wpmMap.set(h.ts, h);
    });
    state.wpmHistory = Array.from(wpmMap.values()).sort((a, b) => String(a.ts).localeCompare(String(b.ts)));

    mergeTelemetryRecords(remote.telemetry || {});

    if (remote.updated_at && isRemoteNewer(remote.updated_at, state.cloudRemoteUpdatedAt)) {
      state.cloudRemoteUpdatedAt = String(remote.updated_at);
      localStorage.setItem("reading_gist_remote_ts", state.cloudRemoteUpdatedAt);
    }

    localStorage.setItem("reading_vocab_v1", JSON.stringify(state.vocab));
    localStorage.setItem("reading_checkins_v1", JSON.stringify(state.checkins));
    localStorage.setItem("reading_unchecked_v1", JSON.stringify(state.unchecked));
    localStorage.setItem("reading_wpm_history_v1", JSON.stringify(state.wpmHistory));
    localStorage.setItem("reading_telemetry_v2", JSON.stringify(state.telemetry));

    renderVocabList();
    updatePatternSaveButtons();
    updateDashboardUI();
    renderWpmPanel();
    renderArchiveList();
    refreshOpenDeckIfActive();
  }

  async function pullAndMergeCloudState(notify = false) {
    if (!state.gistId || !state.gistToken) return;
    try {
      const resp = await fetch(`https://api.github.com/gists/${encodeURIComponent(state.gistId)}`, {
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${state.gistToken}`,
          Accept: "application/vnd.github+json"
        }
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      inspectResponseTokenScopes(resp);
      const gist = await resp.json();
      const fileObj = gist.files && gist.files["morning-read-state.json"];
      if (!fileObj || !fileObj.content) return;
      const remote = JSON.parse(fileObj.content);

      mergeRemoteSnapshotIntoState(remote);
      pushTelegramCloudState();

      updateSyncStatusUI(
        `已同步 · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
      );
      if (notify) {
        haptic("success");
        showToast("云端记录已同步");
      }
    } catch (err) {
      console.warn("Cloud pull failed:", err);
      if (notify) showToast("同步失败，请检查 Gist 设置");
    }
  }

  async function pushCloudState() {
    pushTelegramCloudState();
    if (!state.gistId || !state.gistToken) return;
    if (state.syncInFlight) {
      state.syncPendingPush = true;
      return;
    }
    state.syncInFlight = true;
    try {
      let mergedFromRemote = false;
      try {
        const getResp = await fetch(`https://api.github.com/gists/${encodeURIComponent(state.gistId)}`, {
          cache: "no-store",
          headers: {
            Authorization: `Bearer ${state.gistToken}`,
            Accept: "application/vnd.github+json"
          }
        });
        if (getResp.ok) {
          inspectResponseTokenScopes(getResp);
          const gist = await getResp.json();
          const fileObj = gist.files && gist.files["morning-read-state.json"];
          if (fileObj && fileObj.content) {
            const remote = JSON.parse(fileObj.content);
            const remoteTs = String((remote && remote.updated_at) || "");
            if (!state.cloudRemoteUpdatedAt || isRemoteNewer(remoteTs, state.cloudRemoteUpdatedAt)) {
              mergeRemoteSnapshotIntoState(remote);
              mergedFromRemote = true;
            }
          }
        }
      } catch (preErr) {
        console.warn("Pre-push remote timestamp check skipped:", preErr);
      }

      const prevRemoteMs = Date.parse(state.cloudRemoteUpdatedAt) || 0;
      const nextUpdatedAt = new Date(Math.max(Date.now(), prevRemoteMs + 1)).toISOString();

      const payload = {
        files: {
          "morning-read-state.json": {
            content: JSON.stringify(
              {
                schema_version: 2,
                updated_at: nextUpdatedAt,
                vocab: state.vocab,
                checkins: state.checkins,
                unchecked: state.unchecked,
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
        state.cloudRemoteUpdatedAt = nextUpdatedAt;
        localStorage.setItem("reading_gist_remote_ts", nextUpdatedAt);
        const tsLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        updateSyncStatusUI(mergedFromRemote ? `已合并远端并保存 · ${tsLabel}` : `已保存 · ${tsLabel}`);
      }
    } catch (err) {
      console.warn("Cloud push failed:", err);
    } finally {
      state.syncInFlight = false;
      if (state.syncPendingPush) {
        state.syncPendingPush = false;
        scheduleCloudPush();
      }
    }
  }

  function scheduleCloudPush() {
    if (!state.tgCloudAvailable && (!state.gistId || !state.gistToken)) return;
    clearTimeout(state.syncPushTimer);
    state.syncPushTimer = setTimeout(pushCloudState, 850);
  }

  function initLearningTrackEvents() {
    $("btn-start-onboarding-track")?.addEventListener("click", () => {
      haptic("selection");
      const starter = getTrackById("starter-7") || state.tracks[0];
      if (!starter) return;
      state.starterDismissed = true;
      try {
        localStorage.setItem("cadence_starter_dismissed_v1", "1");
      } catch (_) {}
      const st = getTrackStats(starter);
      setActiveTrack(starter.id, { silent: true });
      if (st.nextItem) {
        loadIssueByDate(st.nextItem.date, { animateEnter: true }).catch(() => {
          showToast("加载文章失败，请检查网络连接");
        });
        showToast(`已开启「${starter.title}」· 第 ${st.nextIdx + 1}/${st.total} 课`);
      }
    });

    $("btn-dismiss-starter")?.addEventListener("click", () => {
      haptic("light");
      state.starterDismissed = true;
      try {
        localStorage.setItem("cadence_starter_dismissed_v1", "1");
      } catch (_) {}
      $("starter-welcome-banner")?.classList.add("hidden");
    });

    $("btn-browse-starter-tracks")?.addEventListener("click", () => {
      haptic("selection");
      setArchiveView("tracks");
      openSideSheet("archive-drawer");
    });

    $("btn-active-track-open")?.addEventListener("click", () => {
      haptic("selection");
      if (state.activeTrackId) {
        state.expandedTrackIds[state.activeTrackId] = true;
      }
      setArchiveView("tracks");
      openSideSheet("archive-drawer");
    });

    $("btn-active-track-next")?.addEventListener("click", () => {
      haptic("selection");
      const btn = $("btn-active-track-next");
      if (btn?.dataset.action === "pick-next-track") {
        setArchiveView("tracks");
        openSideSheet("archive-drawer");
        return;
      }
      const nextDate = btn?.dataset.jumpDate;
      if (nextDate) {
        loadIssueByDate(nextDate, { animateEnter: true }).catch(() => {
          showToast("加载文章失败，请检查网络连接");
        });
      }
    });

    $("btn-exit-track")?.addEventListener("click", () => {
      haptic("light");
      setActiveTrack("");
    });

    $("btn-open-all-tracks")?.addEventListener("click", () => {
      haptic("selection");
      setArchiveView("tracks");
      openSideSheet("archive-drawer");
    });

    $("btn-jump-next-read")?.addEventListener("click", () => {
      haptic("selection");
      const card = $("next-read-card");
      const recDate = card?.dataset.recDate;
      const recTrackId = card?.dataset.recTrackId;
      if (recTrackId && recTrackId !== state.activeTrackId) {
        setActiveTrack(recTrackId, { silent: true });
      }
      if (recDate) {
        loadIssueByDate(recDate, { animateEnter: true }).catch(() => {
          showToast("加载文章失败，请检查网络连接");
        });
      }
    });
  }

  async function bootstrap() {
    initViewportKeyboardGuard();
    initOverlayScrollGuard();
    initTelegramMiniApp();
    initThemeAndPrefs();
    initWordSheetSwipe();
    initAudioEvents();
    initWpmEvents();
    initRetellStudioEvents();
    initDeckEvents();
    initLearningTrackEvents();
    bindGlobalEvents();
    const pairedNow = checkUrlSyncPairing();
    updateSyncStatusUI();
    renderVocabList();

    if (
      "serviceWorker" in navigator &&
      (window.location.protocol === "https:" ||
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1")
    ) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }

    try {
      const [, idxResp, tracksResp] = await Promise.all([
        pullTelegramCloudState(),
        fetch("content/index.json", { cache: "no-cache" }),
        fetch("content/tracks.json", { cache: "no-cache" }).catch(() => null)
      ]);
      const idxData = await idxResp.json();
      state.manifest = idxData.issues || [];
      if (tracksResp && tracksResp.ok) {
        try {
          const tracksData = await tracksResp.json();
          hydrateTracks(tracksData.tracks || []);
        } catch (_) {}
      }
      renderArchiveCategories();
      const defaultArchiveView =
        state.archiveView ||
        (Object.keys(state.checkins || {}).length === 0 && state.tracks.length > 0 ? "tracks" : "date");
      setArchiveView(defaultArchiveView);
      updateDeckMoodCounts();

      const params = new URLSearchParams(window.location.search);
      const tgStartParam = window.Telegram?.WebApp?.initDataUnsafe?.start_param || "";
      const tgDateMatch = tgStartParam.match(/\d{4}-\d{2}-\d{2}/);
      const shouldOpenDeck = params.get("deck") === "1" || tgStartParam === "deck";
      const shouldOpenVocab = params.get("vocab") === "1" || tgStartParam === "vocab";
      const urlTrackId = params.get("track") || (tgStartParam.startsWith("track_") ? tgStartParam.slice(6) : "");
      if (urlTrackId && getTrackById(urlTrackId)) {
        setActiveTrack(urlTrackId, { silent: true });
      }
      const urlDate = params.get("date") || (tgDateMatch && tgDateMatch[0]);
      const trackStartDate =
        !urlDate && urlTrackId && getTrackById(urlTrackId)
          ? getTrackStats(getTrackById(urlTrackId)).nextItem?.date
          : "";
      const targetDate = urlDate || trackStartDate || (state.manifest[0] && state.manifest[0].date);
      if (targetDate) {
        await loadIssueByDate(targetDate);
      }
      if (shouldOpenDeck) {
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete("deck");
        window.history.replaceState({}, "", cleanUrl);
        openDeckModal(false);
      }
      await pullAndMergeCloudState(pairedNow);
      if (pairedNow) await pushCloudState();
      if (shouldOpenVocab) {
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete("vocab");
        window.history.replaceState({}, "", cleanUrl);
        renderVocabList();
        updateSyncStatusUI();
        openSideSheet("vocab-drawer");
      }
      document.addEventListener("visibilitychange", () => {
        if (
          document.visibilityState === "visible" &&
          state.gistId &&
          state.gistToken &&
          !state.syncInFlight &&
          Date.now() - state.lastVisibilityPullAt > 60000
        ) {
          state.lastVisibilityPullAt = Date.now();
          pullAndMergeCloudState(false);
        }
      });
    } catch (err) {
      $("issue-title-zh").textContent = "无法读取晨读内容";
      $("issue-title-en").textContent = "请通过本地或线上 HTTP 地址打开。";
      console.error(err);
    }
  }

  bootstrap();
})();
