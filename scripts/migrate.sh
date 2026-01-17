#!/bin/bash
# Script de migração do banco de dados

set -e

echo "🔄 Iniciando migração do banco de dados..."

# Verifica se DATABASE_URL está definida
if [ -z "$DATABASE_URL" ]; then
  echo "❌ ERROR: DATABASE_URL não está definida"
  exit 1
fi

echo "📊 Executando Prisma DB Push..."
npx prisma db push --accept-data-loss

echo "✅ Migração concluída com sucesso!"

# Opcional: Seed inicial se necessário
if [ "$RUN_SEED" = "true" ]; then
  echo "🌱 Executando seed..."
  # Adicione comando de seed aqui se tiver
fi

echo "✅ Tudo pronto!"
