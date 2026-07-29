# Instalacao e Configuracao do n8n com Docker

Este guia mostra uma configuracao local simples para desenvolvimento.

## Pre-requisitos

- Docker Desktop instalado.
- Conta no Gmail/Google Cloud para OAuth.
- Chave da BRAPI.
- Chave da NewsAPI.
- Chave do Google Gemini.

## Subir o n8n

```bash
docker volume create n8n_data

docker run -d \
  --name n8n-autod \
  --restart unless-stopped \
  -p 5678:5678 \
  -e N8N_HOST=localhost \
  -e N8N_PORT=5678 \
  -e N8N_PROTOCOL=http \
  -e WEBHOOK_URL=http://localhost:5678/ \
  -v n8n_data:/home/node/.n8n \
  n8nio/n8n
```

No Windows PowerShell:

```powershell
docker volume create n8n_data

docker run -d `
  --name n8n-autod `
  --restart unless-stopped `
  -p 5678:5678 `
  -e N8N_HOST=localhost `
  -e N8N_PORT=5678 `
  -e N8N_PROTOCOL=http `
  -e WEBHOOK_URL=http://localhost:5678/ `
  -v n8n_data:/home/node/.n8n `
  n8nio/n8n
```

Acesse:

```text
http://localhost:5678
```

## Reiniciar Depois

```bash
docker start n8n-autod
```

## Webhooks Publicos

Para Telegram Trigger, WhatsApp ou qualquer webhook externo, `localhost` nao funciona. Use uma URL HTTPS publica com Cloudflare Tunnel, ngrok ou uma VPS.

Exemplo com variavel publica:

```bash
-e WEBHOOK_URL=https://seu-dominio-ou-tunnel/
```

## Credenciais no n8n

Configure as credenciais diretamente no n8n:

- BRAPI: header `Authorization: Bearer SUA_CHAVE`.
- NewsAPI: header `X-Api-Key: SUA_CHAVE`.
- Gemini: credencial do Google Gemini Chat Model.
- Gmail: OAuth2 configurado no Google Cloud.

Nunca coloque chaves reais em arquivos versionados.
