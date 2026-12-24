#!/usr/bin/env bash
set -euo pipefail
venv="$(mktemp -d)"
trap 'rm -rf "$venv"' EXIT
python3 -m venv "$venv/python"
export PATH="$venv/python/bin:$PATH"
python -m pip install --disable-pip-version-check Pillow==13.0.0
node modern/build.mjs --production
node --test modern/public-api.test.mjs modern/production-worker.test.mjs modern/paynow-store.test.mjs modern/store-card.test.mjs
node --check dist/realm.js
python modern/check-links.py
