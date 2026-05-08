# MetricLab — Análise de Métricas de Campanhas e Anúncios

App estático, simples e otimizado para desktop, inspirado na estética do Tabelingo, mas focado exclusivamente em análise de campanhas e anúncios.

## O que o app faz

- Importa CSV de campanhas/anúncios.
- Detecta automaticamente colunas comuns: campanha, conjunto, anúncio, data, impressões, cliques, gasto, conversões e receita.
- Calcula automaticamente CPC, CPA, CTR, CVR, ROI, ROAS, CPM, ticket médio e lucro estimado com base na margem configurada.
- Compara campanhas, conjuntos, anúncios ou datas.
- Exibe gráficos de barras, linha e pizza sem depender de bibliotecas externas.
- Permite configurar metas de margem bruta, CTR, CVR, ROI e CPA.
- Gera recomendações práticas baseadas nas metas e nos dados importados.
- Exporta ranking/resumo em CSV.
- Gera relatório em PDF usando a impressão do navegador: clique em “Gerar PDF” e escolha “Salvar como PDF”.

## Como subir no GitHub

1. Envie todos os arquivos deste ZIP para um repositório.
2. Ative o GitHub Pages apontando para a branch principal e pasta raiz.
3. Abra o link publicado pelo GitHub Pages.

## Arquivos principais

- `index.html`: estrutura principal do app.
- `styles.css`: visual completo inspirado no Tabelingo, com foco desktop.
- `app.js`: lógica de CSV, métricas, gráficos, metas, recomendações e exportação.
- `manifest.json`: configuração PWA básica.
- `service-worker.js`: cache básico para uso mais estável.

## Formato de CSV recomendado

O app aceita nomes variados de colunas, mas funciona melhor quando o CSV possui algo próximo de:

```csv
date,campaign,adset,ad,impressions,clicks,spend,conversions,revenue
2026-05-01,Campanha A,Conjunto 1,Criativo 1,10000,250,180,7,560
```

Também reconhece termos em português, como `data`, `campanha`, `conjunto de anuncios`, `anuncio`, `impressoes`, `cliques`, `gasto`, `compras`, `conversoes`, `receita` e `faturamento`.
