#!/bin/bash
# Start Cloudflare Tunnel for the PDF API

PORT="${1:-3000}"

echo "🚀 Starting Cloudflare Tunnel for port $PORT..."
echo ""
echo "⚠️  Make sure your API is running on port $PORT"
echo ""

# Start cloudflare tunnel
cloudflared tunnel --url http://localhost:$PORT
