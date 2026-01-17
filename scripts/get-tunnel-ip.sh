#!/bin/bash
# Get your public IP for localtunnel (official method)

echo "🌐 Descobrindo senha do túnel..."
echo ""

TUNNEL_PASSWORD=$(curl -s https://loca.lt/mytunnelpassword)

echo "Sua senha do localtunnel é: $TUNNEL_PASSWORD"
echo ""
echo "Use esta senha na tela de proteção do localtunnel!"
echo ""

# Copy to clipboard
echo "$TUNNEL_PASSWORD" | pbcopy
echo "✓ Senha copiada para clipboard!"
