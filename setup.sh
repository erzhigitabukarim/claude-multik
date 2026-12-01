#!/bin/bash
# Бір рет іске қосылады: мультик рендеріне керек құралдар (Mac, Linux/облако)
cd "$(dirname "$0")"
npm install --no-audit --no-fund
node browser.mjs check && exit 0
if [ "$(uname)" = "Linux" ]; then
  timeout 240 npx playwright install --with-deps chromium || true
  node browser.mjs check || npm install --no-save --no-audit --no-fund @sparticuz/chromium@131.0.1
else
  echo "Google Chrome табылмады. Chrome орнатыңыз немесе: npx playwright install chromium"
fi
node browser.mjs check || true
