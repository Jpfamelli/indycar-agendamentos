'use strict';
/* Rodada 21: a conta de anúncios ligada de verdade (26/11). O formato dos dados é o do banco real naquele dia:
   uma campanha na Meta (4 dias) e uma no Google (7 dias, sem o domingo), última coleta em 26/11 às 15h58 de Brasília,
   hoje 28/11, e quase nenhum contato da oficina marcado como de anúncio.
   Cobre: totais que batem com as linhas, custo pelo que a plataforma conta, dia depois da coleta "sem dado",
   estado.coleta, leitura que não diz "nenhum contato chegou" quando a plataforma contou, buscas do Google que gastam
   sem contato, campanha travada por pagamento, conta com pagamento pendente / outra moeda / outro fuso,
   a rotina (30 dias na primeira, 7 depois) e a busca ao abrir (só onde o servidor deixa). Sem rede. */
const test = require('node:test');
const assert = require('node:assert/strict');

const C = require('../motor/campanhas');
const P = require('../motor/periodo');
const T = require('../motor/texto');
const E = require('../motor/conexoes-estado');
const D = require('./apoio/trafego-dados');
const { criarBanco } = require('./apoio/banco-falso');
const coletor = require('../coletor');

const HOJE = '2026-11-28';
const AGORA = Date.parse('2026-11-28T08:00:00-03:00');
const COLETA = '2026-11-26T18:58:39.001Z';
const dia = d => `2026-11-${String(d).padStart(2, '0')}`;

/* [dia, gasto, cliques, impressões, contatos pela plataforma] */
const META = [[23, 41.40, 15, 1700, 2], [24, 77.73, 42, 2300, 5], [25, 47.77, 35, 1798, 11], [26, 36.80, 24, 1500, 4]];
const GOOGLE = [[19, 22.01, 7, 130, 1], [20, 20.58, 5, 120, 2], [21, 24.93, 7, 140, 2], [23, 20.83, 5, 125, 0], [24, 37.12, 12, 170, 4], [25, 39.66, 9, 160, 3], [26, 39.82, 12, 167, 1]];
function linhasReais({ statusMeta = 'ACTIVE' } = {}) {
  const linhas = [];
  for (const [d, gasto, cliques, impressoes, conversas] of META) {
    linhas.push(D.metrica(`m${d}`, { plataforma: 'meta', data: dia(d), campanha_ext: 'M1', campanha_nome: 'Mensagens da oficina', gasto, cliques, impressoes, conversas, conversoes: conversas, status: statusMeta }));
  }
  for (const [d, gasto, cliques, impressoes, conversoes] of GOOGLE) {
    linhas.push(D.metrica(`g${d}`, { plataforma: 'google', data: dia(d), campanha_ext: 'G1', campanha_nome: 'Oficina na busca', gasto, cliques, impressoes, conversas: null, conversoes, status: 'ENABLED', objetivo: 'SEARCH' }));
  }
  return linhas;
}
const conexoesReais = (extra = {}) => E.montarConexoes({ agora: AGORA, integracoes: [
  { canal: 'meta', ativo: true, tem_token: true, ultimo_sync_em: COLETA, ultimo_sync_status: 'ok — 24 linhas', token_expira_em: null, ...(extra.meta || {}) },
  { canal: 'google', ativo: true, tem_token: true, ultimo_sync_em: '2026-11-26T18:58:43.564Z', ultimo_sync_status: 'ok — 28 linhas · 333 termos', token_expira_em: null, ...(extra.google || {}) },
] });
/* 26 contatos no período, um só marcado como de anúncio (Google, sem campanha). */
function contatosReais() {
  const itens = [D.item(1, { dia: dia(19), canal: 'google', etapas: ['contato', 'respondido'] })];
  for (let n = 2; n <= 26; n++) itens.push(D.item(n, { dia: dia(19 + (n % 9)), canal: n % 2 ? 'desconhecida' : 'whatsapp', etapas: n % 5 === 0 ? ['contato', 'respondido', 'agendou'] : ['contato'] }));
  return itens;
}
const termo = (n, o) => ({ data: dia(24), plataforma: 'google', campanha_ext: 'G1', conjunto_ext: 'gr1', conjunto_nome: 'Grupo', palavra_chave: 'oficina mecanica', correspondencia: 'BROAD', termo: null, impressoes: 10, cliques: 1, gasto: 0, conversoes: 0, fonte: 'api', ...o, id: `t${n}` });
const termosReais = () => ({ existe: true, linhas: [
  termo(1, { termo: 'auto eletrica perto de mim', gasto: 12.5, cliques: 3 }),
  termo(2, { termo: 'auto eletrica perto de mim', data: dia(25), gasto: 6.25, cliques: 2 }),
  termo(3, { termo: 'borracharia 24 horas', gasto: 9.1, cliques: 2 }),
  termo(4, { termo: 'oficina mecanica taubate', gasto: 13.62, cliques: 4, conversoes: 3 }),
  termo(5, { termo: 'como trocar oleo sozinho', gasto: 0, cliques: 0, impressoes: 40 }),
  termo(6, { palavra_chave: 'oficina mecanica', gasto: 150, cliques: 40, conversoes: 11 }),
  termo(7, { palavra_chave: 'auto eletrica', gasto: 54.95, cliques: 17, conversoes: 0 }),
  termo(8, { termo: 'pneu barato', gasto: 99, fonte: 'demo' }),
] });
const periodo = id => P.periodoDaConsulta(new URLSearchParams('periodo=' + id), { hoje: HOJE });
const lista = (o = {}) => C.montarLista({ periodo: periodo(o.periodo || '30d'), plataforma: o.plataforma || null, hoje: HOJE, agora: AGORA,
  linhas: o.linhas || linhasReais(), haReal: true, itens: o.itens || contatosReais(), config: o.config || {}, conexoes: o.conexoes || conexoesReais(), termos: o.termos === undefined ? termosReais() : o.termos });
const limpo = r => { assert.deepEqual(T.naoFinitos(r), []); assert.deepEqual(T.textosRuins(r), []); };
const soma = (lista, i) => Math.round(lista.reduce((s, l) => s + l[i], 0) * 100) / 100;

test('totais com conta ligada batem com as linhas do banco, e o custo sai pelo que a plataforma conta', () => {
  const r = lista();
  limpo(r);
  assert.equal(r.estado.gasto, 'real');
  assert.equal(r.totais.gasto, Math.round((soma(META, 1) + soma(GOOGLE, 1)) * 100) / 100);
  assert.equal(r.totais.gasto, 408.65);
  assert.equal(r.totais.cliques, 173);
  assert.equal(r.totais.contatos_plataforma, 35, '22 conversas da Meta + 13 do Google');
  assert.equal(r.totais.custo_por_contato_plataforma, 11.68);
  assert.equal(r.totais.contatos, 1, 'a oficina só marcou um contato como de anúncio');
  const [meta, google] = r.plataformas;
  assert.deepEqual([meta.plataforma, meta.gasto, meta.contatos_plataforma, meta.custo_por_contato_plataforma, meta.contatos, meta.de, meta.ate, meta.campanhas], ['meta', 203.7, 22, 9.26, 0, dia(23), dia(26), 1]);
  assert.deepEqual([google.plataforma, google.gasto, google.contatos_plataforma, google.custo_por_contato_plataforma, google.contatos, google.de, google.ate], ['google', 204.95, 13, 15.77, 1, dia(19), dia(26)]);
  // a soma das campanhas e das plataformas é o total
  assert.equal(Math.round(r.campanhas.filter(c => !c.so_dos_contatos).reduce((s, c) => s + c.gasto, 0) * 100) / 100, r.totais.gasto);
  assert.equal(Math.round(r.plataformas.reduce((s, p) => s + p.gasto, 0) * 100) / 100, r.totais.gasto);
  // só uma plataforma: os totais são os dela
  const soMeta = lista({ plataforma: 'meta' });
  assert.equal(soMeta.totais.gasto, 203.7);
  assert.equal(soMeta.plataformas.length, 1);
  assert.equal(soMeta.buscas, null, 'buscas são do Google');
});

test('dia depois da última coleta fica sem dado (null), dia sem anúncio dentro da coleta é zero', () => {
  const r = lista();
  const g = r.campanhas.find(c => c.plataforma === 'google'), m = r.campanhas.find(c => c.plataforma === 'meta');
  const de = (c, d) => c.serie.find(p => p.data === dia(d));
  assert.deepEqual([de(g, 22).gasto, de(g, 22).contatos_plataforma], [0, 0], 'domingo sem exibição: zero de verdade');
  assert.deepEqual([de(g, 26).gasto, de(g, 26).contatos_plataforma], [39.82, 1]);
  for (const c of [g, m]) for (const d of [27, 28]) assert.deepEqual([de(c, d).gasto, de(c, d).contatos_plataforma], [null, null], `dia ${d} não foi coletado`);
  assert.equal(de(m, 25).contatos_plataforma, 11);
  // a soma da série é o gasto da campanha
  assert.equal(Math.round(g.serie.reduce((s, p) => s + (p.gasto || 0), 0) * 100) / 100, g.gasto);

  const c = r.estado.coleta;
  assert.deepEqual([c.ligada, c.atrasada, c.coletado_ate, c.dias_sem_coleta, c.de, c.ate], [true, true, dia(26), 2, dia(19), dia(26)]);
  assert.equal(c.ultima, COLETA);
  assert.equal(c.horas, 40, "26/11 às 15h58 até 28/11 às 8h");
  assert.equal(c.plataformas.meta.ate, dia(26));

  // coleta de minutos atrás: nada atrasado, nenhum dia sem dado
  const emDia = lista({ conexoes: conexoesReais({ meta: { ultimo_sync_em: '2026-11-28T10:40:00Z' }, google: { ultimo_sync_em: '2026-11-28T10:41:00Z' } }) });
  assert.deepEqual([emDia.estado.coleta.atrasada, emDia.estado.coleta.dias_sem_coleta], [false, 0]);
  assert.equal(emDia.campanhas[0].serie.find(p => p.data === dia(27)).gasto, 0);
  // sem conta nenhuma: não há coleta para atrasar
  const sem = C.montarLista({ periodo: periodo('30d'), hoje: HOJE, agora: AGORA, linhas: [], haReal: false, itens: contatosReais(), config: {}, conexoes: E.montarConexoes({ agora: AGORA }) });
  assert.deepEqual([sem.estado.gasto, sem.estado.coleta.ligada, sem.estado.coleta.atrasada, sem.plataformas.length, sem.buscas], ['sem_conta', false, false, 0, null]);
});

test('campanha que a plataforma diz ter trazido conversa não recebe "nenhum contato chegou"', () => {
  const r = lista({ config: { cpa_alvo: 12 } });
  const m = r.campanhas.find(c => c.plataforma === 'meta'), g = r.campanhas.find(c => c.plataforma === 'google');
  assert.match(m.leitura.texto, /^A Meta contou 22 conversas, R\$ 9,26 cada\. Na oficina, nenhum contato está marcado como desta campanha/);
  assert.equal(m.leitura.tom, 'bom', 'R$ 9,26 está abaixo da meta de R$ 12');
  assert.doesNotMatch(m.leitura.texto, /nenhum contato chegou/);
  assert.match(g.leitura.texto, /^O Google contou 13 contatos, R\$ 15,77 cada/);
  assert.equal(g.leitura.tom, 'atencao', 'R$ 15,77 passa da meta, dentro da tolerância');
  // sem meta de custo não há julgamento
  assert.equal(lista().campanhas.find(c => c.plataforma === 'meta').leitura.tom, 'neutro');
  // gastou, a plataforma não contou nada e a oficina também não: aí sim é ruim
  const seco = lista({ linhas: linhasReais().map(l => ({ ...l, conversas: l.plataforma === 'meta' ? 0 : null, conversoes: 0 })) });
  assert.match(seco.campanhas.find(c => c.plataforma === 'meta').leitura.texto, /nenhum contato chegou à oficina/);
});

test('campanha travada na plataforma (pagamento, reprovada, em análise) vem marcada', () => {
  const r = lista({ linhas: linhasReais({ statusMeta: 'PENDING_BILLING_INFO' }) });
  const m = r.campanhas.find(c => c.plataforma === 'meta');
  assert.deepEqual(m.problema, { id: 'pagamento', texto: 'Parada por falta de pagamento na conta de anúncios.' });
  assert.equal(r.campanhas.find(c => c.plataforma === 'google').problema, null);
  assert.equal(m.ultimo_gasto, dia(26));
  assert.equal(C.problemaDaCampanha('DISAPPROVED').id, 'reprovada');
  assert.equal(C.problemaDaCampanha('WITH_ISSUES').id, 'problema');
  assert.equal(C.problemaDaCampanha('IN_PROCESS').id, 'analise');
  for (const ok of ['ACTIVE', 'ENABLED', 'PAUSED', null, '']) assert.equal(C.problemaDaCampanha(ok), null);
});

test('buscas do Google: o que gastou sem contato, quanto do gasto o Google mostra, demonstração fora', () => {
  const b = lista().buscas;
  assert.equal(b.gasto_google, 204.95);
  assert.equal(b.gasto_visivel, 41.47, '18,75 + 9,10 + 13,62 (o termo de demonstração não entra)');
  assert.equal(b.parte_visivel, 0.2023);
  assert.deepEqual([b.termos.total, b.termos.sem_contato.n, b.termos.sem_contato.gasto], [4, 2, 27.85]);
  assert.deepEqual(b.termos.sem_contato.lista.map(x => [x.nome, x.gasto, x.cliques]), [['auto eletrica perto de mim', 18.75, 5], ['borracharia 24 horas', 9.1, 2]], 'do que mais gastou para o que menos; busca sem gasto não entra');
  assert.deepEqual([b.termos.com_contato.n, b.termos.com_contato.contatos, b.termos.com_contato.gasto], [1, 3, 13.62]);
  assert.deepEqual(b.palavras.sem_contato.lista.map(x => [x.nome, x.gasto]), [['auto eletrica', 54.95]]);
  assert.equal(b.palavras.gasto, 204.95);
  // sem a tabela, sem linha ou só demonstração: não há o que dizer
  assert.equal(lista({ termos: { existe: false, linhas: [] } }).buscas, null);
  assert.equal(lista({ termos: null }).buscas, null);
  assert.equal(C.buscasDoGoogle({ existe: true, linhas: [termo(9, { termo: 'x', gasto: 5, fonte: 'demo' })] }), null);
});

test('conta com pagamento pendente, em outra moeda ou em outro fuso: a coleta marca e a tela recebe o aviso', async () => {
  assert.deepEqual(coletor.marcasDaConta({ status: 1, moeda: 'BRL', fuso: 'America/Sao_Paulo' }), []);
  assert.deepEqual(coletor.marcasDaConta({ status: 3, moeda: 'USD', fuso: 'America/New_York' }), ['conta: pagamento', 'moeda: USD', 'fuso: America/New_York']);
  assert.deepEqual(coletor.marcasDaConta({ status: 'SUSPENDED', moeda: 'BRL', fuso: 'America/Bahia' }), ['conta: suspensa']);
  assert.deepEqual(coletor.marcasDaConta({ status: 2 }), ['conta: desativada']);
  assert.deepEqual(coletor.marcasDaConta({ moeda: '<b>', fuso: 'a b; drop' }), [], 'texto estranho da plataforma não vira marca');
  assert.deepEqual(coletor.marcasDaConta(null), []);

  // a coleta grava a marca no texto da última busca (sem coluna nova no banco)
  const sb = criarBanco({ integracoes_ads: [{ id: 'm1', canal: 'meta', ativo: true }], ads_metricas_dia: [], ads_termos_dia: [] });
  const motores = { meta: { coletar: async () => ({ linhas: [], termos: [], avisos: [], conta: { status: 3, moeda: 'USD', fuso: 'America/Sao_Paulo' } }) } };
  const r = await coletor.sincronizar({ sb, lerIntegracoes: async () => sb.tabelas.integracoes_ads, motores, log: { escrever: () => {} } });
  assert.deepEqual(r.plataformas.meta.conta, { moeda: 'USD', fuso: 'America/Sao_Paulo', problema: 'pagamento' });
  const status = sb.tabelas.integracoes_ads[0].ultimo_sync_status;
  assert.equal(status, 'ok — 0 linhas · conta: pagamento · moeda: USD');

  const c = E.situacaoDaPlataforma('meta', { canal: 'meta', ativo: true, tem_token: true, ultimo_sync_em: new Date(AGORA - 600000).toISOString(), ultimo_sync_status: status }, { agora: AGORA });
  assert.deepEqual([c.ligado, c.situacao, c.parada, c.conta.problema, c.conta.moeda], [true, 'ok', false, 'pagamento', 'USD']);
  assert.match(c.aviso, /pagamento pendente/);
  const moeda = E.situacaoDaPlataforma('google', { canal: 'google', ativo: true, tem_token: true, ultimo_sync_em: new Date(AGORA - 600000).toISOString(), ultimo_sync_status: 'ok — 28 linhas · 333 termos · moeda: USD' }, { agora: AGORA });
  assert.match(moeda.aviso, /cobra em USD, não em reais/);
  const fuso = E.situacaoDaPlataforma('google', { canal: 'google', ativo: true, tem_token: true, ultimo_sync_em: new Date(AGORA - 600000).toISOString(), ultimo_sync_status: 'ok — 28 linhas · fuso: America/New_York' }, { agora: AGORA });
  assert.match(fuso.aviso, /outro fuso \(America\/New_York\)/);
  assert.equal(E.contaDoStatus('meta', 'ok — 24 linhas'), null);
  assert.equal(E.contaDoStatus('meta', 'erro — conta: pagamento'), null, 'só lê marca de coleta que deu certo');
  // vira aviso do Radar
  const Hoje = require('../motor/hoje');
  const fazer = Hoje.oQueFazer({ itens: [], alertas: [], conexoes: { meta: c, google: moeda }, estadoGasto: 'real', incompleto: [], jaTeveNumero: true, config: {}, agenda: null, hoje: HOJE, agora: AGORA });
  const lista = Array.isArray(fazer) ? fazer : (fazer.itens || fazer.lista || []);
  const daMeta = lista.find(a => a.id === 'conta_meta'), doGoogle = lista.find(a => a.id === 'conta_google');
  assert.deepEqual([daMeta.gravidade, daMeta.titulo], ['alta', 'A conta da Meta está com pagamento pendente']);
  assert.deepEqual([doGoogle.gravidade, doGoogle.titulo], ['media', 'A conta do Google não cobra em reais']);
});

test('coleta parada há mais de um dia e meio: o aviso diz que ela deveria rodar de hora em hora', () => {
  const cedo = E.situacaoDaPlataforma('meta', { canal: 'meta', ativo: true, tem_token: true, ultimo_sync_em: COLETA, ultimo_sync_status: 'ok — 24 linhas' }, { agora: AGORA - 6 * 3600000 });
  assert.deepEqual([cedo.ligado, cedo.parada, cedo.aviso], [true, false, null], '34 horas: ainda dentro do limite de um dia e meio');
  const depois = conexoesReais().meta;
  assert.equal(depois.parada, true);
  assert.equal(depois.aviso, 'A última coleta da Meta foi em 26/11. Ela deveria rodar de hora em hora.');
});

test('rotina: a primeira coleta depois de subir busca 30 dias, as seguintes 7; quem pede dias manda', async () => {
  coletor.zerarRotina();
  const sb = criarBanco({ integracoes_ads: [{ id: 'm1', canal: 'meta', ativo: true }], ads_metricas_dia: [], ads_termos_dia: [] });
  const janelas = [];
  const motores = { meta: { coletar: async (cred, { de, ate }) => { janelas.push([de, ate]); return { linhas: [], termos: [], avisos: [] }; } } };
  const base = { sb, lerIntegracoes: async () => sb.tabelas.integracoes_ads, motores, agora: () => AGORA, log: { escrever: () => {} } };
  await coletor.sincronizarRotina(base);
  await coletor.sincronizarRotina(base);
  await coletor.sincronizarRotina({ ...base, dias: 14 });
  assert.deepEqual(janelas, [['2026-10-29', HOJE], ['2026-11-21', HOJE], ['2026-11-14', HOJE]]);
  // a primeira que falha não conta: a próxima tenta os 30 dias de novo
  coletor.zerarRotina();
  janelas.length = 0;
  let falha = true;
  const motoresQuebrados = { meta: { coletar: async (cred, { de, ate }) => { janelas.push([de, ate]); if (falha) throw new Error('Meta API 500'); return { linhas: [], termos: [], avisos: [] }; } } };
  await D.calado(() => coletor.sincronizarRotina({ ...base, motores: motoresQuebrados }));
  falha = false;
  await coletor.sincronizarRotina({ ...base, motores: motoresQuebrados });
  assert.deepEqual(janelas.map(j => j[0]), ['2026-10-29', '2026-10-29']);
  coletor.zerarRotina();
});

test('busca ao abrir: só com a coleta atrasada, só onde o servidor deixa e uma tentativa a cada 30 minutos', async () => {
  coletor.zerarRotina();
  const atrasada = { ligada: true, atrasada: true };
  const pedidos = [];
  const buscar = async o => { pedidos.push(o); return { erros: [] }; };
  const render = { RENDER: 'true' };
  // sem RENDER e sem a variável: nunca busca (testes, servidor local, arnês com o banco real)
  assert.equal(coletor.aberturaLigada({}), false);
  assert.equal(coletor.buscarSeAtrasada(atrasada, { agora: AGORA, env: {}, buscar }), false);
  // desligada à mão, mesmo no Render
  assert.equal(coletor.buscarSeAtrasada(atrasada, { agora: AGORA, env: { RENDER: 'true', TRAFEGO_COLETA_AO_ABRIR: '0' }, buscar }), false);
  // em dia, ou sem conta ligada: nada a fazer
  assert.equal(coletor.buscarSeAtrasada({ ligada: true, atrasada: false }, { agora: AGORA, env: render, buscar }), false);
  assert.equal(coletor.buscarSeAtrasada({ ligada: false, atrasada: true }, { agora: AGORA, env: render, buscar }), false);
  assert.equal(coletor.buscarSeAtrasada(null, { agora: AGORA, env: render, buscar }), false);
  assert.equal(pedidos.length, 0);
  // atrasada no servidor de verdade: busca uma vez, em segundo plano
  assert.equal(coletor.buscarSeAtrasada(atrasada, { agora: AGORA, env: render, buscar }), true);
  await new Promise(r => setImmediate(r));
  assert.deepEqual(pedidos, [{ origem: 'abertura' }]);
  assert.equal(coletor.buscarSeAtrasada(atrasada, { agora: AGORA + 10 * 60000, env: render, buscar }), false, 'dez minutos depois não tenta de novo');
  assert.equal(coletor.buscarSeAtrasada(atrasada, { agora: AGORA + 31 * 60000, env: { TRAFEGO_COLETA_AO_ABRIR: '1' }, buscar }), true, 'meia hora depois tenta');
  await new Promise(r => setImmediate(r));
  assert.equal(pedidos.length, 2);
  // a busca que falha não derruba nada
  coletor.zerarRotina();
  await D.calado(async () => { coletor.buscarSeAtrasada(atrasada, { agora: AGORA, env: render, buscar: async () => { throw new Error('rede'); } }); await new Promise(r => setImmediate(r)); });
  coletor.zerarRotina();
});

test('GET /api/campanhas: com a busca disparada a resposta sai na hora e diz estado.coleta.buscando', async () => {
  const registrar = require('../rotas/campanhas');
  const rotas = [];
  class ErroHttp extends Error { constructor(status, m, extra) { super(m); this.status = status; this.extra = extra; } }
  registrar({ rota: (metodo, caminho, fn) => rotas.push({ metodo, caminho, fn }), ErroHttp });
  const listar = rotas.find(r => r.caminho === '/api/campanhas').fn;
  const original = { responderLista: C.responderLista, dependencias: registrar.dependencias };
  const pronta = lista();
  C.responderLista = async () => pronta;
  try {
    const vistos = [];
    registrar.dependencias = { coletor: { buscarSeAtrasada: c => { vistos.push(c); return true; } } };
    const r = await listar({ q: new URLSearchParams(), pedido: null });
    assert.equal(r.estado.coleta.buscando, true);
    assert.equal(vistos[0], pronta.estado.coleta);
    assert.equal(pronta.estado.coleta.buscando, undefined, 'a resposta guardada não é alterada');
    assert.equal(r.totais, pronta.totais);
    registrar.dependencias = { coletor: { buscarSeAtrasada: () => false } };
    assert.equal(await listar({ q: new URLSearchParams(), pedido: null }), pronta);
  } finally { C.responderLista = original.responderLista; registrar.dependencias = original.dependencias; }
});
