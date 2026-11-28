'use strict';
/* Rodada 21 (28/11/2026): revisão independente do app unificado "CRM e Atendimento".
   Cada teste aqui falhava antes do conserto:
     · dois "Ver conversa" seguidos: a resposta atrasada do primeiro abria por cima do segundo (nome de um, conversa de outro)
     · horário marcado para cliente cujo cartão aberto não tem cadastro ligado: nascia um segundo cartão
     · clique na notificação pelo service worker: uma MOLDURA era levada para o endereço da conversa
     · Esc dentro do painel "Ver conversa": a conversa fechava e o painel ficava em branco
     · mensagem nova: o painel e a aba Conversas avisavam os dois (som e notificação em dobro)
     · servidor de mentira: "/D/g" no lugar de "/\D/g" (as barras tinham sumido) */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const R = require('../public/r20-regras.js');

const ler = (...p) => fs.readFileSync(path.join(__dirname, '..', ...p), 'utf8');
const APP = ler('public', 'app.js');
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------------- 1) troca rápida de conversa ---------------- */
test('criarVez: só o último pedido vale', () => {
  const v = R.criarVez();
  const a = v.nova(), b = v.nova();
  assert.equal(v.vale(a), false);
  assert.equal(v.vale(b), true);
  const outra = R.criarVez();
  assert.equal(outra.vale(outra.nova()), true, 'cada contador é independente');
});

/** Roda o abrirPeloEndereco de verdade (o texto do app.js) com a rede e a tela de mentira. */
function montarAbrirPeloEndereco({ demora }) {
  const ini = APP.indexOf('const RE_UUID = /^[0-9a-f]{8}-');
  const fim = APP.indexOf('/* ---------------- Copiar (link da conversa');
  assert.ok(ini > 0 && fim > ini, 'achei o trecho do abrirPeloEndereco no app.js');
  const abertas = [], semConversa = [];
  const ID = { 12996830111: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 12977776666: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb' };
  const ctx = {
    R20Regras: R, URLSearchParams, location: { search: '' }, encodeURIComponent, console,
    normalizarDigitos: (v) => String(v ?? '').replace(/\D/g, ''), authCabecalhos: async () => ({}), toast() {},
    telefoneBonito: (v) => v, abrirModalNova() {}, $: () => ({ value: '' }),
    abrirConversa: async (id) => { abertas.push(id); },
    window: { R20: { semConversa: (d) => { semConversa.push(d); return true; } } },
    fetch: async (url) => {
      const t = /t=(\d+)/.exec(url)[1];
      await espera(demora[t] ?? 0);
      return { ok: true, json: async () => ({ conversaId: ID[t] || null }) };
    },
    sb: { from: () => ({ select: () => ({ eq: () => ({ order: () => ({ limit: async () => ({ data: [] }) }) }) }) }) },
  };
  vm.runInNewContext(APP.slice(ini, fim) + '\nthis.abrirPeloEndereco = abrirPeloEndereco;', ctx);
  return { abrir: (tel) => ctx.abrirPeloEndereco(new URLSearchParams({ tel })), abertas, semConversa, ID };
}

test('dois "Ver conversa" seguidos: a resposta atrasada do primeiro cliente não abre por cima do segundo', async () => {
  const t = montarAbrirPeloEndereco({ demora: { 12996830111: 120, 12977776666: 5 } });
  const a = t.abrir('12996830111');           // Camila: o servidor demora
  await espera(10);
  const b = t.abrir('12977776666');           // a pessoa já clicou na Renata
  await Promise.all([a, b]);
  assert.deepEqual(t.abertas, [t.ID[12977776666]], 'só a conversa do último pedido abre');
});

test('pedido atrasado de quem NÃO tem conversa também não troca a tela ("ainda não tem conversa" do cliente errado)', async () => {
  const t = montarAbrirPeloEndereco({ demora: { 12900001111: 120, 12977776666: 5 } });
  const a = t.abrir('12900001111');           // sem conversa, resposta lenta
  await espera(10);
  const b = t.abrir('12977776666');
  await Promise.all([a, b]);
  assert.deepEqual(t.abertas, [t.ID[12977776666]]);
  assert.deepEqual(t.semConversa, [], 'o aviso de "sem conversa" do primeiro pedido não aparece');
});

test('um pedido só continua abrindo normalmente (com conversa e sem conversa)', async () => {
  const t = montarAbrirPeloEndereco({ demora: {} });
  await t.abrir('12996830111');
  await t.abrir('12900001111');
  assert.deepEqual(t.abertas, [t.ID[12996830111]]);
  assert.deepEqual(t.semConversa, ['12900001111']);
});

/* ---------------- 2) horário marcado não duplica o cartão ---------------- */
function sbFalso(leads, { barrar = false } = {}) {
  const pedidos = [];
  const from = (tabela) => {
    const q = { filtros: [], acao: 'select', campos: null };
    const api = {
      select() { return api; },
      update(c) { q.acao = 'update'; q.campos = c; return api; },
      eq(k, v) { q.filtros.push((l) => l[k] === v); return api; },
      in(k, vs) { q.filtros.push((l) => vs.includes(l[k])); return api; },
      order() { return api; },
      limit() { return api; },
      then(ok, no) {
        pedidos.push({ tabela, acao: q.acao });
        const alvo = leads.filter((l) => q.filtros.every((f) => f(l)));
        let r;
        if (q.acao === 'select') r = { data: alvo.map((l) => ({ ...l })), error: null };
        else { const muda = barrar ? [] : alvo; for (const l of muda) Object.assign(l, q.campos); r = { data: muda.map((l) => ({ ...l })), error: null }; }
        return Promise.resolve(r).then(ok, no);
      },
    };
    return api;
  };
  return { from, pedidos };
}
const CLIENTE = '5f6c1a2e-0001-4abc-9def-000000000001', OUTRO = '5f6c1a2e-0002-4abc-9def-000000000002';
const CONV = { id: 'c1', cliente_id: CLIENTE, telefone: '12996830111', telefone_e164: '12996830111' };

test('cartão aberto SEM cadastro ligado (29 casos no banco em 28/11): acha pelo telefone e leva para Agendado', async () => {
  for (const gravado of ['5512996830111', '12996830111', '+5512996830111']) {
    const leads = [{ id: 'l1', cliente_id: null, status: 'contato', telefone: gravado, origem: 'meta', valor_orcado: 0 }];
    const sb = sbFalso(leads);
    const r = await R.moverCartaoParaAgendado(sb, CONV, { servico: 'Alinhamento 3D', valor_orcado: 260 });
    assert.ok(r, `telefone gravado como ${gravado}: o cartão é reaproveitado`);
    assert.equal(r.id, 'l1');
    assert.equal(leads[0].status, 'agendado');
    assert.equal(leads[0].origem, 'meta', 'a origem não muda');
  }
});

test('com cadastro ligado continua valendo o cartão do cadastro; o do telefone só entra quando não há outro', async () => {
  const leads = [
    { id: 'semcad', cliente_id: null, status: 'novo', telefone: '5512996830111', updated_at: '2026-11-27T10:00:00Z' },
    { id: 'docad', cliente_id: CLIENTE, status: 'orcamento', telefone: '12996830111', updated_at: '2026-11-20T10:00:00Z' },
  ];
  const r = await R.moverCartaoParaAgendado(sbFalso(leads), CONV, {});
  assert.equal(r.id, 'docad');
  assert.equal(leads[0].status, 'novo');
});

test('cartão de OUTRO cadastro com o mesmo número não é tocado (nasce um novo, como antes)', async () => {
  const leads = [{ id: 'alheio', cliente_id: OUTRO, status: 'contato', telefone: '12996830111' }];
  const sb = sbFalso(leads);
  assert.equal(await R.moverCartaoParaAgendado(sb, CONV, {}), null);
  assert.equal(leads[0].status, 'contato');
  assert.ok(!sb.pedidos.some((p) => p.acao === 'update'));
});

test('sem cartão aberto, cartão já agendado e cartão de colega (banco barra): devolve null', async () => {
  assert.equal(await R.moverCartaoParaAgendado(sbFalso([{ id: 'x', cliente_id: null, status: 'agendado', telefone: '12996830111' }]), CONV, {}), null);
  assert.equal(await R.moverCartaoParaAgendado(sbFalso([]), CONV, {}), null);
  assert.equal(await R.moverCartaoParaAgendado(sbFalso([{ id: 'x', cliente_id: null, status: 'novo', telefone: '12996830111' }], { barrar: true }), CONV, {}), null);
});

test('o horário leva o cliente da conversa quando o cartão reaproveitado não tem cadastro', () => {
  assert.match(APP, /cliente_id:\s+lead\.cliente_id \|\| conversaAtual\.cliente_id \|\| null/);
});

/* ---------------- 3) service worker: clique na notificação ---------------- */
function rodarSw(clientes) {
  const ouvintes = {}, feito = { foco: [], navegou: [], abriu: [] };
  const cliente = (c) => ({ ...c, focus: async () => { feito.foco.push(c.url); }, navigate: async (u) => { feito.navegou.push([c.url, u]); } });
  const self = {
    location: { pathname: '/atendimento/sw.js', origin: 'https://central.teste' },
    addEventListener: (n, f) => { ouvintes[n] = f; },
    clients: { matchAll: async () => clientes.map(cliente), openWindow: async (u) => { feito.abriu.push(u); }, claim: async () => {} },
    skipWaiting: async () => {},
  };
  vm.runInNewContext(ler('public', 'sw.js'), { self, URL, Request: function () {}, Response: function () {}, caches: {}, fetch: async () => ({}), setTimeout, clearTimeout, Promise, console });
  const clicar = async (url) => { let p; ouvintes.notificationclick({ notification: { close() {}, data: url ? { url } : undefined }, waitUntil: (x) => { p = x; } }); await p; return feito; };
  return { clicar };
}
const MOLDURA = { url: 'https://central.teste/atendimento/?embutido=1&painel=1', frameType: 'nested' };
const APP_DE_FORA = { url: 'https://central.teste/crm/#funil', frameType: 'top-level' };

test('notificação: quem vai para a conversa é a janela de cima, nunca a moldura', async () => {
  const alvo = '/atendimento/?conversa=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const f = await rodarSw([MOLDURA, APP_DE_FORA]).clicar(alvo);
  assert.deepEqual(f.foco, [APP_DE_FORA.url]);
  assert.deepEqual(f.navegou, [[APP_DE_FORA.url, alvo]]);
  assert.deepEqual(f.abriu, []);
});

test('notificação: só molduras abertas (ou nada aberto) abre uma janela nova', async () => {
  assert.deepEqual((await rodarSw([MOLDURA]).clicar('/atendimento/?conversa=x')).abriu, ['/atendimento/?conversa=x']);
  assert.deepEqual((await rodarSw([]).clicar()).abriu, ['/atendimento/']);
});

test('service worker: versão nova (v33 ou mais) para a tela corrigida chegar', () => {
  assert.ok(Number(/indycar-atendimento-v(\d+)/.exec(ler('public', 'sw.js'))[1]) >= 33);
});

/* ---------------- 4) Esc e avisos dentro do painel ---------------- */
test('Esc no painel "Ver conversa": pede ao app de fora para fechar em vez de fechar a conversa (painel em branco)', () => {
  const i = APP.indexOf("if (e.key !== 'Escape' || menuAberto) return;");
  const trecho = APP.slice(i, APP.indexOf('RODADA 2 (09/10/2026)', i));
  const noPainel = trecho.indexOf("avisarPai('indycar:atd-fechar')"), fechar = trecho.indexOf('fecharConversa({ focarLista: true })');
  assert.ok(noPainel > 0 && fechar > noPainel, 'o painel é tratado antes de "voltar para a lista"');
  assert.match(trecho, /IndyCarApps\?\.painel\) \{ if \(!escComMenu\)/, 'com menu aberto o Esc fecha só o menu');
  assert.match(APP, /escComMenu = \[\$\('#menuEtapas'\), \$\('#menuDono'\)\]\.some/);
});

test('mensagem nova: o painel fica quieto (quem avisa é a aba Conversas) e o clique chama o app de fora', () => {
  const i = APP.indexOf('function avisarMensagemNova(m) {');
  const corpo = APP.slice(i, APP.indexOf('pintarAvisos();', i));
  assert.ok(corpo.indexOf('if (window.IndyCarApps?.painel) return;') > 0 && corpo.indexOf('if (window.IndyCarApps?.painel) return;') < corpo.indexOf('tocarSom()'));
  assert.match(corpo, /avisarPai\?\.\('indycar:atd-mostrar'\)/);
});

/* ---------------- 5) servidor de mentira ---------------- */
test('servidor de mentira: nenhuma expressão regular sem a barra ("/D/g", "d{10,11}")', () => {
  const mock = ler('scripts', 'mock-server.mjs');
  assert.ok(!/replace\(\/D\/g/.test(mock), '"/D/g" tira a letra D, não a máscara do telefone');
  assert.ok(!/\(\?=d\{/.test(mock));
  assert.match(mock, /replace\(\/\\D\/g, ''\)\.replace\(\/\^55\(\?=\\d\{10,11\}\$\)\//);
});

/* ---------------- 6) acabamento do painel ---------------- */
test('painel: o nome e o telefone não se repetem (o topo do app de fora já mostra) e "próxima da fila" sai', () => {
  const css = ler('public', 'r20.css');
  assert.ok(css.includes('.embutido-painel #chatAvatar,.embutido-painel #chatNome,.embutido-painel #chatTelefone,.embutido-painel #btnProximaChat{display:none!important}'));
  assert.ok(css.includes('[hidden]{display:none!important}'));
});

test('painel: trocar para "ainda não tem conversa" não avisa o app de fora de uma conversa fechada', () => {
  const tela = ler('public', 'r20.js');
  assert.ok(tela.includes('calado = true; try { fecharConversa(); } finally { calado = false; }'));
  assert.ok(tela.indexOf('if (calado) return;') > tela.indexOf("window.addEventListener('indycar:conversa'"));
});
