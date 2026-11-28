/* ============================================================================
   Cenários "real" do servidor de mentira (rodada 21): a conta de anúncios
   ligada de verdade, no formato que o banco mostrou em 26/11/2026.

   Diferente dos outros cenários, aqui /api/campanhas NÃO é imitado: as linhas
   abaixo (no formato de ads_metricas_dia e ads_termos_dia) passam pelo MOTOR
   DE VERDADE (motor/campanhas.js, motor/conexoes-estado.js). O que a tela
   recebe é exatamente o que o servidor de produção montaria com esses dados.

     real            uma campanha na Meta (4 dias), duas no Google (uma parou de
                     gastar), a última coleta foi há dois dias (coleta parada)
     real_emdia      as mesmas contas com a coleta de minutos atrás
     real_pagamento  coleta em dia, conta da Meta com pagamento pendente e a
                     campanha travada por isso; conta do Google em outro fuso

   Nomes de campanha, busca e valor são inventados; só o formato é o do banco.
   ============================================================================ */

import { createRequire } from 'node:module';

const exigir = createRequire(import.meta.url);
const Campanhas = exigir('../../motor/campanhas.js');
const Periodo = exigir('../../motor/periodo.js');
const Conexoes = exigir('../../motor/conexoes-estado.js');

export const CENARIOS_REAIS = ['real', 'real_emdia', 'real_pagamento'];
export const ehReal = (cenario) => CENARIOS_REAIS.includes(cenario);

const HOJE = '2026-11-19';
const AGORA = Date.parse('2026-11-19T10:30:00-03:00');
const dia = (d) => '2026-11-' + String(d).padStart(2, '0');

/* [dia, gasto, cliques, vezes na tela, contatos que a plataforma contou] */
const META = [[14, 41.4, 15, 1700, 2], [15, 77.73, 42, 2300, 5], [16, 47.77, 35, 1798, 11], [17, 36.8, 24, 1500, 4]];
const META_DEPOIS = [[18, 52.1, 31, 1910, 6], [19, 18.35, 11, 640, 2]];
const GOOGLE = [[10, 22.01, 7, 130, 1], [11, 20.58, 5, 120, 2], [12, 24.93, 7, 140, 2], [13, 20.83, 5, 125, 0], [14, 37.12, 12, 170, 4], [16, 39.66, 9, 160, 3], [17, 39.82, 12, 167, 1]];
const GOOGLE_DEPOIS = [[18, 35.4, 10, 150, 2], [19, 12.9, 4, 61, 1]];
const GOOGLE_PARADA = [[10, 9.8, 3, 60, 0], [11, 8.6, 2, 48, 0]];

const M1 = { plataforma: 'meta', campanha_ext: '120210000000001', campanha_nome: 'Mensagens no WhatsApp · novembro', objetivo: 'OUTCOME_ENGAGEMENT' };
const G1 = { plataforma: 'google', campanha_ext: '21500000001', campanha_nome: 'Oficina na busca', objetivo: 'SEARCH' };
const G2 = { plataforma: 'google', campanha_ext: '21500000002', campanha_nome: 'Revisão de férias', objetivo: 'SEARCH' };

function variante(cenario) {
  const emDia = cenario !== 'real';
  return { emDia, pagamento: cenario === 'real_pagamento', coleta: emDia ? '2026-11-19T10:05:00-03:00' : '2026-11-17T15:58:39-03:00' };
}

/** As linhas de ads_metricas_dia do cenário (níveis campanha, conjunto e anúncio). */
export function linhas(cenario) {
  const v = variante(cenario);
  const saida = [];
  const por = (base, dados, status, filhos) => {
    for (const [d, gasto, cliques, impressoes, contatos] of dados) {
      const numeros = { data: dia(d), gasto, cliques, impressoes, alcance: Math.round(impressoes * 0.8), frequencia: 1.2,
        conversas: base.plataforma === 'meta' ? contatos : null, conversoes: contatos, valor_conversao: 0, status, fonte: 'api' };
      saida.push({ id: base.campanha_ext + '-c-' + d, nivel: 'campanha', conjunto_ext: null, conjunto_nome: null, anuncio_ext: null, anuncio_nome: null, ...base, ...numeros });
      saida.push({ id: base.campanha_ext + '-j-' + d, nivel: 'conjunto', conjunto_ext: base.campanha_ext + '10', conjunto_nome: filhos.conjunto, anuncio_ext: null, anuncio_nome: null, ...base, ...numeros });
      // dois anúncios dividem o dia (60% e 40%), em centavos exatos
      const a = Math.round(gasto * 60) / 100, ca = Math.round(cliques * 0.6), ia = Math.round(impressoes * 0.6), ka = Math.round(contatos * 0.6);
      const partes = [[filhos.anuncios[0], a, ca, ia, ka], [filhos.anuncios[1], Math.round((gasto - a) * 100) / 100, cliques - ca, impressoes - ia, contatos - ka]];
      partes.forEach(([nome, g2, c2, i2, k2], n) => saida.push({ id: base.campanha_ext + '-a' + n + '-' + d, nivel: 'anuncio', conjunto_ext: base.campanha_ext + '10', conjunto_nome: filhos.conjunto,
        anuncio_ext: base.campanha_ext + '2' + n, anuncio_nome: nome, miniatura_url: null, ...base, ...numeros, gasto: g2, cliques: c2, impressoes: i2,
        conversas: base.plataforma === 'meta' ? k2 : null, conversoes: k2 }));
    }
  };
  por(M1, v.emDia && !v.pagamento ? META.concat(META_DEPOIS) : META, v.pagamento ? 'PENDING_BILLING_INFO' : 'ACTIVE', { conjunto: 'Taubaté e região · 25 a 55', anuncios: ['Vídeo da troca de óleo', 'Foto da oficina'] });
  por(G1, v.emDia ? GOOGLE.concat(GOOGLE_DEPOIS) : GOOGLE, 'ENABLED', { conjunto: 'Oficina mecânica', anuncios: ['Anúncio de texto 1', 'Anúncio de texto 2'] });
  por(G2, GOOGLE_PARADA, 'ENABLED', { conjunto: 'Revisão', anuncios: ['Revisão antes da viagem', 'Revisão completa'] });
  return saida;
}

/** Gasto por dia das linhas (nível campanha): Map(dia -> { meta, google }), para a Hoje do servidor de mentira bater com Campanhas. */
export function gastoPorDia(cenario) {
  const dias = new Map();
  for (const l of linhas(cenario)) {
    if (l.nivel !== 'campanha') continue;
    const d = dias.get(l.data) || { meta: 0, google: 0 };
    d[l.plataforma] = Math.round((d[l.plataforma] + l.gasto) * 100) / 100;
    dias.set(l.data, d);
  }
  return dias;
}

/* O Google só mostra parte das buscas: aqui R$ 60,87 dos R$ 204,95 da campanha. */
const BUSCAS = [
  ['oficina mecanica taubate', 14, 7.42, 3, 2], ['oficina mecanica perto de mim', 16, 6.2, 2, 1],
  ['auto eletrica 24 horas', 14, 11.9, 3, 0], ['borracharia aberta agora', 16, 9.35, 2, 0], ['guincho taubate', 17, 7.8, 2, 0],
  ['como trocar oleo do carro sozinho', 12, 5.6, 2, 0], ['pecas usadas de carro', 13, 4.9, 1, 0], ['curso de mecanica gratis', 11, 3.7, 1, 0],
  ['lava rapido taubate', 10, 2.3, 1, 0], ['oficina de moto', 17, 1.7, 1, 0],
  ['troca de oleo preco', 14, 0, 0, 0], ['mecanico a domicilio', 16, 0, 0, 0],
];
const PALAVRAS = [['oficina mecânica', 'BROAD', 96.4, 28, 9], ['mecânico perto de mim', 'PHRASE', 45.33, 13, 4], ['auto elétrica', 'BROAD', 38.9, 10, 0], ['troca de óleo', 'PHRASE', 24.32, 6, 0]];
export function termos() {
  const base = { plataforma: 'google', campanha_ext: G1.campanha_ext, conjunto_ext: G1.campanha_ext + '10', conjunto_nome: 'Oficina mecânica', fonte: 'api' };
  const saida = [];
  BUSCAS.forEach(([termo, d, gasto, cliques, conversoes], i) => saida.push({ id: 'b' + i, ...base, data: dia(d), palavra_chave: 'oficina mecânica', correspondencia: 'BROAD', termo, impressoes: 6 + i * 3, cliques, gasto, conversoes }));
  PALAVRAS.forEach(([palavra, correspondencia, gasto, cliques, conversoes], i) => saida.push({ id: 'p' + i, ...base, data: dia(14), palavra_chave: palavra, correspondencia, termo: null, impressoes: 200 + i * 40, cliques, gasto, conversoes }));
  return { existe: true, linhas: saida };
}

/** As contas de integracoes_ads, já sem segredo (o que motor/fonte.js entrega ao motor). */
export function integracoes(cenario) {
  const v = variante(cenario);
  return [
    { canal: 'meta', ativo: true, tem_token: true, ultimo_sync_em: v.coleta, ultimo_sync_status: 'ok — 24 linhas' + (v.pagamento ? ' · conta: pagamento' : ''), token_expira_em: null },
    { canal: 'google', ativo: true, tem_token: true, ultimo_sync_em: v.coleta, ultimo_sync_status: 'ok — 28 linhas · 333 termos' + (v.pagamento ? ' · fuso: America/New_York' : ''), token_expira_em: null },
  ];
}

/** O bloco `conexoes` (Meta e Google pelo motor de verdade; site e WhatsApp como numa oficina com tudo ligado). */
export function conexoes(cenario) {
  const c = Conexoes.montarConexoes({ integracoes: integracoes(cenario), agora: AGORA });
  return { meta: c.meta, google: c.google,
    site: { rastreio: true, ultimo_clique: '2026-11-19T10:04:00-03:00', cliques_7d: 14 },
    whatsapp: { ligado: true, situacao: 'ok', desde: '2026-08-14', aviso: null } };
}

/* O motor recebe o que motor/fonte.js leria do banco: só os contatos e as buscas do período pedido. */
const noPeriodo = (lista, periodo, campo) => lista.filter((x) => { const d = String(x[campo]).slice(0, 10); return d >= periodo.de && d <= periodo.ate; });
const termosDoPeriodo = (periodo, campanha = null) => ({ existe: true, linhas: noPeriodo(termos().linhas, periodo, 'data').filter((l) => !campanha || l.campanha_ext === campanha) });
const base = (mundo, periodo, itens, config) => ({ periodo, hoje: HOJE, agora: AGORA, linhas: linhas(mundo.cenario).filter((l) => l.nivel !== 'anuncio'), haReal: true,
  itens: noPeriodo(itens, periodo, 'chegou_em'), config: config || {}, conexoes: conexoes(mundo.cenario), incompleto: [], reserva: false });

/** GET api/campanhas pelo motor de verdade. `itens` = os contatos do mundo no formato da jornada. */
export function responderCampanhas(mundo, q, { itens, config }) {
  const periodo = Periodo.periodoDaConsulta(q, { hoje: HOJE });
  const plataforma = q.get('plataforma') || null;
  return Campanhas.montarLista({ plataforma, ...base(mundo, periodo, itens, config), termos: plataforma === 'meta' ? null : termosDoPeriodo(periodo) });
}

/** GET api/campanhas/:plataforma/:chave pelo motor de verdade. null quando a campanha não aparece no período. */
export function responderCampanha(mundo, plataforma, chave, q, { itens, config }) {
  const periodo = Periodo.periodoDaConsulta(q, { hoje: HOJE });
  const alvo = Campanhas.alvoDoEndereco(plataforma, encodeURIComponent(chave));
  const todas = linhas(mundo.cenario);
  return Campanhas.montarDetalhe({ ...base(mundo, periodo, itens, config), alvo,
    linhasDetalhe: todas.filter((l) => l.nivel !== 'campanha' && l.plataforma === alvo.plataforma && l.campanha_ext === alvo.chave),
    termos: alvo.plataforma === 'google' ? termosDoPeriodo(periodo, alvo.chave) : { existe: false, linhas: [] } });
}
