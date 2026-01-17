# Guia de Deploy - Produção com Docker Swarm e Traefik

## 📋 Pré-requisitos na VPS

- ✅ Docker Swarm inicializado
- ✅ Traefik rodando na rede `minha_rede`
- ✅ PostgreSQL rodando (criar banco `openpdf`)
- ✅ Porta 3000 liberada internamente

## 🚀 Passos para Deploy

### 1. Criar o banco de dados no PostgreSQL

```bash
# Conecte ao PostgreSQL
psql -U postgres

# Crie o banco
CREATE DATABASE openpdf;

# Verifique
\l
```

### 2. Configure as variáveis de ambiente

```bash
# Copie o arquivo de exemplo
cp .env.production.example .env.production

# Edite com seus valores reais
nano .env.production
```

### 3. Build da imagem Docker

```bash
# Na máquina local ou na VPS
cd /path/to/openpdf
docker build -t openpdf-api:latest ./backend
```

### 4. Deploy no Swarm

```bash
# Carregue as variáveis
export $(cat .env.production | grep -v '^#' | xargs)

# Deploy
docker stack deploy -c docker-compose.prod.yml openpdf
```

### 5. Execute a migração do banco

```bash
# Encontre o container
docker ps | grep openpdf_api

# Execute a migração
docker exec -it <CONTAINER_ID> npx prisma db push
```

### 6. Crie a primeira API Key

```bash
# Entre no container
docker exec -it <CONTAINER_ID> sh

# Execute script para criar key
npx tsx -e "
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const { nanoid } = require('nanoid');

const prisma = new PrismaClient();

async function createKey() {
  const rawKey = 'sk_live_' + nanoid(40);
  const hashedKey = await bcrypt.hash(rawKey, 10);
  
  await prisma.apiKey.create({
    data: {
      key: hashedKey,
      name: 'Chave Principal',
      scopes: ['templates:read', 'templates:write', 'pdfs:generate']
    }
  });
  
  console.log('✅ API Key criada:', rawKey);
  console.log('⚠️  GUARDE ESTA CHAVE - Ela não será mostrada novamente!');
  await prisma.\$disconnect();
}

createKey();
"
```

## 📊 Verificações

```bash
# Status dos serviços
docker service ls

# Logs
docker service logs -f openpdf_api

# Saúde da API
curl https://pdf.seudominio.com/health
```

## 🔄 Atualizar Aplicação

```bash
# 1. Build nova imagem
docker build -t openpdf-api:latest ./backend

# 2. Atualize o serviço (zero downtime)
docker service update --image openpdf-api:latest openpdf_api
```

## 🔧 Troubleshooting

### Serviço não inicia
```bash
docker service ps openpdf_api --no-trunc
```

### Problemas de rede
```bash
docker network inspect minha_rede
```

### Logs detalhados
```bash
docker service logs --tail 100 openpdf_api
```
