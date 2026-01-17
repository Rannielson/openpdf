# PDF Template Engine as a Service

A production-ready API service for generating dynamic PDFs from templates and structured data. Built for automation workflows (n8n, Zapier, etc.) with API key authentication.

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 20+ (for local development)

### Start the Services

```bash
cd /Users/rannielsonmax/apps/openpdf
docker-compose up -d
```

The API will be available at `http://localhost:3000`

### Create Your First API Key

```bash
curl -X POST http://localhost:3000/v1/auth/api-keys \
  -H "Content-Type: application/json" \
  -d '{
    "name": "my-first-key",
    "scopes": ["templates:write", "templates:read", "pdf:render", "pdf:read"]
  }'
```

**Save the `apiKey` - it's only shown once!**

## 📖 API Documentation

### Authentication

All endpoints (except API key creation) require Bearer token authentication:

```
Authorization: Bearer sk_live_xxxxx
```

### Endpoints

#### **Create API Key**
```http
POST /v1/auth/api-keys
Content-Type: application/json

{
  "name": "production-key",
  "scopes": ["pdf:render", "pdf:read"]
}
```

Available scopes: `templates:read`, `templates:write`, `pdf:render`, `pdf:read`

---

#### **Create Template**
```http
POST /v1/templates
Authorization: Bearer sk_live_xxx
Content-Type: application/json

{
  "id": "monthly-report-v1",
  "name": "Monthly Performance Report",
  "subtitle": "Company Metrics",
  "paperSize": "A4",
  "orientation": "portrait",
  "columnsCount": 3,
  "columnsDefinition": {
    "0": { "label": "Revenue", "type": "currency" },
    "1": { "label": "Clients", "type": "number" },
    "2": { "label": "Average Ticket", "type": "currency" }
  }
}
```

---

#### **List Templates**
```http
GET /v1/templates
Authorization: Bearer sk_live_xxx
```

---

#### **Render PDF**
```http
POST /v1/pdfs/render
Authorization: Bearer sk_live_xxx
Content-Type: application/json

{
  "templateId": "monthly-report-v1",
  "content": {
    "title": "Performance Report",
    "subtitle": "January 2026",
    "items": [
      { "0": "R$ 30,000.00", "1": "150", "2": "R$ 200.00" },
      { "0": "R$ 45,000.00", "1": "200", "2": "R$ 225.00" }
    ]
  }
}
```

Response:
```json
{
  "documentId": "uuid",
  "status": "PROCESSING"
}
```

---

#### **Get PDF Status**
```http
GET /v1/pdfs/:documentId
Authorization: Bearer sk_live_xxx
```

Response:
```json
{
  "id": "uuid",
  "status": "DONE",
  "pdfUrl": "/pdfs/uuid.pdf",
  "createdAt": "2026-01-11T19:00:00Z"
}
```

Download: `http://localhost:3000/pdfs/uuid.pdf`

## 🤖 n8n Integration

### HTTP Request Node Configuration

**URL:** `http://localhost:3000/v1/pdfs/render`  
**Method:** POST

**Headers:**
```json
{
  "Authorization": "Bearer sk_live_xxxxx",
  "Content-Type": "application/json"
}
```

**Body:**
```json
{
  "templateId": "monthly-report-v1",
  "content": {
    "title": "{{ $json.title }}",
    "subtitle": "{{ $json.period }}",
    "items": {{ $json.data }}
  }
}
```

### Workflow Example

1. **Trigger** (Schedule/Webhook)
2. **HTTP Request** - Render PDF
3. **HTTP Request** - Get PDF URL (use documentId from step 2)
4. **Send Email** - Attach PDF URL

## 🛠️ CLI Tools

Scripts de linha de comando para facilitar o gerenciamento:

### CLI Interativo
```bash
./scripts/cli-manager.sh
```

Menu interativo para:
- Criar e listar API keys
- Criar e listar templates
- Gerar PDFs de teste

### Comandos Rápidos
```bash
# Health check
./scripts/quick.sh health

# Criar API key
./scripts/quick.sh key:create my-key

# Listar templates
export PDF_API_KEY="sk_live_xxx"
./scripts/quick.sh template:list

# Gerar PDF
./scripts/quick.sh pdf:render template-id "My Report"
```

### Túnel para Testes Remotos
```bash
# Expor API local para internet (útil para n8n na nuvem)
./scripts/start-tunnel.sh
```

Isso inicia um Cloudflare Tunnel e fornece uma URL pública como `https://random-name-123.trycloudflare.com` que você pode usar em qualquer lugar - **sem necessidade de senha ou configuração!**

📖 **Documentação completa:** [docs/cli-tools.md](docs/cli-tools.md)

## 🛠️ Development

### Local Setup (Without Docker)

```bash
cd backend
npm install

# Copy env file
cp .env.example .env

# Start PostgreSQL
docker-compose up -d postgres

# Run migrations
npx prisma db push

# Start dev server
npm run dev
```

### Database Management

```bash
# Open Prisma Studio
npm run db:studio

# Create migration
npm run db:migrate

# Reset database
npx prisma migrate reset
```

## 📁 Project Structure

```
openpdf/
├── backend/
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/          # API key management
│   │   │   ├── templates/     # Template CRUD
│   │   │   └── pdfs/          # PDF rendering
│   │   ├── middlewares/       # Auth & scope checking
│   │   ├── lib/               # Prisma client
│   │   └── server.ts          # Fastify server
│   └── prisma/
│       └── schema.prisma
└── docker-compose.yml
```

## 🔐 Security

- API keys are hashed with bcrypt (never stored in plain text)
- Scope-based authorization (templates:read, pdf:render, etc.)
- HTTPS recommended for production
- Rate limiting (implement via reverse proxy)

## 🚢 Production Deployment

### Recommendations

1. **Storage:** Replace local filesystem with S3/MinIO
2. **CDN:** Serve PDFs via CloudFront/Cloudflare
3. **Proxy:** Use Traefik/Nginx with SSL
4. **Monitoring:** Add Sentry for error tracking
5. **Queue:** Move PDF rendering to job queue (Bull/BullMQ)

### Environment Variables

```bash
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://user:pass@host:5432/db
STORAGE_PATH=/app/storage/pdfs
LOG_LEVEL=warn
```

## 📊 Performance

- **Rendering Time:** ~1-3s per PDF (depends on complexity)
- **Concurrent Requests:** Limited by Playwright instances
- **Recommendations:** Use job queue for production loads

## 🐛 Troubleshooting

### Playwright Errors
Ensure Chromium is installed:
```bash
npx playwright install chromium
```

### Database Connection
Check if PostgreSQL is running:
```bash
docker-compose ps
```

### PDF Not Generating
Check logs:
```bash
docker-compose logs api
```

## 📄 License

MIT
