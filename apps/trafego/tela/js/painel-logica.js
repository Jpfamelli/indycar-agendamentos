/* ============================================================================
   Contas de tela da rodada 12 (sem DOM; testadas em _testes/r12-tela.test.mjs).
   Gasto, contatos, clientes e valores vêm prontos da API. Aqui só se junta
   (somar os dias das campanhas), se divide para mostrar a passagem de uma
   etapa para a outra e se dá nome às coisas. "Não sei" continua null.
   ============================================================================ */

import { ehNumero, inteiro, partesDaData } from './formato.js';

/** a / b, só quando os dois são número e b > 0. */
export function fracao(a, b) {
  return ehNumero(a) && ehNumero(b) && b > 0 ? a / b : null;
}

const NOME_DA_FONTE = { meta: 'Meta', google: 'Google' };

/**
 * O herói da Visão geral, a partir de `totais` de GET api/campanhas.
 * Devolve os três números do funil (conversas, agendaram, clientes), a passagem entre eles,
 * o dinheiro (faturado e retorno) e a frase em pedaços: { texto } e { numero }.
 */
export function heroi(totais, fonte = '') {
  const t = totais || {};
  const conversas = ehNumero(t.contatos) ? t.contatos : null;
  const agendaram = ehNumero(t.agendaram) ? t.agendaram : null;
  const clientes = ehNumero(t.fecharam) ? t.fecharam : null;
  const quem = fonte === 'meta' ? 'Os anúncios da Meta' : fonte === 'google' ? 'Os anúncios do Google' : 'Os anúncios';
  const frase = conversas
    ? [{ texto: quem + ' trouxeram ' }, { numero: inteiro(conversas), valor: conversas }, { texto: conversas === 1 ? ' conversa no WhatsApp, ' : ' conversas no WhatsApp, ' },
      { numero: inteiro(agendaram || 0), valor: agendaram || 0 }, { texto: agendaram === 1 ? ' agendamento e ' : ' agendamentos e ' },
      { numero: inteiro(clientes || 0), valor: clientes || 0 }, { texto: clientes === 1 ? ' cliente na oficina.' : ' clientes na oficina.' }]
    : [{ texto: (fonte ? quem : 'Os anúncios') + ' ainda não trouxeram conversa neste período.' }];
  return {
    frase,
    etapas: [
      { id: 'conversas', rotulo: 'Conversas no WhatsApp', valor: conversas },
      { id: 'agendaram', rotulo: 'Agendaram', valor: agendaram, passagem: fracao(agendaram, conversas) },
      { id: 'clientes', rotulo: 'Viraram clientes', valor: clientes, passagem: fracao(clientes, agendaram) },
    ],
    vieram: ehNumero(t.vieram) ? t.vieram : null,
    gasto: ehNumero(t.gasto) ? t.gasto : null,
    faturado: ehNumero(t.faturado) ? t.faturado : null,
    retorno: ehNumero(t.retorno) ? t.retorno : null,
    custo_por_cliente: ehNumero(t.custo_por_servico) ? t.custo_por_servico : null,
    custo_por_conversa: ehNumero(t.custo_por_contato) ? t.custo_por_contato : null,
    nome_da_fonte: NOME_DA_FONTE[fonte] || null,
  };
}

/**
 * Os dias do período, somando a série de cada campanha (GET api/campanhas, campo `serie`):
 * [{ data, meta, google, gasto, contatos, contatos_plataforma }]. Gasto do dia null quando nenhuma campanha sabe o gasto dele.
 */
export function somarDias(campanhas) {
  const dias = new Map();
  for (const c of Array.isArray(campanhas) ? campanhas : []) {
    if (!c || !Array.isArray(c.serie)) continue;
    const plat = c.plataforma === 'google' ? 'google' : c.plataforma === 'meta' ? 'meta' : null;
    for (const d of c.serie) {
      if (!d || !partesDaData(d.data)) continue;
      if (!dias.has(d.data)) dias.set(d.data, { data: d.data, meta: null, google: null, gasto: null, contatos: 0, contatos_plataforma: null });
      const dia = dias.get(d.data);
      if (ehNumero(d.gasto)) {
        dia.gasto = arred((dia.gasto || 0) + d.gasto);
        if (plat) dia[plat] = arred((dia[plat] || 0) + d.gasto);
      }
      if (ehNumero(d.contatos)) dia.contatos += d.contatos;
      // rodada 21: o que a plataforma contou no dia (null enquanto nenhuma campanha tem número daquele dia)
      if (ehNumero(d.contatos_plataforma)) dia.contatos_plataforma = arred((dia.contatos_plataforma || 0) + d.contatos_plataforma);
    }
  }
  return [...dias.values()].sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));
}
const arred = (v) => Math.round(v * 100) / 100;

/** Média dos últimos 7 valores (ou menos, no começo), para a linha de conversas não pular de dia para dia. */
export function mediaMovel(valores, janela = 7) {
  const lista = Array.isArray(valores) ? valores : [];
  return lista.map((_, i) => {
    const pedaco = lista.slice(Math.max(0, i - janela + 1), i + 1).filter(ehNumero);
    return pedaco.length ? arred(pedaco.reduce((s, v) => s + v, 0) / pedaco.length) : null;
  });
}

/** Teto "redondo" do eixo: 137 → 150, 8 → 8, 0 → 1. */
export function tetoDoEixo(maior) {
  if (!ehNumero(maior) || maior <= 0) return 1;
  if (maior <= 10) return Math.ceil(maior);
  const casa = 10 ** Math.floor(Math.log10(maior));
  for (const passo of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (passo * casa >= maior) return passo * casa;
  return 10 * casa;
}

/** Largura da barra do funil em escala de "ordem de grandeza" (impressões e clientes cabem no mesmo desenho). 0 a 1. */
export function larguraDoFunil(valor, maior) {
  if (!ehNumero(valor) || valor <= 0 || !ehNumero(maior) || maior <= 0) return 0;
  return Math.max(0.04, Math.min(1, Math.log10(valor + 1) / Math.log10(maior + 1)));
}

/** "de cada 100 que viram, 2 tocaram": quantos de cada 100 passaram. null quando não dá para dizer. */
export function deCada100(parte, todo) {
  const f = fracao(parte, todo);
  if (f == null) return null;
  return Math.round(f * 100);
}

/** As campanhas que trouxeram cliente mais barato (pelo menos 1 cliente). Empate: mais clientes primeiro. */
export function melhoresCampanhas(campanhas, quantas = 3) {
  const custo = (c) => (ehNumero(c.custo_por_servico) ? c.custo_por_servico : Infinity);
  return (Array.isArray(campanhas) ? campanhas : [])
    .filter((c) => c && ehNumero(c.fecharam) && c.fecharam > 0)
    .slice().sort((a, b) => custo(a) - custo(b) || b.fecharam - a.fecharam || String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR'))
    .slice(0, quantas);
}

/** Selo da campanha: o tom da API vira palavra curta. Neutro não ganha selo. */
const SELOS = { bom: ['bom', 'Boa'], atencao: ['atencao', 'Atenção'], ruim: ['grave', 'Ruim'] };
export function seloDaCampanha(campanha) {
  const tom = campanha && campanha.leitura && campanha.leitura.tom;
  return SELOS[tom] || null;
}

export const ORDENS = [
  { id: 'gasto', rotulo: 'Maior gasto' },
  { id: 'clientes', rotulo: 'Mais clientes' },
  { id: 'custo', rotulo: 'Cliente mais barato' },
];
/** Ordem da lista de campanhas. Padrão: quem gastou mais primeiro (é onde está o dinheiro). */
export function ordenarCampanhas(lista, ordem = 'gasto') {
  const v = (x, k, falta = -1) => (ehNumero(x[k]) ? x[k] : falta);
  const nome = (a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR');
  const regra = {
    gasto: (a, b) => v(b, 'gasto') - v(a, 'gasto') || v(b, 'contatos') - v(a, 'contatos') || nome(a, b),
    clientes: (a, b) => v(b, 'fecharam') - v(a, 'fecharam') || v(b, 'faturado') - v(a, 'faturado') || nome(a, b),
    custo: (a, b) => v(a, 'custo_por_servico', Infinity) - v(b, 'custo_por_servico', Infinity) || v(b, 'fecharam') - v(a, 'fecharam') || nome(a, b),
  }[ordem] || null;
  return (Array.isArray(lista) ? lista : []).filter(Boolean).slice().sort(regra || ((a, b) => v(b, 'gasto') - v(a, 'gasto') || nome(a, b)));
}

/* ------------------------------ clientes (jornada) ------------------------------ */

export const COLUNAS = [
  { id: 'conversa', rotulo: 'Conversando' },
  { id: 'agendou', rotulo: 'Agendou' },
  { id: 'veio', rotulo: 'Veio na oficina' },
  { id: 'fechou', rotulo: 'Fechou serviço' },
  { id: 'nao_fechou', rotulo: 'Não fechou' },
];

/** Em que coluna o contato está agora (pela etapa e pelo desfecho que a API manda). */
export function colunaDoCliente(item) {
  const tipo = item && item.desfecho && item.desfecho.tipo;
  if (tipo === 'fechou') return 'fechou';
  if (tipo === 'nao_fechou') return 'nao_fechou';
  const etapa = item && item.etapa_atual;
  if (etapa === 'veio' || etapa === 'oficina' || etapa === 'fechou') return 'veio';
  if (etapa === 'agendou') return 'agendou';
  return 'conversa';
}

const passou = (item, ids) => Array.isArray(item.etapas) && item.etapas.some((e) => ids.includes(e.id) && e.em);

/**
 * A jornada de um contato em cinco passos: anúncio → conversa → agendou → veio → valor.
 * Cada passo: { id, rotulo, feito, detalhe }. O valor só conta quando foi lançado.
 */
export function jornadaDoCliente(item) {
  const c = item || {};
  const origem = c.origem || {};
  const desfecho = c.desfecho || {};
  const fechou = desfecho.tipo === 'fechou';
  const veio = passou(c, ['veio', 'oficina']) || fechou;
  const agendou = passou(c, ['agendou']) || veio;
  return [
    { id: 'anuncio', rotulo: 'Anúncio', feito: origem.paga === true, detalhe: (origem.campanha && origem.campanha.nome) || origem.rotulo || null },
    { id: 'conversa', rotulo: 'Conversa', feito: passou(c, ['contato']) || Boolean(c.chegou_em), detalhe: null },
    { id: 'agendou', rotulo: 'Agendou', feito: agendou, detalhe: null },
    { id: 'veio', rotulo: 'Veio', feito: veio, detalhe: null },
    { id: 'valor', rotulo: 'Valor', feito: fechou && ehNumero(desfecho.valor), detalhe: fechou && !ehNumero(desfecho.valor) ? 'falta lançar' : null, valor: fechou && ehNumero(desfecho.valor) ? desfecho.valor : null },
  ];
}

/** Junta os contatos por coluna, na ordem das COLUNAS. */
export function agruparClientes(itens) {
  const grupos = new Map(COLUNAS.map((c) => [c.id, []]));
  for (const item of Array.isArray(itens) ? itens : []) if (item) grupos.get(colunaDoCliente(item)).push(item);
  return COLUNAS.map((c) => ({ ...c, itens: grupos.get(c.id) }));
}

/** Sem acento, sem maiúscula, espaços únicos: "Troca de Óleo" casa com "oleo". */
export const semAcento = (t) => String(t == null ? '' : t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

/** Busca na lista de clientes (nome, carro, serviço e campanha). Cada palavra digitada precisa aparecer em algum deles. */
export function filtrarClientes(itens, consulta) {
  const lista = Array.isArray(itens) ? itens : [];
  const palavras = semAcento(consulta).split(' ').filter(Boolean);
  if (!palavras.length) return lista;
  return lista.filter((c) => {
    if (!c) return false;
    const o = c.origem || {};
    const alvo = semAcento([c.nome, c.carro, c.servico, o.campanha && o.campanha.nome, o.rotulo].filter(Boolean).join(' '));
    return palavras.every((p) => alvo.includes(p));
  });
}

/* ------------------------------ radar ------------------------------ */

const PESO = { alta: 0, media: 1, baixa: 2 };
/** Avisos do radar (campo `fazer` de GET api/hoje) do mais grave para o mais leve, e o número do selo vermelho. */
export function radar(fazer) {
  const lista = (Array.isArray(fazer) ? fazer : []).filter((a) => a && a.titulo)
    .slice().sort((a, b) => (PESO[a.gravidade] ?? 3) - (PESO[b.gravidade] ?? 3));
  const urgentes = lista.filter((a) => a.gravidade === 'alta').length;
  const atencao = lista.filter((a) => a.gravidade === 'media').length;
  return { lista, urgentes, atencao, leves: lista.length - urgentes - atencao, selo: urgentes + atencao };
}

/* ------------------------------ relatório ------------------------------ */

/**
 * O texto do relatório vem no jeito do WhatsApp (*negrito*, "• item"). Vira linhas para a tela:
 * [{ tipo: 'titulo' | 'secao' | 'item' | 'texto', partes: [{ texto, forte }] }]. Linha vazia separa blocos.
 */
export function linhasDoRelatorio(texto) {
  const linhas = [];
  const brutas = String(texto == null ? '' : texto).split(/\r?\n/);
  brutas.forEach((bruta, i) => {
    const t = bruta.trim();
    if (!t) return;
    const inteiraForte = /^\*[^*]+\*$/.test(t);
    let tipo = 'texto';
    let corpo = t;
    if (inteiraForte) { tipo = linhas.length === 0 && i < 2 ? 'titulo' : 'secao'; corpo = t.slice(1, -1); }
    else if (/^[•\-–]\s+/.test(t)) { tipo = 'item'; corpo = t.replace(/^[•\-–]\s+/, ''); }
    linhas.push({ tipo, partes: inteiraForte ? [{ texto: corpo, forte: false }] : partesFortes(corpo) });
  });
  return linhas;
}
function partesFortes(texto) {
  const partes = [];
  const re = /\*([^*]+)\*/g;
  let ultimo = 0, m;
  while ((m = re.exec(texto))) {
    if (m.index > ultimo) partes.push({ texto: texto.slice(ultimo, m.index), forte: false });
    partes.push({ texto: m[1], forte: true });
    ultimo = re.lastIndex;
  }
  if (ultimo < texto.length) partes.push({ texto: texto.slice(ultimo), forte: false });
  return partes;
}

/* ------------------------------ sem conta de anúncios (rodada 14) ------------------------------ */

/** A conta de anúncios (Meta ou Google) não está ligada: o servidor diz em estado.gasto. */
export function semContaDe(estado) {
  return Boolean(estado) && (estado.gasto === 'sem_conta' || estado.gasto === 'sem_dados');
}

/** A frase "Ligue a conta de anúncios para ver o custo." repete em cada campanha; sem conta ela sai (o passo para ligar mora num cartão só). */
export function semPedidoDeConta(texto) {
  return String(texto || '').replace(/\s*Ligue a conta de anúncios para ver o custo\.?/gi, '').replace(/\s{2,}/g, ' ').trim();
}

/* ------------------------------ a oficina sem conta de anúncios (rodada 19) ------------------------------ */

const etapaDoFunil = (funil, id) => ((funil && Array.isArray(funil.etapas) ? funil.etapas : []).find((e) => e && e.id === id)) || {};
const numOuNulo = (v) => (ehNumero(v) ? v : null);

/** Os dias do período (AAAA-MM-DD), contando os dois. Lista vazia quando o período não é válido ou é grande demais. */
export function diasDoPeriodo(periodo) {
  const p = periodo || {};
  if (!partesDaData(p.de) || !partesDaData(p.ate) || p.de > p.ate) return [];
  const dias = [];
  const fim = Date.parse(p.ate + 'T12:00:00Z');
  for (let t = Date.parse(p.de + 'T12:00:00Z'); t <= fim && dias.length < 400; t += 86400000) dias.push(new Date(t).toISOString().slice(0, 10));
  return dias;
}

/**
 * A Visão geral quando não há conta de anúncios: tudo o que as conversas contam, de GET api/hoje
 * (funil, origens, numeros). Nada é calculado por estimativa: o que a API não manda fica null ("sem dado").
 *
 *   contatos, agendaram, vieram, fecharam, de_anuncio, antes (contatos do período anterior), faturado
 *   frase / etapas   no formato do herói (o mesmo de heroi())
 *   origens          [{ id, rotulo, paga, contatos, parte, agendaram, vieram, fecharam }] da maior para a menor; "não sabemos" por último
 *   perdas           [{ id, de, para, perdidos, fracao }] de cada passagem que dá para medir; `maior` é o id da pior
 *   motivos          por que não fecharam: { total, lista: [{ rotulo, n }], sem_motivo }
 *   dias             [{ data, gasto: null, contatos }] para o gráfico por dia (vazio quando a série não bate com o período)
 */
export function oficina(hoje) {
  const d = hoje || {};
  const contatos = numOuNulo(etapaDoFunil(d.funil, 'contato').total);
  const agendaram = numOuNulo(etapaDoFunil(d.funil, 'agendou').total);
  const vieram = numOuNulo(etapaDoFunil(d.funil, 'veio').total);
  const fecharam = numOuNulo(etapaDoFunil(d.funil, 'fechou').total);
  const deAnuncio = numOuNulo(etapaDoFunil(d.funil, 'contato').anuncio);
  const placar = (Array.isArray(d.numeros) ? d.numeros : []).find((n) => n && n.id === 'contatos') || {};

  const linhas = (Array.isArray(d.origens) ? d.origens : []).filter((o) => o && ehNumero(o.contatos) && o.contatos > 0);
  const total = linhas.reduce((s, o) => s + o.contatos, 0);
  const origens = linhas.map((o) => ({
    id: o.id, rotulo: o.rotulo || 'Ainda não sabemos', paga: o.paga === true ? true : o.paga === false ? false : null,
    contatos: o.contatos, parte: fracao(o.contatos, total),
    agendaram: numOuNulo(o.agendaram), vieram: numOuNulo(o.vieram), fecharam: numOuNulo(o.fecharam),
  })).sort((a, b) => (a.paga === null) - (b.paga === null) || b.contatos - a.contatos || String(a.rotulo).localeCompare(String(b.rotulo), 'pt-BR'));

  // serviços fechados: soma só o valor que foi lançado; ninguém com valor = não se sabe
  const valores = linhas.map((o) => o.faturado).filter((v) => ehNumero(v) && v > 0);
  const faturado = valores.length ? Math.round(valores.reduce((s, v) => s + v, 0) * 100) / 100 : null;

  // cada passagem só entra quando os dois lados são conhecidos e o de depois cabe no de antes
  const passagem = (id, de, para) => (ehNumero(de) && ehNumero(para) && de > 0 && para <= de ? { id, de, para, perdidos: de - para, fracao: (de - para) / de } : null);
  const perdas = [passagem('horario', contatos, agendaram), passagem('visita', agendaram, vieram), passagem('servico', vieram, fecharam)].filter(Boolean);
  const pior = perdas.filter((p) => p.perdidos > 0).sort((a, b) => b.fracao - a.fracao || b.perdidos - a.perdidos)[0] || null;

  const nf = (d.funil && d.funil.nao_fecharam) || {};
  const motivos = {
    total: numOuNulo(nf.total) || 0,
    lista: (Array.isArray(nf.motivos) ? nf.motivos : []).filter((m) => m && m.rotulo && ehNumero(m.n) && m.n > 0).map((m) => ({ rotulo: m.rotulo, n: m.n })).sort((a, b) => b.n - a.n),
    sem_motivo: numOuNulo(nf.sem_motivo) || 0,
  };

  const datas = diasDoPeriodo(d.periodo);
  const serie = Array.isArray(placar.serie) ? placar.serie : [];
  const dias = datas.length > 1 && serie.length === datas.length ? datas.map((data, i) => ({ data, meta: null, google: null, gasto: null, contatos: ehNumero(serie[i]) ? serie[i] : 0 })) : [];

  const frase = contatos
    ? [{ texto: contatos === 1 ? 'Chegou ' : 'Chegaram ' }, { numero: inteiro(contatos), valor: contatos }, { texto: contatos === 1 ? ' contato, ' : ' contatos, ' },
      { numero: inteiro(agendaram || 0), valor: agendaram || 0 }, { texto: agendaram === 1 ? ' marcou horário e ' : ' marcaram horário e ' },
      { numero: inteiro(vieram || 0), valor: vieram || 0 }, { texto: vieram === 1 ? ' veio na oficina.' : ' vieram na oficina.' }]
    : [{ texto: 'Nenhum contato novo neste período.' }];

  return {
    contatos, agendaram, vieram, fecharam, de_anuncio: deAnuncio, antes: numOuNulo(placar.antes), faturado,
    frase,
    etapas: [
      { id: 'contatos', rotulo: 'Contatos', valor: contatos },
      { id: 'agendaram', rotulo: 'Marcaram horário', valor: agendaram, passagem: fracao(agendaram, contatos) },
      { id: 'vieram', rotulo: 'Vieram na oficina', valor: vieram, passagem: agendaram != null && vieram != null && vieram <= agendaram ? fracao(vieram, agendaram) : null },
    ],
    origens, perdas, maior: pior ? pior.id : null, motivos, dias,
  };
}

/** A frase da maior perda: "De 22 contatos, 16 ainda não marcaram horário." null quando nada se perdeu ou não dá para medir. */
export function fraseDaPerda(perda) {
  if (!perda || !(perda.perdidos > 0)) return null;
  const n = inteiro(perda.perdidos);
  const um = perda.perdidos === 1;
  if (perda.id === 'horario') return 'De ' + inteiro(perda.de) + (perda.de === 1 ? ' contato, ' : ' contatos, ') + n + (um ? ' ainda não marcou horário.' : ' ainda não marcaram horário.');
  if (perda.id === 'visita') return 'De ' + inteiro(perda.de) + (perda.de === 1 ? ' horário marcado, ' : ' horários marcados, ') + n + (um ? ' ainda não veio.' : ' ainda não vieram.');
  if (perda.id === 'servico') return 'De ' + inteiro(perda.de) + (perda.de === 1 ? ' carro que veio, ' : ' carros que vieram, ') + n + (um ? ' ainda não fechou serviço.' : ' ainda não fecharam serviço.');
  return null;
}

/* ------------------------------ conta de anúncios ligada (rodada 21) ------------------------------ */

/* Com a conta ligada há dois lados para o mesmo anúncio: o que a PLATAFORMA conta (conversas iniciadas na Meta,
   conversões no Google) e o que a OFICINA marcou como vindo de anúncio. No primeiro mês de conta ligada quase nenhum
   contato da oficina está marcado: dizer "os anúncios trouxeram 1 conversa" com R$ 400 gastos seria mentira.
   Aqui só se escolhe o que mostrar e se dá nome; nenhum número é estimado. */

const NOME_DAS_CONTAS = { meta: 'da Meta', google: 'do Google' };

/**
 * O herói da Visão geral com a conta ligada, de GET api/campanhas (`totais`, `plataformas`).
 *   gasto, contatos_plataforma, custo_plataforma, cliques, custo_por_clique   o lado da plataforma
 *   marcados, agendaram, vieram, fecharam, faturado                            o lado da oficina (só contato marcado como anúncio)
 *   pouco_marcado   a oficina marcou menos da metade do que a plataforma contou: vale a frase da plataforma
 *   sem_nada        gastou e nem a plataforma nem a oficina contaram contato
 *   contas          "da Meta e do Google" | "da Meta" | "do Google" (quem tem gasto no período)
 *   frase / etapas  no formato do herói ({ texto } | { numero, valor, dinheiro }); frase null = vale a frase de heroi()
 */
export function anuncios(resposta, fonte = '') {
  const r = resposta || {};
  const t = r.totais || {};
  const n = (v) => (ehNumero(v) ? v : null);
  const gasto = n(t.gasto), contatosP = n(t.contatos_plataforma), marcados = n(t.contatos), cliques = n(t.cliques);
  const custoP = n(t.custo_por_contato_plataforma) != null ? t.custo_por_contato_plataforma : (gasto != null && contatosP > 0 ? arred(gasto / contatosP) : null);
  const comGasto = (Array.isArray(r.plataformas) ? r.plataformas : []).filter((p) => p && ehNumero(p.gasto) && p.gasto > 0).map((p) => p.plataforma);
  const quais = fonte ? [fonte] : comGasto.length ? comGasto : ['meta', 'google'];
  const contas = quais.map((p) => NOME_DAS_CONTAS[p]).filter(Boolean).join(' e ') || 'das plataformas';
  const poucoMarcado = gasto != null && gasto > 0 && contatosP != null && contatosP > 0 && (marcados || 0) < contatosP / 2;
  const semNada = gasto != null && gasto > 0 && !(contatosP > 0) && !(marcados > 0);
  const frase = poucoMarcado
    ? [{ texto: 'Os anúncios custaram ' }, { numero: gasto, valor: gasto, dinheiro: true }, { texto: ' e trouxeram ' }, { numero: contatosP, valor: contatosP },
      { texto: (Math.round(contatosP) === 1 ? ' contato' : ' contatos') + ' pela conta ' + contas + '. Na oficina, ' }, { numero: marcados || 0, valor: marcados || 0 },
      { texto: (marcados === 1 ? ' está marcado' : ' estão marcados') + ' como de anúncio.' }]
    : semNada ? [{ texto: 'Os anúncios custaram ' }, { numero: gasto, valor: gasto, dinheiro: true }, { texto: ' e ainda não trouxeram contato neste período.' }]
      : null;
  return {
    gasto, contatos_plataforma: contatosP, custo_plataforma: custoP, cliques, impressoes: n(t.impressoes),
    custo_por_clique: n(t.custo_por_clique) != null ? t.custo_por_clique : (gasto != null && cliques > 0 ? arred(gasto / cliques) : null),
    marcados, agendaram: n(t.agendaram), vieram: n(t.vieram), fecharam: n(t.fecharam), faturado: n(t.faturado),
    pouco_marcado: poucoMarcado, sem_nada: semNada, contas, frase,
    etapas: [
      { id: 'cliques', rotulo: 'Toques no anúncio', valor: cliques },
      { id: 'plataforma', rotulo: 'Contatos pela conta ' + contas, valor: contatosP, passagem: contatosP != null && cliques != null && contatosP <= cliques ? fracao(contatosP, cliques) : null },
      { id: 'marcados', rotulo: 'Marcados na oficina', valor: marcados, passagem: contatosP > 0 && marcados != null && marcados <= contatosP ? fracao(marcados, contatosP) : null },
    ],
  };
}

const dataEHora = (iso) => {
  const t = Date.parse(String(iso || ''));
  if (!Number.isFinite(t)) return null;
  const br = new Date(t - 3 * 3600000).toISOString();   // relógio de Brasília
  return { dia: br.slice(0, 10), ddmm: br.slice(8, 10) + '/' + br.slice(5, 7), hora: br.slice(11, 13) + 'h' + br.slice(14, 16) };
};
const ddmm = (data) => (partesDaData(data) ? String(data).slice(8, 10) + '/' + String(data).slice(5, 7) : null);

/**
 * O aviso da coleta (estado.coleta de GET api/campanhas): até quando os números de anúncio valem.
 * null quando está em dia ou não há conta ligada. { texto, buscando, pode_buscar, dias: ['18/11', …] }.
 * `hoje` (AAAA-MM-DD) é o último dia do período: se a última busca foi hoje, o texto diz "hoje".
 */
export function avisoDaColeta(coleta, { hoje = null } = {}) {
  const c = coleta || {};
  if (!c.ligada || !c.atrasada) return null;
  const buscando = Boolean(c.buscando);
  const q = dataEHora(c.ultima);
  if (!q) return { texto: 'A conta de anúncios está ligada, mas a primeira busca dos números ainda não rodou.' + (buscando ? ' Buscando agora.' : ''), buscando, pode_buscar: !buscando, dias: [] };
  const quando = q.dia === hoje ? 'hoje às ' + q.hora : q.ddmm + ' às ' + q.hora;
  const dias = [];
  if (partesDaData(c.coletado_ate) && partesDaData(hoje)) {
    for (let t = Date.parse(c.coletado_ate + 'T12:00:00Z') + 86400000; t <= Date.parse(hoje + 'T12:00:00Z') && dias.length < 60; t += 86400000) dias.push(ddmm(new Date(t).toISOString().slice(0, 10)));
  }
  const falta = !dias.length ? '' : dias.length === 1 ? ' Falta o dia ' + dias[0] + '.'
    : dias.length <= 3 ? ' Faltam os dias ' + dias.slice(0, -1).join(', ') + ' e ' + dias[dias.length - 1] + '.'
      : ' Faltam ' + inteiro(dias.length) + ' dias, de ' + dias[0] + ' a ' + dias[dias.length - 1] + '.';
  return { texto: 'Os números de anúncio vão até ' + quando + '.' + falta + (buscando ? ' Buscando os de agora.' : ''), buscando, pode_buscar: !buscando, dias };
}

/** "anúncios até hoje, 10h05" para o topo do herói quando a coleta está em dia; null quando não há o que dizer. */
export function rotuloDaColeta(coleta, { hoje = null } = {}) {
  const c = coleta || {};
  if (!c.ligada || c.atrasada) return null;
  const q = dataEHora(c.ultima);
  return q ? 'anúncios até ' + (q.dia === hoje ? 'hoje' : q.ddmm) + ', ' + q.hora : null;
}

/** "Anúncios com número de 10/11 a 17/11." quando a coleta não cobre o período inteiro; null quando cobre. */
export function coberturaDaColeta(coleta, periodo) {
  const c = coleta || {}, p = periodo || {};
  if (!c.ligada || !partesDaData(c.de) || !partesDaData(c.ate) || !partesDaData(p.de)) return null;
  if (c.de <= p.de && !(c.dias_sem_coleta > 0)) return null;
  return 'Anúncios com número de ' + ddmm(c.de) + ' a ' + ddmm(c.ate) + '.';
}

/**
 * Campanhas do contato mais barato ao mais caro, pela conta da plataforma (só campanha com gasto).
 * { melhores, piores }: sem repetição; `piores` começa pela pior. Quem gastou sem contato nenhum é o pior de todos.
 * Cada item: { campanha, gasto, contatos, custo, sem_contato }.
 */
export function campanhasPorCusto(campanhas, quantas = 3) {
  const lista = (Array.isArray(campanhas) ? campanhas : []).filter((c) => c && ehNumero(c.gasto) && c.gasto > 0);
  const item = (c) => {
    const contatos = ehNumero(c.contatos_plataforma) ? c.contatos_plataforma : 0;
    const custo = ehNumero(c.custo_por_contato_plataforma) ? c.custo_por_contato_plataforma : (contatos > 0 ? arred(c.gasto / contatos) : null);
    return { campanha: c, gasto: c.gasto, contatos, custo, sem_contato: !(contatos > 0) };
  };
  const nome = (a, b) => String(a.campanha.nome || '').localeCompare(String(b.campanha.nome || ''), 'pt-BR');
  const itens = lista.map(item);
  const com = itens.filter((x) => !x.sem_contato).sort((a, b) => a.custo - b.custo || b.contatos - a.contatos || nome(a, b));
  const sem = itens.filter((x) => x.sem_contato).sort((a, b) => a.gasto - b.gasto || nome(a, b));   // quem gastou mais sem contato fica por último (o pior)
  const ordem = [...com, ...sem];
  if (ordem.length <= 1) return { melhores: com, piores: sem };
  const nMelhores = Math.max(com.length ? 1 : 0, Math.min(quantas, com.length, Math.floor(ordem.length / 2)));
  return { melhores: ordem.slice(0, nMelhores), piores: ordem.slice(nMelhores).slice(-quantas).reverse() };
}

/** "sem gasto desde 11/11": campanha ativa que parou de gastar há pelo menos três dias da última coleta; null caso contrário. */
export function semGastoDesde(campanha, coleta) {
  const c = campanha || {}, ate = coleta && coleta.coletado_ate;
  if (c.situacao !== 'ativa' || !partesDaData(c.ultimo_gasto) || !partesDaData(ate)) return null;
  const dias = Math.round((Date.parse(ate + 'T12:00:00Z') - Date.parse(c.ultimo_gasto + 'T12:00:00Z')) / 86400000);
  return dias >= 3 ? 'sem gasto desde ' + ddmm(c.ultimo_gasto) : null;
}

/**
 * O cartão das buscas do Google (`buscas` de GET api/campanhas). null quando não há busca com número.
 * { n, gasto, lista: [{ nome, gasto, cliques }], mais (quantas ficaram fora da lista), com_contato,
 *   gasto_visivel, gasto_google, parte_visivel (quanto do gasto o Google mostra em buscas) }
 */
export function buscasSemContato(buscas) {
  const b = buscas || {};
  const t = b.termos;
  if (!t || !ehNumero(t.total) || !t.total) return null;
  const sem = t.sem_contato || {};
  const lista = (Array.isArray(sem.lista) ? sem.lista : []).filter((x) => x && x.nome).map((x) => ({ nome: x.nome, gasto: ehNumero(x.gasto) ? x.gasto : null, cliques: ehNumero(x.cliques) ? x.cliques : null }));
  const n = ehNumero(sem.n) ? sem.n : lista.length;
  return {
    n, gasto: ehNumero(sem.gasto) ? sem.gasto : null, lista, mais: Math.max(0, n - lista.length),
    com_contato: t.com_contato && ehNumero(t.com_contato.n) ? t.com_contato.n : null,
    gasto_visivel: ehNumero(b.gasto_visivel) ? b.gasto_visivel : null, gasto_google: ehNumero(b.gasto_google) ? b.gasto_google : null,
    parte_visivel: ehNumero(b.parte_visivel) ? b.parte_visivel : null,
  };
}
