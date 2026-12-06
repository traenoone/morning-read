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

    // WPM Speedometer State
    wpmLang: "en",
    wpmRecording: false,
    wpmStartTime: 0,
    wpmTickInterval: null,
    wpmHistory: JSON.parse(localStorage.getItem("reading_wpm_history_v1") || "[]"),

    // Persistent Data
    vocab: JSON.parse(localStorage.getItem("reading_vocab_v1") || "[]"),
    checkins: JSON.parse(localStorage.getItem("reading_checkins_v1") || "{}"),
    telemetry: JSON.parse(localStorage.getItem("reading_telemetry_v2") || "{}"),

    activeWordObj: null,
    speakingRowEl: null,
    archiveCategoryFilter: "全部",
    wordAudioPlayer: new Audio(),
    toastTimer: null,
    syncPushTimer: null,
    gistId: localStorage.getItem("reading_gist_id") || "",
    gistToken: localStorage.getItem("reading_gist_token") || ""
  };

  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const el = $("app-toast");
    el.textContent = msg;
    el.classList.add("visible");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => el.classList.remove("visible"), 2600);
  }

  function initTelegramMiniApp() {
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg) {
      tg.ready();
      tg.expand();
      if (!localStorage.getItem("reading_theme") && tg.colorScheme === "dark") {
        setTheme("dark", false);
      }
    }
  }

  function setTheme(theme, persist = true) {
    document.documentElement.setAttribute("data-theme", theme);
    $("icon-sun").classList.toggle("hidden", theme !== "dark");
    $("icon-moon").classList.toggle("hidden", theme === "dark");
    if (persist) localStorage.setItem("reading_theme", theme);
  }

  function initThemeAndPrefs() {
    const savedTheme = localStorage.getItem("reading_theme") || "light";
    setTheme(savedTheme, false);

    $("btn-theme").addEventListener("click", () => {
      const curr = document.documentElement.getAttribute("data-theme");
      setTheme(curr === "dark" ? "light" : "dark", true);
    });

    const savedFont = localStorage.getItem("reading_font") || "md";
    setFontScale(savedFont, false);
    document.querySelectorAll(".step-btn").forEach((btn) => {
      btn.addEventListener("click", () => setFontScale(btn.dataset.font, true));
    });

    // Popover toggle
    $("btn-aa-menu").addEventListener("click", (e) => {
      e.stopPropagation();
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

    // Compute consecutive streak ending at latest checked or today
    let streak = 0;
    const anchor = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(anchor);
      d.setDate(anchor.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      if (state.checkins[iso]) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }
    // Also account for demo date 2026-12-06 if anchor differs
    if (streak === 0 && checkedDates.length > 0) {
      streak = checkedDates.length;
    }
    $("stat-streak").innerHTML = `${streak} <small>天</small>`;

    // Render 7-Day Consistency Strip relative to currentIssue date (or today)
    const baseDateStr = (state.manifest[0] && state.manifest[0].date) || new Date().toISOString().slice(0, 10);
    const baseDate = new Date(`${baseDateStr}T12:00:00`);
    const dayNames = ["日", "一", "二", "三", "四", "五", "六"];
    const dotsHtml = [];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() - offset);
      const iso = d.toISOString().slice(0, 10);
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

  // WPM / CPM Speedometer Lab
  function renderWpmPanel() {
    const isEn = state.wpmLang === "en";
    const target = isEn
      ? (state.currentIssue?.target_wpm_en || 135)
      : (state.currentIssue?.target_cpm_zh || 230);
    const unitLabel = isEn ? "WPM" : "字/分";
    $("wpm-unit").textContent = unitLabel;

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
        state.wpmLang = btn.dataset.wpmLang;
        document.querySelectorAll(".wpm-lang-btn").forEach((b) => {
          b.classList.toggle("active", b.dataset.wpmLang === state.wpmLang);
        });
        renderWpmPanel();
      });
    });

    $("btn-wpm-test").addEventListener("click", () => {
      if (!state.currentIssue) return;
      const btn = $("btn-wpm-test");
      const label = $("wpm-btn-label");

      if (!state.wpmRecording) {
        state.wpmRecording = true;
        state.wpmStartTime = Date.now();
        btn.classList.add("recording");
        const countInfo = state.wpmLang === "en"
          ? `${state.currentIssue.word_count_en} 英文词`
          : `${state.currentIssue.char_count_zh} 中文字`;
        label.textContent = "00:00 · 读完点击结算";
        showToast(`配速计时已开启：请出声读完本篇（共 ${countInfo}）`);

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
        if (elapsedSec < 8) {
          showToast("计时不足 8 秒，已取消本次测速记录");
          return;
        }
        const totalUnits = state.wpmLang === "en"
          ? (state.currentIssue.word_count_en || 350)
          : (state.currentIssue.char_count_zh || 640);
        const rate = Math.round(totalUnits / (elapsedSec / 60));

        state.wpmHistory.push({
          date: state.currentIssue.date,
          lang: state.wpmLang,
          rate,
          seconds: Math.round(elapsedSec),
          ts: new Date().toISOString()
        });
        localStorage.setItem("reading_wpm_history_v1", JSON.stringify(state.wpmHistory));
        bumpTelemetry("scan", 100);
        bumpTelemetry("read", 50);
        renderWpmPanel();
        showToast(`测速完成：${rate} ${state.wpmLang === "en" ? "WPM" : "字/分"}（用时 ${formatSec(elapsedSec)}）`);
      }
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
    if (state.speakingRowEl) {
      state.speakingRowEl.classList.remove("is-speaking");
      state.speakingRowEl = null;
    }
    $("issue-container").classList.remove("has-speaking-row");
  }

  function pronounceText(text, accent = "us", rowEl = null) {
    clearSpeakingRow();
    if (rowEl) {
      state.speakingRowEl = rowEl;
      rowEl.classList.add("is-speaking");
      $("issue-container").classList.add("has-speaking-row");
    }

    const type = accent === "uk" ? 1 : 2;
    const url = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(text)}&type=${type}`;
    state.wordAudioPlayer.pause();
    state.wordAudioPlayer.onended = clearSpeakingRow;
    state.wordAudioPlayer.onerror = clearSpeakingRow;
    state.wordAudioPlayer.src = url;
    state.wordAudioPlayer.play().catch(() => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = accent === "uk" ? "en-GB" : "en-US";
        utter.rate = 0.92;
        utter.onend = clearSpeakingRow;
        window.speechSynthesis.speak(utter);
      } else {
        clearSpeakingRow();
      }
    });
  }

  async function openWordSheet(rawWord, sentenceContext, tokenEl) {
    document.querySelectorAll(".word-token.active-word").forEach((el) => el.classList.remove("active-word"));
    if (tokenEl) tokenEl.classList.add("active-word");

    const info = findGlossaryEntry(rawWord);
    if (!info) return;

    bumpTelemetry("scan", 10);

    state.activeWordObj = {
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

  function toggleSaveActiveWord() {
    if (!state.activeWordObj) return;
    const idx = state.vocab.findIndex((v) => v.word === state.activeWordObj.word);
    if (idx >= 0) {
      state.vocab.splice(idx, 1);
      showToast(`已从词库移除 ${state.activeWordObj.word}`);
    } else {
      state.vocab.unshift({ ...state.activeWordObj, savedAt: new Date().toISOString() });
      showToast(`已收藏「${state.activeWordObj.word}」到个人词库`);
    }
    localStorage.setItem("reading_vocab_v1", JSON.stringify(state.vocab));
    updateSaveStarButton();
    renderVocabList();
    updateDashboardUI();
    scheduleCloudPush();
  }

  function renderVocabList() {
    const listEl = $("vocab-list");
    if (state.vocab.length === 0) {
      listEl.innerHTML = '<p style="color:var(--ink-tertiary);font-size:13px;padding:8px 2px;">词库为空。阅读时轻点任意英文单词，点击「收藏生词」即可沉淀在此反复听音复习。</p>';
      return;
    }
    listEl.innerHTML = state.vocab
      .map(
        (item, i) => `
      <div class="vocab-item">
        <div class="vocab-item-head">
          <div>
            <span class="vocab-word">${escapeHtml(item.word)}</span>
            <span class="vocab-ipa">${escapeHtml(item.ipa || "")}</span>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="btn-apple-subtle" data-speak-vocab="${escapeAttr(item.word)}">发音</button>
            <button class="btn-apple-subtle" data-del-vocab="${i}">移除</button>
          </div>
        </div>
        <div class="vocab-zh">${escapeHtml(item.zh || "")}</div>
        ${item.sentence ? `<p class="vocab-ctx">“${escapeHtml(item.sentence)}”</p>` : ""}
      </div>
    `
      )
      .join("");
  }

  function exportVocabMarkdown() {
    if (state.vocab.length === 0) {
      showToast("词库目前为空");
      return;
    }
    const lines = ["# 晨读 Studio · 个人生词与语块库", ""];
    state.vocab.forEach((v, idx) => {
      lines.push(`${idx + 1}. **${v.word}** ${v.ipa ? "`" + v.ipa + "`" : ""} — ${v.zh || ""}`);
      if (v.sentence) lines.push(`   - 原句：*${v.sentence}* (${v.date || ""})`);
    });
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `vocab-bank-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
  }

  // Render Issue
  function renderIssue(issue) {
    state.currentIssue = issue;
    const [, mm, dd] = issue.date.split("-");
    $("current-date-label").textContent = `${mm}月${dd}日`;
    $("issue-category").textContent = `${issue.category || "精选"} · NO.${String(issue.issue_number || 1).padStart(2, "0")}`;
    $("issue-level").textContent = issue.cefr_level || "CET-4 进阶";
    $("issue-stats").textContent = `${issue.word_count_en || "-"} EN 词 · ${issue.char_count_zh || "-"} 中文字`;
    $("issue-title-zh").textContent = issue.title_zh;
    $("issue-title-en").textContent = issue.title_en;
    $("issue-source").textContent = issue.source_inspiration || "";

    // Thinking Architecture Blueprint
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
            globalSentNum += 1;
            const numLabel = String(globalSentNum).padStart(2, "0");
            return `
            <div class="sentence-row">
              <div class="sentence-body">
                <div class="sentence-en-wrap">
                  <span class="sent-idx tabular">${numLabel}</span>
                  <p class="sentence-en">${tokenizeEnglishHtml(s.en, s.en_chunked, s.en)}</p>
                  <button type="button" class="btn-speak-sent" title="单句跟读示范" data-sent-en="${escapeAttr(s.en)}">${speakerSvg}</button>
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

    // 5 Transferable Speaking Patterns
    $("expressions-list").innerHTML = (issue.expressions || [])
      .map(
        (exp) => `
      <div class="pattern-card">
        <div class="pattern-head">
          <span class="pattern-en">${tokenizeEnglishHtml(exp.en, null, exp.example_en)}</span>
          <button type="button" class="btn-speak-sent" title="播放语块发音" data-sent-en="${escapeAttr(exp.en)}">${speakerSvg}</button>
        </div>
        <div class="pattern-zh">${escapeHtml(exp.zh)}</div>
        <p class="pattern-usage">${escapeHtml(exp.usage)}</p>
        <p class="pattern-example">${tokenizeEnglishHtml(exp.example_en, null, exp.example_en)}<br/>${escapeHtml(exp.example_zh)}</p>
      </div>
    `
      )
      .join("");

    setReadingMode(state.readingMode);
    applyAidClasses();
    loadAudioTrack(state.currentTrack, false);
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
      audioEl.play().catch(() => {});
    }
  }

  function initAudioEvents() {
    const audioEl = $("main-audio");

    $("btn-audio-play").addEventListener("click", () => {
      clearSpeakingRow();
      state.wordAudioPlayer.pause();
      if (audioEl.paused) {
        audioEl.play().catch(() => showToast("音频正在准备中，请稍候重试"));
      } else {
        audioEl.pause();
      }
    });

    $("btn-audio-rewind").addEventListener("click", () => {
      audioEl.currentTime = Math.max(0, audioEl.currentTime - 10);
    });

    audioEl.addEventListener("play", () => syncPlayIcons(true));
    audioEl.addEventListener("pause", () => syncPlayIcons(false));
    audioEl.addEventListener("loadedmetadata", () => {
      $("audio-duration").textContent = formatSec(audioEl.duration);
    });
    let lastLoggedSec = 0;
    audioEl.addEventListener("timeupdate", () => {
      $("audio-current").textContent = formatSec(audioEl.currentTime);
      if (audioEl.duration) {
        $("audio-seek").value = ((audioEl.currentTime / audioEl.duration) * 100).toFixed(1);
      }
      const wholeSec = Math.floor(audioEl.currentTime);
      if (wholeSec - lastLoggedSec >= 10) {
        lastLoggedSec = wholeSec;
        bumpTelemetry("read", 12);
      }
    });
    audioEl.addEventListener("ended", () => {
      syncPlayIcons(false);
      bumpTelemetry("read", 100);
    });

    $("audio-seek").addEventListener("input", (e) => {
      if (audioEl.duration) {
        audioEl.currentTime = (parseFloat(e.target.value) / 100) * audioEl.duration;
      }
    });

    $("btn-audio-speed").addEventListener("click", () => {
      state.speedIdx = (state.speedIdx + 1) % SPEEDS.length;
      const spd = SPEEDS[state.speedIdx];
      audioEl.playbackRate = spd;
      $("btn-audio-speed").textContent = `${spd}×`;
      showToast(`跟读倍速已切换为 ${spd}×`);
    });

    document.querySelectorAll(".dock-track").forEach((tab) => {
      tab.addEventListener("click", () => loadAudioTrack(tab.dataset.track, true));
    });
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
      chip.addEventListener("click", () => selectStage(Number(chip.dataset.stage), false));
    });

    $("btn-timer-toggle").addEventListener("click", () => {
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

    $("btn-timer-reset").addEventListener("click", () => selectStage(state.stageIdx, false));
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
    $("drawer-backdrop").classList.add("open");
    $(sheetId).classList.add("open");
  }

  function closeSideSheets() {
    $("drawer-backdrop").classList.remove("open");
    $("archive-drawer").classList.remove("open");
    $("vocab-drawer").classList.remove("open");
  }

  async function loadIssueByDate(dateStr) {
    const resp = await fetch(`content/${encodeURIComponent(dateStr)}.json`);
    if (!resp.ok) throw new Error(`未找到 ${dateStr} 的内容`);
    const issue = await resp.json();
    const url = new URL(window.location.href);
    url.searchParams.set("date", dateStr);
    window.history.replaceState({}, "", url);
    renderIssue(issue);
  }

  function bindGlobalEvents() {
    document.body.addEventListener("click", (e) => {
      const wordEl = e.target.closest(".word-token");
      if (wordEl) {
        openWordSheet(wordEl.dataset.word, wordEl.dataset.sentence, wordEl);
        return;
      }

      const sentBtn = e.target.closest(".btn-speak-sent");
      if (sentBtn) {
        $("main-audio").pause();
        const rowEl = sentBtn.closest(".sentence-row");
        if (rowEl && rowEl.classList.contains("is-speaking")) {
          state.wordAudioPlayer.pause();
          if ("speechSynthesis" in window) window.speechSynthesis.cancel();
          clearSpeakingRow();
          return;
        }
        bumpTelemetry("read", 15);
        pronounceText(sentBtn.dataset.sentEn, "us", rowEl);
        return;
      }

      const archiveItem = e.target.closest(".archive-item");
      if (archiveItem) {
        loadIssueByDate(archiveItem.dataset.date);
        closeSideSheets();
        return;
      }

      const catPill = e.target.closest(".cat-pill");
      if (catPill) {
        state.archiveCategoryFilter = catPill.dataset.cat;
        renderArchiveCategories();
        renderArchiveList();
        return;
      }

      const speakVocabBtn = e.target.closest("[data-speak-vocab]");
      if (speakVocabBtn) {
        pronounceText(speakVocabBtn.dataset.speakVocab, "us");
        return;
      }

      const delVocabBtn = e.target.closest("[data-del-vocab]");
      if (delVocabBtn) {
        state.vocab.splice(Number(delVocabBtn.dataset.delVocab), 1);
        localStorage.setItem("reading_vocab_v1", JSON.stringify(state.vocab));
        renderVocabList();
        updateSaveStarButton();
        updateDashboardUI();
        scheduleCloudPush();
      }
    });

    // Segmented Mode Buttons
    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => setReadingMode(btn.dataset.mode));
    });

    // Display switches
    $("chk-chunks").addEventListener("change", applyAidClasses);
    $("chk-highlights").addEventListener("change", applyAidClasses);
    $("chk-spotlight").addEventListener("change", applyAidClasses);

    // Per-part Hold-to-Peek in Retell Mode
    const startPartPeek = (e) => {
      const btn = e.target.closest(".btn-peek-part");
      if (!btn) return;
      if (e.type === "touchstart") e.preventDefault();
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
        const t = getIssueTelemetry(state.currentIssue.date);
        t.checks = t.checks || {};
        t.checks[chk.dataset.check] = chk.checked;
        const count = Object.values(t.checks).filter(Boolean).length;
        t.retell = Math.round((count / 3) * 100);
        localStorage.setItem("reading_telemetry_v2", JSON.stringify(state.telemetry));
        updateDashboardUI();
        scheduleCloudPush();
      });
    });

    // Word Sheet Controls
    $("btn-ws-close").addEventListener("click", closeWordSheet);
    $("word-sheet-backdrop").addEventListener("click", closeWordSheet);
    $("btn-ws-us").addEventListener("click", () => state.activeWordObj && pronounceText(state.activeWordObj.word, "us"));
    $("btn-ws-uk").addEventListener("click", () => state.activeWordObj && pronounceText(state.activeWordObj.word, "uk"));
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
        delete state.checkins[d];
        showToast("已取消今日打卡标记");
      } else {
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

      // Merge vocab by word
      const vocabMap = new Map();
      [...(remote.vocab || []), ...state.vocab].forEach((v) => {
        if (v && v.word) vocabMap.set(v.word, v);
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
      updateCheckinUI();
      updateDashboardUI();
      renderWpmPanel();
      renderArchiveList();
      updateSyncStatusUI(`已与云端同步 · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`);
      if (notify) showToast("云端数据拉取合并成功！");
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
    bindGlobalEvents();
    const pairedNow = checkUrlSyncPairing();
    updateSyncStatusUI();
    renderVocabList();

    try {
      const idxResp = await fetch("content/index.json");
      const idxData = await idxResp.json();
      state.manifest = idxData.issues || [];
      renderArchiveCategories();

      const urlDate = new URLSearchParams(window.location.search).get("date");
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
