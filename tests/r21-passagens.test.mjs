// R21 · Passagens: CRM, Atendimento e Orçador são UM app (/crm/), numa aba só do navegador ("indycar-crm").
// Confere a regra única (bloco "passagens" igual na Casa, na Agenda e no Comunicar; a mesma conta no Tráfego e no
// servidor), que o app unificado entende o endereço que mandamos, e o que a Casa mostra (cartões, abas, textos).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { destinoDoAtendimento } from '../lib/crm-atendimento.js';
import { linkSeguro, abaDoLink, noAppUnificado } from '../apps/trafego/tela/js/ecossistema.js';

const ler = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const semComentarios = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
const require = createRequire(import.meta.url);
const R20 = require('../apps/crm/public/r20-regras.js');   // só leitura: como o app unificado lê o endereço de entrada

await import('../casa/logica.js');
const L = globalThis.CasaLogica;
const P = L.passagens;
const O = 'https://central.exemplo';
const ID = '00000000-0000-4000-8000-000000000021';
const COPIAS = ['casa/logica.js', 'public/apps.js', 'apps/comunicar/public/apps.js'];
const blocoDe = (arq) => {
  const m = /  \/\* >>> passagens[\s\S]*?\/\* <<< passagens \*\//.exec(ler(arq).replace(/\r\n/g, '\n'));
  assert.ok(m, arq + ' tem o bloco de passagens');
  return m[0];
};

/** O bloco rodando numa página de mentira: devolve o que a página abriu e o canal que ela ligou. */
function pagina(arq, { caminho = '/', comDocumento = true } = {}) {
  const abertas = [], canais = [], ouvintes = [];
  const ctx = { URL, URLSearchParams, RegExp, location: new URL(O + caminho) };
  ctx.open = (u, n) => { abertas.push([u, n]); return ctx.bloqueado ? null : { focus() {} }; };
  if (comDocumento) ctx.document = { visibilityState: 'visible', addEventListener: (t, fn) => ouvintes.push([t, fn]) };
  ctx.BroadcastChannel = function (nome) { this.nome = nome; this.enviadas = []; this.postMessage = (d) => this.enviadas.push(d); canais.push(this); };
  ctx.globalThis = ctx;
  vm.runInNewContext(blocoDe(arq) + '\nglobalThis.P = IndyCarPassagens;', ctx);
  return { P: ctx.P, abertas, canais, ouvintes, ctx };
}

test('o bloco de passagens é IGUAL na Casa, na Agenda e no Comunicar', () => {
  const [a, b, c] = COPIAS.map(blocoDe);
  assert.equal(b, a, 'public/apps.js (Agenda) igual a casa/logica.js');
  assert.equal(c, a, 'apps/comunicar/public/apps.js igual a casa/logica.js');
  assert.ok(a.length > 2000);
  assert.equal(P.ABA, 'indycar-crm');
  assert.equal(P.NOME, 'CRM e Atendimento');
});

test('destino: conversa do cliente abre o painel; caixa de entrada, tarefas e ajustes abrem a aba Conversas', () => {
  const d = (h, o) => P.destino(h, { base: O + '/agenda/', ...o });
  assert.deepEqual(d('/atendimento/?tel=12977776666'), { url: O + '/crm/?aba=conversas&painel=1&atd=tel%3D12977776666', tipo: 'conversa' });
  assert.deepEqual(d(O + '/atendimento/?conversa=' + ID), { url: O + '/crm/?aba=conversas&painel=1&atd=conversa%3D' + ID, tipo: 'conversa' });
  assert.deepEqual(d('/atendimento/'), { url: O + '/crm/?aba=conversas', tipo: 'conversas' });
  assert.deepEqual(d('/atendimento'), { url: O + '/crm/?aba=conversas', tipo: 'conversas' }, 'sem a barra do fim (IndyCarApps.url)');
  assert.deepEqual(d('/atendimento/index.html'), { url: O + '/crm/?aba=conversas', tipo: 'conversas' });
  assert.equal(d('/atendimento/?tarefas').url, O + '/crm/?aba=conversas&atd=tarefas%3D');
  assert.deepEqual(d('/atendimento/?aba=integracoes'), { url: O + '/crm/?aba=conversas&atd=aba%3Dintegracoes', tipo: 'conversas' });
  assert.equal(d('/atendimento/?aba=integracoes&tel=12977776666').tipo, 'conversas', 'tela de Ajustes não é painel de conversa');
  assert.equal(d('/atendimento/?embutido=1&tel=12977776666'), null, 'a moldura do próprio app não é mexida');
  assert.equal(d('/atendimento/?painel=1&tel=12977776666').url, O + '/crm/?aba=conversas&painel=1&atd=tel%3D12977776666', 'painel= antigo não vai duas vezes');
});

test('destino: orçamento abre a aba Orçador; a página do cliente e quem não entra no app ficam no Orçador', () => {
  const d = (h, o) => P.destino(h, { base: O + '/', ...o });
  assert.deepEqual(d('/orcador/#/historico/' + ID), { url: O + '/crm/?aba=orcador#/historico/' + ID, tipo: 'orcador' });
  assert.equal(d('/orcador/?tel=5512977776666&nome=Ana').url, O + '/crm/?aba=orcador&tel=5512977776666&nome=Ana');
  assert.equal(d('/orcador').url, O + '/crm/?aba=orcador');
  assert.equal(d('/orcador/#/historico?busca=onix').url, O + '/crm/?aba=orcador#/historico?busca=onix');
  assert.equal(d('/orcador/#/o/abcdefabcdef12'), null, 'página que o cliente vê');
  assert.equal(d('/orcador/#/historico/' + ID, { orcadorNoApp: false }), null, 'recepção, mecânico, quem só tem o Orçador');
  assert.equal(d('/atendimento/?tel=12977776666', { orcadorNoApp: false }).tipo, 'conversa', 'a conversa não depende disso');
});

test('destino: o CRM fica como está e o que não é do app volta null (endereço solto de produção também)', () => {
  const d = (h) => P.destino(h, { base: O + '/comunicar/' });
  assert.deepEqual(d('/crm/?lead=' + ID), { url: O + '/crm/?lead=' + ID, tipo: 'crm' });
  assert.deepEqual(d('/crm'), { url: O + '/crm/', tipo: 'crm' });
  assert.equal(d('/crm/?ver=sem-responsavel').url, O + '/crm/?ver=sem-responsavel');
  for (const fora of ['/agenda/?tel=1', '/comunicar/', '/trafego/', '/', 'https://indycar-patio.netlify.app/?os=1', 'https://indycar-atendimento.onrender.com/?tel=12977776666',
    'https://indycar-orcador.netlify.app/#/historico/' + ID, 'https://wa.me/5512977776666', 'javascript:alert(1)', 'mailto:a@b.c', '/atendimento/api/config', '/atendimento/app.js', '/crm/api/leads', '/orcador/assets/x.js', '']) {
    assert.equal(d(fora), null, fora);
  }
  assert.equal(P.destino(null), null);
  assert.equal(P.destino('https://indycar-agendamentos.onrender.com/atendimento/?tel=12977776666').url, 'https://indycar-agendamentos.onrender.com/crm/?aba=conversas&painel=1&atd=tel%3D12977776666', 'a Central de produção vista de fora');
});

test('é a mesma regra do servidor (lib/crm-atendimento.js): só o "painel=1" da conversa é novo', () => {
  for (const busca of ['', '?tel=12977776666', '?conversa=' + ID, '?aba=integracoes', '?tarefas', '?aba=orcador&tel=12977776666&nome=Renata Souza', '?tel=12977776666&x=1']) {
    const nosso = P.destino('/atendimento/' + busca, { base: O + '/' }).url;
    assert.equal(nosso.replace('&painel=1', ''), O + destinoDoAtendimento('/atendimento/', busca), busca);
  }
});

test('o app unificado entende o endereço que mandamos (apps/crm › R20Regras.lerEntrada)', () => {
  // Desde a R21 (revisão) o app também devolve 'painel' (abre o painel do funil daquele cliente): conferido à parte.
  const cheia = (h) => { const u = new URL(P.destino(h, { base: O + '/' }).url); return R20.lerEntrada(u.search, u.hash); };
  const entrada = (h) => { const { painel, ...resto } = cheia(h); return resto; };
  assert.equal(cheia('/atendimento/?tel=12977776666').painel.telefone, '12977776666');
  assert.deepEqual(entrada('/atendimento/?tel=12977776666'), { aba: 'conversas', moldura: 'tel=12977776666', orcador: null, limpar: true });
  assert.deepEqual(entrada('/atendimento/?conversa=' + ID), { aba: 'conversas', moldura: 'conversa=' + ID, orcador: null, limpar: true });
  assert.deepEqual(entrada('/atendimento/'), { aba: 'conversas', moldura: null, orcador: null, limpar: true });
  assert.deepEqual(entrada('/atendimento/?aba=integracoes'), { aba: 'conversas', moldura: 'aba=integracoes', orcador: null, limpar: true });
  assert.deepEqual(entrada('/orcador/?tel=5512977776666#/historico/' + ID), { aba: 'orcador', moldura: null, orcador: '?tel=5512977776666#/historico/' + ID, limpar: true });
  assert.deepEqual(entrada('/orcador/#/historico/' + ID), { aba: 'orcador', moldura: null, orcador: '#/historico/' + ID, limpar: true });
  assert.equal(entrada('/orcador/').aba, 'orcador');
});

test('noLugar: o mesmo pedido só no "#" (não recarrega a aba aberta) e quem recebe lê de volta', () => {
  const cheio = P.destino('/atendimento/?tel=12977776666', { base: O + '/' }).url;
  const curto = P.noLugar(cheio);
  assert.equal(curto, O + '/crm/#ir=' + encodeURIComponent('aba=conversas&painel=1&atd=tel%3D12977776666'));
  assert.equal(new URL(curto).search, '', 'sem "?": o navegador só troca o "#"');
  assert.deepEqual(P.lerNoLugar(new URL(curto).hash), { busca: '?aba=conversas&painel=1&atd=tel%3D12977776666', fragmento: '' });
  const orc = P.noLugar(O + '/crm/?aba=orcador&tel=1#/historico/' + ID);
  assert.deepEqual(P.lerNoLugar(new URL(orc).hash), { busca: '?aba=orcador&tel=1', fragmento: '#/historico/' + ID });
  assert.deepEqual(P.lerNoLugar(new URL(P.noLugar(O + '/crm/')).hash), { busca: '', fragmento: '' }, 'só trazer a aba para a frente');
  assert.deepEqual(P.lerNoLugar(new URL(P.noLugar(O + '/crm/?lead=' + ID)).hash), { busca: '?lead=' + ID, fragmento: '' });
  assert.equal(P.noLugar(O + '/agenda/?tel=1'), null);
  for (const lixo of ['#conversas', '', '#ir', '#ir=%E0%A4%A', '#ir=' + 'a'.repeat(901)]) assert.equal(P.lerNoLugar(lixo), null, lixo);
});

test('abrir: sempre a aba "indycar-crm"; com o app já aberto o pedido vai no "#"; pop-up bloqueado = null; outro app = undefined', () => {
  for (const arq of COPIAS) {
    const { P: p, abertas, canais, ctx } = pagina(arq, { caminho: '/agenda/' });
    assert.equal(canais.length, 1, arq + ': liga o canal');
    assert.equal(canais[0].nome, 'indycar-crm');
    assert.deepEqual(canais[0].enviadas.map((d) => d.tipo), ['indycar:crm-ping'], 'pergunta se o app está aberto');
    assert.equal(p.crmAberto(), false);
    assert.ok(p.abrir('/atendimento/?tel=12977776666'));
    assert.deepEqual(abertas.pop(), [O + '/crm/?aba=conversas&painel=1&atd=tel%3D12977776666', 'indycar-crm'], 'sem o app aberto: endereço inteiro');
    canais[0].onmessage({ data: { tipo: 'indycar:crm-aqui', v: 1 } });
    assert.equal(p.crmAberto(), true);
    p.abrir('/atendimento/?tel=12977776666');
    assert.deepEqual(abertas.pop(), [O + '/crm/#ir=' + encodeURIComponent('aba=conversas&painel=1&atd=tel%3D12977776666'), 'indycar-crm'], 'app aberto: não recarrega');
    p.abrir('/orcador/#/historico/' + ID);
    assert.deepEqual(abertas.pop(), [O + '/crm/#ir=' + encodeURIComponent('aba=orcador#/historico/' + ID), 'indycar-crm']);
    p.abrir('/crm/');
    assert.deepEqual(abertas.pop(), [O + '/crm/#ir=', 'indycar-crm'], 'o cartão do app só traz a aba para a frente');
    p.abrir('https://indycar-agendamentos.onrender.com/atendimento/?tel=12977776666');
    assert.equal(abertas.pop()[0], 'https://indycar-agendamentos.onrender.com/crm/?aba=conversas&painel=1&atd=tel%3D12977776666', 'outro endereço: o canal não chega lá');
    canais[0].onmessage({ data: { tipo: 'indycar:crm-saiu' } });
    assert.equal(p.crmAberto(), false);
    assert.equal(canais[0].enviadas.length, 2, 'pergunta de novo: pode haver outra aba do app');
    p.abrir('/crm/?lead=' + ID);
    assert.deepEqual(abertas.pop(), [O + '/crm/?lead=' + ID, 'indycar-crm']);
    assert.equal(p.abrir('/agenda/?tel=1'), undefined, 'não é do app: quem chamou segue com a regra dele');
    assert.equal(p.abrir('/orcador/#/historico/' + ID, { orcadorNoApp: false }), undefined);
    assert.equal(abertas.length, 0);
    ctx.bloqueado = true;
    assert.equal(p.abrir('/crm/'), null, 'pop-up bloqueado');
    canais[0].onmessage({ data: 'lixo' }); canais[0].onmessage({}); canais[0].onmessage(null);
    assert.equal(p.crmAberto(), false, 'recado estranho não muda nada');
  }
});

test('aba única de verdade: a Casa e os apps da Central mandam a MESMA Cross-Origin-Opener-Policy', () => {
  /* medido no Chrome (28/11): Casa "same-origin-allow-popups" + app "same-origin" = uma aba nova a cada clique */
  const coop = (arq, re) => { const m = re.exec(ler(arq)); assert.ok(m, arq + ' define a política'); return m[1]; };
  const casa = /function cabecalhos\(res[\s\S]*?'Cross-Origin-Opener-Policy', '([a-z-]+)'/;
  const politicas = {
    'central.js (Casa)': coop('central.js', casa),
    'server.js (Agenda)': coop('server.js', /setHeader\('Cross-Origin-Opener-Policy', '([a-z-]+)'\)/),
    'apps/comunicar/acesso.js': coop('apps/comunicar/acesso.js', /'Cross-Origin-Opener-Policy': '([a-z-]+)'/),
    'apps/crm/lib/seguranca.js': coop('apps/crm/lib/seguranca.js', /setHeader\('Cross-Origin-Opener-Policy', '([a-z-]+)'\)/),
    'apps/atendimento/lib/seguranca.js': coop('apps/atendimento/lib/seguranca.js', /'Cross-Origin-Opener-Policy': '([a-z-]+)'/),
    'apps/trafego/seguranca.js': coop('apps/trafego/seguranca.js', /setHeader\('Cross-Origin-Opener-Policy', '([a-z-]+)'\)/),
  };
  assert.deepEqual([...new Set(Object.values(politicas))], ['same-origin'], JSON.stringify(politicas));
});

test('no servidor (sem página) o bloco não liga canal nenhum: o Comunicar importa apps.js no Node', () => {
  const { canais } = pagina('apps/comunicar/public/apps.js', { comDocumento: false });
  assert.equal(canais.length, 0);
});

test('Tráfego: a mesma conta (noAppUnificado) e os links da ficha saem para a aba única do app', () => {
  const base = '/trafego/';
  for (const h of ['/atendimento/?tel=12977776666', '/atendimento/?conversa=' + ID, '/atendimento/', '/atendimento/?aba=integracoes', '/orcador/?tel=1#/historico/' + ID, '/orcador/#/o/abcdefabcdef12', '/crm/?lead=' + ID, '/agenda/?tel=1']) {
    const d = P.destino(h, { base: O + '/trafego/' });
    assert.equal(O + noAppUnificado(h), d ? d.url : O + h, h);
    const abs = noAppUnificado(O + h);
    assert.equal(abs, d ? d.url : O + h, 'absoluto: ' + h);
  }
  assert.equal(linkSeguro('/atendimento/?tel=12977776666', { base }), '/crm/?aba=conversas&painel=1&atd=tel%3D12977776666');
  assert.equal(abaDoLink(linkSeguro('/atendimento/?tel=12977776666', { base }), { base }), 'indycar-crm');
  assert.equal(linkSeguro('https://indycar-agendamentos.onrender.com/atendimento/?tel=12977776666', { base: '/' }), 'https://indycar-agendamentos.onrender.com/crm/?aba=conversas&painel=1&atd=tel%3D12977776666', 'Tráfego solto: a Central de produção');
  assert.equal(linkSeguro('/agenda/?tel=1', { base }), '/agenda/?tel=1');
  assert.equal(linkSeguro('javascript:alert(1)', { base }), null);
});

test('Casa: o cartão separado do Orçador sai para quem entra no app; quem só tem o Orçador continua com ele', () => {
  const ordem = ['agenda', 'atendimento', 'crm', 'comunicar', 'patio', 'orcador', 'ads'];
  const chaves = (p, o) => L.cartoesDaCasa(p, ordem, o).map((c) => c.k);
  const admin = { papel: 'admin', ativo: true };
  assert.deepEqual(chaves(admin, { orcadorNoApp: true }), ['agenda', 'crm', 'comunicar', 'patio', 'ads']);
  assert.deepEqual(chaves(admin, { orcadorNoApp: false }), ['agenda', 'crm', 'comunicar', 'patio', 'orcador', 'ads'], 'Orçador fora da Central (Netlify): o cartão fica');
  assert.deepEqual(chaves(admin), ['agenda', 'crm', 'comunicar', 'patio', 'orcador', 'ads'], 'sem dizer nada, nada muda');
  assert.deepEqual(chaves({ papel: 'atendente', ativo: true, apps: ['atendimento', 'orcador'] }, { orcadorNoApp: true }), ['crm']);
  assert.deepEqual(chaves({ papel: 'atendente', ativo: true, apps: ['agenda', 'orcador'] }, { orcadorNoApp: true }), ['agenda', 'orcador'], 'só o Orçador: o cartão é a única entrada');
  assert.equal(L.entraNoApp({ papel: 'agenda', ativo: true, apps: ['agenda', 'crm'] }), false, 'recepção não entra no app');
  assert.equal(L.entraNoApp({ papel: 'gestor', ativo: true, apps: ['crm'] }), true);
});

test('Casa: os endereços de conversa e orçamento passam pela regra; as abas e os nomes dizem "CRM e Atendimento"', () => {
  const passar = (u) => { const d = P.destino(u, { base: O + '/' }); return d ? d.url : u; };
  const l = L.links(L.bases(null, false, true), passar);
  assert.equal(l.conversaTel('(12) 97777-6666'), O + '/crm/?aba=conversas&painel=1&atd=tel%3D5512977776666');
  assert.equal(l.conversa(ID), O + '/crm/?aba=conversas&painel=1&atd=conversa%3D' + ID);
  assert.equal(l.conversa(), O + '/crm/?aba=conversas');
  assert.equal(l.tarefas(), O + '/crm/?aba=conversas&atd=tarefas%3D');
  assert.equal(l.orcamento(ID), O + '/crm/?aba=orcador#/historico/' + ID);
  assert.equal(l.novoOrcamento({ telefone: '12977776666', nome: 'Ana' }), O + '/crm/?aba=orcador&tel=5512977776666&nome=Ana');
  assert.equal(l.crmLead(ID), O + '/crm/?lead=' + ID);
  assert.equal(l.agenda(ID), '/agenda/?agendamento=' + ID, 'os outros apps não mudam');
  assert.equal(L.links(L.bases()).conversaTel('12977776666'), '/atendimento/?tel=5512977776666', 'sem a regra (testes antigos, servidor) o link cru continua');
  assert.equal(L.nomeDaAba('atendimento'), 'indycar-crm');
  assert.equal(L.nomeDaAba('crm'), 'indycar-crm');
  const casa = semComentarios(ler('casa/casa.js'));
  assert.match(casa, /links = L\.links\(bases, passar\)/);
  assert.match(casa, /const noApp = P\.abrir\(/, 'abrirNaAba tenta primeiro a aba única do app');
  assert.match(casa, /P\.destino\(a\.href, opcoesDaPassagem\(\)\)\) return;\s*e\.preventDefault\(\);\s*abrirNaAba\(a\.href\);/, 'clique em link do app: aba única');
  for (const [arq, re] of [['casa/painel.js', /C\.passar\(url0\)/], ['casa/painel.js', /a\.href = C\.passar\(url\); a\.target = C\.abaDe\(url, 'atendimento'\)/], ['casa/saude.js', /C\.passar\(new URL\(/], ['casa/ficha.js', /C\.passar\(url0\)/], ['casa/busca.js', /C\.passar\(r\.url\)/]]) {
    assert.match(semComentarios(ler(arq)), re, arq);
  }
});

test('textos: nenhum "Atendimento" nem "CRM" sozinho como nome de app na Casa, na Agenda, no Comunicar e na ficha do Tráfego', () => {
  const telas = ['casa/index.html', 'casa/logica.js', 'casa/logica2.js', 'casa/logica4.js', 'casa/logica5.js', 'casa/busca.js', 'casa/ficha.js', 'casa/mes.js', 'casa/saude.js', 'casa/painel.js',
    'public/app.js', 'public/conta.js', 'public/rodada6.js', 'public/rodada6d.js', 'public/apps.js',
    'apps/comunicar/public/app.js', 'apps/comunicar/public/rodada4.js', 'apps/comunicar/public/apps.js', 'apps/trafego/tela/js/telas/clientes.js', 'apps/trafego/tela/js/ecossistema.js'];
  const ruins = [];
  for (const arq of telas) {
    const t = arq.endsWith('.html') ? ler(arq).replace(/<!--[\s\S]*?-->/g, '') : semComentarios(ler(arq));
    /* frases entre aspas/crases/tags; o nome sozinho = sem "CRM e " antes nem " e Atendimento" depois */
    for (const m of t.matchAll(/(?<!CRM e )\bAtendimento\b|\bCRM\b(?! e Atendimento)/g)) {
      const linha = t.slice(t.lastIndexOf('\n', m.index) + 1, t.indexOf('\n', m.index));
      if (/^\s*(const|let|import|export)\b[^'"`]*$/.test(linha.slice(0, m.index - t.lastIndexOf('\n', m.index) - 1))) continue;   // nome de variável (ORIGEM_CRM…)
      if (/[A-Z_]CRM|CRM_|_CRM|\/\^(CRM|Atendimento)\//.test(t.slice(m.index - 3, m.index + 13))) continue;   // ORIGEM_CRM, /^CRM/ (texto que vem do banco)
      ruins.push(arq + ': ' + linha.trim().slice(0, 140));
    }
  }
  assert.deepEqual(ruins, []);
  assert.equal(L.CARTAO_UNICO.nome, 'CRM e Atendimento');
  assert.match(ler('casa/index.html'), /Um login só para Agenda, CRM e Atendimento, Comunicar, Tráfego e Pátio\./);
});
