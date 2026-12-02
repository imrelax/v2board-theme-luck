#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BUILD_MODE="default"
CREATE_ZIP=1
ARCHIVE_NAME=""
PUBLISH_RELEASE=0
RELEASE_REPLACE=0

usage() {
  cat <<'EOF'
用法:
  ./build.sh [选项]

选项:
  --mode <default|secure|extreme>  构建模式（默认 default）
                                   default : 标准生产构建（npm run build）
                                   secure  : 安全混淆构建（npm run build:secure）
                                   extreme : 强混淆构建（npm run build:extreme）
  --no-zip                         仅生成 dist/ 目录，不打包 zip 压缩包
  --name <文件名>                  指定压缩包文件名（默认 Clover-v<版本号>.zip，输出到 dist/<文件名>）
  --release                        打包完成后按当前版本号自动发布到 GitHub Releases
  --replace                        配合 --release 使用，若同版本 Release 已存在则覆盖替换附件
  -h, --help                       显示帮助信息

示例:
  ./build.sh
  ./build.sh --mode secure
  ./build.sh --no-zip
  ./build.sh --name Clover-v2.0.1.zip
  ./build.sh --release
  ./build.sh --release --replace
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --mode)
      BUILD_MODE="${2:-}"
      shift 2
      ;;
    --mode=*)
      BUILD_MODE="${1#*=}"
      shift
      ;;
    --no-zip)
      CREATE_ZIP=0
      shift
      ;;
    --name)
      ARCHIVE_NAME="${2:-}"
      shift 2
      ;;
    --name=*)
      ARCHIVE_NAME="${1#*=}"
      shift
      ;;
    --release)
      PUBLISH_RELEASE=1
      shift
      ;;
    --replace)
      RELEASE_REPLACE=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "未知参数: $1" >&2
      usage >&2
      exit 1
      ;;
  esac
done

case "$BUILD_MODE" in
  default)
    NPM_BUILD_SCRIPT="build"
    ;;
  secure)
    NPM_BUILD_SCRIPT="build:secure"
    ;;
  extreme)
    NPM_BUILD_SCRIPT="build:extreme"
    ;;
  *)
    echo "不支持的构建模式: $BUILD_MODE（可选值: default | secure | extreme）" >&2
    exit 1
    ;;
esac

cd "$SCRIPT_DIR"

if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "未检测到 Node.js / npm，请先安装 Node.js 18+ 后再运行打包脚本。" >&2
  exit 1
fi

if [[ ! -d "$SCRIPT_DIR/node_modules" ]]; then
  echo "📦 未检测到 node_modules，正在安装项目依赖..."
  npm install
fi

PKG_VERSION="$(node -e 'console.log(JSON.parse(require("fs").readFileSync("./package.json","utf8")).version || "1.0.0")')"

if [[ -z "$ARCHIVE_NAME" ]]; then
  ARCHIVE_NAME="Clover-v${PKG_VERSION}.zip"
elif [[ "$ARCHIVE_NAME" != *.zip ]]; then
  ARCHIVE_NAME="${ARCHIVE_NAME}.zip"
fi

echo "========================================"
echo "V2Board Theme Clover 打包脚本"
echo "========================================"
echo "🏷️  当前版本: v${PKG_VERSION}"
echo "🛠️  构建模式: ${BUILD_MODE} (npm run ${NPM_BUILD_SCRIPT})"
echo ""

echo "🧹 步骤 1/3：清理旧的 dist 目录..."
rm -rf "$SCRIPT_DIR/dist"

echo "📦 步骤 2/3：构建前端并整理部署产物..."
npm run "$NPM_BUILD_SCRIPT"

# 校验交付物完整性
required_outputs=(
  "$SCRIPT_DIR/dist/index.html"
  "$SCRIPT_DIR/dist/config.json"
  "$SCRIPT_DIR/dist/package.json"
  "$SCRIPT_DIR/dist/version.json"
  "$SCRIPT_DIR/dist/server/api-server.js"
  "$SCRIPT_DIR/dist/server/clients.json"
  "$SCRIPT_DIR/dist/start.sh"
  "$SCRIPT_DIR/dist/ecosystem.config.cjs"
  "$SCRIPT_DIR/dist/deploy.sh"
  "$SCRIPT_DIR/dist/Dockerfile"
  "$SCRIPT_DIR/dist/docker-compose.yml"
  "$SCRIPT_DIR/dist/nginx.conf"
  "$SCRIPT_DIR/dist/docker-entrypoint.sh"
)

for item in "${required_outputs[@]}"; do
  if [[ ! -f "$item" ]]; then
    echo "❌ 打包产物缺少必要文件: ${item#$SCRIPT_DIR/}" >&2
    exit 1
  fi
done

if [[ "$CREATE_ZIP" -eq 0 ]]; then
  echo ""
  echo "⏭️  已跳过 zip 压缩（--no-zip）"
  echo "✅ 打包完成，部署目录: ${SCRIPT_DIR}/dist"
  exit 0
fi

echo ""
echo "🗜️  步骤 3/3：压缩生成部署包 dist/${ARCHIVE_NAME}..."
ARCHIVE_PATH="$SCRIPT_DIR/dist/$ARCHIVE_NAME"
rm -f "$ARCHIVE_PATH"

if command -v zip >/dev/null 2>&1; then
  (
    cd "$SCRIPT_DIR/dist"
    zip -rq "$ARCHIVE_NAME" . \
      -x "*.zip" \
      -x "*.DS_Store" \
      -x "*/.DS_Store" \
      -x "config.local.json" \
      -x "clients.local.json" \
      -x "logs/*" \
      -x "node_modules/*"
  )
elif command -v python3 >/dev/null 2>&1; then
  python3 - "$SCRIPT_DIR/dist" "$ARCHIVE_PATH" <<'PY'
import os, sys, zipfile

dist_dir = os.path.abspath(sys.argv[1])
archive_path = os.path.abspath(sys.argv[2])
skip_names = {'.DS_Store', 'config.local.json', 'clients.local.json'}
skip_dirs = {'logs', 'node_modules'}

with zipfile.ZipFile(archive_path, 'w', zipfile.ZIP_DEFLATED) as zf:
    for root, dirs, files in os.walk(dist_dir):
        dirs[:] = [d for d in dirs if d not in skip_dirs]
        for fname in files:
            if fname in skip_names or fname.endswith('.zip'):
                continue
            full_path = os.path.join(root, fname)
            rel_path = os.path.relpath(full_path, dist_dir)
            zf.write(full_path, rel_path)
PY
else
  echo "❌ 未检测到 zip 或 python3，无法生成压缩包，但 dist/ 目录已构建完成。" >&2
  exit 1
fi

ARCHIVE_SIZE="$(du -h "$ARCHIVE_PATH" | awk '{print $1}')"
echo ""
echo "========================================"
echo "✅ 打包完成"
echo "========================================"
echo "📁 部署目录: ${SCRIPT_DIR}/dist"
echo "📦 部署压缩包: ${ARCHIVE_PATH} (${ARCHIVE_SIZE})"
echo ""
echo "🚀 部署提示："
echo "   - Docker 一键部署：上传 ${ARCHIVE_NAME} 解压后运行 bash deploy.sh（详见 Docker部署指南.md）"
echo "   - 宝塔/PM2 传统部署：上传解压到站点根目录，配置 Nginx 后运行 ./start.sh（详见 部署指南.md）"

if [[ "$PUBLISH_RELEASE" -eq 1 ]]; then
  echo ""
  echo "🚀 正在按版本 v${PKG_VERSION} 发布到 GitHub Releases..."
  RELEASE_ARGS=(--skip-build)
  if [[ "$RELEASE_REPLACE" -eq 1 ]]; then
    RELEASE_ARGS+=(--replace)
  fi
  node "$SCRIPT_DIR/scripts/release.js" "${RELEASE_ARGS[@]}"
fi
