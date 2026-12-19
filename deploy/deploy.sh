#!/usr/bin/env bash
# Sync code to the server, install deps, restart, and check /health.
# Run from your machine: ./deploy/deploy.sh
set -euo pipefail
cd "$(dirname "$0")"
source ./.env
cd ..

# Build the React app locally; Express serves web/dist on the server.
npm --prefix web ci
npm --prefix web run build

rsync -az --delete \
  --exclude node_modules --exclude .git --exclude .env --exclude deploy/.env \
  ./ "$SSH_TARGET:$APP_DIR/"

ssh "$SSH_TARGET" "cd $APP_DIR && npm ci --omit=dev && systemctl restart hackathon && sleep 1 && curl -fsS http://127.0.0.1:$APP_PORT/health"
echo
curl -fsS "http://$DOMAIN/health" && echo
