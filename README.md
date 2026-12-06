# Cadence · 晨读 Studio（GitHub 云端托管 + Telegram 随身练 + Obsidian 四维知识库）

专为 **提高阅读配速 (WPM/CPM)、解决中英开口表达卡顿、内化结构化思维模型** 设计的每日 12 分钟 `1:1` 双语刻意练习系统（英语定标 **CET-4 舒适区**，偏好题材：**商业洞察**、**科技人文**）。

## 当前线上与本地状态速览

* **线上早读小程序 (GitHub Pages HTTPS)**：https://traenoone.github.io/morning-read/
* **代码仓库**：https://github.com/traenoone/morning-read
* **Telegram Bot**：`@cadence_read_bot`（Cadence · 晨读，已配置左下角常驻小程序入口与指令菜单）
* **本地配置 (`.env`，已 Git 忽略)**：已写入 `TELEGRAM_BOT_TOKEN`、`TELEGRAM_CHAT_ID`、`WEB_APP_URL`、`SYNC_GIST_ID`
* **Obsidian 本地挂载路径**：`/Users/noshower/Documents/personal/晨读Studio` → 软链接指向 `./obsidian`
* **GitHub Actions Secrets 状态**：
  * [x] `TELEGRAM_BOT_TOKEN`（已配置）
  * [x] `TELEGRAM_CHAT_ID`（已配置）
  * [ ] `GEMINI_API_KEY`（待按需配置：配置后每日 07:00 云端将自动撰写全新一期双语精读并合成音频推送）

---

## 系统架构总览

```text
[GitHub Actions 每日 07:00] ──Gemini 自动创作 + Neural TTS + 科技风海报──▶ [GitHub 仓库 & Pages]
          │                                                                   │             │
   推送 HUD 封面卡 + 双语音频                                         HTTPS 全球访问    git pull 同步
          ▼                                                                   ▼             ▼
 [手机 @cadence_read_bot] ────一键打开内置小程序────▶ [iOS/Android/Mac 早读端]   [Obsidian 四维双链库]
          │                                                                   │             ▲
   60秒复述语音留档                                                    私密 Gist 多端同步 ───┘
```

## 核心目录与脚本说明

* `index.html` / `styles.css` / `app.js` / `sw.js` / `manifest.json`：iOS 27 液态玻璃 + 极简报刊纸感离线优先 PWA 前端，完整支持 **手机 / 平板 / 桌面 PC 三端自适应排版**（3D 随心翻牌 + 卡面金句原声试听与双语浮现、单句跟读录音与「原声→我」A/B 语速对比、阅读下滑智能收起迷你播放坞防遮挡、切轨自动续播当前句、章节一键伴听、完卷朱砂印日签海报、iOS 206 Range 地铁离线缓存）。
* `content/`：标准化三幕式双语 JSON 语料库（已内置 **35 期** 精选经典思维模型期刊，涵盖商业洞察、科技人文、生活哲思、奇妙心理、沟通表达五大主题，含逐词校准统计与毫秒级中英/双语单句音频时间轴 `audio_en` / `audio_zh` / `audio_bi`）、`index.json` 索引与 `topics_config.json` 题材池配置。
* `assets/`：自动渲染的高清 3:2 暗黑科技 HUD 每日封面卡（`assets/cards/{date}-cover.png`）、播客级圆形音频封面（`assets/cards/{date}-thumb.jpg`）与机器人头像（`assets/bot-avatar.png`）。
* `audio/`：`edge-tts` 并发合成的 `1:1` 逐句交替双语导读（`-bilingual.mp3`）、纯英（`-en.mp3`）、纯中（`-zh.mp3`）神经网络音频。
* `obsidian/`：自动构建的 **Obsidian 四维双链知识图谱**（`00-晨读总览看板`、`01-每日精读` 含 HUD 海报/三轨音频/复述录音嵌入、`02-思维模型库`、`03-高分表达语块库`、`04-个人成长与词库`），保留 `<!-- USER_NOTES_START -->` 手写与语音复盘区。
* `scripts/`：
  * `generate_issue.py`：基于 `google-genai >= 3.5.0` (`gemini-4-hydrogen`, `client.interactions.create`) 自动创作新一期双语精读稿，内置意群/词数/结构自动质检与多轮自修复（支持 `--validate-only` 全量校验）。
  * `build_day.py`：精确重算中英字词统计、并发合成 3 轨神经网络 MP3 并写入毫秒级单句时间轴，一键构建 Markdown 归档、Obsidian 图谱与 HUD 海报。
  * `render_card.py`：VisionOS / Linear 暗黑科技风 HUD 海报与音频封面渲染器（本地缺 Pillow 时自动通过 `uv run --with pillow` 执行）。
  * `telegram_bot.py`：零依赖 Telegram 机器人脚本：
    * `python3 scripts/telegram_bot.py push [--date YYYY-MM-DD]`：推送当日科技风封面卡 + 悬念钩子 + 10 秒开口挑战 + 双语音频
    * `python3 scripts/telegram_bot.py serve`：启动交互监听（支持 `/today`、`/history`、`/stats` 成绩单、`/sync` 手机一键绑定云同步、发单词秒查音标、发语音自动双链嵌入 Obsidian 并生成 Gemini 流利度/路标词点评）
    * `python3 scripts/telegram_bot.py setup`：更新 Bot 菜单按钮与指令列表
  * `sync_cloud.py`：`init` / `pull` / `pair --telegram` 私密 GitHub Gist 多端生词、SRS 复习进度与测速记录同步。
  * `clone_zh_batch.py` / `setup_voice_env.sh`：基于持久环境 `~/.local/share/cadence/f5venv`（Apple Silicon MPS F5-TTS + 播客男中音电容麦 DSP 母带链）合成 9 秒样本专属男中音音频。
  * `macos_daemon.sh`：基于 macOS `LaunchAgents` 的后台静默守护器（`install` / `status` / `sync-now` / `uninstall`），实现 24h Telegram 语音监听，并在每日 `07:10` 自动拉取云端新刊、检测并升级为专属男中音母带回传 GitHub Pages，同时同步词库进本地 Obsidian。
  * `connect_obsidian_vault.sh`：动态路径一键挂载进本地 Obsidian 库。
* `.github/workflows/daily_morning_read.yml`：北京时间每日 `07:00` 自动创作、质检、构建、等待 GitHub Pages CDN 生效后推送到手机 Telegram（杜绝早读点击 404）。

---

## 常用运维命令速查

```bash
# 1. 质检语料库并重新构建全套归档、Obsidian 图谱与 HUD 封面卡
python3 scripts/build_day.py && python3 scripts/generate_issue.py --validate-only

# 2. 手动向手机推送最新一期（或指定日期）卡片与音频
python3 scripts/telegram_bot.py push

# 3. 向手机发送防转发保护的「一键绑定 Gist 云同步」按钮
python3 scripts/sync_cloud.py pair --telegram

# 4. 一键安装 macOS 开机后台静默守护（24h 语音监听 + 每日 07:10 自动同步进本地 Obsidian）
bash scripts/macos_daemon.sh install
bash scripts/macos_daemon.sh status

# 5. 配置云端每日自动创作所需的 Gemini API Key（只需执行一次）
gh secret set GEMINI_API_KEY -R traenoone/morning-read

# 6. 手动将手机端收藏的生词、SRS 进度与 WPM 记录拉回本地 Obsidian
python3 scripts/sync_cloud.py pull
```
