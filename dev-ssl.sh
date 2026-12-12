#!/usr/bin/env bash
# HTTPS Vite for phone-browser GPS/camera (macOS / Linux / Git Bash).
# Accept the self-signed cert warning once on the phone, then Allow location.
set -euo pipefail
cd "$(dirname "$0")/app"
if [[ ! -f .certs/localhost-cert.pem ]]; then
  npm run gen:cert
fi
exec npm run dev:ssl "$@"
