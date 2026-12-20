#!/usr/bin/env bash
# Update BulkAutopilot on the VPS after you uploaded new code. Touches ONLY bulkautopilot-api; Visitsly is never restarted.
# Usage:  bash /var/www/bulkautopilot/frontend/deploy/update.sh
set -euo pipefail
APP=/var/www/bulkautopilot
echo "==> backend dependencies"
cd "$APP/backend" && npm ci --omit=dev
echo "==> frontend build"
cd "$APP/frontend" && npm ci && npm run build
echo "==> restart only the BulkAutopilot API"
pm2 restart bulkautopilot-api --update-env
sleep 3
curl -fsS http://127.0.0.1:${PORT:-5100}/health && echo && echo "OK: API is up. The new frontend is live (static files)."
