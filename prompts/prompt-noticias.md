# Busca de Noticias

Expressao recomendada para o parametro `q` do node NewsAPI.

```javascript
{{
  ($json.ativos ?? [])
    .map((ativo) => {
      const ticker = String(ativo.Ticker ?? "").toUpperCase();

      const nomesBusca = {
        PETR3: "Petrobras",
        PETR4: "Petrobras",
        WEGE3: "WEG",
        ITUB3: "Itau",
        ITUB4: "Itau",
        VALE3: "Vale",
        BBAS3: "Banco do Brasil",
        BBDC3: "Bradesco",
        BBDC4: "Bradesco",
        ABEV3: "Ambev",
        PRIO3: "PRIO",
        SUZB3: "Suzano",
        RENT3: "Localiza",
        MGLU3: "Magazine Luiza",
        ELET3: "Eletrobras",
        ELET6: "Eletrobras"
      };

      const empresa =
        nomesBusca[ticker] ??
        ativo.Empresa ??
        ticker;

      return `("${ticker}" OR "${empresa}")`;
    })
    .filter(Boolean)
    .join(" OR ")
}}
```

Parametros recomendados:

```text
language = pt
sortBy = publishedAt
pageSize = 10
```
