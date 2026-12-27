# Cadence · 晨读 Studio（GitHub 云端托管 + Telegram 随身练 + Obsidian 四维知识库）

专为 **提高阅读配速 (WPM/CPM)、解决中英开口表达卡顿、内化结构化思维模型** 设计的每日 12 分钟 `1:1` 双语刻意练习系统（英语定标 **CET-4 舒适区**，偏好题材：**商业洞察**、**科技人文**）。

## 当前线上与本地状态速览

* **线上早读小程序 (GitHub Pages HTTPS)**：https://traenoone.github.io/morning-read/
* **代码仓库**：https://github.com/traenoone/morning-read
* **Telegram Bot**：在 `@BotFather` 创建专属 Bot，通过 `python3 scripts/telegram_bot.py setup` 一键配置左下角常驻小程序入口与指令菜单
* **本地配置 (`.env`，已 Git 忽略)**：参考 `.env.example` 配置 `TELEGRAM_BOT_TOKEN`、`TELEGRAM_CHAT_ID`、`WEB_APP_URL`、`SYNC_GIST_ID`、`SYNC_GIST_TOKEN`（仅勾选 `gist` 权限）
* **Obsidian 本地挂载路径**：执行 `bash scripts/connect_obsidian_vault.sh /你的/Obsidian库路径`，软链接指向 `./obsidian`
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
 [手机 Telegram Bot] ──────一键打开内置小程序────▶ [iOS/Android/Mac 早读端]   [Obsidian 四维双链库]
          │                                                                   │             ▲
   60秒复述语音留档                                                    私密 Gist 多端同步 ───┘
```

## 核心目录与脚本说明

## 目录结构

| 路径 | 职责说明 |
| :--- | :--- |
| `index.html` / `styles.css` / `app.js`<br>`sw.js` / `manifest.json` | **Web 早读端 (PWA)**：支持手机、平板、桌面自适应排版与离线缓存（iOS 206 Range）。包含 3D 翻牌与金句试听、单句跟读录音及 A/B 对比、下滑收起播放坞、切轨续播、章节伴听、日签海报。 |
| `content/` | **双语语料库**：内置 35 期三幕式 JSON 期刊（覆盖商业、科技、哲思、心理、沟通 5 类主题，含字词统计与 `audio_en` / `audio_zh` / `audio_bi` 单句毫秒级时间轴），以及 `index.json` 索引、`topics_config.json` 题材配置。 |
| `audio/` | **三轨音频**：由 `edge-tts` 生成的逐句双语（`-bilingual.mp3`）、纯英（`-en.mp3`）、纯中（`-zh.mp3`）音频。 |
| `assets/` | **图片素材**：每日 3:2 封面卡（`cards/{date}-cover.png`）、圆形音频封面（`cards/{date}-thumb.jpg`）与 Bot 头像（`bot-avatar.png`）。 |
| `obsidian/` | **Obsidian 知识库**：自动生成双链目录（`00-晨读总览看板`、`01-每日精读`、`02-思维模型库`、`03-高分表达语块库`、`04-个人成长与词库`）；保留 `<!-- USER_NOTES_START -->` 手写与语音复盘区，重新构建时不覆盖。 |
| `.github/workflows/`<br>`daily_morning_read.yml` | **云端定时流水线**：北京时间每日 `07:00` 自动撰稿、校验并构建，等待 GitHub Pages 部署生效后再推送至 Telegram，避免点击出现 404。 |

## 核心脚本 (`scripts/`)

### 1. 内容生成与构建

| 脚本 | 用途 |
| :--- | :--- |
| `generate_issue.py` | 调用 Gemini（`google-genai >= 3.5.0`, `gemini-4-hydrogen`, `client.interactions.create`）生成新一期双语稿，内置意群、词数与结构校验及自修复；支持 `--validate-only` 仅做全量质检。 |
| `build_day.py` | 校准中英字词统计，合成 3 轨 MP3 并写入单句时间轴，同步生成 Markdown 归档、Obsidian 笔记与每日封面。 |
| `render_card.py` | 渲染每日封面卡与音频封面（本地未安装 Pillow 时自动通过 `uv run --with pillow` 运行）。 |

### 2. Telegram 交互与云同步

| 脚本 | 用途 |
| :--- | :--- |
| `telegram_bot.py` | Telegram 机器人入口：<br>• `push [--date YYYY-MM-DD]`：推送当日封面卡、导读钩子、10 秒开口挑战与双语音频<br>• `serve`：启动交互监听（支持 `/today` `/history` `/stats` `/sync`；发单词查音标，发语音自动归档进 Obsidian 并生成 Gemini 流利度点评）<br>• `setup`：更新 Bot 菜单按钮与指令列表 |
| `sync_cloud.py` | 基于私密 GitHub Gist 同步多端生词、SRS 复习进度与阅读测速（支持 `init` / `pull` / `pair --telegram`）。 |

### 3. 本地音色克隆与后台守护（macOS）

| 脚本 | 用途 |
| :--- | :--- |
| `clone_zh_batch.py`<br>`setup_voice_env.sh` | 基于本地持久环境 `~/.local/share/cadence/f5venv`（Apple Silicon MPS + F5-TTS + DSP 母带链），使用 9 秒样本合成专属男中音音频。 |
| `macos_daemon.sh` | `LaunchAgents` 后台守护脚本（`install` / `status` / `sync-now` / `uninstall`）：24 小时监听 Telegram 语音；每日 `07:10` 自动拉取新刊、替换为本地男中音后回传 GitHub Pages，并同步词库至本地 Obsidian。 |
| `connect_obsidian_vault.sh` | 将 `./obsidian` 一键软链接挂载到本地 Obsidian 库。 |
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
