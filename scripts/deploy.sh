#!/bin/bash
# Script de deploy para produção

set -e

echo "🚀 Iniciando deploy para produção..."

# Carrega variáveis de ambiente
if [ -f .env.production ]; then
  export $(cat .env.production | grep -v '^#' | xargs)
else
  echo "❌ Arquivo .env.production não encontrado!"
  exit 1
fi

# Build da imagem
echo "🔨 Buildando imagem Docker..."
docker build -t openpdf-api:latest ./backend

# Opcional: Tag e push para registry
if [ ! -z "$DOCKER_REGISTRY" ]; then
  echo "📤 Fazendo push para registry..."
  docker tag openpdf-api:latest $DOCKER_REGISTRY/openpdf-api:latest
  docker push $DOCKER_REGISTRY/openpdf-api:latest
fi

# Deploy no Swarm
echo "📦 Fazendo deploy no Docker Swarm..."
docker stack deploy -c docker-compose.prod.yml openpdf --with-registry-auth

echo "⏳ Aguardando serviços ficarem prontos..."
sleep 10

# Verifica status
echo "📊 Status dos serviços:"
docker service ls | grep openpdf

echo ""
echo "✅ Deploy concluído!"
echo "🔗 API disponível em: https://$DOMAIN"
echo ""
echo "📝 Próximos passos:"
echo "  1. Rodar migração: ./scripts/run-migration.sh"
echo "  2. Verificar logs: docker service logs -f openpdf_api"
echo "  3. Criar API key inicial"
