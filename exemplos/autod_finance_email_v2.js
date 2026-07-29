const dados = $input.first().json;

/*
============================================================
AUTOD FINANCE AI - EMAIL EXECUTIVO
============================================================

Use este codigo no node "Montar E-mail" do n8n.

Entrada esperada apos o Merge "Unir Dados e IA":

{
  "ativos": [...],
  "noticias": [...],
  "resumo_ia": "...",
  "sentimento_ia": 65,
  "cenario_ia": "Misto",
  "insights_ia": [...],
  "analise_ativos_ia": [...]
}
*/

const ativos = Array.isArray(dados.ativos) ? dados.ativos : [];
const noticias = Array.isArray(dados.noticias) ? dados.noticias : [];

const resumoIa =
  typeof dados.resumo_ia === "string" ? dados.resumo_ia.trim() : "";

const sentimentoIaBruto = Number(
  dados.sentimento_ia ?? dados.sentimento ?? dados.score_noticias
);

const sentimentoIa = Number.isFinite(sentimentoIaBruto)
  ? Math.min(100, Math.max(0, sentimentoIaBruto))
  : 50;

const cenarioIa =
  dados.cenario_ia ??
  dados.cenario ??
  dados.sentimento_noticias ??
  "Neutro";

const insightsIa = Array.isArray(dados.insights_ia) ? dados.insights_ia : [];

const analisesAtivosIa = Array.isArray(dados.analise_ativos_ia)
  ? dados.analise_ativos_ia
  : [];

function valorNumerico(valor) {
  if (valor === null || valor === undefined || valor === "") return null;
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : null;
}

function escaparHtml(valor) {
  return String(valor ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function obterCampo(objeto, nomes, fallback = null) {
  for (const nome of nomes) {
    const valor = objeto?.[nome];
    if (valor !== undefined && valor !== null && valor !== "") return valor;
  }
  return fallback;
}

function obterVariacaoPercentual(ativo) {
  return obterCampo(ativo, [
    "Variação percentual",
    "Variação Percentual",
    "Variacao percentual",
    "Variação %",
    "regularMarketChangePercent",
  ]);
}

function formatarMoeda(valor) {
  const numero = valorNumerico(valor);
  if (numero === null) return "Não disponível";

  return numero.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatarVariacaoMonetaria(valor) {
  const numero = valorNumerico(valor);
  if (numero === null) return "Não disponível";

  const moeda = Math.abs(numero).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  if (numero > 0) return `+${moeda}`;
  if (numero < 0) return `-${moeda}`;
  return moeda;
}

function formatarPercentual(valor) {
  const numero = valorNumerico(valor);
  if (numero === null) return "Não disponível";

  const sinal = numero > 0 ? "+" : "";
  return `${sinal}${numero.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`;
}

function formatarNumeroCompacto(valor) {
  const numero = valorNumerico(valor);
  if (numero === null) return "Não disponível";

  return new Intl.NumberFormat("pt-BR", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(numero);
}

function formatarDataHora(data) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(data);
}

function formatarData(data) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(data);
}

function formatarDataNoticia(valor) {
  if (!valor) return "Data não informada";
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return String(valor);

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(data);
}

function limitarTexto(texto, limite = 58) {
  const valor = String(texto ?? "");
  return valor.length <= limite ? valor : `${valor.slice(0, limite - 3)}...`;
}

function configuracaoVariacao(valor) {
  const numero = valorNumerico(valor);

  if (numero === null) {
    return {
      cor: "#64748b",
      fundo: "#f8fafc",
      borda: "#e2e8f0",
      icone: "●",
    };
  }

  if (numero > 0) {
    return {
      cor: "#047857",
      fundo: "#ecfdf5",
      borda: "#a7f3d0",
      icone: "▲",
    };
  }

  if (numero < 0) {
    return {
      cor: "#b91c1c",
      fundo: "#fef2f2",
      borda: "#fecaca",
      icone: "▼",
    };
  }

  return {
    cor: "#64748b",
    fundo: "#f8fafc",
    borda: "#e2e8f0",
    icone: "●",
  };
}

function configuracaoSentimento(score) {
  const numero = valorNumerico(score) ?? 50;

  if (numero >= 60) {
    return {
      cor: "#047857",
      fundo: "#ecfdf5",
      borda: "#a7f3d0",
      icone: "▲",
      descricao: "Positivo",
    };
  }

  if (numero <= 39) {
    return {
      cor: "#b91c1c",
      fundo: "#fef2f2",
      borda: "#fecaca",
      icone: "▼",
      descricao: "Negativo",
    };
  }

  return {
    cor: "#b45309",
    fundo: "#fffbeb",
    borda: "#fde68a",
    icone: "●",
    descricao: "Neutro ou misto",
  };
}

function obterAnaliseAtivo(ticker) {
  const encontrado = analisesAtivosIa.find((item) => {
    return (
      String(item?.ticker ?? "").toUpperCase().trim() ===
      String(ticker ?? "").toUpperCase().trim()
    );
  });

  if (!encontrado) return null;

  return {
    analise:
      encontrado.analise ??
      encontrado.texto ??
      encontrado.insight ??
      "",
    confianca: encontrado.confianca ?? encontrado.confiança ?? "",
    fontes: Array.isArray(encontrado.fontes) ? encontrado.fontes : [],
  };
}

function gerarLogoHtml(ativo) {
  const ticker = escaparHtml(obterCampo(ativo, ["Ticker", "ticker"], "-"));
  const logo = obterCampo(ativo, ["Logo", "logo", "logourl", "logoUrl"]);

  if (logo) {
    return `
      <img
        src="${escaparHtml(logo)}"
        alt="${ticker}"
        width="38"
        height="38"
        style="width:38px;height:38px;border-radius:9px;object-fit:contain;background-color:#ffffff;border:1px solid #e5e7eb;display:block;"
      >
    `;
  }

  return `
    <div style="width:38px;height:38px;line-height:38px;border-radius:9px;text-align:center;background-color:#e2e8f0;color:#475569;font-size:13px;font-weight:700;">
      ${ticker.substring(0, 1)}
    </div>
  `;
}

function gerarBarra(valor, cor) {
  const numero = valorNumerico(valor) ?? 0;
  const largura = Math.min(100, Math.max(4, Math.abs(numero) * 12));

  return `
    <div style="margin-top:8px;width:100%;max-width:100px;height:5px;background-color:#e5e7eb;border-radius:999px;overflow:hidden;margin-left:auto;">
      <div style="width:${largura}%;height:5px;background-color:${cor};border-radius:999px;"></div>
    </div>
  `;
}

const agora = new Date();
const dataAtualizacao = formatarDataHora(agora);
const dataAssunto = formatarData(agora);

const ativosComVariacao = ativos.filter(
  (ativo) => valorNumerico(obterVariacaoPercentual(ativo)) !== null
);

const somaVariacoes = ativosComVariacao.reduce((total, ativo) => {
  return total + (valorNumerico(obterVariacaoPercentual(ativo)) ?? 0);
}, 0);

const mediaVariacoes =
  ativosComVariacao.length > 0 ? somaVariacoes / ativosComVariacao.length : 0;

const ranking = [...ativosComVariacao].sort((a, b) => {
  return (
    (valorNumerico(obterVariacaoPercentual(b)) ?? 0) -
    (valorNumerico(obterVariacaoPercentual(a)) ?? 0)
  );
});

const melhorAtivo = ranking[0] ?? null;
const piorAtivo = ranking.length > 0 ? ranking[ranking.length - 1] : null;

const quantidadeAltas = ativos.filter(
  (ativo) => (valorNumerico(obterVariacaoPercentual(ativo)) ?? 0) > 0
).length;

const quantidadeQuedas = ativos.filter(
  (ativo) => (valorNumerico(obterVariacaoPercentual(ativo)) ?? 0) < 0
).length;

const quantidadeEstaveis =
  ativos.length - quantidadeAltas - quantidadeQuedas;

const volumeTotal = ativos.reduce((total, ativo) => {
  return total + (valorNumerico(obterCampo(ativo, ["Volume", "regularMarketVolume"])) ?? 0);
}, 0);

const valorMercadoTotal = ativos.reduce((total, ativo) => {
  return (
    total +
    (valorNumerico(
      obterCampo(ativo, ["Valor de mercado", "Valor Mercado", "marketCap"])
    ) ?? 0)
  );
}, 0);

const statusMedia = configuracaoVariacao(mediaVariacoes);
const statusSentimento = configuracaoSentimento(sentimentoIa);

function gerarResumoPorRegras() {
  if (ativos.length === 0) return "Nenhum ativo foi encontrado para análise.";

  const frases = [
    `Entre os ${ativos.length} ativos monitorados, ${quantidadeAltas} estão em alta, ${quantidadeQuedas} em queda e ${quantidadeEstaveis} estáveis.`,
    `A variação média do grupo é de ${formatarPercentual(mediaVariacoes)}.`,
  ];

  if (melhorAtivo) {
    frases.push(
      `${obterCampo(melhorAtivo, ["Ticker", "ticker"], "-")} apresenta o melhor desempenho, com ${formatarPercentual(
        obterVariacaoPercentual(melhorAtivo)
      )}.`
    );
  }

  if (piorAtivo && piorAtivo !== melhorAtivo) {
    frases.push(
      `${obterCampo(piorAtivo, ["Ticker", "ticker"], "-")} registra o menor desempenho relativo, com ${formatarPercentual(
        obterVariacaoPercentual(piorAtivo)
      )}.`
    );
  }

  return frases.join(" ");
}

function gerarInsightsPorRegras() {
  const lista = [];

  if (quantidadeAltas > quantidadeQuedas) {
    lista.push("Há predominância de altas entre os ativos monitorados.");
  } else if (quantidadeQuedas > quantidadeAltas) {
    lista.push("Há predominância de quedas entre os ativos monitorados.");
  } else {
    lista.push("O conjunto apresenta equilíbrio entre altas e quedas.");
  }

  if (melhorAtivo) {
    lista.push(
      `${obterCampo(melhorAtivo, ["Ticker", "ticker"], "-")} lidera o desempenho com ${formatarPercentual(
        obterVariacaoPercentual(melhorAtivo)
      )}.`
    );
  }

  return lista;
}

const resumoFinal = resumoIa || gerarResumoPorRegras();
const insightsFinais = insightsIa.length > 0 ? insightsIa : gerarInsightsPorRegras();

const melhorAtivoHtml = melhorAtivo
  ? `
    <div style="font-size:18px;font-weight:700;color:#111827;">${escaparHtml(
      obterCampo(melhorAtivo, ["Ticker", "ticker"], "-")
    )}</div>
    <div style="margin-top:6px;color:#047857;font-size:14px;font-weight:700;">▲ ${formatarPercentual(
      obterVariacaoPercentual(melhorAtivo)
    )}</div>
  `
  : `<div style="font-size:14px;color:#6b7280;">Não disponível</div>`;

const piorStatus = configuracaoVariacao(
  piorAtivo ? obterVariacaoPercentual(piorAtivo) : null
);

const piorAtivoHtml = piorAtivo
  ? `
    <div style="font-size:18px;font-weight:700;color:#111827;">${escaparHtml(
      obterCampo(piorAtivo, ["Ticker", "ticker"], "-")
    )}</div>
    <div style="margin-top:6px;color:${piorStatus.cor};font-size:14px;font-weight:700;">${piorStatus.icone} ${formatarPercentual(
      obterVariacaoPercentual(piorAtivo)
    )}</div>
  `
  : `<div style="font-size:14px;color:#6b7280;">Não disponível</div>`;

let linhasAtivosHtml = "";

for (const ativo of ativos) {
  const ticker = obterCampo(ativo, ["Ticker", "ticker"], "-");
  const empresa = obterCampo(
    ativo,
    ["Empresa", "empresa", "longName"],
    "Empresa não informada"
  );
  const cotacao = obterCampo(ativo, ["Cotação", "Cotacao", "regularMarketPrice"]);
  const variacao = obterCampo(ativo, ["Variação", "Variacao", "regularMarketChange"]);
  const variacaoPercentual = obterVariacaoPercentual(ativo);
  const abertura = obterCampo(ativo, ["Abertura", "regularMarketOpen"]);
  const maxima = obterCampo(ativo, ["Máxima do dia", "Máxima", "regularMarketDayHigh"]);
  const minima = obterCampo(ativo, ["Mínima do dia", "Mínima", "regularMarketDayLow"]);
  const fechamentoAnterior = obterCampo(ativo, [
    "Fechamento anterior",
    "Fechamento",
    "regularMarketPreviousClose",
  ]);
  const volume = obterCampo(ativo, ["Volume", "regularMarketVolume"]);
  const valorMercado = obterCampo(ativo, [
    "Valor de mercado",
    "Valor Mercado",
    "marketCap",
  ]);

  const status = configuracaoVariacao(variacaoPercentual);
  const analiseIaAtivo = obterAnaliseAtivo(ticker);

  linhasAtivosHtml += `
    <tr>
      <td style="padding:18px 16px;border-bottom:1px solid #e5e7eb;vertical-align:middle;">
        <table cellpadding="0" cellspacing="0" role="presentation">
          <tr>
            <td style="padding-right:12px;vertical-align:middle;">${gerarLogoHtml(ativo)}</td>
            <td style="vertical-align:middle;">
              <div style="font-size:15px;font-weight:700;color:#111827;">${escaparHtml(ticker)}</div>
              <div style="margin-top:3px;max-width:190px;font-size:11px;line-height:16px;color:#6b7280;">${escaparHtml(
                limitarTexto(empresa)
              )}</div>
            </td>
          </tr>
        </table>
      </td>
      <td style="padding:18px 16px;border-bottom:1px solid #e5e7eb;text-align:right;vertical-align:middle;white-space:nowrap;">
        <div style="font-size:15px;font-weight:700;color:#111827;">${formatarMoeda(cotacao)}</div>
        <div style="margin-top:4px;font-size:11px;color:#9ca3af;">Anterior: ${formatarMoeda(
          fechamentoAnterior
        )}</div>
      </td>
      <td style="padding:18px 16px;border-bottom:1px solid #e5e7eb;text-align:right;vertical-align:middle;white-space:nowrap;">
        <span style="display:inline-block;padding:7px 10px;border:1px solid ${status.borda};border-radius:999px;background-color:${status.fundo};color:${status.cor};font-size:12px;font-weight:700;">${status.icone} ${formatarPercentual(
          variacaoPercentual
        )}</span>
        <div style="margin-top:5px;font-size:11px;font-weight:600;color:${status.cor};">${formatarVariacaoMonetaria(
          variacao
        )}</div>
        ${gerarBarra(variacaoPercentual, status.cor)}
      </td>
      <td style="padding:18px 16px;border-bottom:1px solid #e5e7eb;text-align:right;white-space:nowrap;">${formatarMoeda(
        abertura
      )}</td>
      <td style="padding:18px 16px;border-bottom:1px solid #e5e7eb;text-align:right;white-space:nowrap;color:#047857;">${formatarMoeda(
        maxima
      )}</td>
      <td style="padding:18px 16px;border-bottom:1px solid #e5e7eb;text-align:right;white-space:nowrap;color:#b91c1c;">${formatarMoeda(
        minima
      )}</td>
      <td style="padding:18px 16px;border-bottom:1px solid #e5e7eb;text-align:right;white-space:nowrap;">${formatarNumeroCompacto(
        volume
      )}</td>
      <td style="padding:18px 16px;border-bottom:1px solid #e5e7eb;text-align:right;white-space:nowrap;">${formatarNumeroCompacto(
        valorMercado
      )}</td>
    </tr>
  `;

  if (analiseIaAtivo?.analise) {
    const meta = [
      analiseIaAtivo.confianca
        ? `Confiança da análise: ${analiseIaAtivo.confianca}.`
        : "",
      analiseIaAtivo.fontes.length > 0
        ? `Fontes consideradas: ${analiseIaAtivo.fontes.join(", ")}.`
        : "",
    ]
      .filter(Boolean)
      .join(" ");

    linhasAtivosHtml += `
      <tr>
        <td colspan="8" style="padding:0 16px 18px 66px;border-bottom:1px solid #e5e7eb;background-color:#fbfdff;">
          <div style="padding:14px 16px;border-left:3px solid #6366f1;border-radius:0 8px 8px 0;background-color:#f5f3ff;">
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.7px;color:#4f46e5;">Análise contextual da IA</div>
            <div style="margin-top:6px;font-size:13px;line-height:20px;color:#475569;">${escaparHtml(
              analiseIaAtivo.analise
            )}</div>
            ${
              meta
                ? `<div style="margin-top:8px;font-size:10px;line-height:16px;color:#94a3b8;">${escaparHtml(
                    meta
                  )}</div>`
                : ""
            }
          </div>
        </td>
      </tr>
    `;
  }
}

if (ativos.length === 0) {
  linhasAtivosHtml = `
    <tr>
      <td colspan="8" style="padding:34px 20px;text-align:center;color:#6b7280;font-size:14px;">
        Nenhum ativo foi encontrado.
      </td>
    </tr>
  `;
}

const insightsHtml = insightsFinais
  .map((item) => {
    const texto =
      typeof item === "string"
        ? item
        : `${item?.ticker ? `${item.ticker}: ` : ""}${
            item?.analise ?? item?.texto ?? item?.insight ?? ""
          }`;

    return `
      <tr>
        <td style="width:20px;padding:0 10px 11px 0;vertical-align:top;color:#4f46e5;font-weight:700;">•</td>
        <td style="padding:0 0 11px 0;vertical-align:top;color:#475569;font-size:13px;line-height:20px;">${escaparHtml(
          texto
        )}</td>
      </tr>
    `;
  })
  .join("");

const noticiasHtml =
  noticias.length > 0
    ? noticias
        .slice(0, 8)
        .map((noticia) => {
          const titulo = escaparHtml(
            noticia.titulo ?? noticia.title ?? "Notícia sem título"
          );
          const resumo = escaparHtml(
            noticia.resumo ?? noticia.description ?? "Resumo não disponível."
          );
          const fonte = escaparHtml(
            noticia.fonte ?? noticia.source ?? "Fonte não informada"
          );
          const publicadoEm = formatarDataNoticia(
            noticia.publicado_em ?? noticia.publishedAt
          );
          const url =
            noticia.url && /^https?:\/\//i.test(noticia.url)
              ? escaparHtml(noticia.url)
              : null;

          return `
            <tr>
              <td style="padding:17px 18px;border-bottom:1px solid #e5e7eb;">
                <div style="font-size:14px;line-height:20px;font-weight:700;color:#0f172a;">${titulo}</div>
                <div style="margin-top:6px;font-size:12px;line-height:19px;color:#64748b;">${resumo}</div>
                <div style="margin-top:9px;font-size:10px;line-height:16px;color:#94a3b8;">${fonte} • ${escaparHtml(
            publicadoEm
          )}</div>
                ${
                  url
                    ? `<div style="margin-top:8px;"><a href="${url}" target="_blank" style="color:#2563eb;font-size:11px;font-weight:700;text-decoration:none;">Ler notícia</a></div>`
                    : ""
                }
              </td>
            </tr>
          `;
        })
        .join("")
    : `<tr><td style="padding:24px;text-align:center;color:#64748b;font-size:13px;">Nenhuma notícia relevante foi encontrada.</td></tr>`;

const html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width">
  <title>Autod Finance AI</title>
</head>
<body style="margin:0;padding:0;background-color:#eef2f7;font-family:Arial,Helvetica,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;background-color:#eef2f7;padding:32px 12px;">
  <tr>
    <td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;max-width:1120px;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 8px 24px rgba(15,23,42,0.08);">
        <tr>
          <td style="padding:36px 40px;background-color:#0f172a;color:#ffffff;">
            <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
              <tr>
                <td style="vertical-align:middle;">
                  <div style="font-size:12px;text-transform:uppercase;letter-spacing:1.8px;color:#94a3b8;font-weight:700;">Autod Finance AI</div>
                  <div style="margin-top:10px;font-size:30px;line-height:38px;font-weight:700;color:#ffffff;">Relatório executivo de mercado</div>
                  <div style="margin-top:10px;font-size:14px;line-height:21px;color:#cbd5e1;">Cotações, notícias e análise contextual</div>
                </td>
                <td align="right" style="vertical-align:middle;padding-left:20px;">
                  <div style="display:inline-block;padding:10px 14px;border:1px solid #334155;border-radius:8px;background-color:#1e293b;color:#e2e8f0;font-size:12px;line-height:18px;text-align:right;">
                    Última atualização<br>
                    <strong style="color:#ffffff;font-size:13px;">${dataAtualizacao}</strong>
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <tr>
          <td style="padding:30px 40px 12px 40px;">
            <div style="font-size:18px;font-weight:700;color:#0f172a;">Resumo executivo</div>
            <div style="margin-top:5px;font-size:12px;color:#64748b;">Análise contextual baseada nos dados e notícias disponíveis</div>
            <div style="margin-top:18px;padding:20px;border:1px solid ${statusSentimento.borda};border-radius:12px;background-color:${statusSentimento.fundo};">
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td style="width:44px;vertical-align:top;font-size:24px;color:${statusSentimento.cor};">${statusSentimento.icone}</td>
                  <td style="vertical-align:top;">
                    <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.7px;color:${statusSentimento.cor};">${escaparHtml(
  cenarioIa
)}</div>
                    <div style="margin-top:8px;font-size:14px;line-height:23px;color:#475569;">${escaparHtml(
                      resumoFinal
                    )}</div>
                  </td>
                  <td align="right" style="width:130px;vertical-align:middle;padding-left:20px;">
                    <div style="font-size:10px;text-transform:uppercase;color:#64748b;font-weight:700;">Sentimento das notícias</div>
                    <div style="margin-top:6px;font-size:29px;font-weight:700;color:${statusSentimento.cor};">${sentimentoIa}</div>
                    <div style="font-size:10px;color:#64748b;">de 100</div>
                    <div style="margin-top:8px;width:100%;height:6px;border-radius:999px;background-color:#e5e7eb;overflow:hidden;">
                      <div style="width:${sentimentoIa}%;height:6px;border-radius:999px;background-color:${statusSentimento.cor};"></div>
                    </div>
                  </td>
                </tr>
              </table>
            </div>
          </td>
        </tr>

        <tr>
          <td style="padding:18px 40px 10px 40px;">
            <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
              <tr>
                <td width="20%" style="padding-right:7px;vertical-align:top;"><div style="min-height:108px;padding:18px;border:1px solid #e2e8f0;border-radius:12px;background-color:#f8fafc;"><div style="font-size:10px;text-transform:uppercase;color:#64748b;font-weight:700;">Ativos analisados</div><div style="margin-top:12px;font-size:28px;font-weight:700;color:#0f172a;">${ativos.length}</div><div style="margin-top:8px;font-size:11px;color:#94a3b8;">${quantidadeAltas} em alta, ${quantidadeQuedas} em queda e ${quantidadeEstaveis} estáveis</div></div></td>
                <td width="20%" style="padding:0 7px;vertical-align:top;"><div style="min-height:108px;padding:18px;border:1px solid ${statusMedia.borda};border-radius:12px;background-color:${statusMedia.fundo};"><div style="font-size:10px;text-transform:uppercase;color:#64748b;font-weight:700;">Variação média</div><div style="margin-top:12px;font-size:24px;font-weight:700;color:${statusMedia.cor};">${statusMedia.icone} ${formatarPercentual(mediaVariacoes)}</div><div style="margin-top:8px;font-size:11px;color:${statusMedia.cor};">Market score quantitativo</div></div></td>
                <td width="20%" style="padding:0 7px;vertical-align:top;"><div style="min-height:108px;padding:18px;border:1px solid #a7f3d0;border-radius:12px;background-color:#ecfdf5;"><div style="font-size:10px;text-transform:uppercase;color:#64748b;font-weight:700;">Melhor desempenho</div><div style="margin-top:12px;">${melhorAtivoHtml}</div></div></td>
                <td width="20%" style="padding:0 7px;vertical-align:top;"><div style="min-height:108px;padding:18px;border:1px solid #fecaca;border-radius:12px;background-color:#fef2f2;"><div style="font-size:10px;text-transform:uppercase;color:#64748b;font-weight:700;">Menor desempenho</div><div style="margin-top:12px;">${piorAtivoHtml}</div></div></td>
                <td width="20%" style="padding-left:7px;vertical-align:top;"><div style="min-height:108px;padding:18px;border:1px solid #dbeafe;border-radius:12px;background-color:#eff6ff;"><div style="font-size:10px;text-transform:uppercase;color:#64748b;font-weight:700;">Volume agregado</div><div style="margin-top:12px;font-size:21px;font-weight:700;color:#1d4ed8;">${formatarNumeroCompacto(volumeTotal)}</div><div style="margin-top:8px;font-size:11px;color:#3b82f6;">Soma dos ativos</div></div></td>
              </tr>
            </table>
          </td>
        </tr>

        <tr>
          <td style="padding:24px 40px 12px 40px;">
            <div style="font-size:18px;font-weight:700;color:#0f172a;">Detalhamento dos ativos</div>
            <div style="margin-top:5px;font-size:13px;color:#64748b;">Dados financeiros e análise contextual individual</div>
          </td>
        </tr>
        <tr>
          <td style="padding:8px 40px 24px 40px;">
            <div style="width:100%;overflow-x:auto;border:1px solid #e2e8f0;border-radius:12px;">
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;border-collapse:separate;border-spacing:0;background-color:#ffffff;">
                <thead>
                  <tr style="background-color:#f8fafc;">
                    <th style="padding:14px 16px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:10px;text-transform:uppercase;color:#64748b;">Ativo</th>
                    <th style="padding:14px 16px;border-bottom:1px solid #e2e8f0;text-align:right;font-size:10px;text-transform:uppercase;color:#64748b;">Cotação</th>
                    <th style="padding:14px 16px;border-bottom:1px solid #e2e8f0;text-align:right;font-size:10px;text-transform:uppercase;color:#64748b;">Variação</th>
                    <th style="padding:14px 16px;border-bottom:1px solid #e2e8f0;text-align:right;font-size:10px;text-transform:uppercase;color:#64748b;">Abertura</th>
                    <th style="padding:14px 16px;border-bottom:1px solid #e2e8f0;text-align:right;font-size:10px;text-transform:uppercase;color:#64748b;">Máxima</th>
                    <th style="padding:14px 16px;border-bottom:1px solid #e2e8f0;text-align:right;font-size:10px;text-transform:uppercase;color:#64748b;">Mínima</th>
                    <th style="padding:14px 16px;border-bottom:1px solid #e2e8f0;text-align:right;font-size:10px;text-transform:uppercase;color:#64748b;">Volume</th>
                    <th style="padding:14px 16px;border-bottom:1px solid #e2e8f0;text-align:right;font-size:10px;text-transform:uppercase;color:#64748b;">Valor de mercado</th>
                  </tr>
                </thead>
                <tbody>${linhasAtivosHtml}</tbody>
              </table>
            </div>
          </td>
        </tr>

        <tr>
          <td style="padding:0 40px 24px 40px;">
            <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="border:1px solid #ddd6fe;border-radius:12px;background-color:#faf5ff;">
              <tr>
                <td style="padding:20px;">
                  <div style="font-size:15px;font-weight:700;color:#312e81;">Insights da inteligência artificial</div>
                  <div style="margin-top:4px;font-size:11px;color:#8b5cf6;">Interpretações baseadas nas notícias e dados fornecidos</div>
                  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:15px;">${insightsHtml}</table>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <tr>
          <td style="padding:0 40px 24px 40px;">
            <div style="font-size:18px;font-weight:700;color:#0f172a;">Notícias consideradas</div>
            <div style="margin-top:5px;font-size:12px;color:#64748b;">Conteúdos utilizados para contextualizar a análise</div>
            <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:14px;border:1px solid #e2e8f0;border-radius:12px;background-color:#ffffff;">${noticiasHtml}</table>
          </td>
        </tr>

        <tr>
          <td style="padding:0 40px 30px 40px;">
            <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="border:1px solid #bfdbfe;border-radius:10px;background-color:#eff6ff;">
              <tr>
                <td style="width:5px;background-color:#2563eb;border-radius:10px 0 0 10px;"></td>
                <td style="padding:16px 18px;color:#1e3a8a;font-size:12px;line-height:19px;">
                  <strong>Aviso:</strong> as informações apresentadas possuem caráter exclusivamente informativo. Possíveis relações entre notícias e movimentações dos ativos são interpretações contextuais e não comprovam causalidade, nem representam recomendação de investimento.
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <tr>
          <td style="padding:22px 40px;background-color:#f8fafc;border-top:1px solid #e2e8f0;text-align:center;">
            <div style="font-size:12px;font-weight:700;color:#475569;">Autod Finance AI</div>
            <div style="margin-top:4px;font-size:11px;color:#94a3b8;">Automação, dados e inteligência aplicada ao mercado financeiro</div>
            <div style="margin-top:6px;font-size:10px;color:#cbd5e1;">Valor de mercado agregado monitorado: ${formatarNumeroCompacto(valorMercadoTotal)}</div>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>
`;

const assunto = `Autod Finance AI | Relatório com análise de mercado - ${dataAssunto}`;

return [
  {
    json: {
      subject: assunto,
      html,
      quantidade_ativos: ativos.length,
      quantidade_altas: quantidadeAltas,
      quantidade_quedas: quantidadeQuedas,
      quantidade_estaveis: quantidadeEstaveis,
      media_variacoes: mediaVariacoes,
      melhor_ativo: obterCampo(melhorAtivo, ["Ticker", "ticker"]) ?? null,
      pior_ativo: obterCampo(piorAtivo, ["Ticker", "ticker"]) ?? null,
      volume_total: volumeTotal,
      valor_mercado_total: valorMercadoTotal,
      resumo_ia: resumoFinal,
      sentimento_ia: sentimentoIa,
      cenario_ia: cenarioIa,
      insights_ia: insightsFinais,
      analise_ativos_ia: analisesAtivosIa,
      quantidade_noticias: noticias.length,
      data_atualizacao: dataAtualizacao,
      ativos,
      noticias,
    },
  },
];
