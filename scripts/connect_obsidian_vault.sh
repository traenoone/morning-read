#!/usr/bin/env bash
set -euo pipefail

# 将晨读 Studio 的四维双链笔记库一键挂载到你的本地 Obsidian Vault 中
VAULT_PATH="${1:-/Users/noshower/Documents/personal}"
TARGET_LINK="${VAULT_PATH}/晨读Studio"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SOURCE_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)/obsidian"

if [ ! -d "$VAULT_PATH" ]; then
  echo "❌ 未找到 Obsidian 库目录: $VAULT_PATH"
  echo "用法: bash scripts/connect_obsidian_vault.sh /你的/Obsidian库路径"
  exit 1
fi

if [ -L "$TARGET_LINK" ] || [ -e "$TARGET_LINK" ]; then
  echo "ℹ️ 目标路径已存在: $TARGET_LINK"
else
  ln -s "$SOURCE_DIR" "$TARGET_LINK"
  echo "✅ 已挂载成功！现在打开 Obsidian 的 personal 库，左侧即可看到「晨读Studio」四维知识图谱文件夹。"
fi
