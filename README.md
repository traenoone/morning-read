# 晨读 · Studio（GitHub 云端托管 + Telegram 随身练 + Obsidian 四维知识库）

专为 **提高阅读配速 (WPM)、解决中英开口表达不流畅、内化结构化思维模型** 设计的每日刻意练习系统。

## 系统架构总览

```text
[GitHub Actions 每日 07:00] ──Gemini 自动创作 + Neural TTS──▶ [GitHub 仓库 & Pages]
          │                                                       │             │
   推送早读卡 + 双语音频                                   HTTPS 全球访问    git pull 同步
          ▼                                                       ▼             ▼
 [手机 Telegram Bot] ────一键打开内置小程序────▶ [iOS/Android/Mac 早读端]   [Obsidian 四维双链库]
          │                                                       │             ▲
   60秒复述语音留档                                        私密 Gist 多端同步 ───┘
```

## 核心目录说明

* `index.html` / `styles.css` / `app.js`：Apple HIG 风格响应式前端（支持三环进度、实时 WPM 测速、点词美英发音、单句跟读聚光灯、分段遮挡复述、私密 Gist 多端云同步）。
* `content/`：标准化双语 JSON 语料库与 `topics_config.json` 题材配置。
* `obsidian/`：自动构建的 **Obsidian 四维双链知识图谱**（`00-晨读总览看板`、`01-每日精读`、`02-思维模型库`、`03-高分表达语块库`、`04-个人成长与词库`），支持手写复盘保护与原生内嵌音频播放。
* `audio/`：自动合成的双语导读、纯英、纯中神经网络 MP3。
* `scripts/`：
  * `generate_issue.py`：调用 Gemini API (`gemini-4-hydrogen`) 自动创作新一期三幕式双语精读稿并生成音频与知识图谱。
  * `build_day.py`：从 JSON 构建 Markdown 归档、Obsidian 四维双链图谱与 MP3 音频。
  * `telegram_bot.py`：Telegram 推送与交互脚本（支持 `/today`、`/history`、发词秒查、60 秒复述语音归档）。
  * `sync_cloud.py`：通过私密 GitHub Gist 将你在手机收藏的生词与 WPM 测速记录同步进本地 Obsidian。
  * `connect_obsidian_vault.sh`：一键将 `obsidian/` 挂载进你现有的 Obsidian 库（默认识别 `/Users/noshower/Documents/personal`）。
* `.github/workflows/daily_morning_read.yml`：GitHub Actions 每日早 7:00 自动创作、部署网页并推送 Telegram 的云端流水线。

---

## 快速打通指南

### 1. 挂载进本地 Obsidian（1 秒生效）
```bash
bash scripts/connect_obsidian_vault.sh
```
打开你的 Obsidian 库即可看到 **「晨读Studio」** 文件夹及自动生成的双链图谱与内嵌音频。

### 2. 开启私密云端多端同步（手机 ↔ Mac ↔ Obsidian）
```bash
python3 scripts/sync_cloud.py init
```
创建私密 Gist 后，在手机/电脑早读页右上角点开词库面板绑定 Gist ID 与 Token，此后手机点选的生词和测速记录都会实时互通，运行 `python3 scripts/sync_cloud.py pull` 即可一键拉回 Obsidian。

### 3. 配置 Telegram Bot 与云端自动早报
1. 在 Telegram 找 `@BotFather` 发送 `/newbot` 获取 `TELEGRAM_BOT_TOKEN`。
2. 给机器人发条消息后运行 `python3 scripts/telegram_bot.py whoami` 获取 `TELEGRAM_CHAT_ID`。
3. 在 GitHub 仓库 **Settings → Secrets and variables → Actions** 中添加：
   * `GEMINI_API_KEY`（自动创作每日新内容）
   * `TELEGRAM_BOT_TOKEN`
   * `TELEGRAM_CHAT_ID`
   此后哪怕你的 Mac 关机，每天早上 7:00 手机 Telegram 也会准时收到新一期双语卡片、锁屏伴听 MP3 和全屏早读小程序入口！
