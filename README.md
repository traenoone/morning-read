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

* `index.html` / `styles.css` / `app.js`：Apple HIG 风格响应式前端（三环进度、实时中英 WPM/CPM 语速仪与折线图、`Aa` 辅助开关、`/` 意群切分、点任意英文词查音标发音、单句跟读聚光灯、按住偷看分段复述、私密 Gist 多端同步）。
* `content/`：标准化三幕式双语 JSON 语料库（约 350 英文词 / 650 中文字 / 17–20 句）、`index.json` 索引与 `topics_config.json` 题材池配置。
* `assets/`：自动渲染的高清 3:2 暗黑科技 HUD 每日封面卡（`assets/cards/{date}-cover.png`）、播客级圆形音频封面（`assets/cards/{date}-thumb.jpg`）与机器人头像（`assets/bot-avatar.png`）。
* `audio/`：`edge-tts` 自动合成的双语导读（`-bilingual.mp3`）、纯英（`-en.mp3`）、纯中（`-zh.mp3`）神经网络音频。
* `obsidian/`：自动构建的 **Obsidian 四维双链知识图谱**（`00-晨读总览看板`、`01-每日精读`、`02-思维模型库`、`03-高分表达语块库`、`04-个人成长与词库`），保留 `<!-- USER_NOTES_START -->` 手写笔记区。
* `scripts/`：
  * `generate_issue.py`：基于 `google-genai >= 3.5.0` (`gemini-4-hydrogen`, `client.interactions.create`) 自动创作新一期双语精读稿并联动全套构建。
  * `build_day.py`：从 JSON 一键构建 Markdown 归档、Obsidian 四维图谱、科技风海报与 MP3 音频。
  * `render_card.py`：VisionOS / Linear 暗黑科技风 HUD 海报与音频封面渲染器（本地缺 Pillow 时自动通过 `uv run --with pillow` 执行）。
  * `telegram_bot.py`：零依赖 Telegram 机器人脚本：
    * `python3 scripts/telegram_bot.py push [--date YYYY-MM-DD]`：推送当日科技风封面卡 + 悬念钩子 + 10 秒开口挑战 + 双语音频
    * `python3 scripts/telegram_bot.py serve`：启动交互监听（支持 `/today`、`/history`、发单词秒查音标、60 秒复述语音自动归档至 `recordings/`）
    * `python3 scripts/telegram_bot.py setup`：更新 Bot 菜单按钮与欢迎页信息
  * `sync_cloud.py`：`init` / `pull` 私密 GitHub Gist 多端生词与测速记录同步。
  * `connect_obsidian_vault.sh`：一键挂载进本地 Obsidian 库。
* `.github/workflows/daily_morning_read.yml`：北京时间每日 `07:00` 自动创作、构建、发布 Pages 并推送到手机 Telegram。

---

## 常用运维命令速查

```bash
# 1. 重新渲染所有期数的科技风封面卡与音频封面
python3 scripts/render_card.py

# 2. 手动向手机推送最新一期（或指定日期）卡片与音频
python3 scripts/telegram_bot.py push

# 3. 本地启动 Telegram 交互监听（查词 / 历史点播 / 语音复述归档）
python3 -u scripts/telegram_bot.py serve

# 4. 配置云端每日自动创作所需的 Gemini API Key（只需执行一次）
gh secret set GEMINI_API_KEY -R traenoone/morning-read

# 5. 将手机端收藏的生词与 WPM 记录拉回本地 Obsidian
python3 scripts/sync_cloud.py pull
```
