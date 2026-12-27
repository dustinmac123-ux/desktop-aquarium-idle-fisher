#!/usr/bin/env bash
# Launches Abyssal Trawler locally so you can dock it along the bottom of your screen
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
PORT="${PORT:-8765}"
echo "Starting Abyssal Trawler at http://127.0.0.1:${PORT}"
python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$DIR"
