#!/bin/bash
# Бәрін өзі орнатады (Mac, Linux/облако). Пароль, админ құқығы керек емес.
cd "$(dirname "$0")"
N="$HOME/.multik/node"; [ -x "$N/bin/node" ] && export PATH="$N/bin:$PATH"
if ! node -e 'process.exit(+process.versions.node.split(".")[0]>=18?0:1)' 2>/dev/null; then
  case "$(uname -m)" in arm64|aarch64) A=arm64;; *) A=x64;; esac
  [ "$(uname)" = Darwin ] && O=darwin || O=linux
  B=https://nodejs.org/dist/latest-v22.x
  F=$(curl -fsSL $B/SHASUMS256.txt | grep -o "node-v[0-9.]*-$O-$A\.tar\.gz" | head -1)
  mkdir -p "$N" && curl -fsSL "$B/$F" | tar xz -C "$N" --strip-components=1
  export PATH="$N/bin:$PATH"
fi
node -v || { echo "Node орнатылмады, интернетті тексер"; exit 1; }
npm install --no-audit --no-fund || exit 1
node browser.mjs check && exit 0
if [ "$(uname)" = "Linux" ]; then
  timeout 240 npx playwright install --with-deps chromium || true
  node browser.mjs check || npm install --no-save --no-audit --no-fund @sparticuz/chromium@131.0.1
else
  npx playwright install chromium
fi
node browser.mjs check
