# Autod Finance AI

Sistema automatizado de monitoramento financeiro com n8n, BRAPI, NewsAPI, Google Gemini e Gmail.

O projeto coleta cotacoes de ativos brasileiros, busca notícias relacionadas, usa IA generativa para gerar uma análise contextual e entrega um relatorio executivo em HTML por e-mail.

> Este repositorio e um pacote de portifolio. O workflow real do n8n deve ser exportado pelo usuario e colocado em `workflow/autod-finance-ai.json`.

## Visao Geral

### Workflow no n8n

![Fluxo n8n do Autod Finance AI](docs/fluxo-n8n.png)

### Arquitetura do Pipeline

```mermaid
flowchart TD
    A["Lista de tickers"] --> B["Split Out"]
    B --> C["Loop Over Items"]
    C --> D["BRAPI - Cotacoes"]
    D --> E["Preparar Cotacao"]
    E --> C
    C --> F["Aggregate"]
    F --> G["NewsAPI - Noticias"]
    G --> H["Preparar Noticias"]
    F --> I["Merge - Dados e Noticias"]
    H --> I
    I --> J["Montar Contexto IA"]
    J --> K["Google Gemini"]
    K --> L["Preparar Resposta IA"]
    I --> M["Merge Final"]
    L --> M
    M --> N["Montar E-mail HTML"]
    N --> O["Gmail"]
```

## Funcionalidades

- Consulta automatica de cotacoes via BRAPI.
- Busca de noticias relacionadas via NewsAPI.
- Analise contextual com Google Gemini.
- Score de sentimento das noticias.
- Resumo executivo em linguagem corporativa.
- Analise individual por ativo.
- Relatorio HTML responsivo para e-mail.
- Envio automatico pelo Gmail.
- Estrutura pronta para evoluir com historico, dashboard e Telegram.

## Tecnologias

- n8n
- Docker
- JavaScript
- BRAPI
- NewsAPI
- Google Gemini
- Gmail API
- HTML e CSS inline para e-mail

## Estrutura

```text
autod-finance-ai/
├── README.md
├── LICENSE
├── .gitignore
├── .env.example
├── assets/
├── docs/
├── exemplos/
├── prompts/
└── workflow/
```

## Como Usar

1. Configure o n8n com Docker seguindo [docs/instalacao-n8n-docker.md](docs/instalacao-n8n-docker.md).
2. Crie suas credenciais no n8n para BRAPI, NewsAPI, Gemini e Gmail.
3. Exporte seu workflow real do n8n.
4. Coloque o JSON exportado em `workflow/autod-finance-ai.json`.
5. Use os prompts em `prompts/` e o exemplo de codigo do e-mail em `exemplos/autod_finance_email_v2.js`.

## Variaveis de Ambiente

Copie `.env.example` para `.env` apenas no seu ambiente local. Nunca suba `.env` para o GitHub.

```bash
cp .env.example .env
```

## Exemplo de Relatorio

O relatorio final combina:

- dados quantitativos dos ativos;
- noticias recentes;
- resumo executivo da IA;
- score de sentimento;
- analise por ativo;
- lista de noticias consideradas.

Veja tambem [exemplos/README.md](exemplos/README.md).

## Seguranca

Este repositorio nao deve conter tokens, credenciais OAuth, API keys ou exports com segredos. Leia [docs/seguranca.md](docs/seguranca.md) antes de publicar.

## Roadmap

Consulte [docs/roadmap.md](docs/roadmap.md).

## Licenca

Distribuido sob a licenca MIT. Veja [LICENSE](LICENSE).

