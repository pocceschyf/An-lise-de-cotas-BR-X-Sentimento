# Arquitetura

O Autod Finance AI e organizado como um pipeline dentro do n8n.

## Fluxo Principal

1. **Entrada de tickers**  
   Define os ativos monitorados, por exemplo `PETR4`, `WEGE3`, `ITUB4` e `VALE3`.

2. **Split Out + Loop Over Items**  
   Separa cada ticker e executa a consulta individualmente.

3. **BRAPI**  
   Busca cotacao, variacao, abertura, maxima, minima, volume, valor de mercado e logo.

4. **Preparar cotacao**  
   Normaliza os nomes dos campos para o relatorio.

5. **Aggregate**  
   Junta todos os ativos em um array `ativos`.

6. **NewsAPI**  
   Busca noticias relacionadas aos tickers e nomes das empresas.

7. **Preparar noticias**  
   Limpa e limita os artigos enviados para IA.

8. **Merge - Dados e Noticias**  
   Une cotacoes e noticias em um unico JSON.

9. **Montar contexto IA**  
   Converte dados estruturados em um contexto legivel para o Gemini.

10. **Google Gemini**  
   Gera resumo executivo, score de sentimento, insights e analises por ativo.

11. **Preparar resposta IA**  
   Normaliza a resposta do modelo em campos simples para o HTML.

12. **Montar e-mail**  
   Gera o relatorio HTML corporativo.

13. **Gmail**  
   Envia o relatorio para o destinatario.

## Diagrama

```mermaid
flowchart LR
    T["Tickers"] --> B["BRAPI"]
    T --> N["NewsAPI"]
    B --> A["Aggregate"]
    N --> M["Merge"]
    A --> M
    M --> C["Contexto IA"]
    C --> G["Gemini"]
    G --> R["Relatorio HTML"]
    R --> E["Gmail"]
```

## Decisoes de Projeto

- O workflow evita hardcode de ativos no relatorio.
- O HTML recebe arrays dinamicos e se adapta ao numero de acoes.
- A IA nao faz recomendacoes de investimento.
- Noticias e cotacoes sao tratadas como contexto, nao como causalidade comprovada.
