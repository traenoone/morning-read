#!/usr/bin/env bash
set -euo pipefail

# Cadence · 晨读 Studio — 专属男中音克隆环境固化脚本
# 将 F5-TTS + Studio DSP + edge-tts + Pillow 固化在独立持久目录 ~/.local/share/cadence/f5venv

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd -P)"
CADENCE_HOME="${HOME}/.local/share/cadence"
VENV_DIR="${CADENCE_HOME}/f5venv"
PROFILE_JSON="${REPO_ROOT}/data/voice/voice_profile.json"

export PATH="/opt/homebrew/bin:/usr/local/bin:${HOME}/.local/bin:${PATH}"

UV_BIN="$(command -v uv || true)"
if [ -z "${UV_BIN}" ]; then
  echo "❌ 未检测到 uv，请先安装: curl -LsSf https://astral.sh/uv/install.sh | sh"
  exit 1
fi

mkdir -p "${CADENCE_HOME}" "${REPO_ROOT}/data/voice"

if [ ! -x "${VENV_DIR}/bin/python" ]; then
  echo "📦 正在创建持久语音克隆虚拟环境: ${VENV_DIR}"
  "${UV_BIN}" venv "${VENV_DIR}" --python 3.11
fi

echo "🔧 正在校验并安装 F5-TTS 男中音母带依赖与 edge-tts..."
"${UV_BIN}" pip install --python "${VENV_DIR}/bin/python" \
  f5-tts lameenc librosa soundfile scipy soxr edge-tts pillow

if [ -f "${PROFILE_JSON}" ]; then
  "${VENV_DIR}/bin/python" - "${PROFILE_JSON}" "${VENV_DIR}/bin/python" <<'PY'
import json, sys
from pathlib import Path
p = Path(sys.argv[1])
cfg = json.loads(p.read_text(encoding="utf-8"))
cfg["python_bin"] = sys.argv[2]
p.write_text(json.dumps(cfg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
PY
  echo "✅ 已更新语音配置: ${PROFILE_JSON} -> ${VENV_DIR}/bin/python"
fi

"${VENV_DIR}/bin/python" -c "import torch, f5_tts, lameenc, edge_tts; print(f'✅ 环境就绪: PyTorch {torch.__version__} (MPS={torch.backends.mps.is_available()})')"
