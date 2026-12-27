#!/usr/bin/env bash
set -euo pipefail
venv="$(mktemp -d)"
trap 'rm -rf "$venv"' EXIT
python3 -m venv "$venv/python"
export PATH="$venv/python/bin:$PATH"
python -m pip install --disable-pip-version-check Pillow==13.0.0
node modern/build.mjs --production
node modern/test-all.mjs
node --check dist/realm.js
python modern/check-links.py
