#!/usr/bin/env bash
set -euo pipefail
node --check _worker.js
node --check hillaxx-ai.js
node -e 'JSON.parse(require("fs").readFileSync("_routes.json","utf8")); console.log("routes JSON: PASS")'
grep -q 'PHASE 3 — ADVANCED BUSINESS DISCOVERY' _worker.js
grep -q 'while (true)' _worker.js
echo 'Phase 3 static checks: PASS'
