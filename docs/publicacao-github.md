# Publicacao no GitHub

## 1. Criar o repositorio

No GitHub, crie um repositorio chamado:

```text
autod-finance-ai
```

Descricao sugerida:

```text
Sistema inteligente de monitoramento financeiro com n8n, BRAPI, NewsAPI, Gemini e Gmail.
```

## 2. Revisar segredos

Antes de publicar, confirme:

- `.env` nao existe no commit.
- `workflow/autod-finance-ai.json` nao contem tokens.
- Prints nao mostram chaves.
- O export real do n8n foi revisado.

## 3. Comandos

Na pasta `autod-finance-ai`:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/autod-finance-ai.git
git push -u origin main
```

## 4. Depois de Publicar

Sugestoes para deixar o projeto mais forte:

- Adicionar print do workflow em `docs/`.
- Adicionar print do e-mail gerado em `docs/`.
- Adicionar o workflow real exportado, se estiver sem segredos.
- Escrever um post no LinkedIn explicando arquitetura e aprendizados.
