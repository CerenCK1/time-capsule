#!/usr/bin/env bash
# Server setup: Node 22, nginx reverse proxy, systemd service. Safe to run again.
# Run from your machine: ./deploy/setup-server.sh
set -euo pipefail
cd "$(dirname "$0")"
source ./.env

ssh "$SSH_TARGET" DOMAIN="$DOMAIN" APP_DIR="$APP_DIR" APP_PORT="$APP_PORT" FIREBASE_PROJECT_ID="$FIREBASE_PROJECT_ID" 'bash -s' <<'REMOTE'
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
# npm runs a no-op "node-gyp rebuild" for better-sqlite3 even with its prebuilt binary, and that needs make.
apt-get install -y curl ca-certificates nginx rsync make
if ! command -v node >/dev/null || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 22 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
mkdir -p "$APP_DIR"

cat > /etc/systemd/system/hackathon.service <<UNIT
[Unit]
Description=Time Capsule backend
After=network.target

[Service]
WorkingDirectory=$APP_DIR
ExecStart=/usr/bin/node src/index.js
Environment=NODE_ENV=production
Environment=PORT=$APP_PORT
Environment=HOST=127.0.0.1
Environment=FIREBASE_PROJECT_ID=$FIREBASE_PROJECT_ID
# The database lives in /var/lib/time-capsule, outside APP_DIR, so deploys never delete it.
StateDirectory=time-capsule
Environment=DB_PATH=/var/lib/time-capsule/app.db
# Secrets such as GEMINI_API_KEY. Values here override the lines above, so do not copy .env.example as is.
EnvironmentFile=-$APP_DIR/.env
Restart=always

[Install]
WantedBy=multi-user.target
UNIT

cat > /etc/nginx/sites-available/hackathon <<NGINX
server {
    listen 80;
    server_name $DOMAIN *.$DOMAIN;
    location / {
        proxy_pass http://127.0.0.1:$APP_PORT;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
NGINX
ln -sf /etc/nginx/sites-available/hackathon /etc/nginx/sites-enabled/hackathon
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx
systemctl daemon-reload
systemctl enable hackathon
echo "Server setup done."
REMOTE
