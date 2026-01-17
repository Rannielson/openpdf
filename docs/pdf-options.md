# PDF Generation - Opções e Configurações

## 📋 Variáveis Disponíveis

### Request Completo

```json
{
  "templateId": "seu-template-id",
  "config": {
    "paperSize": "A4" | "Letter",
    "orientation": "portrait" | "landscape"
  },
  "content": {
    "title": "Título do Relatório",
    "subtitle": "Subtítulo opcional",
    "items": [
      {
        "0": "valor coluna 0",
        "1": "valor coluna 1",
        "2": "valor coluna 2"
      }
    ]
  }
}
```

---

## ⚙️ Opções de Configuração

### `config.paperSize`

Tamanho do papel:
- `"A4"` (default) - 210 x 297 mm
- `"Letter"` - 8.5 x 11 polegadas (padrão EUA)

### `config.orientation`

Orientação da página:
- `"portrait"` (default) - Vertical
- `"landscape"` - Horizontal **← Use para muitas colunas!**

---

## 📊 Exemplos Práticos

### Exemplo 1: PDF Vertical (Portrait)

```json
{
  "templateId": "boletos-proseg",
  "config": {
    "orientation": "portrait"
  },
  "content": {
    "title": "Relatório de Inadimplência",
    "subtitle": "Janeiro/2026",
    "items": [
      {
        "0": "Pendente",
        "1": "João Silva - (11) 98765-4321",
        "2": "15/01/2026",
        "3": "Vencido",
        "4": "R$ 1.250,00",
        "5": "ABC-1234",
        "6": "João Silva"
      }
    ]
  }
}
```

### Exemplo 2: PDF Horizontal (Landscape) - Recomendado para 7+ colunas

```json
{
  "templateId": "boletos-proseg",
  "config": {
    "paperSize": "A4",
    "orientation": "landscape"  // ← Horizontal = mais espaço
  },
  "content": {
    "title": "Relatório Completo",
    "items": [...]
  }
}
```

### Exemplo 3: Múltiplas Linhas

```json
{
  "templateId": "boletos-proseg",
  "content": {
    
    "items": [
      {"0":"Situação 1","1":"Contato 1","2":"01/01","3":"OK","4":"R$ 100","5":"XXX-111","6":"Nome 1"},
      {"0":"Situação 2","1":"Contato 2","2":"02/01","3":"OK","4":"R$ 200","5":"YYY-222","6":"Nome 2"},
      {"0":"Situação 3","1":"Contato 3","2":"03/01","3":"OK","4":"R$ 300","5":"ZZZ-333","6":"Nome 3"}
    ]
  }
}
```

---

## ✨ Melhorias Implementadas

### ✅ Quebra Automática de Linha

O texto agora quebra automaticamente quando é muito longo para a célula:

**ANTES:**
```
Nome: João Silva dos Santos Ferrei... [cortado]
```

**AGORA:**
```
Nome: João Silva dos 
Santos Ferreira
```

**Propriedades CSS aplicadas:**
- `word-wrap: break-word` - Quebra palavras longas
- `overflow-wrap: break-word` - Quebra no overflow
- `hyphens: auto` - Hifenização automática
- `line-height: 1.4` - Espaçamento entre linhas
- `max-width: 200px` - Largura máxima por célula

### ✅ Headers Otimizados

Cabeçalhos usam ellipsis (...) quando muito longos:
```
"Situação Boleto Completo..." ao invés de cortar
```

---

## 💡 Dicas de Uso

### Para 7-8 colunas: Use Landscape

```bash
curl -X POST .../v1/pdfs/render \
  -d '{
    "templateId": "boletos-proseg",
    "config": {
      "orientation": "landscape"  // ← Essencial!
    },
    "content": {...}
  }'
```

### Para textos longos: O sistema já trata!

Não precisa truncar manualmente - o CSS quebra automaticamente:
```json
{
  "1": "João Silva dos Santos Ferreira - Telefone: (11) 98765-4321 - Email: joao@empresa.com"
}
```

### Para números: Use formatação adequada

```json
{
  "4": "R$ 1.250,00"  // ✅ Bom
  "4": "1250.00"       // ❌ Sem formatação
}
```

---

## 🎨 Tipos de Coluna

Definidos no template, afetam a formatação:

- `"text"` - Alinhado à esquerda, quebra linha
- `"number"` - Alinhado à direita, fonte monospace
- `"currency"` - Alinhado à direita, fonte monospace
- `"date"` - Alinhado à esquerda

---

## 🚀 Curl Completo de Exemplo

```bash
curl -X POST https://your-api-url.com/v1/pdfs/render \
  -H "Authorization: Bearer YOUR_API_KEY_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "templateId": "boletos-proseg",
    "config": {
      "paperSize": "A4",
      "orientation": "landscape"
    },
    "content": {
      "title": "Relatório de Inadimplência - ProSeg",
      "subtitle": "Período: Janeiro/2026",
      "items": [
        {
          "0": "🔴 Crítico",
          "1": "João Silva - (11) 98765-4321",
          "2": "15/01/2026",
          "3": "Vencido há 30 dias",
          "4": "R$ 1.250,00",
          "5": "ABC-1234",
          "6": "João Silva dos Santos"
        },
        {
          "0": "🟡 Pendente",
          "1": "Maria Santos - (11) 91234-5678",
          "2": "20/01/2026",
          "3": "Vencido há 15 dias",
          "4": "R$ 850,00",
          "5": "XYZ-9876",
          "6": "Maria Santos Costa"
        }
      ]
    }
  }'
```

**Resposta esperada (síncrona):**
```json
{
  "documentId": "uuid-aqui",
  "status": "DONE",
  "pdfUrl": "/pdfs/uuid.pdf"
}
```

**Download:**
```
https://your-api-url.com/pdfs/uuid.pdf
```
