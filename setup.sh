#!/usr/bin/env bash
set -e

# Install Docker if missing
if ! command -v docker &>/dev/null; then
  echo "Installing Docker..."
  curl -fsSL https://get.docker.com | sh
fi

# Prompt for required keys
echo ""
echo "=== Secure OpenClaw Setup ==="
echo ""

if [ ! -f .env ]; then
  cp .env.example .env

  read -rp "Anthropic API key: " ANTHROPIC_KEY
  read -rp "Composio API key:  " COMPOSIO_KEY
  read -rp "WhatsApp allowed DMs (phone numbers, comma-separated, or * for all): " WA_DMS
  read -rp "Telegram bot token (leave blank to skip): " TG_TOKEN

  # Generate random QR auth token for production security
  QR_TOKEN=$(openssl rand -hex 16 2>/dev/null || echo "")

  sed -i "s|ANTHROPIC_API_KEY=.*|ANTHROPIC_API_KEY=${ANTHROPIC_KEY}|" .env
  sed -i "s|COMPOSIO_API_KEY=.*|COMPOSIO_API_KEY=${COMPOSIO_KEY}|" .env
  sed -i "s|WHATSAPP_ALLOWED_DMS=.*|WHATSAPP_ALLOWED_DMS=${WA_DMS}|" .env
  if [ -n "$QR_TOKEN" ]; then
    sed -i "s|QR_AUTH_TOKEN=.*|QR_AUTH_TOKEN=${QR_TOKEN}|" .env
  fi

  if [ -n "$TG_TOKEN" ]; then
    read -rp "Telegram allowed DMs (Telegram user IDs, comma-separated, or * for all - get your ID from @userinfobot): " TG_DMS
    sed -i "s|TELEGRAM_BOT_TOKEN=.*|TELEGRAM_BOT_TOKEN=${TG_TOKEN}|" .env
    sed -i "s|TELEGRAM_ALLOWED_DMS=.*|TELEGRAM_ALLOWED_DMS=${TG_DMS}|" .env
  fi

  echo ""
  echo "Config saved to .env"
fi

# Build and start
docker compose up -d --build

echo ""
echo "=== Running ==="
HOST_IP=$(hostname -I | awk '{print $1}')
if [ -n "$QR_TOKEN" ]; then
  echo "WhatsApp QR: http://${HOST_IP}:4096/qr?token=${QR_TOKEN}"
  echo "⚠️  Keep this URL private - it grants WhatsApp access to your assistant"
else
  echo "WhatsApp QR: http://${HOST_IP}:4096/qr"
fi
echo "Status:      http://${HOST_IP}:4096/"
echo "Logs:        docker compose logs -f"
