# Seguranca

Antes de publicar no GitHub, confira estes pontos.

## Nunca Subir

- API Key da BRAPI.
- API Key da NewsAPI.
- API Key do Gemini.
- Token do Telegram.
- Client Secret do Google OAuth.
- Arquivos `.env` reais.
- Exports do n8n contendo credenciais.

## Workflow do n8n

O export do workflow normalmente referencia credenciais pelo nome/id interno, mas nao deve conter os segredos. Mesmo assim, sempre abra o JSON e procure por:

```text
apiKey
secret
token
Authorization
Bearer
clientSecret
password
credential
```

## Boas Praticas

- Use credenciais nativas do n8n.
- Use `.env` apenas localmente.
- Revogue chaves que aparecerem em prints ou commits.
- Evite publicar URLs de webhooks ativos.
- Nao compartilhe prints com headers visiveis.

## Aviso Financeiro

O relatorio tem carater informativo. Ele nao deve ser apresentado como recomendacao de compra, venda ou manutencao de ativos.
