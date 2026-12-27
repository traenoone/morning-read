#!/usr/bin/env bash
set -euo pipefail

# 将晨读 Studio 的四维双链笔记库一键挂载到你的本地 Obsidian Vault 中
VAULT_PATH="${1:-${OBSIDIAN_VAULT_PATH:-}}"
if [ -z "$VAULT_PATH" ]; then
  echo "❌ 请提供本地 Obsidian 库路径（或设置环境变量 OBSIDIAN_VAULT_PATH）"
  echo "用法: bash scripts/connect_obsidian_vault.sh /你的/Obsidian库路径"
  exit 1
fi
TARGET_LINK="${VAULT_PATH}/晨读Studio"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
SOURCE_DIR="$(cd "${SCRIPT_DIR}/.." && pwd -P)/obsidian"

if [ ! -d "$VAULT_PATH" ]; then
  echo "❌ 未找到 Obsidian 库目录: $VAULT_PATH"
  echo "用法: bash scripts/connect_obsidian_vault.sh /你的/Obsidian库路径"
  exit 1
fi

if [ -L "$TARGET_LINK" ]; then
  ln -sfn "$SOURCE_DIR" "$TARGET_LINK"
  echo "✅ 已更新软链指向: $TARGET_LINK -> $SOURCE_DIR"
elif [ -e "$TARGET_LINK" ]; then
  echo "ℹ️ 目标路径已存在实体目录/文件，未覆盖: $TARGET_LINK"
else
  ln -s "$SOURCE_DIR" "$TARGET_LINK"
  echo "✅ 已挂载成功！现在打开你的 Obsidian 库，左侧即可看到「晨读Studio」四维知识图谱文件夹。"
fi
