#!/usr/bin/env bash
set -euo pipefail

NODE_VER="v22.14.0"
NODE_DIR="/tmp/node-${NODE_VER}-linux-x64"

if [ ! -x "${NODE_DIR}/bin/node" ]; then
  echo "Downloading Linux Node.js ${NODE_VER}..."
  curl -fsSL "https://nodejs.org/dist/${NODE_VER}/node-${NODE_VER}-linux-x64.tar.xz" -o /tmp/node.tar.xz
  tar -xJf /tmp/node.tar.xz -C /tmp
  rm -f /tmp/node.tar.xz
fi

export PATH="${NODE_DIR}/bin:/usr/local/bin:/usr/bin:/bin"
echo "Using Linux Node: $(node -v), npm: $(npm -v)"

SRC="$(cd "$(dirname "$0")" && pwd)"
BUILD="/tmp/tiktok-linux-build"

rm -rf "${BUILD}"
mkdir -p "${BUILD}/assets"
cp "${SRC}/package.json" "${SRC}/main.js" "${SRC}/integrations.js" "${SRC}/preload.js" "${SRC}/renderer.js" "${SRC}/index.html" "${SRC}/styles.css" "${BUILD}/"
cp "${SRC}/assets/icon.png" "${SRC}/assets/icon.ico" "${BUILD}/assets/"

cd "${BUILD}"
npm install --no-audit --no-fund
npm run build:linux

mkdir -p "${SRC}/dist"
cp -v "${BUILD}/dist/"*.AppImage "${SRC}/dist/"
echo "Linux AppImage build complete!"
