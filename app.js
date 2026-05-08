'use strict';

const state = {
  fileName: '',
  headers: [],
  detected: {},
  rows: [],
  normalizedRows: [],
  summaryRows: [],
  groupBy: 'campaign',
  chartMetric: 'revenue',
  chartType: 'bar',
  goals: {
    grossMargin: 55,
    ctr: 1.2,
    cvr: 2.0,
    roi: 40,
    cpa: 35
  }
};

const metricMeta = {
  spend: { label: 'Gasto', type: 'money', better: 'lower' },
  revenue: { label: 'Receita', type: 'money', better: 'higher' },
  impressions: { label: 'Impressões', type: 'number', better: 'higher' },
  clicks: { label: 'Cliques', type: 'number', better: 'higher' },
  conversions: { label: 'Conversões', type: 'number', better: 'higher' },
  ctr: { label: 'CTR', type: 'percent', better: 'higher' },
  cvr: { label: 'CVR', type: 'percent', better: 'higher' },
  cpc: { label: 'CPC', type: 'money', better: 'lower' },
  cpa: { label: 'CPA', type: 'money', better: 'lower' },
  roi: { label: 'ROI', type: 'percent', better: 'higher' },
  roas: { label: 'ROAS', type: 'decimal', better: 'higher' },
  cpm: { label: 'CPM', type: 'money', better: 'lower' },
  aov: { label: 'Ticket médio', type: 'money', better: 'higher' }
};

const goalCards = [
  {
    key: 'grossMargin',
    title: 'Margem bruta',
    suffix: '%',
    min: 0,
    max: 95,
    step: 1,
    help: 'Quanto sobra do preço depois do custo do produto. Use essa meta para saber se a campanha tem espaço para pagar mídia.'
  },
  {
    key: 'ctr',
    title: 'Meta de CTR',
    suffix: '%',
    min: 0,
    max: 20,
    step: .1,
    help: 'Mostra se o anúncio está chamando atenção. CTR baixo costuma indicar criativo, gancho ou público fraco.'
  },
  {
    key: 'cvr',
    title: 'Meta de conversão',
    suffix: '%',
    min: 0,
    max: 50,
    step: .1,
    help: 'Mostra se os cliques viram compra/lead. CVR baixo indica problema de oferta, preço, página ou promessa.'
  },
  {
    key: 'roi',
    title: 'Meta de ROI',
    suffix: '%',
    min: -100,
    max: 500,
    step: 5,
    help: 'Retorno sobre investimento. ROI positivo significa que a receita superou o gasto de mídia.'
  },
  {
    key: 'cpa',
    title: 'CPA máximo',
    suffix: 'R$',
    min: 0,
    max: 1000,
    step: 1,
    help: 'Valor máximo que você aceita pagar por compra/conversão. Precisa caber dentro da margem do produto.'
  }
];

const tutorials = [
  {
    title: 'Margem bruta',
    formula: '(Preço de venda - custo do produto) ÷ preço de venda × 100',
    text: 'Comece descobrindo quanto realmente sobra em cada venda. Depois defina um limite: quanto dessa sobra pode ser usado em anúncio sem destruir o lucro.'
  },
  {
    title: 'CTR',
    formula: 'Cliques ÷ impressões × 100',
    text: 'Use o histórico como base. Se não tiver histórico, comece com uma meta conservadora e suba aos poucos. CTR ruim normalmente pede troca de gancho, capa, criativo ou público.'
  },
  {
    title: 'Meta de conversão / CVR',
    formula: 'Conversões ÷ cliques × 100',
    text: 'A conversão mede a força da oferta depois do clique. Se muita gente clica e pouca compra, revise preço, promessa, frete, prova social, página e checkout.'
  },
  {
    title: 'ROI',
    formula: '(Receita - gasto) ÷ gasto × 100',
    text: 'ROI ajuda a decidir se a campanha está compensando. Campanha com ROI negativo pode até estar aprendendo, mas precisa de limite de teste para não queimar caixa.'
  },
  {
    title: 'CPA',
    formula: 'Gasto ÷ conversões',
    text: 'Defina o CPA máximo antes de subir campanha. Uma regra prática é partir da margem disponível por venda e deixar uma sobra de segurança para lucro e custos extras.'
  },
  {
    title: 'CPC',
    formula: 'Gasto ÷ cliques',
    text: 'CPC alto não é sempre ruim, mas vira problema quando não gera conversão. Compare CPC junto com CTR e CVR para saber se o problema está no criativo ou na oferta.'
  }
];

const columnAliases = {
  date: ['date', 'data', 'day', 'dia', 'reporting starts', 'inicio do relatorio', 'periodo'],
  campaign: ['campaign', 'campanha', 'campaign name', 'nome da campanha', 'campanha nome', 'nome campanha'],
  adset: ['ad set', 'adset', 'ad group', 'conjunto', 'conjunto de anuncios', 'grupo de anuncios', 'nome do conjunto'],
  ad: ['ad', 'anuncio', 'anuncios', 'creative', 'criativo', 'nome do anuncio', 'ad name'],
  impressions: ['impressions', 'impressoes', 'impressoes totais', 'impr', 'views', 'visualizacoes'],
  clicks: ['clicks', 'cliques', 'link clicks', 'cliques no link', 'clicks all', 'cliques todos', 'toques'],
  spend: ['spend', 'cost', 'amount spent', 'gasto', 'valor gasto', 'custo', 'investimento', 'despesa'],
  conversions: ['conversions', 'conversion', 'purchases', 'purchase', 'compras', 'compra', 'pedidos', 'orders', 'resultados', 'leads', 'conversoes'],
  revenue: ['revenue', 'purchase value', 'conversion value', 'sales', 'faturamento', 'receita', 'valor de conversao', 'valor conversao', 'vendas', 'valor de compra']
};

const sampleCsv = `date,campaign,adset,ad,impressions,clicks,spend,conversions,revenue
2026-05-01,Campanha Vestido,Interesse Moda,Criativo Gancho Dor,18000,396,280,12,960
2026-05-02,Campanha Vestido,Interesse Moda,Criativo Gancho Desejo,22000,594,370,20,1640
2026-05-03,Campanha Vestido,Lookalike,Criativo Prova Social,16000,288,260,8,640
2026-05-01,Campanha Sandália,Público Aberto,Criativo Conforto,26000,390,410,11,990
2026-05-02,Campanha Sandália,Público Aberto,Criativo Antes Depois,31000,620,520,19,1710
2026-05-03,Campanha Sandália,Remarketing,Criativo Oferta,9000,270,150,10,900
2026-05-01,Campanha Joias,Interesse Acessórios,Criativo Presente,12000,180,110,5,425
2026-05-02,Campanha Joias,Interesse Acessórios,Criativo Detalhes,14000,252,155,9,765
2026-05-03,Campanha Joias,Remarketing,Criativo Carrinho,7000,196,95,8,680`;

const el = selector => document.querySelector(selector);
const els = selector => [...document.querySelectorAll(selector)];

function init() {
  bindEvents();
  renderGoals();
  renderTutorials();
  renderEmptyState();
  setActiveNavOnScroll();
}

function bindEvents() {
  const csvInput = el('#csvInput');
  const dropZone = el('#dropZone');

  csvInput.addEventListener('change', event => {
    const file = event.target.files[0];
    if (file) readCsvFile(file);
  });

  ['dragenter', 'dragover'].forEach(type => {
    dropZone.addEventListener(type, event => {
      event.preventDefault();
      dropZone.classList.add('dragging');
    });
  });

  ['dragleave', 'drop'].forEach(type => {
    dropZone.addEventListener(type, event => {
      event.preventDefault();
      dropZone.classList.remove('dragging');
    });
  });

  dropZone.addEventListener('drop', event => {
    const file = event.dataTransfer.files[0];
    if (file) readCsvFile(file);
  });

  el('#loadSampleBtn').addEventListener('click', () => {
    processCsv(sampleCsv, 'exemplo-campanhas.csv');
    window.location.hash = '#dashboard';
  });

  el('#groupBySelect').addEventListener('change', event => {
    state.groupBy = event.target.value;
    updateAll();
  });

  el('#metricSelect').addEventListener('change', event => {
    state.chartMetric = event.target.value;
    updateAll();
  });

  els('[data-chart]').forEach(button => {
    button.addEventListener('click', () => {
      state.chartType = button.dataset.chart;
      els('[data-chart]').forEach(btn => btn.classList.toggle('active', btn === button));
      updateAll();
    });
  });

  el('#downloadSummaryBtn').addEventListener('click', () => downloadSummaryCsv(false));
  el('#downloadReportCsvBtn').addEventListener('click', () => downloadSummaryCsv(true));
  el('#printReportBtn').addEventListener('click', printReport);
}

function readCsvFile(file) {
  const reader = new FileReader();
  reader.onload = event => processCsv(String(event.target.result || ''), file.name);
  reader.onerror = () => setFileStatus('Erro ao ler arquivo', 'bad');
  reader.readAsText(file, 'UTF-8');
}

function processCsv(text, fileName) {
  try {
    const parsed = parseCsv(text);
    if (!parsed.rows.length) throw new Error('CSV vazio ou sem linhas de dados.');

    state.fileName = fileName;
    state.headers = parsed.headers;
    state.detected = detectColumns(parsed.headers);
    state.rows = parsed.rows;
    state.normalizedRows = normalizeRows(parsed.rows, state.detected);

    setFileStatus(`${state.normalizedRows.length} linhas importadas`, 'ok');
    renderColumnMap();
    updateAll();
  } catch (error) {
    console.error(error);
    setFileStatus(error.message || 'Não foi possível ler o CSV', 'bad');
  }
}

function parseCsv(text) {
  const clean = text.replace(/^\uFEFF/, '').trim();
  if (!clean) return { headers: [], rows: [] };

  const delimiter = detectDelimiter(clean);
  const records = [];
  let row = [];
  let value = '';
  let quote = false;

  for (let i = 0; i < clean.length; i += 1) {
    const char = clean[i];
    const next = clean[i + 1];

    if (char === '"') {
      if (quote && next === '"') {
        value += '"';
        i += 1;
      } else {
        quote = !quote;
      }
      continue;
    }

    if (!quote && char === delimiter) {
      row.push(value.trim());
      value = '';
      continue;
    }

    if (!quote && (char === '\n' || char === '\r')) {
      if (char === '\r' && next === '\n') i += 1;
      row.push(value.trim());
      if (row.some(cell => cell !== '')) records.push(row);
      row = [];
      value = '';
      continue;
    }

    value += char;
  }

  row.push(value.trim());
  if (row.some(cell => cell !== '')) records.push(row);

  const headers = records.shift() || [];
  const rows = records.map(record => {
    const object = {};
    headers.forEach((header, index) => {
      object[header] = record[index] ?? '';
    });
    return object;
  });

  return { headers, rows };
}

function detectDelimiter(text) {
  const candidates = [',', ';', '\t'];
  const firstLines = text.split(/\r?\n/).slice(0, 6).join('\n');
  return candidates
    .map(delimiter => ({ delimiter, count: (firstLines.match(new RegExp(delimiter === '\t' ? '\\t' : escapeRegExp(delimiter), 'g')) || []).length }))
    .sort((a, b) => b.count - a.count)[0].delimiter;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeHeader(header) {
  return String(header || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[()]/g, ' ')
    .replace(/[\-_./]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function detectColumns(headers) {
  const normalized = headers.map(header => ({ original: header, key: normalizeHeader(header) }));
  const detected = {};

  Object.entries(columnAliases).forEach(([field, aliases]) => {
    const aliasKeys = aliases.map(normalizeHeader);
    const exact = normalized.find(item => aliasKeys.includes(item.key));
    if (exact) {
      detected[field] = exact.original;
      return;
    }
    const partial = normalized.find(item => aliasKeys.some(alias => item.key.includes(alias) || alias.includes(item.key)));
    if (partial) detected[field] = partial.original;
  });

  return detected;
}

function normalizeRows(rows, detected) {
  return rows.map((row, index) => {
    const getText = field => String(row[detected[field]] ?? '').trim();
    const getNumber = field => parseLocaleNumber(row[detected[field]] ?? '0');

    return {
      id: index + 1,
      date: getText('date') || 'Sem data',
      campaign: getText('campaign') || 'Campanha sem nome',
      adset: getText('adset') || 'Conjunto sem nome',
      ad: getText('ad') || 'Anúncio sem nome',
      impressions: getNumber('impressions'),
      clicks: getNumber('clicks'),
      spend: getNumber('spend'),
      conversions: getNumber('conversions'),
      revenue: getNumber('revenue')
    };
  }).filter(row => row.impressions || row.clicks || row.spend || row.conversions || row.revenue);
}

function parseLocaleNumber(input) {
  let value = String(input ?? '').trim();
  if (!value) return 0;

  value = value
    .replace(/R\$|US\$|BRL|USD|¥|￥/gi, '')
    .replace(/%/g, '')
    .replace(/\s/g, '')
    .replace(/[^0-9,.-]/g, '');

  if (!value || value === '-' || value === ',') return 0;

  const hasComma = value.includes(',');
  const hasDot = value.includes('.');

  if (hasComma && hasDot) {
    const lastComma = value.lastIndexOf(',');
    const lastDot = value.lastIndexOf('.');
    if (lastComma > lastDot) value = value.replace(/\./g, '').replace(',', '.');
    else value = value.replace(/,/g, '');
  } else if (hasComma) {
    const parts = value.split(',');
    const last = parts[parts.length - 1];
    if (last.length <= 2) value = parts.slice(0, -1).join('').replace(/,/g, '') + '.' + last;
    else value = value.replace(/,/g, '');
  } else if (hasDot) {
    const parts = value.split('.');
    const last = parts[parts.length - 1];
    const looksLikeThousands = last.length === 3 && parts.slice(1).every(part => part.length === 3);
    if (looksLikeThousands) value = parts.join('');
  }

  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function setFileStatus(text, status) {
  const statusEl = el('#fileStatus');
  statusEl.textContent = text;
  statusEl.className = 'pill';
  if (status === 'bad') statusEl.classList.add('bad');
  else if (status === 'warn') statusEl.classList.add('warn');
  else if (status !== 'ok') statusEl.classList.add('muted');
}

function renderColumnMap() {
  const container = el('#columnMap');
  const required = [
    ['campaign', 'Campanha'],
    ['adset', 'Conjunto'],
    ['ad', 'Anúncio'],
    ['date', 'Data'],
    ['impressions', 'Impressões'],
    ['clicks', 'Cliques'],
    ['spend', 'Gasto'],
    ['conversions', 'Conversões'],
    ['revenue', 'Receita']
  ];

  container.classList.remove('empty');
  container.innerHTML = required.map(([key, label]) => {
    const found = state.detected[key];
    return `
      <div class="map-row">
        <strong>${label}</strong>
        <span title="${escapeHtml(found || 'Não detectado')}">${escapeHtml(found || 'Não detectado')}</span>
        <em class="pill ${found ? '' : 'warn'}">${found ? 'OK' : 'Manual'}</em>
      </div>
    `;
  }).join('');
}

function updateAll() {
  state.summaryRows = aggregateRows(state.normalizedRows, state.groupBy);
  renderKpis();
  renderChart();
  renderRankingTable();
  renderRecommendations();
  renderHeroDecision();
  renderPrintReport();
}

function aggregateRows(rows, groupBy) {
  const map = new Map();
  rows.forEach(row => {
    const key = row[groupBy] || 'Sem nome';
    if (!map.has(key)) {
      map.set(key, {
        name: key,
        impressions: 0,
        clicks: 0,
        spend: 0,
        conversions: 0,
        revenue: 0,
        rows: 0
      });
    }
    const item = map.get(key);
    item.impressions += row.impressions;
    item.clicks += row.clicks;
    item.spend += row.spend;
    item.conversions += row.conversions;
    item.revenue += row.revenue;
    item.rows += 1;
  });

  return [...map.values()].map(addMetrics).sort((a, b) => b.revenue - a.revenue || b.spend - a.spend);
}

function addMetrics(item) {
  const ctr = safeDivide(item.clicks, item.impressions) * 100;
  const cvr = safeDivide(item.conversions, item.clicks) * 100;
  const cpc = safeDivide(item.spend, item.clicks);
  const cpa = safeDivide(item.spend, item.conversions);
  const roi = safeDivide(item.revenue - item.spend, item.spend) * 100;
  const roas = safeDivide(item.revenue, item.spend);
  const cpm = safeDivide(item.spend, item.impressions) * 1000;
  const aov = safeDivide(item.revenue, item.conversions);
  const estimatedGrossProfit = item.revenue * (state.goals.grossMargin / 100);
  const estimatedNetProfit = estimatedGrossProfit - item.spend;

  return { ...item, ctr, cvr, cpc, cpa, roi, roas, cpm, aov, estimatedGrossProfit, estimatedNetProfit };
}

function safeDivide(a, b) {
  return b ? a / b : 0;
}

function getTotals() {
  return addMetrics(state.normalizedRows.reduce((acc, row) => {
    acc.impressions += row.impressions;
    acc.clicks += row.clicks;
    acc.spend += row.spend;
    acc.conversions += row.conversions;
    acc.revenue += row.revenue;
    acc.rows += 1;
    return acc;
  }, { name: 'Total', impressions: 0, clicks: 0, spend: 0, conversions: 0, revenue: 0, rows: 0 }));
}

function renderKpis() {
  const totals = getTotals();
  const kpis = [
    { label: 'Gasto total', value: formatMoney(totals.spend), sub: `${formatNumber(totals.impressions)} impressões`, status: 'neutral' },
    { label: 'Receita', value: formatMoney(totals.revenue), sub: `${formatDecimal(totals.roas)}x ROAS`, status: totals.revenue >= totals.spend ? 'good' : 'warn' },
    { label: 'ROI', value: formatPercent(totals.roi), sub: `Meta: ${formatPercent(state.goals.roi)}`, status: scoreMetric('roi', totals.roi) },
    { label: 'CPA', value: totals.conversions ? formatMoney(totals.cpa) : '—', sub: `Meta máxima: ${formatMoney(state.goals.cpa)}`, status: totals.conversions ? scoreMetric('cpa', totals.cpa) : 'warn' },
    { label: 'CTR', value: formatPercent(totals.ctr), sub: `Meta: ${formatPercent(state.goals.ctr)}`, status: scoreMetric('ctr', totals.ctr) },
    { label: 'CVR', value: formatPercent(totals.cvr), sub: `Meta: ${formatPercent(state.goals.cvr)}`, status: scoreMetric('cvr', totals.cvr) },
    { label: 'CPC', value: totals.clicks ? formatMoney(totals.cpc) : '—', sub: `${formatNumber(totals.clicks)} cliques`, status: totals.clicks ? 'neutral' : 'warn' },
    { label: 'Lucro estimado', value: formatMoney(totals.estimatedNetProfit), sub: `Usando margem bruta de ${formatPercent(state.goals.grossMargin)}`, status: totals.estimatedNetProfit > 0 ? 'good' : 'bad' }
  ];

  el('#kpiGrid').innerHTML = kpis.map(kpi => `
    <article class="kpi-card ${kpi.status === 'neutral' ? '' : kpi.status}">
      <span class="label">${kpi.label}</span>
      <strong class="value">${kpi.value}</strong>
      <span class="sub">${kpi.sub}</span>
    </article>
  `).join('');
}

function scoreMetric(metric, value) {
  if (metric === 'cpa') {
    if (!value) return 'warn';
    return value <= state.goals.cpa ? 'good' : 'bad';
  }
  if (metric === 'ctr') return value >= state.goals.ctr ? 'good' : 'warn';
  if (metric === 'cvr') return value >= state.goals.cvr ? 'good' : 'warn';
  if (metric === 'roi') return value >= state.goals.roi ? 'good' : value >= 0 ? 'warn' : 'bad';
  return 'neutral';
}

function renderChart() {
  const metric = state.chartMetric;
  const meta = metricMeta[metric];
  const rows = [...state.summaryRows]
    .filter(row => Number.isFinite(row[metric]))
    .sort((a, b) => sortByMetric(metric, a, b))
    .slice(0, 8);

  el('#chartTitle').textContent = `${meta.label} por ${groupLabel(state.groupBy)}`;
  el('#chartHint').textContent = `${rows.length || 0} itens`;

  if (!rows.length) {
    el('#chartArea').className = 'chart-area empty-state';
    el('#chartArea').innerHTML = 'Importe um CSV para visualizar gráficos de barras, linhas ou pizza.';
    return;
  }

  el('#chartArea').className = 'chart-area';
  if (state.chartType === 'line') renderLineChart(rows, metric);
  else if (state.chartType === 'pie') renderPieChart(rows, metric);
  else renderBarChart(rows, metric);
}

function sortByMetric(metric, a, b) {
  if (metric === 'cpa' || metric === 'cpc' || metric === 'cpm') {
    const av = a[metric] || Number.POSITIVE_INFINITY;
    const bv = b[metric] || Number.POSITIVE_INFINITY;
    return av - bv;
  }
  return (b[metric] || 0) - (a[metric] || 0);
}

function groupLabel(groupBy) {
  return ({ campaign: 'campanha', adset: 'conjunto', ad: 'anúncio', date: 'data' })[groupBy] || 'grupo';
}

function renderBarChart(rows, metric) {
  const width = 760;
  const height = 360;
  const padding = { top: 34, right: 28, bottom: 82, left: 62 };
  const values = rows.map(row => Math.max(0, row[metric] || 0));
  const max = Math.max(...values, 1);
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;
  const gap = 14;
  const barWidth = Math.max(28, (innerWidth - gap * (rows.length - 1)) / rows.length);
  const meta = metricMeta[metric];

  const bars = rows.map((row, index) => {
    const value = Math.max(0, row[metric] || 0);
    const barHeight = (value / max) * innerHeight;
    const x = padding.left + index * (barWidth + gap);
    const y = padding.top + innerHeight - barHeight;
    const label = truncate(row.name, 13);
    return `
      <g>
        <rect class="bar" x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" rx="10">
          <title>${escapeHtml(row.name)} — ${formatByType(value, meta.type)}</title>
        </rect>
        <text class="value-label" x="${x + barWidth / 2}" y="${Math.max(18, y - 8)}" text-anchor="middle">${formatCompact(value, meta.type)}</text>
        <text class="axis-label" x="${x + barWidth / 2}" y="${height - 42}" text-anchor="middle" transform="rotate(-28 ${x + barWidth / 2} ${height - 42})">${escapeHtml(label)}</text>
      </g>
    `;
  }).join('');

  const grid = [0, .25, .5, .75, 1].map(part => {
    const y = padding.top + innerHeight - innerHeight * part;
    return `<line class="grid-line" x1="${padding.left}" x2="${width - padding.right}" y1="${y}" y2="${y}" />`;
  }).join('');

  el('#chartArea').innerHTML = `
    <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Gráfico de barras">
      <defs>
        <linearGradient id="barGradient" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="#a3ff12" />
          <stop offset="100%" stop-color="#4fc3ff" />
        </linearGradient>
      </defs>
      ${grid}
      ${bars}
    </svg>
  `;
}

function renderLineChart(rows, metric) {
  const ordered = state.groupBy === 'date'
    ? [...rows].sort((a, b) => String(a.name).localeCompare(String(b.name)))
    : [...rows].reverse();
  const width = 760;
  const height = 360;
  const padding = { top: 34, right: 28, bottom: 72, left: 62 };
  const values = ordered.map(row => Math.max(0, row[metric] || 0));
  const max = Math.max(...values, 1);
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;
  const meta = metricMeta[metric];

  const points = ordered.map((row, index) => {
    const x = padding.left + (ordered.length === 1 ? innerWidth / 2 : index * (innerWidth / (ordered.length - 1)));
    const y = padding.top + innerHeight - (Math.max(0, row[metric] || 0) / max) * innerHeight;
    return { x, y, row };
  });

  const path = points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x},${point.y}`).join(' ');
  const circles = points.map(point => `
    <g>
      <circle class="line-point" cx="${point.x}" cy="${point.y}" r="6">
        <title>${escapeHtml(point.row.name)} — ${formatByType(point.row[metric], meta.type)}</title>
      </circle>
      <text class="axis-label" x="${point.x}" y="${height - 42}" text-anchor="middle" transform="rotate(-25 ${point.x} ${height - 42})">${escapeHtml(truncate(point.row.name, 12))}</text>
    </g>
  `).join('');

  const grid = [0, .25, .5, .75, 1].map(part => {
    const y = padding.top + innerHeight - innerHeight * part;
    return `<line class="grid-line" x1="${padding.left}" x2="${width - padding.right}" y1="${y}" y2="${y}" />`;
  }).join('');

  el('#chartArea').innerHTML = `
    <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Gráfico de linha">
      ${grid}
      <path class="line-path" d="${path}" />
      ${circles}
    </svg>
  `;
}

function renderPieChart(rows, metric) {
  const meta = metricMeta[metric];
  const positiveRows = rows.filter(row => row[metric] > 0);
  const total = positiveRows.reduce((sum, row) => sum + row[metric], 0);
  if (!total) {
    el('#chartArea').className = 'chart-area empty-state';
    el('#chartArea').innerHTML = 'Essa métrica não possui valores positivos suficientes para pizza.';
    return;
  }

  const colors = ['#a3ff12', '#4fc3ff', '#d946ef', '#facc15', '#34d399', '#fb7185', '#c084fc', '#f97316'];
  let cursor = 0;
  const stops = positiveRows.map((row, index) => {
    const start = cursor;
    const percent = (row[metric] / total) * 100;
    cursor += percent;
    return `${colors[index % colors.length]} ${start}% ${cursor}%`;
  }).join(', ');

  const legend = positiveRows.map((row, index) => `
    <div class="legend-row">
      <span class="legend-dot" style="background:${colors[index % colors.length]}"></span>
      <span title="${escapeHtml(row.name)}">${escapeHtml(truncate(row.name, 26))}</span>
      <strong>${formatCompact(row[metric], meta.type)}</strong>
    </div>
  `).join('');

  el('#chartArea').className = 'chart-area';
  el('#chartArea').innerHTML = `
    <div class="pie-wrap">
      <div class="pie-chart" style="background: conic-gradient(${stops});" role="img" aria-label="Gráfico de pizza"></div>
      <div class="legend">${legend}</div>
    </div>
  `;
}

function renderRankingTable() {
  const rows = [...state.summaryRows]
    .sort((a, b) => b.revenue - a.revenue || b.roi - a.roi)
    .slice(0, 12);

  if (!rows.length) {
    el('#rankingTable').innerHTML = `<tr><td colspan="6">Importe um CSV para gerar o ranking.</td></tr>`;
    return;
  }

  el('#rankingTable').innerHTML = rows.map(row => `
    <tr>
      <td><strong>${escapeHtml(truncate(row.name, 32))}</strong></td>
      <td>${formatMoney(row.spend)}</td>
      <td>${formatMoney(row.revenue)}</td>
      <td>${formatPercent(row.ctr)}</td>
      <td>${row.conversions ? formatMoney(row.cpa) : '—'}</td>
      <td>${formatPercent(row.roi)}</td>
    </tr>
  `).join('');
}

function renderGoals() {
  el('#goalGrid').innerHTML = goalCards.map(card => `
    <article class="goal-card">
      <div>
        <h4>${card.title}</h4>
        <p>${card.help}</p>
      </div>
      <label class="goal-input-row">
        <input type="number" data-goal="${card.key}" min="${card.min}" max="${card.max}" step="${card.step}" value="${state.goals[card.key]}">
        <span>${card.suffix}</span>
      </label>
    </article>
  `).join('');

  els('[data-goal]').forEach(input => {
    input.addEventListener('input', () => {
      const key = input.dataset.goal;
      state.goals[key] = parseFloat(input.value) || 0;
      if (state.normalizedRows.length) updateAll();
    });
  });
}

function renderTutorials() {
  el('#tutorialGrid').innerHTML = tutorials.map(item => `
    <article class="tutorial-item">
      <h4>${item.title}</h4>
      <p><code>${item.formula}</code></p>
      <p>${item.text}</p>
    </article>
  `).join('');
}

function renderRecommendations() {
  const container = el('#recommendationList');
  const totals = getTotals();
  const recommendations = [];

  if (!state.normalizedRows.length) {
    container.innerHTML = `
      <article class="recommendation-card warn">
        <div class="rec-icon">📥</div>
        <div>
          <h4>Importe dados para liberar recomendações</h4>
          <p>O app precisa de gasto, cliques, impressões, conversões e receita para interpretar a campanha.</p>
          <small>Dica: se seu CSV vier com nomes diferentes, mantenha colunas parecidas com campanha, anúncio, impressões, cliques, gasto, compras e receita.</small>
        </div>
        <span class="severity">Início</span>
      </article>
    `;
    return;
  }

  if (totals.ctr < state.goals.ctr) {
    recommendations.push({
      type: 'warn', icon: '🎣', title: 'CTR abaixo da meta: mexa no criativo antes de aumentar verba',
      text: `Seu CTR está em ${formatPercent(totals.ctr)} e a meta é ${formatPercent(state.goals.ctr)}. Teste novos ganchos nos primeiros segundos, capas mais claras, promessa mais direta e criativos com demonstração visual rápida.`,
      detail: 'Prioridade: criativo, ângulo de venda e público.'
    });
  }

  if (totals.cvr < state.goals.cvr && totals.clicks > 0) {
    recommendations.push({
      type: 'warn', icon: '🛒', title: 'CVR baixo: existe clique, mas a oferta não está convertendo o suficiente',
      text: `A taxa de conversão está em ${formatPercent(totals.cvr)}. Revise preço, frete, página do produto, prova social, promessa do anúncio e compatibilidade entre criativo e oferta.`,
      detail: 'Prioridade: oferta, página e confiança.'
    });
  }

  if (totals.conversions > 0 && totals.cpa > state.goals.cpa) {
    recommendations.push({
      type: 'bad', icon: '💸', title: 'CPA acima do limite: cuidado para não comprar venda cara demais',
      text: `Seu CPA está em ${formatMoney(totals.cpa)} e o limite configurado é ${formatMoney(state.goals.cpa)}. Reduza desperdício pausando anúncios caros sem conversão ou aumente conversão antes de escalar.`,
      detail: 'Prioridade: cortar perda e proteger margem.'
    });
  }

  if (totals.roi < 0) {
    recommendations.push({
      type: 'bad', icon: '🚨', title: 'ROI negativo: a campanha ainda não paga o investimento',
      text: `O ROI está em ${formatPercent(totals.roi)}. Defina um teto de teste por anúncio e evite escalar até encontrar combinação melhor de criativo, público e oferta.`,
      detail: 'Prioridade: teste controlado, não escala.'
    });
  } else if (totals.roi >= state.goals.roi && totals.ctr >= state.goals.ctr && totals.cvr >= state.goals.cvr) {
    recommendations.push({
      type: 'good', icon: '📈', title: 'Campanha com sinais de escala',
      text: `ROI, CTR e CVR estão dentro ou acima das metas. Aumente orçamento aos poucos e monitore se CPA e ROI continuam saudáveis depois do aumento.`,
      detail: 'Prioridade: escalar gradual e duplicar o que funciona.'
    });
  }

  const noConversionWinners = state.summaryRows
    .filter(row => row.spend > 0 && row.conversions === 0)
    .sort((a, b) => b.spend - a.spend)
    .slice(0, 2);

  noConversionWinners.forEach(row => {
    recommendations.push({
      type: 'bad', icon: '⛔', title: `Gasto sem conversão em “${truncate(row.name, 34)}”`,
      text: `Esse item gastou ${formatMoney(row.spend)} e ainda não registrou conversões. Se já passou do seu limite de teste, pause ou troque criativo/público antes de colocar mais verba.`,
      detail: 'Prioridade: pausar, reduzir verba ou testar novo ângulo.'
    });
  });

  const best = [...state.summaryRows].filter(row => row.conversions > 0).sort((a, b) => b.roi - a.roi)[0];
  if (best) {
    recommendations.push({
      type: 'good', icon: '🏆', title: `Melhor oportunidade: “${truncate(best.name, 34)}”`,
      text: `Esse item tem ROI de ${formatPercent(best.roi)}, CPA de ${formatMoney(best.cpa)} e ${formatNumber(best.conversions)} conversões. Use como referência para novos criativos e públicos parecidos.`,
      detail: 'Prioridade: estudar padrão vencedor e replicar com variações.'
    });
  }

  if (!recommendations.length) {
    recommendations.push({
      type: 'warn', icon: '🔎', title: 'Dados importados, mas ainda falta volume para uma decisão forte',
      text: 'Acompanhe por mais alguns dias ou aumente o volume de dados para comparar campanhas com mais segurança.',
      detail: 'Prioridade: coletar dados suficientes antes de cortar ou escalar.'
    });
  }

  container.innerHTML = recommendations.map(rec => `
    <article class="recommendation-card ${rec.type}">
      <div class="rec-icon">${rec.icon}</div>
      <div>
        <h4>${escapeHtml(rec.title)}</h4>
        <p>${escapeHtml(rec.text)}</p>
        <small>${escapeHtml(rec.detail)}</small>
      </div>
      <span class="severity">${rec.type === 'bad' ? 'Alta' : rec.type === 'good' ? 'Boa' : 'Média'}</span>
    </article>
  `).join('');
}

function renderHeroDecision() {
  const totals = getTotals();
  const title = el('#heroDecision');
  const text = el('#heroDecisionText');

  if (!state.normalizedRows.length) {
    title.textContent = 'Aguardando dados';
    text.textContent = 'Importe um arquivo CSV ou carregue o exemplo para ver o painel funcionando.';
    return;
  }

  if (totals.roi >= state.goals.roi && totals.cpa <= state.goals.cpa && totals.ctr >= state.goals.ctr) {
    title.textContent = 'Pode escalar com cuidado';
    text.textContent = `ROI ${formatPercent(totals.roi)}, CPA ${formatMoney(totals.cpa)} e CTR ${formatPercent(totals.ctr)} estão saudáveis frente às metas.`;
  } else if (totals.roi < 0 || (totals.conversions && totals.cpa > state.goals.cpa)) {
    title.textContent = 'Segure a verba';
    text.textContent = `O ROI está em ${formatPercent(totals.roi)} e o CPA em ${totals.conversions ? formatMoney(totals.cpa) : '—'}. Ajuste antes de escalar.`;
  } else {
    title.textContent = 'Otimizar antes de escalar';
    text.textContent = `Há sinais mistos. Compare criativos, melhore CTR/CVR e mantenha testes com teto de gasto.`;
  }
}

function renderEmptyState() {
  renderKpis();
  renderChart();
  renderRankingTable();
  renderRecommendations();
  renderPrintReport();
}

function downloadSummaryCsv(includeRecommendations) {
  if (!state.summaryRows.length) {
    setFileStatus('Importe dados antes de exportar', 'warn');
    return;
  }

  const headers = ['grupo', 'gasto', 'receita', 'impressoes', 'cliques', 'conversoes', 'ctr', 'cvr', 'cpc', 'cpa', 'roi', 'roas', 'cpm', 'lucro_estimado'];
  const rows = state.summaryRows.map(row => [
    row.name,
    row.spend,
    row.revenue,
    row.impressions,
    row.clicks,
    row.conversions,
    row.ctr,
    row.cvr,
    row.cpc,
    row.cpa,
    row.roi,
    row.roas,
    row.cpm,
    row.estimatedNetProfit
  ]);

  if (includeRecommendations) {
    const totals = getTotals();
    rows.push([]);
    rows.push(['RESUMO GERAL']);
    rows.push(['Gasto total', totals.spend]);
    rows.push(['Receita total', totals.revenue]);
    rows.push(['ROI', totals.roi]);
    rows.push(['CPA', totals.cpa]);
    rows.push(['CTR', totals.ctr]);
    rows.push(['CVR', totals.cvr]);
  }

  const csv = toCsv([headers, ...rows]);
  downloadText(csv, includeRecommendations ? 'relatorio-campanhas.csv' : 'ranking-campanhas.csv', 'text/csv;charset=utf-8');
}

function toCsv(rows) {
  return rows.map(row => row.map(cell => {
    const value = String(cell ?? '');
    if (/[",\n;]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
    return value;
  }).join(';')).join('\n');
}

function downloadText(text, fileName, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function printReport() {
  if (!state.summaryRows.length) {
    setFileStatus('Importe dados antes de gerar PDF', 'warn');
    return;
  }
  renderPrintReport();
  window.print();
}

function renderPrintReport() {
  const totals = getTotals();
  const topRows = state.summaryRows.slice(0, 10);
  const recommendations = els('#recommendationList .recommendation-card').map(card => ({
    title: card.querySelector('h4')?.textContent || '',
    text: card.querySelector('p')?.textContent || ''
  })).slice(0, 6);

  el('#printReport').innerHTML = `
    <h1>Relatório de Campanhas e Anúncios</h1>
    <p>Arquivo: ${escapeHtml(state.fileName || 'sem arquivo')} · Gerado em ${new Date().toLocaleString('pt-BR')}</p>
    <div class="report-kpis">
      <div class="report-kpi"><span>Gasto</span><strong>${formatMoney(totals.spend)}</strong></div>
      <div class="report-kpi"><span>Receita</span><strong>${formatMoney(totals.revenue)}</strong></div>
      <div class="report-kpi"><span>ROI</span><strong>${formatPercent(totals.roi)}</strong></div>
      <div class="report-kpi"><span>CPA</span><strong>${totals.conversions ? formatMoney(totals.cpa) : '—'}</strong></div>
      <div class="report-kpi"><span>CTR</span><strong>${formatPercent(totals.ctr)}</strong></div>
      <div class="report-kpi"><span>CVR</span><strong>${formatPercent(totals.cvr)}</strong></div>
      <div class="report-kpi"><span>Conversões</span><strong>${formatNumber(totals.conversions)}</strong></div>
      <div class="report-kpi"><span>Lucro estimado</span><strong>${formatMoney(totals.estimatedNetProfit)}</strong></div>
    </div>
    <h2>Ranking resumido</h2>
    <table>
      <thead><tr><th>Grupo</th><th>Gasto</th><th>Receita</th><th>CTR</th><th>CVR</th><th>CPA</th><th>ROI</th></tr></thead>
      <tbody>
        ${topRows.map(row => `<tr><td>${escapeHtml(row.name)}</td><td>${formatMoney(row.spend)}</td><td>${formatMoney(row.revenue)}</td><td>${formatPercent(row.ctr)}</td><td>${formatPercent(row.cvr)}</td><td>${row.conversions ? formatMoney(row.cpa) : '—'}</td><td>${formatPercent(row.roi)}</td></tr>`).join('')}
      </tbody>
    </table>
    <h2>Recomendações</h2>
    <ol>
      ${recommendations.map(rec => `<li><strong>${escapeHtml(rec.title)}:</strong> ${escapeHtml(rec.text)}</li>`).join('') || '<li>Importe dados para gerar recomendações.</li>'}
    </ol>
    <h2>Metas configuradas</h2>
    <p>Margem bruta: ${formatPercent(state.goals.grossMargin)} · CTR: ${formatPercent(state.goals.ctr)} · CVR: ${formatPercent(state.goals.cvr)} · ROI: ${formatPercent(state.goals.roi)} · CPA máximo: ${formatMoney(state.goals.cpa)}</p>
  `;
}

function setActiveNavOnScroll() {
  const links = els('.side-nav a');
  const sections = links.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

  sections.forEach(section => observer.observe(section));
}

function formatMoney(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 2 }).format(value || 0);
}

function formatNumber(value) {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }).format(value || 0);
}

function formatPercent(value) {
  return `${new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value || 0)}%`;
}

function formatDecimal(value) {
  return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value || 0);
}

function formatByType(value, type) {
  if (type === 'money') return formatMoney(value);
  if (type === 'percent') return formatPercent(value);
  if (type === 'decimal') return formatDecimal(value);
  return formatNumber(value);
}

function formatCompact(value, type) {
  if (type === 'money') {
    if (Math.abs(value) >= 1000) return `R$${formatShort(value)}`;
    return formatMoney(value).replace(/\s/g, '');
  }
  if (type === 'percent') return formatPercent(value);
  if (type === 'decimal') return formatDecimal(value);
  return formatShort(value);
}

function formatShort(value) {
  const abs = Math.abs(value || 0);
  if (abs >= 1000000) return `${formatDecimal(value / 1000000)} mi`;
  if (abs >= 1000) return `${formatDecimal(value / 1000)} mil`;
  return formatNumber(value);
}

function truncate(text, max) {
  const value = String(text || '');
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

document.addEventListener('DOMContentLoaded', init);
