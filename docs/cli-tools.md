# CLI Tools - PDF Template Engine

Scripts de linha de comando para facilitar o gerenciamento da API.

## 📋 Scripts Disponíveis

### 1. CLI Manager Interativo (`cli-manager.sh`)

Interface interativa com menu para todas as operações.

**Uso:**
```bash
./scripts/cli-manager.sh
```

**Funcionalidades:**
- ✅ Criar API Keys
- ✅ Listar API Keys
- ✅ Criar Templates
- ✅ Listar Templates
- ✅ Gerar PDF de teste

---

### 2. Comandos Rápidos (`quick.sh`)

Comandos one-liner para operações comuns.

**Uso:**
```bash
# Verificar saúde da API
./scripts/quick.sh health

# Criar API key
./scripts/quick.sh key:create my-key-name

# Listar API keys
./scripts/quick.sh key:list

# Listar templates (requer PDF_API_KEY)
export PDF_API_KEY="sk_live_xxx"
./scripts/quick.sh template:list

# Obter template específico
./scripts/quick.sh template:get relatorio-mensal-v1

# Gerar PDF
./scripts/quick.sh pdf:render relatorio-mensal-v1 "Meu Relatório"

# Verificar status do PDF
./scripts/quick.sh pdf:status <document-id>
```

**Variáveis de Ambiente:**
- `API_URL` - URL base da API (default: http://localhost:3000)
- `PDF_API_KEY` - Sua API key para requests autenticados

---

### 3. Cloudflare Tunnel (`start-tunnel.sh`)

Expõe a API local para a internet usando Cloudflare Tunnel (estável e sem necessidade de conta).

**Uso:**
```bash
# Iniciar túnel na porta 3000 (padrão)
./scripts/start-tunnel.sh

# Ou especificar porta
./scripts/start-tunnel.sh 3000
```

**O que você verá:**
```
+--------------------------------------------------------------------------------------------+
|  Your quick Tunnel has been created! Visit it at (it may take some time to be reachable): |
|  https://random-name-123.trycloudflare.com                                                 |
+--------------------------------------------------------------------------------------------+
```

Use a URL fornecida para acessar sua API de qualquer lugar!

**✨ Vantagens:**
- ✅ **Sem senha** - Acesso direto, sem tela de proteção
- ✅ **Estável** - Infraestrutura Cloudflare
- ✅ **Rápido** - CDN global
- ✅ **Gratuito** - Não precisa de conta

**⚠️ Importante:**
- Mantenha o terminal com cloudflared aberto
- A URL muda cada vez que você reinicia
- Para URL permanente, crie conta gratuita no Cloudflare

---

## 🚀 Exemplos Práticos

### Fluxo Completo

```bash
# 1. Criar API key
./scripts/quick.sh key:create production-key
# Salvar o apiKey retornado

# 2. Exportar a key
export PDF_API_KEY="sk_live_xxxxx"

# 3. Criar template usando CLI interativo
./scripts/cli-manager.sh
# Escolher opção 3

# 4. Gerar PDF de teste
./scripts/quick.sh pdf:render meu-template "Relatório Janeiro"

# 5. Verificar resultado
./scripts/quick.sh pdf:status <document-id-retornado>
```

### Teste com n8n Remoto

```bash
# Terminal 1: Rodar API
cd backend
npm run dev

# Terminal 2: Iniciar túnel
./scripts/start-tunnel.sh

# Copiar a URL do ngrok (ex: https://abc123.ngrok.io)
# Usar essa URL no n8n HTTP Request node
```

---

## 🔧 Requisitos

- `curl` - Instalado por padrão no macOS
- `jq` - Para formatar JSON
  ```bash
  brew install jq
  ```
- `cloudflared` - Para túnel público (já instalado)
  ```bash
  brew install cloudflared
  ```

---

## 💡 Dicas

### Salvar API Key no Perfil

Adicione ao `~/.zshrc` ou `~/.bashrc`:
```bash
export PDF_API_KEY="sk_live_sua_chave_aqui"
export API_URL="http://localhost:3000"
```

### Aliases Úteis

```bash
alias pdf-api='cd /Users/rannielsonmax/apps/openpdf && npm run dev --prefix backend'
alias pdf-cli='cd /Users/rannielsonmax/apps/openpdf && ./scripts/cli-manager.sh'
alias pdf-tunnel='cd /Users/rannielsonmax/apps/openpdf && ./scripts/start-tunnel.sh'
```

### Verificação Rápida

```bash
# Health check
curl http://localhost:3000/health

# Com jq para melhor formatação
curl -s http://localhost:3000/health | jq .
```

---

## 🐛 Troubleshooting

### Erro: "jq: command not found"
```bash
brew install jq
```

### Erro: "PDF_API_KEY not set"
```bash
export PDF_API_KEY="sua-chave-aqui"
```

### localtunnel não inicia
```bash
# Verificar se está instalado
which lt

# Instalar/reinstalar
npm install -g localtunnel
```

### Porta já em uso
```bash
# Verificar o que está usando a porta 3000
lsof -i :3000

# Matar processo se necessário
kill -9 <PID>
```

---

## 📚 Recursos Adicionais

- [Documentação da API](../README.md)
- [Guia de Integração n8n](../docs/n8n-integration.md)
- [Walkthrough de Testes](../../.gemini/antigravity/brain/072aadea-d2a1-4343-8694-72dae7b7e2e7/walkthrough.md)
